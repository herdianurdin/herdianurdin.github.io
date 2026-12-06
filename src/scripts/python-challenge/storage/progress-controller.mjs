import { createPythonChallengeRepository } from "./indexeddb-repository.mjs";

const DEFAULT_DEBOUNCE_MS = 500;

function isoNow(clock) {
  return new Date(clock()).toISOString();
}

function safeNotify(callback, payload) {
  if (typeof callback !== "function") return;
  try { callback(payload); } catch { /* UI updates must not break persistence. */ }
}

function readTimestamp(value) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value))
    ? value
    : null;
}

export function createPythonChallengeProgressController({
  challengeId,
  challengeVersion,
  starterCode = "",
  repository,
  repositoryFactory = createPythonChallengeRepository,
  debounceMs = DEFAULT_DEBOUNCE_MS,
  clock = () => Date.now(),
  schedule = setTimeout,
  cancelSchedule = clearTimeout,
  onStatus,
} = {}) {
  if (typeof challengeId !== "string" || !challengeId.trim()) {
    throw new TypeError("challengeId must be a non-empty string.");
  }
  if (!Number.isSafeInteger(challengeVersion) || challengeVersion < 1) {
    throw new TypeError("challengeVersion must be a positive safe integer.");
  }
  if (typeof starterCode !== "string") throw new TypeError("starterCode must be a string.");
  if (!Number.isSafeInteger(debounceMs) || debounceMs < 0) {
    throw new TypeError("debounceMs must be a non-negative safe integer.");
  }

  let storage = repository ?? null;
  let repositoryError = null;
  if (!storage) {
    try { storage = repositoryFactory(); } catch (error) { repositoryError = error; }
  }
  let ready = false;
  let unavailableError = repositoryError;
  let currentProgress = null;
  let lastPersistedSource = starterCode;
  let hasPersistedSolution = false;
  let pendingSource = null;
  let debounceHandle = null;
  let persistentStorageRequested = false;
  let attemptRecordedForCurrentRun = false;
  let disposed = false;

  function notify(status, details = {}) {
    safeNotify(onStatus, { status, challengeId, challengeVersion, ...details });
  }

  async function requestPersistentStorageBestEffort() {
    if (persistentStorageRequested) return;
    persistentStorageRequested = true;
    try {
      const storageManager = globalThis.navigator?.storage;
      if (!storageManager || typeof storageManager.persist !== "function") return;
      const alreadyPersistent = typeof storageManager.persisted === "function"
        ? await storageManager.persisted()
        : false;
      if (!alreadyPersistent) await storageManager.persist();
    } catch {
      // Persistence permission is an enhancement; it must never fail a successful write.
    }
  }

  async function initialize() {
    if (ready) return {
      status: "ready",
      progress: currentProgress,
      source: lastPersistedSource,
      hasSavedSolution: hasPersistedSolution,
    };
    if (unavailableError) {
      notify("unavailable", { error: unavailableError });
      return { status: "unavailable", error: unavailableError, progress: null, source: starterCode };
    }

    try {
      if (!storage) throw unavailableError ?? new Error("Python Challenge storage is not available.");
      await storage.open();
      const [progress, solution] = await Promise.all([
        storage.getProgress(challengeId, challengeVersion),
        storage.getSolution(challengeId, challengeVersion),
      ]);
      currentProgress = progress;
      lastPersistedSource = solution?.source ?? starterCode;
      hasPersistedSolution = Boolean(solution);
      ready = true;
      notify("ready", { progress: currentProgress });
      return {
        status: "ready",
        progress: currentProgress,
        source: lastPersistedSource,
        hasSavedSolution: hasPersistedSolution,
      };
    } catch (error) {
      unavailableError = error;
      notify("unavailable", { error });
      return { status: "unavailable", error, progress: null, source: starterCode };
    }
  }

  function scheduleSourceSave(source) {
    if (disposed || typeof source !== "string") return;
    pendingSource = source;
    if (!ready || unavailableError) {
      notify("unavailable", { error: unavailableError });
      return;
    }
    if (source === lastPersistedSource) {
      pendingSource = null;
      if (debounceHandle !== null) cancelSchedule(debounceHandle);
      debounceHandle = null;
      notify(hasPersistedSolution ? "saved" : "ready");
      return;
    }
    if (debounceHandle !== null) cancelSchedule(debounceHandle);
    notify("saving");
    debounceHandle = schedule(() => {
      debounceHandle = null;
      void flushSource();
    }, debounceMs);
  }

  async function flushSource() {
    if (debounceHandle !== null) cancelSchedule(debounceHandle);
    debounceHandle = null;
    if (pendingSource === null || pendingSource === lastPersistedSource) {
      return { status: ready ? (hasPersistedSolution ? "saved" : "ready") : "unavailable" };
    }
    if (!ready || unavailableError || disposed) {
      notify("unavailable", { error: unavailableError });
      return { status: "unavailable", error: unavailableError };
    }

    const source = pendingSource;
    const record = {
      challengeId,
      challengeVersion,
      source,
      updatedAt: isoNow(clock),
    };
    notify("saving");
    try {
      await storage.saveSolution(record);
      lastPersistedSource = source;
      hasPersistedSolution = true;
      if (pendingSource === source) pendingSource = null;
      notify("saved", { updatedAt: record.updatedAt });
      void requestPersistentStorageBestEffort();
      return { status: "saved", record };
    } catch (error) {
      notify("failed", { error });
      return { status: "failed", error };
    }
  }

  async function beginAttempt(totalTestCount) {
    if (!Number.isSafeInteger(totalTestCount) || totalTestCount < 1) {
      throw new TypeError("totalTestCount must be a positive safe integer.");
    }
    const sourceSaveResult = await flushSource();
    if (!ready || unavailableError || disposed) {
      return { status: "unavailable", progress: currentProgress, error: unavailableError, sourceSaveResult };
    }

    const now = isoNow(clock);
    attemptRecordedForCurrentRun = false;
    try {
      currentProgress = await storage.updateProgress(challengeId, challengeVersion, (previous) => {
        const alreadyCompleted = previous?.status === "completed";
        return {
          challengeId,
          challengeVersion,
          status: alreadyCompleted ? "completed" : "in_progress",
          attemptCount: (previous?.attemptCount ?? 0) + (alreadyCompleted ? 0 : 1),
          firstAttemptAt: readTimestamp(previous?.firstAttemptAt) ?? now,
          lastAttemptAt: alreadyCompleted
            ? readTimestamp(previous?.lastAttemptAt) ?? now
            : now,
          ...(previous?.lastRunStatus ? { lastRunStatus: previous.lastRunStatus } : {}),
          passedTestCount: previous?.passedTestCount ?? 0,
          totalTestCount,
          ...(previous?.completedAt ? { completedAt: previous.completedAt } : {}),
          updatedAt: now,
        };
      });
      attemptRecordedForCurrentRun = true;
      notify("progress_saved", { progress: currentProgress });
      void requestPersistentStorageBestEffort();
      return { status: "saved", progress: currentProgress, sourceSaveResult };
    } catch (error) {
      notify("failed", { error });
      return { status: "failed", progress: currentProgress, error, sourceSaveResult };
    }
  }

  async function finishAttempt(summary) {
    if (!summary || !["passed", "failed", "timeout", "cancelled", "runtime_error"].includes(summary.status)) {
      throw new TypeError("summary.status is not a supported run status.");
    }
    if (!Number.isSafeInteger(summary.passedCount) || summary.passedCount < 0) {
      throw new TypeError("summary.passedCount must be a non-negative safe integer.");
    }
    if (!Number.isSafeInteger(summary.totalCount) || summary.totalCount < 1 || summary.passedCount > summary.totalCount) {
      throw new TypeError("summary.totalCount must be a positive safe integer not less than passedCount.");
    }
    if (!ready || unavailableError || disposed) {
      return { status: "unavailable", progress: currentProgress, error: unavailableError };
    }

    const now = isoNow(clock);
    try {
      currentProgress = await storage.updateProgress(challengeId, challengeVersion, (previous) => {
        const alreadyCompleted = previous?.status === "completed";
        const completed = alreadyCompleted || summary.status === "passed";
        return {
          challengeId,
          challengeVersion,
          status: completed ? "completed" : "in_progress",
          attemptCount: (previous?.attemptCount ?? 0) + (alreadyCompleted || attemptRecordedForCurrentRun ? 0 : 1),
          firstAttemptAt: readTimestamp(previous?.firstAttemptAt) ?? now,
          lastAttemptAt: alreadyCompleted || attemptRecordedForCurrentRun
            ? readTimestamp(previous?.lastAttemptAt) ?? now
            : now,
          lastRunStatus: summary.status,
          passedTestCount: summary.passedCount,
          totalTestCount: summary.totalCount,
          ...(previous?.completedAt
            ? { completedAt: previous.completedAt }
            : summary.status === "passed"
              ? { completedAt: now }
              : {}),
          updatedAt: now,
        };
      });
      attemptRecordedForCurrentRun = false;
      notify("progress_saved", { progress: currentProgress });
      void requestPersistentStorageBestEffort();
      return { status: "saved", progress: currentProgress };
    } catch (error) {
      notify("failed", { error });
      return { status: "failed", progress: currentProgress, error };
    }
  }

  function dispose({ closeRepository = false } = {}) {
    if (debounceHandle !== null) cancelSchedule(debounceHandle);
    debounceHandle = null;
    disposed = true;
    if (closeRepository) storage.close?.();
  }

  return Object.freeze({
    initialize,
    scheduleSourceSave,
    flushSource,
    beginAttempt,
    finishAttempt,
    getProgress: () => currentProgress,
    getLastPersistedSource: () => lastPersistedSource,
    dispose,
  });
}

export { DEFAULT_DEBOUNCE_MS as PYTHON_CHALLENGE_AUTOSAVE_DEBOUNCE_MS };
