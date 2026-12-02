import assert from "node:assert/strict";
import test from "node:test";

import {
  MAX_WORKSPACE_PATH_LENGTH,
  MAX_WORKSPACE_PATH_SEGMENTS,
  PlaygroundWorkspaceError,
  createWorkspace,
} from "../src/scripts/playground/core/workspace-model.mjs";
import {
  addFile,
  deleteFile,
  renameFile,
  replaceWorkspace,
  setActiveFile,
  updateFile,
} from "../src/scripts/playground/core/workspace-files.mjs";
import { pythonFilePolicy } from "../src/scripts/playground/adapters/python/python-file-policy.mjs";

const UPDATED_AT = "2026-11-30T00:00:00.000Z";

function makeWorkspace({
  playgroundId = "web",
  files = {
    "index.html": "<h1>Hello</h1>",
    "styles/main.css": "h1 { color: red; }",
  },
  activeFile = "index.html",
  policy,
} = {}) {
  return createWorkspace(
    {
      playgroundId,
      files,
      activeFile,
      updatedAt: UPDATED_AT,
    },
    policy,
  );
}

function assertErrorCode(callback, expectedCode) {
  assert.throws(
    callback,
    (error) =>
      error instanceof PlaygroundWorkspaceError &&
      error.code === expectedCode,
    `expected PlaygroundWorkspaceError with code "${expectedCode}"`,
  );
}

test("creates a detached generic workspace and allows nested POSIX paths", () => {
  const sourceFiles = {
    "index.html": "<main>Hello</main>",
    "styles/main.css": "main { display: block; }",
    "scripts/app.js": "console.log('ready');",
  };

  const workspace = makeWorkspace({
    files: sourceFiles,
    activeFile: "scripts/app.js",
  });

  assert.equal(workspace.schemaVersion, 1);
  assert.equal(workspace.playgroundId, "web");
  assert.equal(workspace.activeFile, "scripts/app.js");
  assert.equal(workspace.updatedAt, UPDATED_AT);
  assert.deepEqual({ ...workspace.files }, sourceFiles);
  assert.equal(Object.getPrototypeOf(workspace.files), null);

  workspace.files["index.html"] = "changed";
  assert.equal(sourceFiles["index.html"], "<main>Hello</main>");
});

test("copies special property names into a null-prototype file map safely", () => {
  const sourceFiles = JSON.parse(
    '{"index.html":"<h1>Safe</h1>","__proto__":"not a prototype"}',
  );
  const workspace = makeWorkspace({
    files: sourceFiles,
    activeFile: "index.html",
  });

  assert.equal(Object.getPrototypeOf(workspace.files), null);
  assert.equal(Object.hasOwn(workspace.files, "__proto__"), true);
  assert.equal(workspace.files["__proto__"], "not a prototype");
});

test("enforces optional adapter file-count and UTF-8 size limits", () => {
  const policy = {
    limits: {
      maxFiles: 2,
      maxFileBytes: 9,
      maxTotalBytes: 12,
    },
  };

  assert.equal(
    makeWorkspace({
      files: { "main.sql": "select 1;" },
      activeFile: "main.sql",
      policy,
    }).files["main.sql"],
    "select 1;",
  );

  assertErrorCode(
    () => makeWorkspace({
      files: {
        "main.sql": "select 1;",
        "query.sql": "select 2;",
        "extra.sql": "select 3;",
      },
      activeFile: "main.sql",
      policy,
    }),
    "file_count_limit",
  );

  assertErrorCode(
    () => makeWorkspace({
      files: { "main.sql": "1234567890" },
      activeFile: "main.sql",
      policy,
    }),
    "file_size_limit",
  );

  assertErrorCode(
    () => makeWorkspace({
      files: {
        "main.sql": "123456789",
        "query.sql": "12345",
      },
      activeFile: "main.sql",
      policy,
    }),
    "project_size_limit",
  );

  // Emoji occupies four UTF-8 bytes, not one JavaScript character.
  assertErrorCode(
    () => makeWorkspace({
      files: { "main.sql": "🚀🚀" },
      activeFile: "main.sql",
      policy: { limits: { maxFileBytes: 7 } },
    }),
    "file_size_limit",
  );
});

test("rejects malformed adapter limit declarations", () => {
  for (const limits of [
    null,
    [],
    { maxFiles: 0 },
    { maxFileBytes: -1 },
    { maxTotalBytes: 1.5 },
  ]) {
    assertErrorCode(
      () => makeWorkspace({
        files: { "main.sql": "select 1;" },
        activeFile: "main.sql",
        policy: { limits },
      }),
      "invalid_file_policy_limits",
    );
  }
});

