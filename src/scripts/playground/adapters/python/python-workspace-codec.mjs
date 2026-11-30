import { createWorkspace } from "../../core/workspace-model.mjs";
import { pythonFilePolicy } from "./python-file-policy.mjs";

export const PYTHON_WORKSPACE_CODEC_VERSION = 1;
export const PYTHON_PLAYGROUND_STORAGE_KEY =
  "jurnal-it:python-playground:workspace:v1";

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function toInvalidResult(code = "invalid_workspace") {
  return { status: "invalid", code };
}

/**
 * Decode the existing Python localStorage payload into the generic workspace model.
 * The persisted v1 shape intentionally remains unchanged for backward compatibility.
 */
export function decodePythonWorkspace(serialized) {
  if (serialized === null) return { status: "empty" };
  if (typeof serialized !== "string") return toInvalidResult("invalid_payload");

  let payload;
  try {
    payload = JSON.parse(serialized);
  } catch {
    return toInvalidResult("invalid_json");
  }

  if (!isRecord(payload)) return toInvalidResult("invalid_payload");

  if (
    Number.isSafeInteger(payload.version) &&
    payload.version > PYTHON_WORKSPACE_CODEC_VERSION
  ) {
    return {
      status: "unsupported_version",
      version: payload.version,
    };
  }

  if (payload.version !== PYTHON_WORKSPACE_CODEC_VERSION) {
    return toInvalidResult("unsupported_or_invalid_version");
  }

  if (
    typeof payload.savedAt !== "string" ||
    Number.isNaN(Date.parse(payload.savedAt))
  ) {
    return toInvalidResult("invalid_saved_at");
  }

  try {
    // The legacy reader accepted any Date.parse()-compatible string. Normalize
    // the generic model timestamp while preserving the original legacy value.
    const normalizedUpdatedAt = new Date(payload.savedAt).toISOString();
    const workspace = createWorkspace(
      {
        schemaVersion: 1,
        playgroundId: "python",
        files: payload.files,
        activeFile: payload.activeFile,
        updatedAt: normalizedUpdatedAt,
      },
      pythonFilePolicy,
    );

    return {
      status: "restored",
      workspace,
      savedAt: payload.savedAt,
      legacyVersion: payload.version,
    };
  } catch (error) {
    return toInvalidResult(
      typeof error?.code === "string" ? error.code : "invalid_workspace",
    );
  }
}

/**
 * Encode a generic Python workspace into the unchanged legacy v1 localStorage shape.
 * `now` can be a Date or an ISO-like string to make writes deterministic in tests.
 */
export function encodePythonWorkspace(workspace, { now = new Date() } = {}) {
  const savedAt = now instanceof Date ? now.toISOString() : String(now);
  const validated = createWorkspace(
    {
      ...workspace,
      schemaVersion: workspace?.schemaVersion ?? 1,
      playgroundId: workspace?.playgroundId ?? "python",
      updatedAt: savedAt,
    },
    pythonFilePolicy,
  );

  return JSON.stringify({
    version: PYTHON_WORKSPACE_CODEC_VERSION,
    savedAt,
    activeFile: validated.activeFile,
    files: validated.files,
  });
}

export const pythonWorkspaceCodec = Object.freeze({
  version: PYTHON_WORKSPACE_CODEC_VERSION,
  decode: decodePythonWorkspace,
  encode: encodePythonWorkspace,
});
