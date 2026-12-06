import { pythonPlaygroundRuntimeAssets } from "../config/integrations/python-playground.ts";
import { createPythonCodeMirrorEditorAdapter } from "./playground/adapters/python/codemirror-editor-adapter.mjs";
import { initializePythonChallengeRunner } from "./python-challenge/runner-controller.mjs";
import { initializePythonChallengePersistence, initializePythonChallengeAccess } from "./python-challenge/progress-page-controller.mjs";

const editorHandles = new WeakMap();
const runtimeAssetPromises = new Map();
const runnerControllers = new WeakMap();

export function getPythonChallengeEditor(root = document.querySelector("[data-python-challenge-editor]")) {
  return root ? editorHandles.get(root) ?? null : null;
}

function initializeRunnerForEditor(root, editor = null, persistence = null) {
  const pageRoot = root.closest("[data-python-challenge-page]");
  if (!pageRoot) return;

  const existing = runnerControllers.get(pageRoot);
  if (existing) {
    existing.setEditor(editor);
    return;
  }

  const controller = initializePythonChallengeRunner({ pageRoot, editor, persistence });
  if (controller) runnerControllers.set(pageRoot, controller);
}

function loadExternalScript(asset) {
  if (runtimeAssetPromises.has(asset.url)) return runtimeAssetPromises.get(asset.url);

  const promise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = asset.url;
    script.integrity = asset.integrity;
    script.crossOrigin = "anonymous";
    script.async = true;
    script.addEventListener("load", resolve, { once: true });
    script.addEventListener("error", () => {
      script.remove();
      reject(new Error(`Unable to load CodeMirror asset: ${asset.url}`));
    }, { once: true });
    document.head.appendChild(script);
  }).catch((error) => {
    runtimeAssetPromises.delete(asset.url);
    throw error;
  });

  runtimeAssetPromises.set(asset.url, promise);
  return promise;
}

async function ensureCodeMirror() {
  await loadExternalScript(pythonPlaygroundRuntimeAssets.codeMirror.script);
  await loadExternalScript(pythonPlaygroundRuntimeAssets.codeMirror.pythonMode);

  if (typeof window.CodeMirror !== "function") {
    throw new Error("The CodeMirror runtime did not initialize correctly.");
  }
}

async function mountEditor(root) {
  if (!root || editorHandles.has(root) || root.dataset.editorState === "loading") return;

  const textarea = root.querySelector("textarea");
  const status = root.querySelector("[data-editor-status]");
  if (!(textarea instanceof HTMLTextAreaElement)) return;

  root.dataset.editorState = "loading";
  const pageRoot = root.closest("[data-python-challenge-page]");
  const persistence = pageRoot
    ? initializePythonChallengePersistence({ pageRoot, textarea })
    : null;

  try {
    if (persistence) await persistence.initialize();
    if (pageRoot) await initializePythonChallengeAccess({ pageRoot });
    const scheduleSave = (value) => persistence?.scheduleSourceSave(value);
    textarea.addEventListener("input", () => scheduleSave(textarea.value));
    const pagehideHandler = () => { void persistence?.flushSource?.(); };
    const visibilityHandler = () => {
      if (document.visibilityState === "hidden") pagehideHandler();
    };
    window.addEventListener("pagehide", pagehideHandler, { once: true });
    document.addEventListener("visibilitychange", visibilityHandler);

    try {
      await ensureCodeMirror();
      let editorHandle = null;
      editorHandle = createPythonCodeMirrorEditorAdapter({
        CodeMirror: window.CodeMirror,
      }).mount({
        textarea,
        initialValue: textarea.value,
        onChange: () => scheduleSave(editorHandle?.getValue?.() ?? textarea.value),
      });

      editorHandles.set(root, editorHandle);
      root.dataset.editorState = "ready";
      initializeRunnerForEditor(root, editorHandle, persistence);
      if (status) status.remove();
      root.dispatchEvent(new CustomEvent("python-challenge:editor-ready"));
    } catch (error) {
      root.dataset.editorState = "fallback";
      initializeRunnerForEditor(root, null, persistence);
      if (status) {
        status.textContent = status.dataset.fallback ?? "The code editor could not be loaded. You can still write in the text area.";
      }
      console.error("Python Challenge: editor initialization failed.", error);
    }
  } catch (error) {
    // Persistence is best-effort for the editor; execution remains available without it.
    if (pageRoot) await initializePythonChallengeAccess({ pageRoot });
    initializeRunnerForEditor(root, null, persistence);
    root.dataset.editorState = "fallback";
    if (status) {
      status.textContent = status.dataset.fallback ?? "The code editor could not be loaded. You can still write in the text area.";
    }
    console.error("Python Challenge: persistence initialization failed.", error);
  }
}

function initializeEditors() {
  document.querySelectorAll("[data-python-challenge-editor]").forEach((root) => {
    void mountEditor(root);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initializeEditors, { once: true });
} else {
  initializeEditors();
}
