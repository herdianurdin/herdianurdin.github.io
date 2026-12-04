// src/scripts/python-playground.js
import { createWorkspace } from "./playground/core/workspace-model.mjs";
import {
  addFile,
  deleteFile,
  renameFile,
  setActiveFile,
} from "./playground/core/workspace-files.mjs";
import { pythonFilePolicy } from "./playground/adapters/python/python-file-policy.mjs";

import { createAutosaveController } from "./playground/core/autosave-controller.mjs";
import { createLocalStorageWorkspaceRepository } from "./playground/core/storage/local-storage-workspace-repository.mjs";
import {
  PYTHON_PLAYGROUND_STORAGE_KEY,
  pythonWorkspaceCodec,
} from "./playground/adapters/python/python-workspace-codec.mjs";
import { readSavedWorkspace } from "./python-playground-storage.mjs";
import {
  MAX_PROJECT_ARCHIVE_BYTES,
  createProjectArchive,
  readProjectArchive,
} from "./python-playground-archive.mjs";
import { createPythonCodeMirrorEditorAdapter } from "./playground/adapters/python/codemirror-editor-adapter.mjs";
import { pythonPlaygroundRuntimeAssets } from "../config/integrations/python-playground.ts";
import {
  createSkulptPythonRuntimeAdapter,
  isSkulptRuntimeCompatible,
} from "./playground/adapters/python/skulpt-python-runtime-adapter.mjs";

