import {
  PYTHON_PLAYGROUND_STORAGE_KEY,
  decodePythonWorkspace,
  encodePythonWorkspace,
} from "./playground/adapters/python/python-workspace-codec.mjs";

export { PYTHON_PLAYGROUND_STORAGE_KEY };

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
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

  const decoded = decodePythonWorkspace(serialized);
  if (decoded.status !== "restored") return { status: "invalid" };

  const files = Object.create(null);
  for (const [filename, contents] of Object.entries(decoded.workspace.files)) {
    files[filename] = contents;
  }

  return {
    status: "restored",
    workspace: {
      version: decoded.legacyVersion,
      savedAt: decoded.savedAt,
      activeFile: decoded.workspace.activeFile,
      files,
    },
  };
}

/**
 * Save Python source files using the unchanged localStorage v1 format.
 * Existing malformed or unknown-version data is never silently overwritten.
 */
export function writeSavedWorkspace(
  storage,
  files,
  activeFile,
  {
    key = PYTHON_PLAYGROUND_STORAGE_KEY,
    now = new Date(),
  } = {},
) {
  if (
    !storage ||
    typeof storage.getItem !== "function" ||
    typeof storage.setItem !== "function"
  ) {
    return { status: "unavailable" };
  }

  let existing;
  try {
    existing = storage.getItem(key);
  } catch {
    return { status: "unavailable" };
  }

  if (existing !== null) {
    const current = decodePythonWorkspace(existing);
    if (current.status !== "restored") {
      return { status: "invalid" };
    }
  }

  if (!isRecord(files)) return { status: "invalid" };

  const savedAt = now instanceof Date ? now.toISOString() : String(now);
  let serialized;
  try {
    serialized = encodePythonWorkspace(
      {
        schemaVersion: 1,
        playgroundId: "python",
        files,
        activeFile,
        updatedAt: savedAt,
      },
      { now: savedAt },
    );
  } catch {
    return { status: "invalid" };
  }

  try {
    storage.setItem(key, serialized);
    return { status: "saved", savedAt };
  } catch {
    return { status: "failed" };
  }
}
