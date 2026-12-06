import test from "node:test";
import assert from "node:assert/strict";
import {
  createPythonChallengeBackup,
  createPythonChallengeImportPreview,
  createPythonChallengeSolutionsZip,
  parsePythonChallengeBackup,
  serializePythonChallengeBackup,
} from "../src/scripts/python-challenge/backup.mjs";

const progress = (overrides = {}) => ({
  challengeId: "py-basic-001",
  challengeVersion: 1,
  status: "in_progress",
  attemptCount: 2,
  firstAttemptAt: "2026-12-04T00:00:00.000Z",
  lastAttemptAt: "2026-12-04T00:01:00.000Z",
  lastRunStatus: "failed",
  passedTestCount: 1,
  totalTestCount: 2,
  updatedAt: "2026-12-04T00:01:00.000Z",
  ...overrides,
});

const solution = (overrides = {}) => ({
  challengeId: "py-basic-001",
  challengeVersion: 1,
  source: "print('hello')\n",
  updatedAt: "2026-12-04T00:01:00.000Z",
  ...overrides,
});

const snapshot = () => ({ progress: [progress()], solutions: [solution()] });

test("creates and parses the approved JSON backup format", () => {
  const backup = createPythonChallengeBackup(snapshot(), {
    exportedAt: "2026-12-04T00:02:00.000Z",
  });
  const restored = parsePythonChallengeBackup(serializePythonChallengeBackup(backup));
  assert.equal(restored.format, "jurnal-it-python-challenge-backup");
  assert.equal(restored.schemaVersion, 1);
  assert.deepEqual(restored.progress, [progress()]);
  assert.deepEqual(restored.solutions, [solution()]);
});

test("exports and restores UTF-8 solutions larger than 512 KiB through JSON and ZIP", async () => {
  const oversized = snapshot();
  oversized.solutions[0].source = "é".repeat(256 * 1024 + 1);
  const sourceBytes = new TextEncoder().encode(oversized.solutions[0].source).byteLength;
  assert.equal(sourceBytes, 512 * 1024 + 2);

  const backup = createPythonChallengeBackup(oversized, {
    exportedAt: "2026-12-04T00:02:00.000Z",
  });
  const serialized = serializePythonChallengeBackup(backup);
  const restored = parsePythonChallengeBackup(serialized);
  assert.equal(restored.solutions[0].source, oversized.solutions[0].source);

  let receivedFiles;
  await createPythonChallengeSolutionsZip({ progress: [], solutions: oversized.solutions }, [], {
    zipModuleLoader: async () => ({
      strToU8: (value) => new TextEncoder().encode(value),
      zipSync: (files) => {
        receivedFiles = files;
        return new Uint8Array([80, 75, 3, 4]);
      },
    }),
  });
  assert.equal(receivedFiles["solutions/py-basic-001-v1/solution.py"].byteLength, sourceBytes);
});

test("can export progress without including saved solution source", () => {
  const backup = createPythonChallengeBackup(snapshot(), { includeSolutions: false });
  assert.equal(backup.progress.length, 1);
  assert.deepEqual(backup.solutions, []);
});

test("keeps the global 10 MiB JSON backup size limit", () => {
  const oversized = {
    progress: [],
    solutions: [solution({ source: "x".repeat(10 * 1024 * 1024) })],
  };
  assert.throws(() => createPythonChallengeBackup(oversized), /10 MiB file size limit/);
});

test("rejects invalid JSON, wrong format, and unsupported schema versions", () => {
  assert.throws(() => parsePythonChallengeBackup("{"), /valid JSON/);
  assert.throws(() => parsePythonChallengeBackup(JSON.stringify({ format: "other", schemaVersion: 1 })), /not a Python Challenge backup/);
  assert.throws(() => parsePythonChallengeBackup(JSON.stringify({
    format: "jurnal-it-python-challenge-backup", schemaVersion: 2,
    exportedAt: "2026-12-04T00:00:00.000Z", progress: [], solutions: [],
  })), /Unsupported backup schema version/);
});

test("rejects duplicated keys and malformed records", () => {
  assert.throws(() => createPythonChallengeBackup({
    progress: [progress(), progress()], solutions: [],
  }), /duplicates a challenge-version record/);
  assert.throws(() => createPythonChallengeBackup({
    progress: [], solutions: [solution({ source: 10 })],
  }), /source/);
});

test("preview reports conflicts, archived challenge versions, and replace impact", () => {
  const preview = createPythonChallengeImportPreview({
    backup: { progress: [progress()], solutions: [solution({ source: "print('backup')" })] },
    localSnapshot: {
      progress: [progress({ attemptCount: 4 })],
      solutions: [solution({ source: "print('local')" }), solution({ challengeId: "py-basic-002" })],
    },
    availableChallenges: [{ challengeId: "py-basic-001", challengeVersion: 1 }],
  });
  assert.equal(preview.progressConflicts, 1);
  assert.equal(preview.solutionConflicts, 1);
  assert.equal(preview.archivedChallengeVersions, 0);
  assert.equal(preview.localSolutionsNotInBackup, 1);
});

test("preview marks challenge versions absent from the current catalogue as archives", () => {
  const preview = createPythonChallengeImportPreview({
    backup: { progress: [progress()], solutions: [solution({ challengeVersion: 2 })] },
    localSnapshot: { progress: [], solutions: [] },
    availableChallenges: [],
  });
  assert.equal(preview.archivedChallengeVersions, 2);
});

test("creates a ZIP lazily and exports only saved solutions with manifest metadata", async () => {
  let loaded = false;
  let receivedFiles;
  const bytes = await createPythonChallengeSolutionsZip(snapshot(), [
    { challengeId: "py-basic-001", challengeVersion: 1, title: "Hello Python" },
  ], {
    zipModuleLoader: async () => {
      loaded = true;
      return {
        strToU8: (value) => new TextEncoder().encode(value),
        zipSync: (files) => {
          receivedFiles = files;
          return new Uint8Array([80, 75, 3, 4]);
        },
      };
    },
  });
  assert.equal(loaded, true);
  assert.deepEqual(bytes, new Uint8Array([80, 75, 3, 4]));
  assert.ok(receivedFiles["solutions/py-basic-001-v1/solution.py"]);
  assert.ok(receivedFiles["README.md"]);
  const manifest = JSON.parse(new TextDecoder().decode(receivedFiles["manifest.json"]));
  assert.equal(manifest.solutions[0].title, "Hello Python");
});

test("rejects ZIP export when no saved source exists", async () => {
  await assert.rejects(createPythonChallengeSolutionsZip({ progress: [], solutions: [] }), /no saved solutions/);
});

test("rejects ZIP paths that collide after filename sanitization", async () => {
  await assert.rejects(createPythonChallengeSolutionsZip({
    progress: [],
    solutions: [
      solution({ challengeId: "topic/one" }),
      solution({ challengeId: "topic one" }),
    ],
  }, [], {
    zipModuleLoader: async () => ({ strToU8: (value) => new TextEncoder().encode(value), zipSync: () => new Uint8Array() }),
  }), /same safe ZIP path/);
});

