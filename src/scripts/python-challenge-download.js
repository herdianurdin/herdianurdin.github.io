import { getPythonChallengeEditor } from "./python-challenge-editor.js";
import { downloadPythonSolution } from "./python-challenge/download.mjs";

function initializePythonChallengeSourceDownload() {
  const pageRoot = document.querySelector("[data-python-challenge-page]");
  const editorRoot = pageRoot?.querySelector("[data-python-challenge-editor]");
  const textarea = editorRoot?.querySelector("textarea");
  const button = pageRoot?.querySelector("[data-download-solution]");
  const status = pageRoot?.querySelector("[data-download-status]");
  if (!pageRoot || !editorRoot || !textarea || !button || button.dataset.downloadBound === "true") return;

  button.dataset.downloadBound = "true";
  button.addEventListener("click", () => {
    try {
      const editor = getPythonChallengeEditor(editorRoot);
      const source = editor?.getValue?.() ?? textarea.value;
      downloadPythonSolution(source, pageRoot.dataset.downloadFilename || pageRoot.dataset.challengeId);
      if (status) status.textContent = pageRoot.dataset.downloadStatusReady || "Python solution download started.";
    } catch (error) {
      if (status) status.textContent = `${pageRoot.dataset.downloadStatusFailed || "Download failed"}: ${error.message}`;
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializePythonChallengeSourceDownload, { once: true });
} else {
  initializePythonChallengeSourceDownload();
}

