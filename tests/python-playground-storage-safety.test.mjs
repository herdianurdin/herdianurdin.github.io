import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import {
  PYTHON_PLAYGROUND_STORAGE_KEY,
  decodePythonWorkspace,
  encodePythonWorkspace,
  pythonWorkspaceCodec,
} from "../src/scripts/playground/adapters/python/python-workspace-codec.mjs";
import { createLocalStorageWorkspaceRepository } from "../src/scripts/playground/core/storage/local-storage-workspace-repository.mjs";
import {
  readSavedWorkspace,
  writeSavedWorkspace,
} from "../src/scripts/python-playground-storage.mjs";

const fixtureDirectory = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "fixtures",
  "playgrounds",
);
const workspaceFixture = JSON.parse(
  readFileSync(path.join(fixtureDirectory, "python-workspace-v1.json"), "utf8"),
);
const NOW = new Date("2026-11-30T00:10:00.000Z");
const GENERIC_WORKSPACE = {
  schemaVersion: 1,
  playgroundId: "python",
  files: {
    "main.py": "print('hello')\n",
    "helper.py": "message = 'hi'\n",
  },
  activeFile: "helper.py",
  updatedAt: "2026-11-30T00:00:00.000Z",
};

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
    removeItem() {
      value = null;
    },
    raw() {
      return value;
    },
  };
}

function makeRepository(storage, options = {}) {
  return createLocalStorageWorkspaceRepository({
    storage,
    key: PYTHON_PLAYGROUND_STORAGE_KEY,
    codec: pythonWorkspaceCodec,
    now: () => NOW,
    ...options,
  });
}

test("Python codec decodes and encodes the unchanged localStorage v1 contract", () => {
  const decoded = decodePythonWorkspace(JSON.stringify(workspaceFixture));

  assert.equal(decoded.status, "restored");
  assert.equal(decoded.workspace.playgroundId, "python");
  assert.equal(decoded.workspace.schemaVersion, 1);
  assert.equal(decoded.workspace.activeFile, "helper.py");
  assert.equal(decoded.workspace.updatedAt, workspaceFixture.savedAt);
  assert.equal(Object.getPrototypeOf(decoded.workspace.files), null);

  const serialized = encodePythonWorkspace(decoded.workspace, {
    now: workspaceFixture.savedAt,
  });
  const encoded = JSON.parse(serialized);

  assert.deepEqual(Object.keys(encoded), ["version", "savedAt", "activeFile", "files"]);
  assert.equal(encoded.version, 1);
  assert.equal(encoded.savedAt, workspaceFixture.savedAt);
  assert.equal(encoded.activeFile, workspaceFixture.activeFile);
  assert.deepEqual({ ...encoded.files }, workspaceFixture.files);
});

test("Python codec preserves legacy date strings accepted by the old reader", () => {
  const legacy = {
    version: 1,
    savedAt: "November 30, 2026 00:00:00 UTC",
    activeFile: "main.py",
    files: { "main.py": "print('legacy date')" },
  };

  const decoded = decodePythonWorkspace(JSON.stringify(legacy));
  assert.equal(decoded.status, "restored");
  assert.equal(decoded.savedAt, legacy.savedAt);
  assert.equal(decoded.workspace.updatedAt, new Date(legacy.savedAt).toISOString());
});

test("future versions and malformed payloads stay distinguishable and untouched", () => {
  const future = JSON.stringify({
    version: 2,
    savedAt: "2026-11-30T00:00:00.000Z",
    activeFile: "main.py",
    files: { "main.py": "print('future')" },
  });
  const malformed = "{not-json";

  assert.deepEqual(decodePythonWorkspace(future), {
    status: "unsupported_version",
    version: 2,
  });
  assert.equal(decodePythonWorkspace(malformed).status, "invalid");

  const futureStorage = createMemoryStorage(future);
  assert.equal(readSavedWorkspace(futureStorage).status, "invalid");
  assert.equal(futureStorage.raw(), future);
});

test("repository loads empty and restores a legacy v1 fixture", async () => {
  const emptyRepository = makeRepository(createMemoryStorage());
  assert.deepEqual(await emptyRepository.load(), { status: "empty" });

  const storage = createMemoryStorage(JSON.stringify(workspaceFixture));
  const repository = makeRepository(storage);
  const result = await repository.load();

  assert.equal(result.status, "restored");
  assert.equal(result.workspace.playgroundId, "python");
  assert.equal(result.workspace.activeFile, "helper.py");
  assert.deepEqual({ ...result.workspace.files }, workspaceFixture.files);
});

test("repository writes valid workspace in the legacy v1 shape", async () => {
  const storage = createMemoryStorage();
  const repository = makeRepository(storage);

  assert.deepEqual(await repository.save(GENERIC_WORKSPACE), { status: "saved" });
  const persisted = JSON.parse(storage.raw());

  assert.equal(persisted.version, 1);
  assert.equal(persisted.savedAt, NOW.toISOString());
  assert.equal(persisted.activeFile, "helper.py");
  assert.deepEqual({ ...persisted.files }, GENERIC_WORKSPACE.files);
  assert.equal((await repository.load()).status, "restored");
});

