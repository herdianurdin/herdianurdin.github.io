import { createPythonChallengeProgressController } from "./storage/progress-controller.mjs";
import { createPythonChallengeRepository } from "./storage/indexeddb-repository.mjs";
import { createPythonChallengeCatalogViewController } from "./catalog-view-controller.mjs";

const pagePersistenceControllers = new WeakMap();

const PROGRESS_LABEL_KEYS = Object.freeze({
  not_started: "progressStatusNotStarted",
  in_progress: "progressStatusInProgress",
  completed: "progressStatusCompleted",
});

function getText(root, key, fallback = "") {
  return root.dataset[key] || fallback;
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
  if (!node) return;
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
  node.dataset.state = status;
  node.textContent = getText(root, key, status === "failed" ? String(error?.message ?? "") : status);
}

export function initializePythonChallengePersistence({ pageRoot, textarea } = {}) {
  if (!pageRoot || !textarea) return null;
  const existing = pagePersistenceControllers.get(pageRoot);
  if (existing) return existing;

  const controller = createPythonChallengeProgressController({
    challengeId: pageRoot.dataset.challengeId,
    challengeVersion: Number(pageRoot.dataset.challengeVersion),
    starterCode: textarea.value,
    onStatus(event) {
      if (event.status === "saving" || event.status === "saved" || event.status === "failed" || event.status === "unavailable") {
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
    if (!repository) {
      throw new Error("Python Challenge repository factory did not return a repository.");
    }
  } catch (error) {
    setStorageState("unavailable");
    setMetric(completedCount, getText(root, "progressUnavailableValue", "—"));
    setCardAttemptsUnavailable();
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
      const currentRecords = records.filter((record) =>
        currentChallenges.has(`${record.challengeId}:${record.challengeVersion}`),
      );
      const byKey = new Map(currentRecords.map((record) => [
        `${record.challengeId}:${record.challengeVersion}`,
        record,
      ]));

      for (const [key, card] of currentChallenges) {
        const record = byKey.get(key) ?? null;
        const state = record?.status === "completed"
          ? "completed"
          : record?.status === "in_progress"
            ? "in_progress"
            : "not_started";
        const label = card.querySelector("[data-card-progress]");
        if (label) {
          const stateKey = PROGRESS_LABEL_KEYS[state];
          label.dataset.state = state;
          label.textContent = getText(root, stateKey, state);
        }
        const attemptNode = card.querySelector("[data-card-attempt-count]");
        if (attemptNode) attemptNode.textContent = `${record?.attemptCount ?? 0} ${attemptLabel}`;
      }

      catalogView?.refresh();

      setMetric(completedCount, currentRecords.filter((record) => record.status === "completed").length);
      setStorageState("ready");
      return { status: "ready", records: currentRecords };
    } catch (error) {
      setStorageState("unavailable");
      setMetric(completedCount, getText(root, "progressUnavailableValue", "—"));
      setCardAttemptsUnavailable();
      return { status: "unavailable", error };
    } finally {
      repository?.close?.();
    }
  }

  return hydrate();
}
