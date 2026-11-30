export const WORKSPACE_SCHEMA_VERSION = 1;
export const MAX_WORKSPACE_PATH_LENGTH = 512;
export const MAX_WORKSPACE_PATH_SEGMENTS = 16;

const PLAYGROUND_ID_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_TIMESTAMP_PATTERN = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:\d{2})$/;
const CONTROL_CHARACTER_PATTERN = /[\u0000-\u001f\u007f]/;

export class PlaygroundWorkspaceError extends Error {
  constructor(code, details = {}) {
    super(code);
    this.name = "PlaygroundWorkspaceError";
    this.code = code;
    this.details = Object.freeze({ ...details });
  }
}

function isRecord(value) {
  if (value === null || typeof value !== "object" || Array.isArray(value)) {
    return false;
  }

  const prototype = Object.getPrototypeOf(value);
  return prototype === Object.prototype || prototype === null;
}

/**
 * Validate a normalized POSIX-style relative path.
 * This function intentionally rejects backslashes instead of rewriting them.
 */
export function validateWorkspacePath(filePath) {
  if (typeof filePath !== "string" || filePath.length === 0) {
    throw new PlaygroundWorkspaceError("invalid_path");
  }

  if (filePath.length > MAX_WORKSPACE_PATH_LENGTH) {
    throw new PlaygroundWorkspaceError("path_too_long", {
      maxLength: MAX_WORKSPACE_PATH_LENGTH,
    });
  }

  if (CONTROL_CHARACTER_PATTERN.test(filePath)) {
    throw new PlaygroundWorkspaceError("invalid_path_character");
  }

  if (filePath.startsWith("/") || filePath.startsWith("\\")) {
    throw new PlaygroundWorkspaceError("absolute_path");
  }

  if (/^[a-zA-Z]:/.test(filePath)) {
    throw new PlaygroundWorkspaceError("drive_prefix");
  }

  if (filePath.includes("\\")) {
    throw new PlaygroundWorkspaceError("invalid_path_separator");
  }

  const segments = filePath.split("/");

  if (segments.length > MAX_WORKSPACE_PATH_SEGMENTS) {
    throw new PlaygroundWorkspaceError("path_too_deep", {
      maxSegments: MAX_WORKSPACE_PATH_SEGMENTS,
    });
  }

  if (segments.some((segment) => segment === "" || segment === ".")) {
    throw new PlaygroundWorkspaceError("invalid_path_segment");
  }

  if (segments.some((segment) => segment === "..")) {
    throw new PlaygroundWorkspaceError("path_traversal");
  }

  return filePath;
}

export function validatePolicyPath(filePath, policy, context = {}) {
  validateWorkspacePath(filePath);

  if (typeof policy?.validatePath !== "function") return filePath;

  const result = policy.validatePath(filePath, context);
  if (result?.valid !== true) {
    throw new PlaygroundWorkspaceError(
      typeof result?.code === "string" && result.code
        ? result.code
        : "file_policy_rejected",
      {
        path: filePath,
        operation: context.operation,
        messageKey: result?.messageKey,
      },
    );
  }

  return filePath;
}