test("repository updates an existing valid v1 workspace", async () => {
  const storage = createMemoryStorage(JSON.stringify(workspaceFixture));
  const repository = makeRepository(storage);

  assert.deepEqual(await repository.save(GENERIC_WORKSPACE), { status: "saved" });
  const persisted = JSON.parse(storage.raw());
  assert.equal(persisted.activeFile, "helper.py");
  assert.equal(persisted.files["main.py"], "print('hello')\n");
  assert.equal(storage.writes.length, 1);
});

test("repository blocks overwriting malformed existing data", async () => {
  const malformed = "{broken-json";
  const storage = createMemoryStorage(malformed);
  const repository = makeRepository(storage);

  assert.deepEqual(await repository.save(GENERIC_WORKSPACE), {
    status: "blocked",
    reason: "invalid_existing_data",
  });
  assert.equal(storage.raw(), malformed);
  assert.equal(storage.writes.length, 0);
  assert.equal((await repository.load()).status, "invalid");
});

test("repository blocks overwriting a future version and reports its version", async () => {
  const future = JSON.stringify({
    version: 7,
    savedAt: "2026-11-30T00:00:00.000Z",
    activeFile: "main.py",
    files: { "main.py": "print('future')" },
  });
  const storage = createMemoryStorage(future);
  const repository = makeRepository(storage);

  assert.deepEqual(await repository.load(), {
    status: "unsupported_version",
    version: 7,
  });
  assert.deepEqual(await repository.save(GENERIC_WORKSPACE), {
    status: "blocked",
    reason: "unsupported_version",
    version: 7,
  });
  assert.equal(storage.raw(), future);
  assert.equal(storage.writes.length, 0);
});

test("explicit reset removes an unreadable payload before a subsequent save", async () => {
  const storage = createMemoryStorage("{broken-json");
  const repository = makeRepository(storage);

  assert.deepEqual(await repository.reset(), { status: "cleared" });
  assert.equal(storage.raw(), null);
  assert.deepEqual(await repository.save(GENERIC_WORKSPACE), { status: "saved" });
  assert.equal((await repository.load()).status, "restored");
});

test("repository reports storage access, write, and invalid candidate errors", async () => {
  const deniedRead = makeRepository({
    getItem() {
      throw new Error("SecurityError");
    },
    setItem() {
      assert.fail("must not write when preflight read fails");
    },
  });
  assert.deepEqual(await deniedRead.load(), { status: "unavailable" });
  assert.deepEqual(await deniedRead.save(GENERIC_WORKSPACE), { status: "unavailable" });

  const deniedWrite = makeRepository({
    getItem() {
      return null;
    },
    setItem() {
      throw new Error("QuotaExceededError");
    },
  });
  assert.deepEqual(await deniedWrite.save(GENERIC_WORKSPACE), { status: "failed" });

  const invalidCandidate = makeRepository(createMemoryStorage());
  assert.equal(
    (await invalidCandidate.save({ ...GENERIC_WORKSPACE, activeFile: "missing.py" })).status,
    "invalid",
  );
});

test("legacy read and write helpers keep their existing return shape", () => {
  const storage = createMemoryStorage();
  const files = {
    "main.py": "print('legacy round trip')\n",
    "helper.py": "message = 'saved'\n",
  };

  const written = writeSavedWorkspace(storage, files, "helper.py", { now: NOW });
  const restored = readSavedWorkspace(storage);

  assert.deepEqual(written, { status: "saved", savedAt: NOW.toISOString() });
  assert.equal(restored.status, "restored");
  assert.equal(restored.workspace.version, 1);
  assert.equal(restored.workspace.savedAt, NOW.toISOString());
  assert.equal(restored.workspace.activeFile, "helper.py");
  assert.deepEqual({ ...restored.workspace.files }, files);
});

test("legacy write helper no longer overwrites invalid or future saved data", () => {
  const future = JSON.stringify({
    version: 5,
    savedAt: "2026-11-30T00:00:00.000Z",
    activeFile: "main.py",
    files: { "main.py": "print('future')" },
  });
  const storage = createMemoryStorage(future);

  const result = writeSavedWorkspace(
    storage,
    { "main.py": "print('replacement')" },
    "main.py",
    { now: NOW },
  );

  assert.deepEqual(result, { status: "invalid" });
  assert.equal(storage.raw(), future);
  assert.equal(storage.writes.length, 0);

  const malformed = "{invalid";
  const malformedStorage = createMemoryStorage(malformed);
  const malformedResult = writeSavedWorkspace(
    malformedStorage,
    { "main.py": "print('replacement')" },
    "main.py",
    { now: NOW },
  );
  assert.deepEqual(malformedResult, { status: "invalid" });
  assert.equal(malformedStorage.raw(), malformed);
  assert.equal(malformedStorage.writes.length, 0);
});

test("legacy write helper still updates a valid v1 payload without changing its shape", () => {
  const storage = createMemoryStorage(JSON.stringify(workspaceFixture));
  const result = writeSavedWorkspace(
    storage,
    { "main.py": "print('updated')" },
    "main.py",
    { now: NOW },
  );

  assert.deepEqual(result, { status: "saved", savedAt: NOW.toISOString() });
  const saved = JSON.parse(storage.raw());
  assert.deepEqual(Object.keys(saved), ["version", "savedAt", "activeFile", "files"]);
  assert.equal(saved.version, 1);
  assert.equal(saved.files["main.py"], "print('updated')");
});
