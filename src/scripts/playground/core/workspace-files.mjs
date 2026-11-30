import {
  PlaygroundWorkspaceError,
  createWorkspace,
  validatePolicyPath,
} from "./workspace-model.mjs";

function getValidatedWorkspace(workspace, policy) {
  return createWorkspace(workspace, policy);
}

function assertFileExists(workspace, filePath) {
  if (typeof filePath !== "string" || !Object.hasOwn(workspace.files, filePath)) {
    throw new PlaygroundWorkspaceError("file_not_found", {
      path: filePath,
    });
  }
}

function assertFileContent(contents, filePath) {
  if (typeof contents !== "string") {
    throw new PlaygroundWorkspaceError("invalid_file_content", {
      path: filePath,
    });
  }
}

function assertCanRename(policy, filePath, workspace) {
  if (
    typeof policy?.canRename === "function" &&
    policy.canRename(filePath, workspace) !== true
  ) {
    throw new PlaygroundWorkspaceError("file_rename_not_allowed", {
      path: filePath,
    });
  }
}

function assertCanDelete(policy, filePath, workspace) {
  if (
    typeof policy?.canDelete === "function" &&
    policy.canDelete(filePath, workspace) !== true
  ) {
    throw new PlaygroundWorkspaceError("file_delete_not_allowed", {
      path: filePath,
    });
  }
}

function createNextWorkspace(workspace, files, activeFile, policy) {
  return createWorkspace(
    {
      schemaVersion: workspace.schemaVersion,
      playgroundId: workspace.playgroundId,
      files,
      activeFile,
      updatedAt: workspace.updatedAt,
    },
    policy,
  );
}

export function addFile(workspace, filePath, contents, policy) {
  const current = getValidatedWorkspace(workspace, policy);
  validatePolicyPath(filePath, policy, {
    operation: "add",
    workspace: current,
  });
  assertFileContent(contents, filePath);

  if (Object.hasOwn(current.files, filePath)) {
    throw new PlaygroundWorkspaceError("file_already_exists", {
      path: filePath,
    });
  }

  const files = Object.assign(Object.create(null), current.files);
  files[filePath] = contents;

  return createNextWorkspace(current, files, current.activeFile, policy);
}

export function updateFile(workspace, filePath, contents, policy) {
  const current = getValidatedWorkspace(workspace, policy);
  assertFileExists(current, filePath);
  validatePolicyPath(filePath, policy, {
    operation: "update",
    workspace: current,
  });
  assertFileContent(contents, filePath);

  const files = Object.assign(Object.create(null), current.files);
  files[filePath] = contents;

  return createNextWorkspace(current, files, current.activeFile, policy);
}

export function renameFile(workspace, fromPath, toPath, policy) {
  const current = getValidatedWorkspace(workspace, policy);
  assertFileExists(current, fromPath);

  if (fromPath === toPath) return current;

  assertCanRename(policy, fromPath, current);
  validatePolicyPath(toPath, policy, {
    operation: "rename",
    fromPath,
    workspace: current,
  });

  if (Object.hasOwn(current.files, toPath)) {
    throw new PlaygroundWorkspaceError("file_already_exists", {
      path: toPath,
    });
  }

  const files = Object.assign(Object.create(null), current.files);
  const contents = files[fromPath];
  delete files[fromPath];
  files[toPath] = contents;

  const activeFile =
    current.activeFile === fromPath ? toPath : current.activeFile;

  return createNextWorkspace(current, files, activeFile, policy);
}

export function deleteFile(workspace, filePath, policy) {
  const current = getValidatedWorkspace(workspace, policy);
  assertFileExists(current, filePath);
  assertCanDelete(policy, filePath, current);

  const files = Object.assign(Object.create(null), current.files);
  delete files[filePath];

  const remainingPaths = Object.keys(files);
  if (remainingPaths.length === 0) {
    throw new PlaygroundWorkspaceError("workspace_empty");
  }

  let activeFile = current.activeFile;
  if (activeFile === filePath) {
    const preferredFallback =
      typeof policy?.getFallbackActiveFile === "function"
        ? policy.getFallbackActiveFile(files, current, filePath)
        : null;

    activeFile =
      typeof preferredFallback === "string" &&
      Object.hasOwn(files, preferredFallback)
        ? preferredFallback
        : remainingPaths[0];
  }

  return createNextWorkspace(current, files, activeFile, policy);
}

export function setActiveFile(workspace, filePath, policy) {
  const current = getValidatedWorkspace(workspace, policy);
  assertFileExists(current, filePath);

  return createNextWorkspace(
    current,
    Object.assign(Object.create(null), current.files),
    filePath,
    policy,
  );
}

export function replaceWorkspace(currentWorkspace, candidateWorkspace, policy) {
  const current = getValidatedWorkspace(currentWorkspace, policy);
  const candidate = getValidatedWorkspace(candidateWorkspace, policy);

  if (candidate.playgroundId !== current.playgroundId) {
    throw new PlaygroundWorkspaceError("playground_mismatch", {
      current: current.playgroundId,
      candidate: candidate.playgroundId,
    });
  }

  return candidate;
}
