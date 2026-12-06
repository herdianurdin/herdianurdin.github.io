import { createPythonChallengeProgressController } from "./storage/progress-controller.mjs";
import { createPythonChallengeRepository } from "./storage/indexeddb-repository.mjs";
import { createPythonChallengeCatalogViewController } from "./catalog-view-controller.mjs";
import { getChallengeAccessState } from "./progression.mjs";

const pagePersistenceControllers = new WeakMap();

function isDevelopmentSourceSaveFailureSimulationEnabled() {
  // Vite replaces import.meta.env.DEV with a build-time boolean.
  // The URL flag is deliberately ignored outside the local development server.
  if (import.meta.env?.DEV !== true) return false;

  const search = globalThis.location?.search ?? "";
  return new URLSearchParams(search).get("debugPythonChallengeSave") === "fail";
}

function createPersistenceRepositoryFactory({ simulateSourceSaveFailure } = {}) {
  return () => {
    const repository = createPythonChallengeRepository();
    if (!simulateSourceSaveFailure) return repository;

    return new Proxy(repository, {
      get(target, property) {
        if (property === "saveSolution") {
          return async () => {
            throw new Error("Simulated Python Challenge solution save failure (development mode).");
          };
        }

        const value = Reflect.get(target, property, target);
        return typeof value === "function" ? value.bind(target) : value;
      },
    });
  };
}

const PROGRESS_LABEL_KEYS = Object.freeze({
  not_started: "progressStatusNotStarted",
  in_progress: "progressStatusInProgress",
  completed: "progressStatusCompleted",
});

function getText(root, key, fallback = "") {
  return root.dataset[key] || fallback;
}

function interpolate(template, values = {}) {
  return String(template).replace(/\{(\w+)\}/g, (match, name) =>
    Object.hasOwn(values, name) ? String(values[name]) : match,
  );
}

function setProgressLabel(root, progress) {
  const node = root.querySelector("[data-challenge-progress-status]");
  if (!node) return;
  const state = progress?.status === "completed"
    ? "completed"
    : progress?.status === "in_progress"
      ? "in_progress"
      : "not_started";
  const key = PROGRESS_LABEL_KEYS[state];
  node.dataset.state = state;
  node.textContent = getText(root, key, state);
}

function setStorageLabel(root, status, error = null) {
  const node = root.querySelector("[data-challenge-save-status]");
  const dialogScope = root.parentElement ?? root;
  const infoNode = dialogScope.querySelector("[data-info-storage-copy]");
  const key = status === "saved"
    ? "storageStatusSaved"
    : status === "saving"
      ? "storageStatusSaving"
      : status === "ready"
        ? "storageStatusReady"
        : status === "restored"
          ? "storageStatusRestored"
          : status === "failed"
            ? "storageStatusFailed"
            : "storageStatusUnavailable";
  const text = getText(root, key, status === "failed" ? String(error?.message ?? "") : status);
  if (node) {
    node.dataset.state = status;
    node.textContent = text;
  }
  if (infoNode) {
    infoNode.dataset.state = status;
    infoNode.textContent = text;
  }
}

export function initializePythonChallengePersistence({ pageRoot, textarea } = {}) {
  if (!pageRoot || !textarea) return null;
  const existing = pagePersistenceControllers.get(pageRoot);
  if (existing) return existing;

  const simulateSourceSaveFailure = isDevelopmentSourceSaveFailureSimulationEnabled();
  if (simulateSourceSaveFailure) {
    console.warn(
      "[Python Challenge DEV] Simulating solution-save failures. Progress writes remain real.",
    );
  }

  const controller = createPythonChallengeProgressController({
    challengeId: pageRoot.dataset.challengeId,
    challengeVersion: Number(pageRoot.dataset.challengeVersion),
    starterCode: textarea.value,
    repositoryFactory: createPersistenceRepositoryFactory({ simulateSourceSaveFailure }),
    onStatus(event) {
      if (["saving", "saved", "failed", "unavailable"].includes(event.status)) {
        setStorageLabel(pageRoot, event.status, event.error);
      }
      if (event.progress || event.status === "ready") {
        setProgressLabel(pageRoot, event.progress ?? null);
      }
    },
  });

  const persistence = Object.freeze({
    controller,
    async initialize() {
      const result = await controller.initialize();
      if (result.status === "ready" && typeof result.source === "string") {
        textarea.value = result.source;
        setStorageLabel(pageRoot, result.hasSavedSolution ? "restored" : "ready");
      } else {
        setStorageLabel(pageRoot, "unavailable", result.error);
      }
      setProgressLabel(pageRoot, result.progress);
      return result;
    },
    scheduleSourceSave(source) {
      controller.scheduleSourceSave(source);
    },
    flushSource() {
      return controller.flushSource();
    },
    beginAttempt(totalTestCount) {
      return controller.beginAttempt(totalTestCount);
    },
    finishAttempt(summary) {
      return controller.finishAttempt(summary);
    },
    dispose() {
      controller.dispose();
    },
  });

  pagePersistenceControllers.set(pageRoot, persistence);
  return persistence;
}