function validatePolicyLimits(files, policy) {
  const limits = policy?.limits;
  if (limits === undefined) return;

  if (!isRecord(limits)) {
    throw new PlaygroundWorkspaceError("invalid_file_policy_limits");
  }

  for (const name of ["maxFiles", "maxFileBytes", "maxTotalBytes"]) {
    if (limits[name] === undefined) continue;

    const minimum = name === "maxFiles" ? 1 : 0;
    if (!Number.isSafeInteger(limits[name]) || limits[name] < minimum) {
      throw new PlaygroundWorkspaceError("invalid_file_policy_limits", {
        limit: name,
      });
    }
  }

  const entries = Object.entries(files);
  if (limits.maxFiles !== undefined && entries.length > limits.maxFiles) {
    throw new PlaygroundWorkspaceError("file_count_limit", {
      actual: entries.length,
      maxFiles: limits.maxFiles,
    });
  }

  if (limits.maxFileBytes === undefined && limits.maxTotalBytes === undefined) {
    return;
  }

  const encoder = new TextEncoder();
  let totalBytes = 0;

  for (const [filePath, contents] of entries) {
    const fileBytes = encoder.encode(contents).byteLength;

    if (limits.maxFileBytes !== undefined && fileBytes > limits.maxFileBytes) {
      throw new PlaygroundWorkspaceError("file_size_limit", {
        path: filePath,
        actualBytes: fileBytes,
        maxFileBytes: limits.maxFileBytes,
      });
    }

    totalBytes += fileBytes;
    if (limits.maxTotalBytes !== undefined && totalBytes > limits.maxTotalBytes) {
      throw new PlaygroundWorkspaceError("project_size_limit", {
        actualBytes: totalBytes,
        maxTotalBytes: limits.maxTotalBytes,
      });
    }
  }
}

/**
 * Create a validated, detached workspace snapshot.
 * Callers provide updatedAt so this function remains deterministic and pure.
 */
export function createWorkspace(config, policy) {
  if (!isRecord(config)) {
    throw new PlaygroundWorkspaceError("invalid_workspace");
  }

  if (
    config.schemaVersion !== undefined &&
    config.schemaVersion !== WORKSPACE_SCHEMA_VERSION
  ) {
    throw new PlaygroundWorkspaceError("unsupported_workspace_version", {
      schemaVersion: config.schemaVersion,
    });
  }

  const { playgroundId, files, activeFile, updatedAt } = config;

  if (
    typeof playgroundId !== "string" ||
    !PLAYGROUND_ID_PATTERN.test(playgroundId)
  ) {
    throw new PlaygroundWorkspaceError("invalid_playground_id");
  }

  if (typeof policy?.id === "string" && policy.id !== playgroundId) {
    throw new PlaygroundWorkspaceError("playground_mismatch", {
      workspace: playgroundId,
      policy: policy.id,
    });
  }

  if (!isRecord(files)) {
    throw new PlaygroundWorkspaceError("invalid_files");
  }

  const entries = Object.entries(files);
  if (entries.length === 0) {
    throw new PlaygroundWorkspaceError("workspace_empty");
  }

  const safeFiles = Object.create(null);

  for (const [filePath, contents] of entries) {
    validateWorkspacePath(filePath);

    if (typeof contents !== "string") {
      throw new PlaygroundWorkspaceError("invalid_file_content", {
        path: filePath,
      });
    }

    safeFiles[filePath] = contents;
  }

  if (typeof activeFile !== "string" || !Object.hasOwn(safeFiles, activeFile)) {
    throw new PlaygroundWorkspaceError("invalid_active_file", {
      activeFile,
    });
  }

  if (
    typeof updatedAt !== "string" ||
    !ISO_TIMESTAMP_PATTERN.test(updatedAt) ||
    Number.isNaN(Date.parse(updatedAt))
  ) {
    throw new PlaygroundWorkspaceError("invalid_updated_at");
  }

  const candidate = {
    schemaVersion: WORKSPACE_SCHEMA_VERSION,
    playgroundId,
    files: safeFiles,
    activeFile,
    updatedAt,
  };

  for (const filePath of Object.keys(safeFiles)) {
    validatePolicyPath(filePath, policy, {
      operation: "restore",
      playgroundId,
      workspace: candidate,
    });
  }

  validatePolicyLimits(safeFiles, policy);

  if (typeof policy?.validateWorkspace === "function") {
    const result = policy.validateWorkspace(safeFiles, activeFile, candidate);
    if (result?.valid !== true) {
      throw new PlaygroundWorkspaceError(
        typeof result?.code === "string" && result.code
          ? result.code
          : "workspace_policy_rejected",
        { messageKey: result?.messageKey },
      );
    }
  }

  return candidate;
}
