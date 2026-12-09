import {
  createPythonChallengeBackup,
  createPythonChallengeImportPreview,
  createPythonChallengeSolutionsZip,
  MAX_PYTHON_CHALLENGE_BACKUP_BYTES,
  parsePythonChallengeBackup,
  serializePythonChallengeBackup,
} from "./backup.mjs";
import { createPythonChallengeRepository } from "./storage/indexeddb-repository.mjs";
import { downloadJsonFile, downloadZipFile } from "./download.mjs";

function interpolate(template, values) {
  return String(template).replace(/\{(\w+)\}/g, (match, key) =>
    Object.hasOwn(values, key) ? String(values[key]) : match,
  );
}

function readTranslations(root) {
  try {
    const value = JSON.parse(root.dataset.portabilityTranslations ?? "{}");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

export function initializePythonChallengePortability({
  root = document.querySelector("[data-python-challenge-catalog]"),
  repositoryFactory = () => createPythonChallengeRepository(),
  download = { downloadJsonFile, downloadZipFile },
  zipFactory = createPythonChallengeSolutionsZip,
  windowRef = globalThis.window,
} = {}) {
  if (!root || root.dataset.portabilityInitialized === "true") return null;
  root.dataset.portabilityInitialized = "true";

  const t = readTranslations(root);
  const text = (key, fallback = key) => t[key] || fallback;
  const status = root.querySelector("[data-portability-status]");
  const exportBackupButton = root.querySelector("[data-export-backup]");
  const exportZipButton = root.querySelector("[data-export-solutions-zip]");
  const includeSolutions = root.querySelector("[data-backup-include-solutions]");
  const fileInput = root.querySelector("[data-import-backup-file]");
  const previewPanel = root.querySelector("[data-import-preview]");
  const previewSummary = root.querySelector("[data-import-preview-summary]");
  const previewConflicts = root.querySelector("[data-import-preview-conflicts]");
  const previewArchives = root.querySelector("[data-import-preview-archives]");
  const strategySelect = root.querySelector("[data-import-strategy]");
  const replaceConfirmation = root.querySelector("[data-replace-confirmation]");
  const replaceCheckbox = root.querySelector("[data-replace-confirm]");
  const importButton = root.querySelector("[data-import-confirm]");
  const cancelButton = root.querySelector("[data-import-cancel]");

  if (!status || !exportBackupButton || !exportZipButton || !fileInput || !previewPanel || !strategySelect || !importButton) {
    return null;
  }

  let pendingBackup = null;
  let pendingPreview = null;

  function setStatus(message, state = "info") {
    status.textContent = message;
    status.dataset.state = state;
  }

  function getAvailableChallenges() {
    return [...root.querySelectorAll("[data-challenge-card]")].map((card) => ({
      challengeId: card.dataset.challengeId,
      challengeVersion: Number(card.dataset.challengeVersion),
      title: card.dataset.challengeTitle || card.dataset.challengeId,
    }));
  }

  async function withRepository(callback) {
    const repository = repositoryFactory();
    try {
      await repository.open();
      return await callback(repository);
    } finally {
      repository.close?.();
    }
  }

  function updateImportControls() {
    const replacing = strategySelect.value === "replace";
    if (replaceConfirmation) replaceConfirmation.hidden = !replacing;
    if (!replacing && replaceCheckbox) replaceCheckbox.checked = false;
    importButton.disabled = !pendingBackup || (replacing && !replaceCheckbox?.checked);
  }

  function clearPreview() {
    pendingBackup = null;
    pendingPreview = null;
    // Replace consent applies to one preview only; never carry it to another file.
    strategySelect.value = "merge";
    if (replaceCheckbox) replaceCheckbox.checked = false;
    previewPanel.hidden = true;
    if (previewSummary) previewSummary.textContent = "";
    if (previewConflicts) previewConflicts.textContent = "";
    if (previewArchives) previewArchives.textContent = "";
    updateImportControls();
  }

  function showPreview(backup, preview) {
    pendingBackup = backup;
    pendingPreview = preview;
    previewPanel.hidden = false;
    if (previewSummary) {
      previewSummary.textContent = interpolate(text("importPreviewSummary"), {
        progress: preview.progressCount,
        solutions: preview.solutionCount,
      });
    }
    if (previewConflicts) {
      previewConflicts.textContent = interpolate(text("importPreviewConflicts"), {
        progress: preview.progressConflicts,
        solutions: preview.solutionConflicts,
        removeProgress: preview.localProgressNotInBackup,
        removeSolutions: preview.localSolutionsNotInBackup,
      });
    }
    if (previewArchives) {
      previewArchives.textContent = interpolate(text("importPreviewArchives"), {
        count: preview.archivedChallengeVersions,
      });
    }
    updateImportControls();
  }

  exportBackupButton.addEventListener("click", async () => {
    exportBackupButton.disabled = true;
    try {
      const snapshot = await withRepository((repository) => repository.readSnapshot());
      const backup = createPythonChallengeBackup(snapshot, {
        includeSolutions: includeSolutions?.checked !== false,
      });
      const json = serializePythonChallengeBackup(backup);
      download.downloadJsonFile(json, "python-challenge-backup.json");
      setStatus(text("statusBackupExported"), "success");
    } catch (error) {
      setStatus(`${text("statusOperationFailed")}: ${error.message}`, "error");
    } finally {
      exportBackupButton.disabled = false;
    }
  });

  exportZipButton.addEventListener("click", async () => {
    exportZipButton.disabled = true;
    try {
      const snapshot = await withRepository((repository) => repository.readSnapshot());
      const bytes = await zipFactory(snapshot, getAvailableChallenges(), {
        language: document.documentElement.lang === "en" ? "en" : "id",
      });
      download.downloadZipFile(bytes, "python-challenge-solutions.zip");
      setStatus(text("statusZipExported"), "success");
    } catch (error) {
      setStatus(`${text("statusOperationFailed")}: ${error.message}`, "error");
    } finally {
      exportZipButton.disabled = false;
    }
  });

  fileInput.addEventListener("change", async () => {
    clearPreview();
    const file = fileInput.files?.[0];
    if (!file) return;
    if (file.size > MAX_PYTHON_CHALLENGE_BACKUP_BYTES) {
      setStatus(text("statusBackupTooLarge"), "error");
      fileInput.value = "";
      return;
    }

    try {
      setStatus(text("statusValidatingBackup"), "loading");
      const backup = parsePythonChallengeBackup(await file.text());
      const localSnapshot = await withRepository((repository) => repository.readSnapshot());
      const preview = createPythonChallengeImportPreview({
        backup,
        localSnapshot,
        availableChallenges: getAvailableChallenges(),
      });
      showPreview(backup, preview);
      setStatus(text("statusImportPreviewReady"), "success");
    } catch (error) {
      setStatus(`${text("statusInvalidBackup")}: ${error.message}`, "error");
      clearPreview();
      fileInput.value = "";
    }
  });

  strategySelect.addEventListener("change", updateImportControls);
  replaceCheckbox?.addEventListener("change", updateImportControls);
  cancelButton?.addEventListener("click", () => {
    clearPreview();
    fileInput.value = "";
    setStatus(text("statusImportCancelled"), "info");
  });

  importButton.addEventListener("click", async () => {
    if (!pendingBackup) return;
    const strategy = strategySelect.value === "replace" ? "replace" : "merge";
    if (strategy === "replace" && !replaceCheckbox?.checked) return;
    importButton.disabled = true;
    try {
      const result = await withRepository((repository) => repository.importSnapshot(pendingBackup, strategy));
      setStatus(interpolate(text("statusImportSuccess"), {
        progress: result.progressCount,
        solutions: result.solutionCount,
      }), "success");
      clearPreview();
      fileInput.value = "";
      // Re-hydrate the dashboard from IndexedDB after the successful transaction.
      windowRef?.location?.reload?.();
    } catch (error) {
      setStatus(`${text("statusOperationFailed")}: ${error.message}`, "error");
      updateImportControls();
    }
  });

  updateImportControls();
  return Object.freeze({
    clearPreview,
    getPendingPreview: () => pendingPreview,
  });
}