export async function initializePythonChallengeAccess({
  pageRoot,
  repositoryFactory,
} = {}) {
  if (!pageRoot) return { status: "unavailable", unlocked: false };
  let prerequisites = [];
  try {
    prerequisites = JSON.parse(pageRoot.dataset.challengePrerequisites ?? "[]");
    if (!Array.isArray(prerequisites)) throw new TypeError("Challenge prerequisites must be an array.");
  } catch (error) {
    pageRoot.dataset.challengeAccess = "unavailable";
    return { status: "unavailable", unlocked: false, error };
  }

  const lockPanel = pageRoot.querySelector("[data-challenge-locked-panel]");
  const runButton = pageRoot.querySelector("[data-run-all-tests]");
  const lockTitle = pageRoot.querySelector("[data-challenge-locked-title]");
  const lockMessage = pageRoot.querySelector("[data-challenge-locked-message]");
  const prerequisiteLink = pageRoot.querySelector("[data-challenge-prerequisite-link]");
  const setLocked = (prerequisite, status = "locked") => {
    pageRoot.dataset.challengeAccess = status;
    if (lockPanel) lockPanel.hidden = false;
    if (runButton) runButton.disabled = true;
    if (lockTitle) lockTitle.textContent = getText(pageRoot, "challengeLockedTitle", "Challenge locked");
    if (lockMessage) {
      lockMessage.textContent = prerequisite
        ? interpolate(getText(pageRoot, "challengeLockedMessage", "Complete {title} first."), { title: prerequisite.title })
        : getText(pageRoot, "challengeStorageLockMessage", "Progress storage is unavailable; this challenge remains locked.");
    }
    if (prerequisiteLink) {
      prerequisiteLink.hidden = !prerequisite?.href;
      if (prerequisite?.href) prerequisiteLink.href = prerequisite.href;
      if (prerequisite?.title) prerequisiteLink.textContent = prerequisite.title;
    }
    return { status, unlocked: false, prerequisite: prerequisite ?? null };
  };

  if (prerequisites.length === 0) {
    pageRoot.dataset.challengeAccess = "unlocked";
    if (lockPanel) lockPanel.hidden = true;
    if (runButton) runButton.disabled = false;
    return { status: "ready", unlocked: true, prerequisite: null };
  }

  let repository;
  try {
    repository = repositoryFactory ? repositoryFactory() : createPythonChallengeRepository();
    await repository.open();
    const progressRecords = await repository.listProgress();
    const current = {
      challengeId: pageRoot.dataset.challengeId,
      challengeVersion: Number(pageRoot.dataset.challengeVersion),
      order: Number(pageRoot.dataset.challengeOrder),
    };
    const orderedChallenges = [...prerequisites, current];
    const access = getChallengeAccessState({ challenge: current, orderedChallenges, progressRecords });
    if (!access.unlocked) return setLocked(access.prerequisite);
    pageRoot.dataset.challengeAccess = "unlocked";
    if (lockPanel) lockPanel.hidden = true;
    if (runButton) runButton.disabled = false;
    return { status: "ready", unlocked: true, completed: access.completed };
  } catch (error) {
    return setLocked(null, "unavailable");
  } finally {
    repository?.close?.();
  }
}

