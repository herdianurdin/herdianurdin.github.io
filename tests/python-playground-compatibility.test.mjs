import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import {
  PYTHON_PLAYGROUND_STORAGE_KEY,
  readSavedWorkspace,
} from "../src/scripts/python-playground-storage.mjs";
import {
  PYTHON_PROJECT_FORMAT,
  PYTHON_PROJECT_VERSION,
  createProjectArchive,
  readProjectArchive,
} from "../src/scripts/python-playground-archive.mjs";

const fixtureDirectory = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  "fixtures",
  "playgrounds",
);

function readJsonFixture(filename) {
  return JSON.parse(
    readFileSync(path.join(fixtureDirectory, filename), "utf8"),
  );
}

function readBinaryFixture(filename) {
  return new Uint8Array(
    readFileSync(path.join(fixtureDirectory, filename)),
  );
}

function extractFirstStoredEntry(archive) {
  const view = new DataView(
    archive.buffer,
    archive.byteOffset,
    archive.byteLength,
  );
  const decoder = new TextDecoder("utf-8", { fatal: true });

  assert.equal(view.getUint32(0, true), 0x04034b50, "ZIP local header");
  assert.equal(view.getUint16(8, true), 0, "fixture exporter uses STORE entries");

  const compressedSize = view.getUint32(18, true);
  const filenameLength = view.getUint16(26, true);
  const extraLength = view.getUint16(28, true);
  const filenameStart = 30;
  const dataStart = filenameStart + filenameLength + extraLength;
  const filename = decoder.decode(
    archive.subarray(filenameStart, filenameStart + filenameLength),
  );

  return {
    filename,
    contents: decoder.decode(
      archive.subarray(dataStart, dataStart + compressedSize),
    ),
  };
}

const legacyFiles = {
  "main.py": "from helper import greeting\nprint(greeting)\n",
  "helper.py": "greeting = 'Halo dari proyek lama 🚀'\n",
};

test("retains the existing Python localStorage key and restores its v1 fixture", () => {
  const fixture = readJsonFixture("python-workspace-v1.json");
  const storage = {
    getItem(key) {
      assert.equal(key, "jurnal-it:python-playground:workspace:v1");
      return JSON.stringify(fixture);
    },
  };

  assert.equal(
    PYTHON_PLAYGROUND_STORAGE_KEY,
    "jurnal-it:python-playground:workspace:v1",
  );

  const result = readSavedWorkspace(storage);

  assert.equal(result.status, "restored");
  assert.equal(result.workspace.version, 1);
  assert.equal(result.workspace.savedAt, "2026-11-30T00:00:00.000Z");
  assert.equal(result.workspace.activeFile, "helper.py");
  assert.deepEqual({ ...result.workspace.files }, legacyFiles);
});

test("reports an unknown future schema version without mutating data during read", () => {
  const serialized = JSON.stringify({
    version: 2,
    savedAt: "2026-11-30T00:00:00.000Z",
    activeFile: "main.py",
    files: { "main.py": "print('future data')" },
  });
  const storage = {
    value: serialized,
    getItem() {
      return this.value;
    },
    setItem(_key, value) {
      this.value = value;
    },
  };

  const result = readSavedWorkspace(storage);

  assert.equal(result.status, "invalid");
  assert.equal(storage.value, serialized);
});

test("imports a frozen fixture using the existing v1 ZIP format", async () => {
  const archive = readBinaryFixture("python-project-v1.zip");
  const result = await readProjectArchive(archive);

  assert.equal(result.exportedAt, "2026-11-30T00:00:00.000Z");
  assert.equal(result.activeFile, "helper.py");
  assert.equal(result.fileCount, 2);
  assert.equal(result.totalBytes, 84);
  assert.deepEqual({ ...result.files }, legacyFiles);
});

test("keeps the existing v1 ZIP manifest contract when exporting", () => {
  const expectedManifest = readJsonFixture("python-project-manifest-v1.json");
  const archive = createProjectArchive(legacyFiles, "helper.py", {
    now: new Date("2026-11-30T00:00:00.000Z"),
  });
  const entry = extractFirstStoredEntry(archive);
  const actualManifest = JSON.parse(entry.contents);

  assert.equal(entry.filename, "manifest.json");
  assert.equal(actualManifest.format, PYTHON_PROJECT_FORMAT);
  assert.equal(actualManifest.version, PYTHON_PROJECT_VERSION);
  assert.deepEqual(actualManifest, expectedManifest);
});
