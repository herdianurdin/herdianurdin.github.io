export const PYTHON_PLAYGROUND_STORAGE_KEY =
  "jurnal-it:python-playground:workspace:v1";

const WORKSPACE_VERSION = 1;
const PYTHON_FILENAME_PATTERN = /^[a-z0-9_]+\.py$/;

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isValidWorkspace(value) {
  if (!isRecord(value) || value.version !== WORKSPACE_VERSION) return false;
  if (!isRecord(value.files) || typeof value.activeFile !== "string") {
    return false;
  }
  if (typeof value.savedAt !== "string" || Number.isNaN(Date.parse(value.savedAt))) {
    return false;
  }

  const entries = Object.entries(value.files);
  if (!entries.some(([filename]) => filename === "main.py")) return false;
  if (!entries.every(([filename, contents]) =>
    PYTHON_FILENAME_PATTERN.test(filename) && typeof contents === "string"
  )) {
    return false;
  }

  return Object.hasOwn(value.files, value.activeFile);
}

/**
 * Read a saved Python workspace without deleting malformed or newer data.
 * The storage object is injected so this module can be tested outside a browser.
 */
export function readSavedWorkspace(
  storage,
  key = PYTHON_PLAYGROUND_STORAGE_KEY,
) {
  if (!storage || typeof storage.getItem !== "function") {
    return { status: "unavailable" };
  }

  let serialized;
  try {
    serialized = storage.getItem(key);
  } catch {
    return { status: "unavailable" };
  }

  if (serialized === null) return { status: "empty" };

  let workspace;
  try {
    workspace = JSON.parse(serialized);
  } catch {
    return { status: "invalid" };
  }

  if (!isValidWorkspace(workspace)) return { status: "invalid" };

  // Copy into a null-prototype object so filenames cannot affect object prototypes.
  const files = Object.create(null);
  for (const [filename, contents] of Object.entries(workspace.files)) {
    files[filename] = contents;
  }

  return {
    status: "restored",
    workspace: {
      version: WORKSPACE_VERSION,
      savedAt: workspace.savedAt,
      activeFile: workspace.activeFile,
      files,
    },
  };
}

/** Save source files and the active filename. Terminal output is intentionally excluded. */
export function writeSavedWorkspace(
  storage,
  files,
  activeFile,
  {
    key = PYTHON_PLAYGROUND_STORAGE_KEY,
    now = new Date(),
  } = {},
) {
  if (!storage || typeof storage.setItem !== "function") {
    return { status: "unavailable" };
  }

  const savedAt = now instanceof Date ? now.toISOString() : String(now);
  const safeFiles = Object.create(null);

  if (!isRecord(files)) return { status: "invalid" };
  for (const [filename, contents] of Object.entries(files)) {
    safeFiles[filename] = contents;
  }

  const workspace = {
    version: WORKSPACE_VERSION,
    savedAt,
    activeFile,
    files: safeFiles,
  };

  if (!isValidWorkspace(workspace)) return { status: "invalid" };

  try {
    storage.setItem(key, JSON.stringify(workspace));
    return { status: "saved", savedAt };
  } catch {
    // localStorage writes are atomic: a quota failure leaves the previous save intact.
    return { status: "failed" };
  }
}
