import test from "node:test";
import assert from "node:assert/strict";
import {
  PYTHON_PLAYGROUND_STORAGE_KEY,
  readSavedWorkspace,
  writeSavedWorkspace,
} from "../src/scripts/python-playground-storage.mjs";

function createMemoryStorage(initialEntries = []) {
  const values = new Map(initialEntries);
  return {
    getItem(key) {
      return values.has(key) ? values.get(key) : null;
    },
    setItem(key, value) {
      values.set(key, String(value));
    },
    raw(key) {
      return values.get(key);
    },
  };
}

test("saves and restores all Python files with the active file", () => {
  const storage = createMemoryStorage();
  const files = Object.assign(Object.create(null), {
    "main.py": "import helper\nprint(helper.message)",
    "helper.py": "message = 'hello'",
  });
  const now = new Date("2026-11-30T00:00:00.000Z");

  const saved = writeSavedWorkspace(storage, files, "helper.py", { now });
  const restored = readSavedWorkspace(storage);

  assert.equal(saved.status, "saved");
  assert.equal(saved.savedAt, now.toISOString());
  assert.equal(restored.status, "restored");
  assert.equal(restored.workspace.activeFile, "helper.py");
  assert.deepEqual({ ...restored.workspace.files }, { ...files });
  assert.equal(restored.workspace.savedAt, now.toISOString());
});

test("returns empty when no workspace has been saved", () => {
  assert.equal(readSavedWorkspace(createMemoryStorage()).status, "empty");
});

test("does not delete malformed saved data while reporting it as invalid", () => {
  const malformed = "{not-json";
  const storage = createMemoryStorage([[PYTHON_PLAYGROUND_STORAGE_KEY, malformed]]);

  assert.equal(readSavedWorkspace(storage).status, "invalid");
  assert.equal(storage.raw(PYTHON_PLAYGROUND_STORAGE_KEY), malformed);
});

test("rejects unsafe filenames and missing main.py before writing", () => {
  const storage = createMemoryStorage();

  const unsafe = writeSavedWorkspace(
    storage,
    { "../outside.py": "print('no')", "main.py": "" },
    "main.py",
  );
  const missingMain = writeSavedWorkspace(storage, { "helper.py": "" }, "helper.py");

  assert.equal(unsafe.status, "invalid");
  assert.equal(missingMain.status, "invalid");
  assert.equal(storage.raw(PYTHON_PLAYGROUND_STORAGE_KEY), undefined);
});

test("reports storage quota or access errors without throwing", () => {
  const failingStorage = {
    getItem() {
      return null;
    },
    setItem() {
      throw new Error("QuotaExceededError");
    },
  };

  const result = writeSavedWorkspace(
    failingStorage,
    { "main.py": "print('hello')" },
    "main.py",
  );

  assert.equal(result.status, "failed");
  assert.equal(readSavedWorkspace(null).status, "unavailable");
});