test("does not validate a workspace with a mismatched adapter policy", () => {
  assertErrorCode(
    () => makeWorkspace({
      playgroundId: "web",
      files: { "main.py": "print('not web')" },
      activeFile: "main.py",
      policy: pythonFilePolicy,
    }),
    "playground_mismatch",
  );
});

test("rejects unsupported schema versions and invalid workspace metadata", () => {
  assertErrorCode(
    () => createWorkspace({
      schemaVersion: 2,
      playgroundId: "web",
      files: { "index.html": "" },
      activeFile: "index.html",
      updatedAt: UPDATED_AT,
    }),
    "unsupported_workspace_version",
  );

  assertErrorCode(
    () => makeWorkspace({ playgroundId: "Web Playground" }),
    "invalid_playground_id",
  );

  assertErrorCode(
    () => makeWorkspace({ activeFile: "missing.html" }),
    "invalid_active_file",
  );

  assertErrorCode(
    () => createWorkspace({
      playgroundId: "web",
      files: { "index.html": "" },
      activeFile: "index.html",
      updatedAt: "not-a-date",
    }),
    "invalid_updated_at",
  );

  assertErrorCode(
    () => createWorkspace({
      playgroundId: "web",
      files: { "index.html": "" },
      activeFile: "index.html",
      updatedAt: "2026",
    }),
    "invalid_updated_at",
  );
});

test("rejects absolute, traversal, non-normalized, and unsafe relative paths", () => {
  const invalidPaths = [
    ["", "invalid_path"],
    ["/root.js", "absolute_path"],
    ["../outside.js", "path_traversal"],
    ["src/../outside.js", "path_traversal"],
    ["./index.html", "invalid_path_segment"],
    ["src//app.js", "invalid_path_segment"],
    ["C:/project/main.js", "drive_prefix"],
    ["C:\\project\\main.js", "drive_prefix"],
    ["src\\app.js", "invalid_path_separator"],
    ["src/app\u0000.js", "invalid_path_character"],
    ["src/app\n.js", "invalid_path_character"],
    ["a".repeat(MAX_WORKSPACE_PATH_LENGTH + 1), "path_too_long"],
    [
      Array.from({ length: MAX_WORKSPACE_PATH_SEGMENTS + 1 }, (_, index) => `d${index}`).join("/") + "/file.js",
      "path_too_deep",
    ],
  ];

  for (const [filePath, code] of invalidPaths) {
    assertErrorCode(
      () => makeWorkspace({
        files: { [filePath]: "source" },
        activeFile: filePath,
      }),
      code,
    );
  }
});

test("validates file operations and leaves prior workspace snapshots unchanged", () => {
  const original = makeWorkspace();
  const added = addFile(original, "scripts/app.js", "console.log('new');");
  const updated = updateFile(added, "scripts/app.js", "console.log('updated');");

  assert.equal(Object.hasOwn(original.files, "scripts/app.js"), false);
  assert.equal(added.files["scripts/app.js"], "console.log('new');");
  assert.equal(updated.files["scripts/app.js"], "console.log('updated');");
  assert.equal(updated.updatedAt, original.updatedAt);

  assertErrorCode(
    () => addFile(original, "index.html", "duplicate"),
    "file_already_exists",
  );
  assertErrorCode(
    () => addFile(original, "../outside.js", "unsafe"),
    "path_traversal",
  );
  assertErrorCode(
    () => updateFile(original, "missing.js", "no file"),
    "file_not_found",
  );
  assertErrorCode(
    () => addFile(original, "scripts/invalid.js", null),
    "invalid_file_content",
  );
});

test("renames files, moves the active selection, and preserves the old snapshot", () => {
  const original = makeWorkspace();
  const renamed = renameFile(
    original,
    "styles/main.css",
    "styles/theme.css",
  );

  assert.equal(Object.hasOwn(renamed.files, "styles/main.css"), false);
  assert.equal(renamed.files["styles/theme.css"], original.files["styles/main.css"]);
  assert.equal(Object.hasOwn(original.files, "styles/main.css"), true);
  assert.equal(renamed.activeFile, "index.html");

  const activeRenamed = renameFile(
    renamed,
    "index.html",
    "pages/home.html",
  );
  assert.equal(activeRenamed.activeFile, "pages/home.html");

  assertErrorCode(
    () => renameFile(original, "index.html", "styles/main.css"),
    "file_already_exists",
  );
  assertErrorCode(
    () => renameFile(original, "missing.html", "new.html"),
    "file_not_found",
  );
});