export function initializePythonChallengeCatalogProgress({
  root = document.querySelector("[data-python-challenge-catalog]"),
  repositoryFactory,
} = {}) {
  if (!root || root.dataset.progressInitialized === "true") return null;
  root.dataset.progressInitialized = "true";

  const panel = root.querySelector("[data-progress-panel]");
  const badge = root.querySelector("[data-progress-storage-badge]");
  const notice = root.querySelector("[data-progress-notice]");
  const completedCount = root.querySelector("[data-progress-completed-count]");
  const challengeCards = [...root.querySelectorAll("[data-challenge-card]")];
  const catalogView = createPythonChallengeCatalogViewController({ root, cards: challengeCards, pageSize: Number(root.dataset.challengePageSize) || 9 });
  const attemptLabel = getText(root, "challengeAttemptsLabel", "attempts");

  const setCardAttemptsUnavailable = () => {
    const unavailable = getText(root, "progressUnavailableValue", "—");
    for (const card of challengeCards) {
      const node = card.querySelector("[data-card-attempt-count]");
      if (node) node.textContent = unavailable;
    }
  };

  const setCardLockState = (card, access) => {
    card.dataset.lockState = access.unlocked ? "unlocked" : "locked";
    const openLink = card.querySelector("[data-card-open-link]");
    const lockedLabel = card.querySelector("[data-card-locked]");
    const lockMessage = card.querySelector("[data-card-lock-message]");
    if (openLink) openLink.hidden = !access.unlocked;
    if (lockedLabel) lockedLabel.hidden = access.unlocked;
    if (lockMessage) {
      lockMessage.hidden = access.unlocked;
      if (!access.unlocked) {
        lockMessage.textContent = interpolate(
          getText(root, "challengeUnlockRequires", "Complete {title} first."),
          { title: access.prerequisite?.title ?? getText(root, "progressStorageFailed", "local progress storage") },
        );
      }
    }
  };

  const setStorageState = (state) => {
    if (panel) panel.dataset.progressStorage = state;
    if (badge) {
      const key = state === "ready" ? "progressStorageReady"
        : state === "unavailable" ? "progressStorageFailed"
          : "progressStorageLoading";
      badge.textContent = getText(root, key, state);
    }
    if (notice) {
      const key = state === "ready" ? "progressStorageNoticeReady"
        : state === "unavailable" ? "progressStorageNoticeFailed"
          : "progressStorageNoticeLoading";
      notice.textContent = getText(root, key, state);
    }
  };

  const setMetric = (node, value) => {
    if (node) node.textContent = String(value);
  };

  let repository;
  try {
    repository = repositoryFactory ? repositoryFactory() : createPythonChallengeRepository();
    if (!repository) throw new Error("Python Challenge repository factory did not return a repository.");
  } catch (error) {
    setStorageState("unavailable");
    setMetric(completedCount, getText(root, "progressUnavailableValue", "—"));
    setCardAttemptsUnavailable();
    const firstOrder = Math.min(...challengeCards.map((card) => Number(card.dataset.challengeOrder)));
    for (const card of challengeCards) {
      const isFirst = Number(card.dataset.challengeOrder) === firstOrder;
      setCardLockState(card, { unlocked: isFirst, prerequisite: null });
    }
    catalogView?.refresh();
    return Promise.resolve({ status: "unavailable", error });
  }

  async function hydrate() {
    try {
      await repository.open();
      const records = await repository.listProgress();
      const currentChallenges = new Map(
        challengeCards.map((card) => [
          `${card.dataset.challengeId}:${card.dataset.challengeVersion}`,
          card,
        ]),
      );
      const currentRecords = records.filter((record) => currentChallenges.has(`${record.challengeId}:${record.challengeVersion}`));
      const byKey = new Map(currentRecords.map((record) => [
        `${record.challengeId}:${record.challengeVersion}`,
        record,
      ]));
      const orderedCards = [...challengeCards].sort((a, b) => Number(a.dataset.challengeOrder) - Number(b.dataset.challengeOrder));
      const descriptors = orderedCards.map((card) => ({
        challengeId: card.dataset.challengeId,
        challengeVersion: Number(card.dataset.challengeVersion),
        order: Number(card.dataset.challengeOrder),
        title: card.dataset.challengeTitle,
      }));
      for (const [key, card] of currentChallenges) {
        const record = byKey.get(key) ?? null;
        const state = record?.status === "completed" ? "completed"
          : record?.status === "in_progress" ? "in_progress" : "not_started";
        const label = card.querySelector("[data-card-progress]");
        if (label) {
          label.dataset.state = state;
          label.textContent = getText(root, PROGRESS_LABEL_KEYS[state], state);
        }
        const attemptNode = card.querySelector("[data-card-attempt-count]");
        if (attemptNode) attemptNode.textContent = `${record?.attemptCount ?? 0} ${attemptLabel}`;
        const challenge = descriptors.find((item) => `${item.challengeId}:${item.challengeVersion}` === key);
        const access = getChallengeAccessState({ challenge, orderedChallenges: descriptors, progressRecords: currentRecords });
        setCardLockState(card, access);
      }
      catalogView?.refresh();
      setMetric(completedCount, currentRecords.filter((record) => record.status === "completed").length);
      setStorageState("ready");
      return { status: "ready", records: currentRecords };
    } catch (error) {
      setStorageState("unavailable");
      setMetric(completedCount, getText(root, "progressUnavailableValue", "—"));
      setCardAttemptsUnavailable();
      for (const card of challengeCards) {
        const isFirst = Number(card.dataset.challengeOrder) === Math.min(...challengeCards.map((item) => Number(item.dataset.challengeOrder)));
        setCardLockState(card, { unlocked: isFirst, prerequisite: null });
      }
      catalogView?.refresh();
      return { status: "unavailable", error };
    } finally {
      repository?.close?.();
    }
  }

  return hydrate();
}
