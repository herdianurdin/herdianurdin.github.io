import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { pythonWorkspaceCodec } from "../src/scripts/playground/adapters/python/python-workspace-codec.mjs";
import { createLocalStorageWorkspaceRepository } from "../src/scripts/playground/core/storage/local-storage-workspace-repository.mjs";
import { readProjectArchive } from "../src/scripts/python-playground-archive.mjs";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const fixtureArchivePath = path.join(
  projectRoot,
  "tests",
  "fixtures",
  "playgrounds",
  "python-project-v1.zip",
);
const STORAGE_KEY = "jurnal-it:python-playground:workspace:v1";
const FIXED_TIME = "2026-11-30T00:00:00.000Z";

function createMemoryStorage(initialValue = null) {
  let value = initialValue;
  const writes = [];

  return {
    writes,
    getItem() {
      return value;
    },
    setItem(_key, nextValue) {
      writes.push(String(nextValue));
      value = String(nextValue);
    },
    raw() {
      return value;
    },
  };
}

function createWorkspaceRepository(storage) {
  return createLocalStorageWorkspaceRepository({
    storage,
    key: STORAGE_KEY,
    codec: pythonWorkspaceCodec,
    now: () => new Date(FIXED_TIME),
  });
}

async function readFixtureProject() {
  const archive = new Uint8Array(readFileSync(fixtureArchivePath));
  return readProjectArchive(archive);
}

test("persists a validated ZIP project through the generic repository in the unchanged v1 format", async () => {
  const project = await readFixtureProject();
  const storage = createMemoryStorage();
  const repository = createWorkspaceRepository(storage);

  const saved = await repository.save({
    schemaVersion: 1,
    playgroundId: "python",
    files: project.files,
    activeFile: project.activeFile,
    updatedAt: FIXED_TIME,
  });

  assert.deepEqual(saved, { status: "saved" });
  const persisted = JSON.parse(storage.raw());
  assert.deepEqual(Object.keys(persisted), [
    "version",
    "savedAt",
    "activeFile",
    "files",
  ]);
  assert.equal(persisted.version, 1);
  assert.equal(persisted.savedAt, FIXED_TIME);
  assert.equal(persisted.activeFile, project.activeFile);
  assert.deepEqual({ ...persisted.files }, { ...project.files });

  const restored = await repository.load();
  assert.equal(restored.status, "restored");
  assert.equal(restored.workspace.activeFile, project.activeFile);
  assert.deepEqual({ ...restored.workspace.files }, { ...project.files });
});

test("a ZIP project cannot overwrite malformed or future-version local data", async () => {
  const project = await readFixtureProject();
  const candidate = {
    schemaVersion: 1,
    playgroundId: "python",
    files: project.files,
    activeFile: project.activeFile,
    updatedAt: FIXED_TIME,
  };
  const future = JSON.stringify({
    version: 2,
    savedAt: FIXED_TIME,
    activeFile: "main.py",
    files: { "main.py": "print('future data')" },
  });

  for (const existing of ["{not-json", future]) {
    const storage = createMemoryStorage(existing);
    const repository = createWorkspaceRepository(storage);
    const result = await repository.save(candidate);

    assert.equal(result.status, "blocked");
    assert.equal(storage.raw(), existing);
    assert.equal(storage.writes.length, 0);
  }
});

test("confirmed ZIP imports persist before replacing the active runtime workspace", () => {
  const runtime = readFileSync(
    path.join(projectRoot, "src", "scripts", "python-playground.js"),
    "utf8",
  );
  const handlerMatch = runtime.match(
    /importProjectConfirm\.addEventListener\("click", async \(\) => \{([\s\S]*?)\n  \}\);/,
  );

  assert.ok(handlerMatch, "import confirmation must use an async handler");
  const handler = handlerMatch[1];
  const savePosition = handler.indexOf("await workspaceRepository.save({");
  const failureCheckPosition = handler.indexOf(
    'if (saveResult.status !== "saved")',
    savePosition,
  );
  const failureReturnPosition = handler.indexOf("return;", failureCheckPosition);
  const applyPosition = handler.indexOf("applyWorkspaceSnapshot(project)", failureCheckPosition);

  assert.ok(savePosition >= 0, "import must persist through the workspace repository");
  assert.ok(failureCheckPosition > savePosition, "import must check the repository result");
  assert.ok(
    failureReturnPosition > failureCheckPosition && failureReturnPosition < applyPosition,
    "a failed save must return before workspace mutation",
  );
  assert.ok(applyPosition > failureReturnPosition, "workspace mutation must follow a successful save");
  assert.doesNotMatch(runtime, /\bwriteSavedWorkspace\b/);
});