document.addEventListener("DOMContentLoaded", () => {
  const vfs = Object.create(null);

  let activeTab = "main.py";

  function getWorkspaceSnapshot() {
    const files = Object.assign(Object.create(null), vfs);
    files[activeTab] = editor.getValue();

    return createWorkspace(
      {
        schemaVersion: 1,
        playgroundId: "python",
        files,
        activeFile: activeTab,
        updatedAt: new Date().toISOString(),
      },
      pythonFilePolicy,
    );
  }

  function applyWorkspaceSnapshot(nextWorkspace) {
    for (const filename of Object.keys(vfs)) delete vfs[filename];
    for (const [filename, contents] of Object.entries(nextWorkspace.files)) {
      vfs[filename] = contents;
    }

    activeTab = nextWorkspace.activeFile;
  }

  const reservedNames = [
    "math",
    "time",
    "random",
    "turtle",
    "sys",
    "os",
    "re",
    "json",
    "datetime",
    "urllib",
    "string",
    "collections",
    "itertools",
    "functools",
    "main",
    "document",
    "window",
  ];

  const MAX_TERMINAL_OUTPUT = 100_000;
  const MAX_EXECUTION_MS = 10_000;
  const YIELD_INTERVAL_MS = 25;

  const runBtn = document.getElementById("run-btn");
  const runText = document.getElementById("run-text");
  const stopBtn = document.getElementById("stop-btn");
  const stopText = document.getElementById("stop-text");
  const outputTerminal = document.getElementById("output-terminal");
  const terminalContainer = document.getElementById("terminal-container");
  const tabsContainer = document.getElementById("tabs-container");
  const addTabBtn = document.getElementById("add-tab-btn");
  const fileExplorer = document.getElementById("file-explorer");
  const fileExplorerToggle = document.getElementById("file-explorer-toggle");
  const fileExplorerClose = document.getElementById("close-file-explorer");
  const fileExplorerBackdrop = document.getElementById(
    "file-explorer-backdrop",
  );
  const activeFileLabel = document.getElementById("active-file-label");
  const workspace = document.getElementById("playground-workspace");
  const editorPanel = document.getElementById("code-editor-panel");
  const terminalPanel = document.getElementById("terminal-panel");
  const explorerResizer = document.getElementById("resize-explorer");
  const editorTerminalResizer = document.getElementById(
    "resize-editor-terminal",
  );
  const mobileEditorTab = document.getElementById("mobile-editor-tab");
  const mobileTerminalTab = document.getElementById("mobile-terminal-tab");
  const saveStatus = document.getElementById("save-status");
  const saveStatusIndicator = document.getElementById("save-status-indicator");
  const saveStatusText = document.getElementById("save-status-text");
  const exportProjectBtn = document.getElementById("export-project-btn");
  const importProjectBtn = document.getElementById("import-project-btn");
  const projectImportInput = document.getElementById("project-import-input");
  const projectTransferStatus = document.getElementById(
    "project-transfer-status",
  );

  const fileModal = document.getElementById("file-modal");
  const modalInput = document.getElementById("modal-input");
  const modalTitle = document.getElementById("modal-title");
  const modalError = document.getElementById("modal-error");
  const modalCancel = document.getElementById("modal-cancel");
  const modalSave = document.getElementById("modal-save");

  const deleteModal = document.getElementById("delete-modal");
  const deleteModalText = document.getElementById("delete-modal-text");
  const deleteCancel = document.getElementById("delete-cancel");
  const deleteConfirm = document.getElementById("delete-confirm");

  const importProjectModal = document.getElementById("import-project-modal");
  const importProjectSummary = document.getElementById(
    "import-project-summary",
  );
  const importProjectFileList = document.getElementById(
    "import-project-file-list",
  );
  const importProjectFeedback = document.getElementById(
    "import-project-feedback",
  );
  const importProjectCancel = document.getElementById("import-project-cancel");
  const importProjectConfirm = document.getElementById(
    "import-project-confirm",
  );

  const guideModal = document.getElementById("modal-guide");
  const guideOpenBtn = document.getElementById("guide-open-btn");
  const guideCloseBtn = document.getElementById("guide-close-btn");

  const requiredElements = [
    runBtn,
    runText,
    stopBtn,
    stopText,
    outputTerminal,
    terminalContainer,
    tabsContainer,
    addTabBtn,
    fileExplorer,
    fileExplorerToggle,
    fileExplorerClose,
    fileExplorerBackdrop,
    activeFileLabel,
    workspace,
    editorPanel,
    terminalPanel,
    explorerResizer,
    editorTerminalResizer,
    mobileEditorTab,
    mobileTerminalTab,
    saveStatus,
    saveStatusIndicator,
    saveStatusText,
    exportProjectBtn,
    importProjectBtn,
    projectImportInput,
    projectTransferStatus,
    fileModal,
    modalInput,
    modalTitle,
    modalError,
    modalCancel,
    modalSave,
    deleteModal,
    deleteModalText,
    deleteCancel,
    deleteConfirm,
    importProjectModal,
    importProjectSummary,
    importProjectFileList,
    importProjectFeedback,
    importProjectCancel,
    importProjectConfirm,
  ];

  if (requiredElements.some((element) => !element)) {
    console.error("Python Playground: elemen antarmuka tidak lengkap.");
    return;
  }

  let ui = {};
  try {
    ui = JSON.parse(workspace.dataset.i18n || "{}");
  } catch (error) {
    console.error("Python Playground: translation data is invalid.", error);
    return;
  }

  function translate(key, values = {}, fallback = "") {
    const template = typeof ui[key] === "string" ? ui[key] : fallback;
    return template.replace(/\{(\w+)\}/g, (match, name) =>
      Object.hasOwn(values, name) ? String(values[name]) : match,
    );
  }

  let browserStorage = null;
  try {
    browserStorage = window.localStorage;
  } catch {
    // Storage can be unavailable in restricted or private browsing contexts.
  }

  const restoredState = readSavedWorkspace(browserStorage);
  if (restoredState.status === "restored") {
    for (const [filename, contents] of Object.entries(
      restoredState.workspace.files,
    )) {
      vfs[filename] = contents;
    }
    activeTab = restoredState.workspace.activeFile;
  } else {
    vfs["main.py"] = translate(
      "starterCode",
      {},
      "# Welcome to Python Playground!\n# Write your code here:\n\nprint('Hello from Python Web!')\n",
    );
  }

  function setSaveStatus(state) {
    const statusKeys = {
      ready: "saveStatusReady",
      restored: "saveStatusRestored",
      saving: "saveStatusSaving",
      saved: "saveStatusSaved",
      failed: "saveStatusFailed",
      unavailable: "saveStatusUnavailable",
      invalid: "saveStatusInvalid",
    };
    const key = statusKeys[state] || statusKeys.ready;
    const fallback =
      {
        ready: "Autosave ready",
        restored: "Session restored",
        saving: "Saving...",
        saved: "Saved locally",
        failed: "Save failed",
        unavailable: "Autosave unavailable",
        invalid: "Saved data could not be read",
      }[state] || "Autosave ready";

    saveStatus.dataset.state = state;
    saveStatusText.textContent = translate(key, {}, fallback);
    saveStatus.title = saveStatusText.textContent;
  }

  setSaveStatus(
    restoredState.status === "restored"
      ? "restored"
      : restoredState.status === "empty"
        ? "ready"
        : restoredState.status,
  );

  let modalMode = "add";
  let fileToRename = "";
  let fileToDelete = "";
  let terminalOutputLength = 0;
  let outputLimitShown = false;
  let pythonRuntime = null;
  let runtimeLoadPromise = null;
  let executionInProgress = false;

  if (typeof window.CodeMirror !== "function") {
    runBtn.disabled = true;
    runText.textContent = translate(
      "editorLoadFailureButton",
      {},
      "EDITOR FAILED TO LOAD",
    );
    outputTerminal.textContent = translate(
      "editorLoadFailure",
      {},
      "The code editor could not be loaded. Check your connection and reload the page.",
    );
    return;
  }

  const editor = createPythonCodeMirrorEditorAdapter({
    CodeMirror: window.CodeMirror,
  }).mount({
    textarea: document.getElementById("code-editor"),
    initialValue: vfs[activeTab],
    onChange: scheduleAutosave,
  });

  let suppressAutosave = false;

  const workspaceRepository = createLocalStorageWorkspaceRepository({
    storage: browserStorage,
    key: PYTHON_PLAYGROUND_STORAGE_KEY,
    codec: pythonWorkspaceCodec,
  });

  const autosaveController = createAutosaveController({
    getWorkspace: () => {
      vfs[activeTab] = editor.getValue();
      return {
        schemaVersion: 1,
        playgroundId: "python",
        files: Object.assign(Object.create(null), vfs),
        activeFile: activeTab,
        updatedAt: new Date().toISOString(),
      };
    },
    repository: workspaceRepository,
    delayMs: 500,
    onStatus: ({ status }) => {
      setSaveStatus(status === "blocked" ? "invalid" : status);
    },
  });

  async function flushAutosave() {
    const result = await autosaveController.flush();
    return result.status === "saved" || result.status === "idle";
  }

  function scheduleAutosave() {
    if (suppressAutosave) return;
    autosaveController.schedule();
  }

  window.addEventListener("pagehide", flushAutosave);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushAutosave();
  });

  if ("ResizeObserver" in window) {
    const editorResizeObserver = new ResizeObserver(() => editor.refresh());
    editorResizeObserver.observe(editorPanel);
  }

  const cmTextarea = document.querySelector(".CodeMirror textarea");
  if (cmTextarea) {
    cmTextarea.setAttribute(
      "aria-label",
      translate("editorAriaLabel", {}, "Python code editor"),
    );
  }

  function showDialog(dialog) {
    if (dialog instanceof HTMLDialogElement && !dialog.open) {
      dialog.showModal();
    }
  }

  function closeDialog(dialog) {
    if (dialog instanceof HTMLDialogElement && dialog.open) {
      dialog.close();
    }
  }

  function renderTabs() {
    tabsContainer.replaceChildren();
    activeFileLabel.textContent = activeTab;

    Object.keys(vfs).forEach((filename) => {
      const isMain = filename === "main.py";
      const isActive = filename === activeTab;

      const fileRow = document.createElement("div");
      fileRow.className = [
        "group flex min-w-0 items-center gap-1 border-b-2 border-neutral-800 p-1.5 transition-colors",
        isActive
          ? "bg-white text-black"
          : "bg-surface-card text-neutral-300 hover:bg-brand-cyan hover:text-black",
      ].join(" ");
      fileRow.setAttribute("role", "listitem");

      const selectBtn = document.createElement("button");
      selectBtn.type = "button";
      selectBtn.className = [
        "min-h-10 min-w-0 flex-1 truncate px-2 py-2 text-left font-mono text-sm font-bold transition-colors",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-lime focus-visible:outline-offset-[-3px]",
        isActive
          ? "text-black"
          : "text-neutral-300 hover:bg-brand-cyan hover:text-black",
      ].join(" ");
      selectBtn.textContent = filename;
      selectBtn.title = filename;
      selectBtn.setAttribute("aria-pressed", String(isActive));
      selectBtn.setAttribute(
        "aria-label",
        isActive
          ? translate(
              "activeFileAriaLabel",
              { filename },
              "{filename}, active file",
            )
          : translate(
              "openFileAriaLabel",
              { filename },
              "Open file {filename}",
            ),
      );
      selectBtn.dataset.tab = filename;
      selectBtn.addEventListener("click", () => switchTab(filename));
      selectBtn.addEventListener("dblclick", (event) => {
        event.preventDefault();
        if (!isMain) openModal("rename", filename);
      });
      fileRow.appendChild(selectBtn);

      if (!isMain) {
        const renameBtn = document.createElement("button");
        renameBtn.type = "button";
        renameBtn.textContent = "✎";
        renameBtn.className = [
          "inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center border-2 px-1 text-sm font-bold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-lime",
          isActive
            ? "border-neutral-300 bg-neutral-100 text-black hover:border-brand-lime hover:bg-brand-lime"
            : "border-neutral-700 bg-editor-panel text-neutral-300 hover:border-brand-lime hover:bg-brand-lime hover:text-black",
        ].join(" ");
        renameBtn.dataset.rename = filename;
        renameBtn.title = translate("renameFileTitle", {}, "Rename file");
        renameBtn.setAttribute(
          "aria-label",
          translate(
            "renameFileAriaLabel",
            { filename },
            "Rename file {filename}",
          ),
        );
        renameBtn.addEventListener("click", () =>
          openModal("rename", filename),
        );
        fileRow.appendChild(renameBtn);

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.textContent = "×";
        deleteBtn.className = [
          "inline-flex min-h-9 min-w-9 shrink-0 items-center justify-center border-2 px-1 text-lg font-black leading-none transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-brand-lime",
          isActive
            ? "border-neutral-300 bg-neutral-100 text-black hover:border-brand-danger hover:bg-brand-danger hover:text-white"
            : "border-neutral-700 bg-editor-panel text-neutral-300 hover:border-brand-danger hover:bg-brand-danger hover:text-white",
        ].join(" ");
        deleteBtn.dataset.delete = filename;
        deleteBtn.title = translate("deleteFileTitle", {}, "Delete file");
        deleteBtn.setAttribute(
          "aria-label",
          translate(
            "deleteFileAriaLabel",
            { filename },
            "Delete file {filename}",
          ),
        );
        deleteBtn.addEventListener("click", () => openDeleteModal(filename));
        fileRow.appendChild(deleteBtn);
      }

      tabsContainer.appendChild(fileRow);
    });
  }

  function isDesktopWorkspace() {
    return window.matchMedia("(min-width: 1024px)").matches;
  }

  function clamp(value, min, max) {
    return Math.min(Math.max(value, min), Math.max(min, max));
  }

  function getAvailablePaneWidth() {
    const styles = window.getComputedStyle(workspace);
    const horizontalPadding =
      Number.parseFloat(styles.paddingLeft) +
      Number.parseFloat(styles.paddingRight);
    return workspace.clientWidth - horizontalPadding - 24;
  }

  function setExplorerWidth(width) {
    const maxWidth = Math.min(360, getAvailablePaneWidth() - 420 - 320);
    const nextWidth = clamp(width, 160, maxWidth);

    workspace.style.setProperty("--explorer-width", `${nextWidth}px`);
    explorerResizer.setAttribute(
      "aria-valuenow",
      String(Math.round(nextWidth)),
    );
    explorerResizer.setAttribute("aria-valuemax", String(Math.round(maxWidth)));
  }

  function setEditorWidth(width) {
    const currentExplorerWidth = fileExplorer.getBoundingClientRect().width;
    const maxWidth = getAvailablePaneWidth() - currentExplorerWidth - 320;
    const nextWidth = clamp(width, 420, maxWidth);

    workspace.style.setProperty("--editor-width", `${nextWidth}px`);
    editorTerminalResizer.setAttribute(
      "aria-valuenow",
      String(Math.round(nextWidth)),
    );
    editorTerminalResizer.setAttribute(
      "aria-valuemax",
      String(Math.round(maxWidth)),
    );
  }

  function attachWorkspaceResizer(handle, pane) {
    handle.addEventListener("pointerdown", (event) => {
      if (!isDesktopWorkspace() || event.button !== 0) return;
      event.preventDefault();

      const startX = event.clientX;
      const startWidth =
        pane === "explorer"
          ? fileExplorer.getBoundingClientRect().width
          : editorPanel.getBoundingClientRect().width;

      handle.setPointerCapture(event.pointerId);
      handle.classList.add("is-dragging");

      const onPointerMove = (moveEvent) => {
        const delta = moveEvent.clientX - startX;
        if (pane === "explorer") {
          setExplorerWidth(startWidth + delta);
        } else {
          setEditorWidth(startWidth + delta);
        }
      };

      const finishResize = () => {
        handle.classList.remove("is-dragging");
        handle.removeEventListener("pointermove", onPointerMove);
        handle.removeEventListener("pointerup", finishResize);
        handle.removeEventListener("pointercancel", finishResize);
      };

      handle.addEventListener("pointermove", onPointerMove);
      handle.addEventListener("pointerup", finishResize, { once: true });
      handle.addEventListener("pointercancel", finishResize, { once: true });
    });

    handle.addEventListener("keydown", (event) => {
      if (!isDesktopWorkspace()) return;
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

      event.preventDefault();
      const step = event.shiftKey ? 40 : 16;
      const delta = event.key === "ArrowRight" ? step : -step;
      if (pane === "explorer") {
        setExplorerWidth(fileExplorer.getBoundingClientRect().width + delta);
      } else {
        setEditorWidth(editorPanel.getBoundingClientRect().width + delta);
      }
    });
  }

  attachWorkspaceResizer(explorerResizer, "explorer");
  attachWorkspaceResizer(editorTerminalResizer, "editor");
  if (isDesktopWorkspace()) {
    setExplorerWidth(fileExplorer.getBoundingClientRect().width);
    setEditorWidth(editorPanel.getBoundingClientRect().width);
  }

  function syncFileExplorerBreakpoint() {
    if (!isMobileFileExplorer()) {
      fileExplorer.classList.add("hidden");
      fileExplorerBackdrop.classList.add("hidden");
      fileExplorer.removeAttribute("role");
      fileExplorer.removeAttribute("aria-modal");
      fileExplorerToggle.setAttribute("aria-expanded", "false");

      if (isDesktopWorkspace()) {
        setExplorerWidth(fileExplorer.getBoundingClientRect().width);
        setEditorWidth(editorPanel.getBoundingClientRect().width);
      }
    }

    showMobileWorkspaceView(mobileWorkspaceView);
  }

  window.addEventListener("resize", syncFileExplorerBreakpoint);

  function isMobileFileExplorer() {
    return window.matchMedia("(max-width: 1023px)").matches;
  }

  let mobileWorkspaceView = "editor";

  function showMobileWorkspaceView(view) {
    mobileWorkspaceView = view;
    const isMobile = isMobileFileExplorer();
    const showEditor = !isMobile || view === "editor";
    const showTerminal = !isMobile || view === "terminal";

    editorPanel.classList.toggle("mobile-pane-hidden", !showEditor);
    terminalPanel.classList.toggle("mobile-pane-hidden", !showTerminal);
    mobileEditorTab.setAttribute("aria-pressed", String(view === "editor"));
    mobileTerminalTab.setAttribute("aria-pressed", String(view === "terminal"));
    mobileEditorTab.classList.toggle("is-active", view === "editor");
    mobileTerminalTab.classList.toggle("is-active", view === "terminal");

    if (isMobile && showEditor) {
      window.requestAnimationFrame(() => editor.refresh());
    }
  }

  mobileEditorTab.addEventListener("click", () => {
    showMobileWorkspaceView("editor");
  });
  mobileTerminalTab.addEventListener("click", () => {
    showMobileWorkspaceView("terminal");
  });
  showMobileWorkspaceView("editor");

  function openFileExplorer() {
    if (!isMobileFileExplorer()) return;

    showMobileWorkspaceView("editor");
    fileExplorer.classList.remove("hidden");
    fileExplorerBackdrop.classList.remove("hidden");
    fileExplorer.setAttribute("role", "dialog");
    fileExplorer.setAttribute("aria-modal", "true");
    fileExplorerToggle.setAttribute("aria-expanded", "true");
    fileExplorerClose.focus();
  }

  function closeFileExplorer({ returnFocus = false } = {}) {
    if (!isMobileFileExplorer()) return;

    fileExplorer.classList.add("hidden");
    fileExplorerBackdrop.classList.add("hidden");
    fileExplorer.removeAttribute("role");
    fileExplorer.removeAttribute("aria-modal");
    fileExplorerToggle.setAttribute("aria-expanded", "false");

    if (returnFocus) fileExplorerToggle.focus();
  }

  fileExplorerToggle.addEventListener("click", openFileExplorer);
  fileExplorerClose.addEventListener("click", () =>
    closeFileExplorer({ returnFocus: true }),
  );
  // The explorer backdrop is intentionally not dismissible by tapping outside.
  // Users close the drawer with its explicit close button or the Escape key.

  document.addEventListener("keydown", (event) => {
    if (
      !isMobileFileExplorer() ||
      fileExplorer.classList.contains("hidden") ||
      fileModal.open ||
      deleteModal.open ||
      importProjectModal.open ||
      guideModal?.open
    ) {
      return;
    }

    if (event.key === "Escape") {
      closeFileExplorer({ returnFocus: true });
      return;
    }

    if (event.key !== "Tab") return;

    const focusable = Array.from(
      fileExplorer.querySelectorAll("button:not([disabled])"),
    );
    if (focusable.length === 0) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  function switchTab(targetTab) {
    if (vfs[targetTab] === undefined) return;

    if (activeTab === targetTab) {
      if (isMobileFileExplorer()) {
        closeFileExplorer();
        showMobileWorkspaceView("editor");
        editor.focus();
      }
      return;
    }

    vfs[activeTab] = editor.getValue();
    activeTab = targetTab;
    editor.setValue(vfs[activeTab]);
    renderTabs();
    scheduleAutosave();

    if (isMobileFileExplorer()) {
      closeFileExplorer();
      showMobileWorkspaceView("editor");
      editor.focus();
    } else {
      tabsContainer.querySelector(`[data-tab="${targetTab}"]`)?.focus();
    }
  }

  function openDeleteModal(filename) {
    if (vfs[filename] === undefined || filename === "main.py") return;
    fileToDelete = filename;

    const filenameLabel = document.createElement("strong");
    filenameLabel.className = "text-white bg-black px-1";
    filenameLabel.textContent = filename;

    deleteModalText.replaceChildren(
      document.createTextNode(
        translate("deletePrefix", {}, "Are you sure you want to delete "),
      ),
      document.createElement("br"),
      filenameLabel,
      document.createTextNode(translate("deleteSuffix", {}, "?")),
    );
    showDialog(deleteModal);
  }

  function closeDeleteModal({ restoreFocus = true } = {}) {
    closeDialog(deleteModal);
    const targetFilename = fileToDelete;
    fileToDelete = "";

    if (restoreFocus && isMobileFileExplorer()) {
      const focusTarget = targetFilename
        ? tabsContainer.querySelector(`[data-delete="${targetFilename}"]`)
        : null;
      (focusTarget || fileExplorerClose).focus();
    }
  }

  deleteCancel.addEventListener("click", () => closeDeleteModal());
  deleteModal.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeDeleteModal();
  });

  deleteConfirm.addEventListener("click", () => {
    if (fileToDelete && fileToDelete !== "main.py") {
      const previousActiveTab = activeTab;
      const nextWorkspace = deleteFile(
        getWorkspaceSnapshot(),
        fileToDelete,
        pythonFilePolicy,
      );
      applyWorkspaceSnapshot(nextWorkspace);

      if (activeTab !== previousActiveTab) editor.setValue(vfs[activeTab]);

      renderTabs();
      scheduleAutosave();
    }
    closeDialog(deleteModal);
    fileToDelete = "";

    const activeFileButton = tabsContainer.querySelector(
      `[data-tab="${activeTab}"]`,
    );
    (activeFileButton || fileExplorerClose).focus();
  });

  function openModal(mode, oldName = "") {
    modalMode = mode;
    fileToRename = oldName;
    modalError.textContent = "";
    modalError.classList.add("hidden");
    modalInput.removeAttribute("aria-invalid");

    if (mode === "add") {
      modalTitle.textContent = translate(
        "modalTitleAdd",
        {},
        "Create New File",
      );
      modalInput.value = "";
    } else {
      modalTitle.textContent = translate("modalTitleRename", {}, "Rename File");
      modalInput.value = oldName;
    }

    showDialog(fileModal);
    modalInput.focus();
  }

  function closeModal({ restoreFocus = true } = {}) {
    closeDialog(fileModal);
    modalInput.value = "";
    modalInput.removeAttribute("aria-invalid");
    modalError.textContent = "";
    modalError.classList.add("hidden");

    if (restoreFocus && isMobileFileExplorer()) {
      const focusTarget =
        modalMode === "add"
          ? addTabBtn
          : tabsContainer.querySelector(`[data-rename="${fileToRename}"]`);
      (focusTarget || fileExplorerClose).focus();
    }
  }

  fileModal.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeModal();
  });

  function showError(message) {
    modalInput.setAttribute("aria-invalid", "true");
    modalError.textContent = message;
    modalError.classList.remove("hidden");
  }

  function saveModal() {
    let name = modalInput.value.trim().toLowerCase();

    if (!name) {
      showError(
        translate(
          "fileNameRequiredError",
          {},
          "The file name cannot be empty.",
        ),
      );
      return;
    }

    name = name.replace(/\.py$/, "");

    if (!/^[a-z0-9_]+$/.test(name)) {
      showError(
        translate(
          "invalidFileNameError",
          {},
          "Use lowercase letters, numbers, and underscores (_).",
        ),
      );
      return;
    }

    if (reservedNames.includes(name)) {
      showError(
        translate(
          "reservedNameError",
          { name },
          "The name '{name}' conflicts with a Python standard library module.",
        ),
      );
      return;
    }

    name += ".py";

    if (modalMode === "rename" && name === fileToRename) {
      closeModal();
      return;
    }

    if (vfs[name] !== undefined) {
      showError(
        translate(
          "fileExistsError",
          { name },
          "A module named '{name}' already exists.",
        ),
      );
      return;
    }

    if (modalMode === "add") {
      const workspaceWithFile = addFile(
        getWorkspaceSnapshot(),
        name,
        translate(
          "moduleComment",
          { filename: name },
          "# Module: {filename}\n\n",
        ),
        pythonFilePolicy,
      );
      const nextWorkspace = setActiveFile(
        workspaceWithFile,
        name,
        pythonFilePolicy,
      );
      applyWorkspaceSnapshot(nextWorkspace);
      editor.setValue(vfs[activeTab]);
    } else {
      const previousActiveTab = activeTab;
      const currentWorkspace = getWorkspaceSnapshot();
      if (!Object.hasOwn(currentWorkspace.files, fileToRename)) {
        showError(
          translate(
            "moduleNotFoundError",
            {},
            "The module to rename could not be found.",
          ),
        );
        return;
      }

      const nextWorkspace = renameFile(
        currentWorkspace,
        fileToRename,
        name,
        pythonFilePolicy,
      );
      applyWorkspaceSnapshot(nextWorkspace);
      if (activeTab !== previousActiveTab) {
        editor.setValue(vfs[activeTab]);
      }
    }

    closeModal({ restoreFocus: false });
    renderTabs();
    scheduleAutosave();
    tabsContainer.querySelector(`[data-tab="${name}"]`)?.focus();
  }

  addTabBtn.addEventListener("click", () => openModal("add"));
  modalCancel.addEventListener("click", closeModal);
  modalSave.addEventListener("click", saveModal);
  modalInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      saveModal();
    }
  });
  modalInput.addEventListener("input", () => {
    modalInput.removeAttribute("aria-invalid");
    modalError.textContent = "";
    modalError.classList.add("hidden");
  });

  let pendingImportedProject = null;
  let pendingImportFilename = "";
  let importSaveInProgress = false;

  function setProjectTransferStatus(message, state = "success") {
    projectTransferStatus.textContent = message;
    projectTransferStatus.classList.remove(
      "hidden",
      "text-brand-danger",
      "text-brand-lime",
    );
    projectTransferStatus.classList.add(
      state === "error" ? "text-brand-danger" : "text-brand-lime",
    );
  }

  function formatProjectSize(bytes) {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  }

  function projectArchiveErrorMessage(error) {
    const code = error?.code;
    if (
      code === "archive_size_limit" ||
      code === "file_size_limit" ||
      code === "project_size_limit" ||
      code === "file_count_limit" ||
      code === "manifest_size_limit"
    ) {
      return translate(
        "importProjectSizeError",
        {},
        "The archive or project exceeds the allowed size limits.",
      );
    }

    if (
      code === "unsupported_compression" ||
      code === "unsupported_zip64" ||
      code === "unsupported_multidisk_archive" ||
      code === "unsupported_filename_encoding"
    ) {
      return translate(
        "importProjectUnsupportedError",
        {},
        "This ZIP format or compression method is not supported by this browser.",
      );
    }

    return translate(
      "importProjectInvalidError",
      {},
      "This ZIP is invalid, damaged, or is not a Python Playground project.",
    );
  }

  function openImportProjectError(filename, error) {
    pendingImportedProject = null;
    pendingImportFilename = "";
    importProjectSummary.textContent =
      filename || translate("importProjectTitle", {}, "Import Project");
    importProjectFileList.replaceChildren();
    importProjectFileList.classList.add("hidden");
    importProjectFeedback.textContent = projectArchiveErrorMessage(error);
    importProjectFeedback.classList.remove("hidden");
    importProjectConfirm.disabled = true;
    importProjectCancel.disabled = false;
    showDialog(importProjectModal);
    importProjectCancel.focus();
  }

  function openImportProjectPreview(filename, project) {
    pendingImportedProject = project;
    pendingImportFilename = filename;

    importProjectSummary.textContent = translate(
      "importProjectPreviewSummary",
      {
        filename,
        count: project.fileCount,
        size: formatProjectSize(project.totalBytes),
      },
      "{filename} · {count} Python files · {size}",
    );

    const list = document.createElement("ul");
    list.className = "space-y-1 font-mono text-xs text-neutral-300";
    for (const filenameEntry of Object.keys(project.files).sort()) {
      const item = document.createElement("li");
      item.className = "flex min-w-0 items-center gap-2";

      const bullet = document.createElement("span");
      bullet.className = "shrink-0 text-brand-lime";
      bullet.textContent = "›";

      const name = document.createElement("span");
      name.className = "truncate";
      name.textContent = filenameEntry;
      if (filenameEntry === project.activeFile) {
        name.classList.add("font-bold", "text-white");
      }

      item.append(bullet, name);
      list.appendChild(item);
    }

    importProjectFileList.replaceChildren(list);
    importProjectFileList.classList.remove("hidden");
    importProjectFeedback.textContent = "";
    importProjectFeedback.classList.add("hidden");
    importProjectConfirm.disabled = false;
    importProjectCancel.disabled = false;
    showDialog(importProjectModal);
    importProjectConfirm.focus();
  }

  function closeImportProjectModal({ returnFocus = true } = {}) {
    closeDialog(importProjectModal);
    pendingImportedProject = null;
    pendingImportFilename = "";
    importProjectConfirm.disabled = true;
    importProjectCancel.disabled = false;
    importProjectFileList.replaceChildren();
    importProjectFileList.classList.add("hidden");
    importProjectFeedback.textContent = "";
    importProjectFeedback.classList.add("hidden");
    if (returnFocus) importProjectBtn.focus();
  }

  exportProjectBtn.addEventListener("click", () => {
    try {
      vfs[activeTab] = editor.getValue();
      const archive = createProjectArchive(vfs, activeTab);
      const blob = new Blob([archive], { type: "application/zip" });
      const objectUrl = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      const timestamp = new Date()
        .toISOString()
        .replace(/[-:]/g, "")
        .replace(/\.\d{3}Z$/, "Z");

      link.href = objectUrl;
      link.download = `python-playground-${timestamp}.zip`;
      link.style.display = "none";
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => window.URL.revokeObjectURL(objectUrl), 1500);

      flushAutosave();
      setProjectTransferStatus(
        translate(
          "exportProjectSuccess",
          { filename: link.download },
          "Project exported: {filename}.",
        ),
      );
    } catch (error) {
      console.error("Python Playground: project export failed.", error);
      setProjectTransferStatus(
        translate(
          "exportProjectError",
          {},
          "The project could not be exported. Please try again.",
        ),
        "error",
      );
    }
  });

  importProjectBtn.addEventListener("click", () => {
    projectImportInput.value = "";
    projectImportInput.click();
  });

  projectImportInput.addEventListener("change", async () => {
    const selectedFile = projectImportInput.files?.[0];
    projectImportInput.value = "";
    if (!selectedFile) return;

    if (selectedFile.size > MAX_PROJECT_ARCHIVE_BYTES) {
      openImportProjectError(selectedFile.name, { code: "archive_size_limit" });
      return;
    }

    importProjectBtn.disabled = true;
    try {
      const archiveBytes = new Uint8Array(await selectedFile.arrayBuffer());
      const project = await readProjectArchive(archiveBytes);
      openImportProjectPreview(selectedFile.name, project);
    } catch (error) {
      console.error(
        "Python Playground: project import validation failed.",
        error,
      );
      openImportProjectError(selectedFile.name, error);
    } finally {
      importProjectBtn.disabled = false;
    }
  });

  importProjectCancel.addEventListener("click", () =>
    closeImportProjectModal(),
  );
  importProjectModal.addEventListener("cancel", (event) => {
    event.preventDefault();
    if (importSaveInProgress) return;
    closeImportProjectModal();
  });

  importProjectConfirm.addEventListener("click", async () => {
    if (!pendingImportedProject || importSaveInProgress) return;

    const project = pendingImportedProject;
    const importedFilename = pendingImportFilename;
    importSaveInProgress = true;
    importProjectConfirm.disabled = true;
    importProjectCancel.disabled = true;

    let saveResult;
    try {
      saveResult = await workspaceRepository.save({
        schemaVersion: 1,
        playgroundId: "python",
        files: project.files,
        activeFile: project.activeFile,
        updatedAt: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Python Playground: project storage failed.", error);
      saveResult = { status: "failed" };
    } finally {
      importSaveInProgress = false;
      importProjectCancel.disabled = false;
    }

    if (saveResult.status !== "saved") {
      setSaveStatus(saveResult.status === "blocked" ? "invalid" : saveResult.status);
      importProjectFeedback.textContent = translate(
        "importProjectStorageError",
        {},
        "The project could not be saved in browser storage. Your current workspace has not been changed.",
      );
      importProjectFeedback.classList.remove("hidden");
      importProjectConfirm.disabled = false;
      return;
    }

    applyWorkspaceSnapshot(project);

    suppressAutosave = true;
    editor.setValue(vfs[activeTab]);
    suppressAutosave = false;

    renderTabs();
    setSaveStatus("saved");
    closeImportProjectModal({ returnFocus: false });

    showMobileWorkspaceView("editor");
    tabsContainer.querySelector(`[data-tab="${activeTab}"]`)?.focus();
    setProjectTransferStatus(
      translate(
        "importProjectSuccess",
        {
          filename: importedFilename || "project.zip",
          count: project.fileCount,
        },
        "Project imported: {filename} ({count} files).",
      ),
    );
  });

  guideOpenBtn?.addEventListener("click", () => showDialog(guideModal));
  guideCloseBtn?.addEventListener("click", () => closeDialog(guideModal));

  // Keep the guide open on backdrop clicks; close it with the explicit button or Escape.

  function appendTerminalText(text) {
    const lastNode = outputTerminal.lastChild;
    if (lastNode && lastNode.nodeType === Node.TEXT_NODE) {
      lastNode.appendData(text);
    } else {
      outputTerminal.appendChild(document.createTextNode(text));
    }
  }

  function printToTerminal(value) {
    const text = String(value);
    const remaining = Math.max(0, MAX_TERMINAL_OUTPUT - terminalOutputLength);
    const acceptedText = text.slice(0, remaining);

    if (acceptedText) {
      appendTerminalText(acceptedText);
      terminalOutputLength += acceptedText.length;
    }

    if (acceptedText.length < text.length && !outputLimitShown) {
      outputLimitShown = true;
      appendTerminalText(
        translate(
          "outputLimitMessage",
          {},
          "\n[Output stopped after reaching the 100,000-character display limit.]\n",
        ),
      );
    }

    terminalContainer.scrollTop = terminalContainer.scrollHeight;
  }

  function resetTerminal() {
    outputTerminal.replaceChildren();
    terminalOutputLength = 0;
    outputLimitShown = false;
  }

  function skulptInput(promptText, { signal } = {}) {
    return new Promise((resolve, reject) => {
      printToTerminal(promptText);
      const inputEl = document.createElement("input");
      inputEl.type = "text";
      inputEl.className = "terminal-input";
      inputEl.setAttribute(
        "aria-label",
        promptText
          ? translate(
              "inputAriaLabel",
              { prompt: promptText },
              "Python input: {prompt}",
            )
          : translate("inputAriaDefault", {}, "Python input"),
      );
      inputEl.autocomplete = "off";

      const wrapper = document.createElement("span");
      wrapper.appendChild(inputEl);
      outputTerminal.appendChild(wrapper);

      const cleanup = () => {
        signal?.removeEventListener("abort", handleAbort);
        inputEl.removeEventListener("keydown", handleKeydown);
      };
      const handleAbort = () => {
        wrapper.remove();
        cleanup();
        reject(signal?.reason || new Error("Python execution cancelled."));
      };
      const handleKeydown = (event) => {
        if (event.key !== "Enter") return;
        event.preventDefault();
        const userInput = inputEl.value;
        wrapper.remove();
        cleanup();
        printToTerminal(`${userInput}\n`);
        resolve(userInput);
      };

      inputEl.addEventListener("keydown", handleKeydown);
      signal?.addEventListener("abort", handleAbort, { once: true });
      if (signal?.aborted) {
        handleAbort();
        return;
      }
      inputEl.focus();
    });
  }

  const runtimeAssetPromises = new Map();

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
        reject(new Error(`Unable to load runtime asset: ${asset.url}`));
      }, { once: true });
      document.head.appendChild(script);
    }).catch((error) => {
      runtimeAssetPromises.delete(asset.url);
      throw error;
    });

    runtimeAssetPromises.set(asset.url, promise);
    return promise;
  }

  async function ensurePythonRuntime() {
    if (pythonRuntime) return pythonRuntime;
    if (!runtimeLoadPromise) {
      runtimeLoadPromise = (async () => {
        await loadExternalScript(pythonPlaygroundRuntimeAssets.skulpt.script);
        if (!isSkulptRuntimeCompatible(window.Sk)) {
          throw new Error("The Skulpt runtime script did not initialize correctly.");
        }
        await loadExternalScript(pythonPlaygroundRuntimeAssets.skulpt.standardLibrary);
        if (!window.Sk.builtinFiles?.files) {
          throw new Error("The Skulpt standard library did not initialize correctly.");
        }

        pythonRuntime = createSkulptPythonRuntimeAdapter({
          Skulpt: window.Sk,
          getFiles: () => vfs,
          requestInput: skulptInput,
          translate,
          executionLimitMs: MAX_EXECUTION_MS,
          yieldIntervalMs: YIELD_INTERVAL_MS,
        });
        return pythonRuntime;
      })().catch((error) => {
        runtimeLoadPromise = null;
        throw error;
      });
    }
    return runtimeLoadPromise;
  }

  runBtn.addEventListener("click", async () => {
    if (executionInProgress || runBtn.disabled) return;
    if (isMobileFileExplorer()) showMobileWorkspaceView("terminal");
    vfs[activeTab] = editor.getValue();

    runBtn.disabled = true;
    runBtn.classList.add("opacity-75");
    runText.textContent = translate("loadingRuntimeButton", {}, "LOADING PYTHON");
    resetTerminal();

    try {
      await flushAutosave();
      const runtime = await ensurePythonRuntime();
      executionInProgress = true;
      runBtn.classList.add("hidden");
      stopBtn.hidden = false;
      stopBtn.disabled = false;
      stopText.textContent = translate("stopButton", {}, "STOP");
      stopBtn.focus();

      const result = await runtime.execute({
        source: vfs["main.py"],
        output: printToTerminal,
      });
      if (result.status === "error") {
        const errorMessage = result.message;
        if (outputLimitShown) {
          appendTerminalText(errorMessage);
          terminalContainer.scrollTop = terminalContainer.scrollHeight;
        } else {
          printToTerminal(errorMessage);
        }
      } else if (result.status === "cancelled") {
        printToTerminal(translate(
          "programCancelledMessage",
          {},
          "\n[PROGRAM STOPPED] Execution was stopped by the user.\n",
        ));
      } else if (result.status === "busy") {
        printToTerminal(translate(
          "programBusyMessage",
          {},
          "\n[PROGRAM BUSY] Another program is already running.\n",
        ));
      }
    } catch (error) {
      console.error("Python Playground: runtime initialization failed.", error);
      printToTerminal(`\n${translate(
        "runtimeLoadFailure",
        {},
        "The Python runtime could not be loaded. Check your connection and reload the page.",
      )}\n`);
    } finally {
      executionInProgress = false;
      runBtn.disabled = false;
      runBtn.classList.remove("opacity-75", "hidden");
      stopBtn.hidden = true;
      stopBtn.disabled = true;
      runText.textContent = translate("runButton", {}, "RUN");
      runBtn.focus();
    }
  });

  stopBtn.addEventListener("click", async () => {
    if (!executionInProgress || !pythonRuntime || stopBtn.disabled) return;
    stopBtn.disabled = true;
    stopText.textContent = translate("stoppingButton", {}, "STOPPING");
    await pythonRuntime.cancel();
  });

  renderTabs();
});