test("deleting the active file chooses a valid fallback and cannot empty a workspace", () => {
  const original = makeWorkspace();
  const deleted = deleteFile(original, "index.html");

  assert.equal(deleted.activeFile, "styles/main.css");
  assert.equal(Object.hasOwn(deleted.files, "index.html"), false);
  assert.equal(Object.hasOwn(original.files, "index.html"), true);

  assertErrorCode(
    () => deleteFile(
      makeWorkspace({
        files: { "only.sql": "select 1;" },
        activeFile: "only.sql",
      }),
      "only.sql",
    ),
    "workspace_empty",
  );
});

test("selects only existing files and validates whole-workspace replacement", () => {
  const original = makeWorkspace();
  const selected = setActiveFile(original, "styles/main.css");

  assert.equal(selected.activeFile, "styles/main.css");
  assertErrorCode(
    () => setActiveFile(original, "missing.js"),
    "file_not_found",
  );

  const replacement = replaceWorkspace(
    original,
    makeWorkspace({
      files: {
        "index.html": "<h1>Replacement</h1>",
        "scripts/main.js": "document.body.textContent = 'new';",
      },
      activeFile: "scripts/main.js",
    }),
  );
  assert.equal(replacement.activeFile, "scripts/main.js");
  assert.equal(replacement.files["index.html"], "<h1>Replacement</h1>");
  assert.equal(original.files["index.html"], "<h1>Hello</h1>");

  assertErrorCode(
    () => replaceWorkspace(
      original,
      makeWorkspace({
        playgroundId: "sql",
        files: { "main.sql": "select 1;" },
        activeFile: "main.sql",
      }),
    ),
    "playground_mismatch",
  );
});

test("Python policy supplies an entry file and requires main.py in every workspace", () => {
  const initialFiles = pythonFilePolicy.getInitialFiles({
    starterCode: "print('ready')",
  });
  initialFiles["helper.py"] = "message = 'hello'";

  const workspace = makeWorkspace({
    playgroundId: "python",
    files: initialFiles,
    activeFile: pythonFilePolicy.getInitialActiveFile(initialFiles),
    policy: pythonFilePolicy,
  });

  assert.equal(workspace.activeFile, "main.py");
  assert.equal(workspace.files["main.py"], "print('ready')");
  assertErrorCode(
    () => makeWorkspace({
      playgroundId: "python",
      files: { "helper.py": "message = 'hello'" },
      activeFile: "helper.py",
      policy: pythonFilePolicy,
    }),
    "missing_entry_file",
  );
});

test("Python policy accepts root .py modules and rejects unsafe or reserved names", () => {
  assert.deepEqual(pythonFilePolicy.validatePath("main.py"), { valid: true });
  assert.deepEqual(pythonFilePolicy.validatePath("helper_2.py"), { valid: true });
  assert.equal(
    pythonFilePolicy.validatePath("styles/helper.py").code,
    "invalid_python_filename",
  );
  assert.equal(
    pythonFilePolicy.validatePath("helper.js").code,
    "invalid_python_filename",
  );
  assert.equal(
    pythonFilePolicy.validatePath("os.py").code,
    "reserved_python_module_name",
  );
  assert.equal(
    pythonFilePolicy.validatePath("math.py").code,
    "reserved_python_module_name",
  );
});

test("Python policy protects main.py and returns it as the active-file fallback", () => {
  const workspace = makeWorkspace({
    playgroundId: "python",
    files: {
      "main.py": "print('main')",
      "helper.py": "message = 'helper'",
    },
    activeFile: "helper.py",
    policy: pythonFilePolicy,
  });

  assertErrorCode(
    () => renameFile(workspace, "main.py", "entry.py", pythonFilePolicy),
    "file_rename_not_allowed",
  );
  assertErrorCode(
    () => deleteFile(workspace, "main.py", pythonFilePolicy),
    "file_delete_not_allowed",
  );

  const deleted = deleteFile(workspace, "helper.py", pythonFilePolicy);
  assert.equal(deleted.activeFile, "main.py");

  assertErrorCode(
    () => addFile(workspace, "math.py", "pi = 3.14", pythonFilePolicy),
    "reserved_python_module_name",
  );
  assertErrorCode(
    () => addFile(workspace, "main.py", "print('replacement')", pythonFilePolicy),
    "reserved_python_module_name",
  );
  assertErrorCode(
    () => renameFile(workspace, "helper.py", "main.py", pythonFilePolicy),
    "reserved_python_module_name",
  );
  assert.deepEqual(pythonFilePolicy.validatePath("main.py"), { valid: true });
  assert.equal(
    pythonFilePolicy.validatePath("main.py", { operation: "add" }).code,
    "reserved_python_module_name",
  );
  assert.equal(
    pythonFilePolicy.validatePath("main.py", { operation: "rename" }).code,
    "reserved_python_module_name",
  );
  assertErrorCode(
    () => addFile(workspace, "folder/helper.py", "", pythonFilePolicy),
    "invalid_python_filename",
  );
});
