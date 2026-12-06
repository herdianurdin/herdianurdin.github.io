import assert from "node:assert/strict";
import test from "node:test";
import {
  createPythonChallengeRepository,
  PYTHON_CHALLENGE_DATABASE_NAME,
  PYTHON_CHALLENGE_DATABASE_VERSION,
  PYTHON_CHALLENGE_OBJECT_STORES,
} from "../src/scripts/python-challenge/storage/indexeddb-repository.mjs";
import {
  mergeProgressRecords,
  mergeSolutionRecords,
  validateProgressRecord,
  validateSolutionRecord,
} from "../src/scripts/python-challenge/storage/records.mjs";
import { FakeIndexedDB } from "./helpers/fake-indexeddb.mjs";

const progress = (overrides = {}) => ({
  challengeId: "py-basic-001",
  challengeVersion: 1,
  status: "in_progress",
  attemptCount: 1,
  firstAttemptAt: "2026-12-04T00:00:00.000Z",
  lastAttemptAt: "2026-12-04T00:00:00.000Z",
  passedTestCount: 0,
  totalTestCount: 1,
  updatedAt: "2026-12-04T00:00:00.000Z",
  ...overrides,
});

const solution = (overrides = {}) => ({
  challengeId: "py-basic-001",
  challengeVersion: 1,
  source: "print('hello')\n",
  updatedAt: "2026-12-04T00:00:00.000Z",
  ...overrides,
});

function createRepository() {
  const indexedDB = new FakeIndexedDB();
  const repository = createPythonChallengeRepository({ indexedDB });
  return { indexedDB, repository };
}

test("uses the approved database name, version, stores, and compound key paths", async () => {
  const { repository } = createRepository();
  const database = await repository.open();
  assert.equal(PYTHON_CHALLENGE_DATABASE_NAME, "jurnal-it-python-challenge");
  assert.equal(PYTHON_CHALLENGE_DATABASE_VERSION, 1);
  assert.deepEqual(Object.values(PYTHON_CHALLENGE_OBJECT_STORES), ["progress", "solutions"]);
  assert.deepEqual(database.stores.get("progress").keyPath, ["challengeId", "challengeVersion"]);
  assert.deepEqual(database.stores.get("solutions").keyPath, ["challengeId", "challengeVersion"]);
  assert.equal(database.stores.has("metadata"), false);
  repository.close();
});

test("saves and reads progress and solution records by challenge version", async () => {
  const { repository } = createRepository();
  await repository.saveProgress(progress());
  await repository.saveSolution(solution());
  assert.deepEqual(await repository.getProgress("py-basic-001", 1), progress());
  assert.deepEqual(await repository.getSolution("py-basic-001", 1), solution());
  repository.close();
});

test("round-trips UTF-8 solution source above the former 512 KiB cap through IndexedDB", async () => {
  const { repository } = createRepository();
  const source = "é".repeat(256 * 1024 + 1);
  const saved = solution({ source });

  assert.equal(new TextEncoder().encode(source).byteLength, 512 * 1024 + 2);

  await repository.saveSolution(saved);
  assert.deepEqual(await repository.getSolution("py-basic-001", 1), saved);
  assert.deepEqual((await repository.readSnapshot()).solutions, [saved]);

  const imported = solution({
    source: `${source}\n# restored from backup\n`,
    updatedAt: "2026-12-05T00:02:00.000Z",
  });
  await repository.importSnapshot({ progress: [], solutions: [imported] }, "replace");
  assert.deepEqual(await repository.getSolution("py-basic-001", 1), imported);

  repository.close();
});

test("keeps progress and solutions isolated between challenge versions", async () => {
  const { repository } = createRepository();
  await repository.saveProgress(progress());
  await repository.saveProgress(progress({ challengeVersion: 2, status: "completed", completedAt: "2026-12-04T00:03:00.000Z" }));
  assert.equal((await repository.getProgress("py-basic-001", 1)).status, "in_progress");
  assert.equal((await repository.getProgress("py-basic-001", 2)).status, "completed");
  assert.equal(await repository.getProgress("py-basic-001", 3), null);
  repository.close();
});

test("lists records from each independent object store", async () => {
  const { repository } = createRepository();
  await repository.saveProgress(progress());
  await repository.saveProgress(progress({ challengeId: "py-basic-002" }));
  await repository.saveSolution(solution());
  assert.equal((await repository.listProgress()).length, 2);
  assert.equal((await repository.listSolutions()).length, 1);
  repository.close();
});

test("updates progress atomically from the latest record", async () => {
  const { repository } = createRepository();
  const first = await repository.updateProgress("py-basic-001", 1, () => progress());
  const second = await repository.updateProgress("py-basic-001", 1, (previous) => ({
    ...previous,
    attemptCount: previous.attemptCount + 1,
    updatedAt: "2026-12-04T00:05:00.000Z",
  }));
  assert.equal(first.attemptCount, 1);
  assert.equal(second.attemptCount, 2);
  assert.equal((await repository.getProgress("py-basic-001", 1)).attemptCount, 2);
  await assert.rejects(
    repository.updateProgress("py-basic-001", 1, () => progress({ challengeId: "py-basic-002" })),
    (error) => error.cause?.message.includes("preserve the requested challenge version key"),
  );
  repository.close();
});

test("rejects malformed records already present in IndexedDB", async () => {
  const { repository } = createRepository();
  const database = await repository.open();
  database.stores.get("progress").records.set(
    JSON.stringify(["py-basic-001", 1]),
    { ...progress(), attemptCount: -1 },
  );
  await assert.rejects(
    repository.getProgress("py-basic-001", 1),
    (error) => error.cause?.message.includes("attemptCount"),
  );
  await assert.rejects(
    repository.listProgress(),
    (error) => error.cause?.message.includes("attemptCount"),
  );
  repository.close();
});

test("readSnapshot reads both stores together", async () => {
  const { repository } = createRepository();
  await repository.saveProgress(progress());
  await repository.saveSolution(solution());
  const snapshot = await repository.readSnapshot();
  assert.deepEqual(snapshot.progress, [progress()]);
  assert.deepEqual(snapshot.solutions, [solution()]);
  repository.close();
});

test("retains existing data when the database schema version is upgraded", async () => {
  const indexedDB = new FakeIndexedDB();
  const first = createPythonChallengeRepository({ indexedDB, databaseVersion: 1 });
  await first.saveProgress(progress());
  first.close();
  const second = createPythonChallengeRepository({ indexedDB, databaseVersion: 2 });
  assert.deepEqual(await second.getProgress("py-basic-001", 1), progress());
  second.close();
});

test("reports a blocked open instead of leaving the UI waiting indefinitely", async () => {
  const indexedDB = new FakeIndexedDB();
  indexedDB.blockNextOpen = true;
  const repository = createPythonChallengeRepository({ indexedDB });
  await assert.rejects(repository.open(), (error) => error.code === "database_blocked");
  repository.close();
});

test("fails clearly when IndexedDB is unavailable", () => {
  assert.throws(
    () => createPythonChallengeRepository({ indexedDB: null }),
    (error) => error.code === "storage_unavailable",
  );
});

test("does not report success when a write fails due to quota", async () => {
  const { repository } = createRepository();
  const database = await repository.open();
  database.failNextWrite = true;
  await assert.rejects(repository.saveSolution(solution()), (error) => error.code === "quota_exceeded");
  assert.equal(await repository.getSolution("py-basic-001", 1), null);
  repository.close();
});

test("closes a connection on versionchange and can reopen later", async () => {
  const { repository, indexedDB } = createRepository();
  const database = await repository.open();
  database.onversionchange();
  await repository.open();
  assert.equal(indexedDB.databases.get(PYTHON_CHALLENGE_DATABASE_NAME).closed, false);
  repository.close();
});

test("validates progress record required fields and supported statuses", () => {
  assert.deepEqual(validateProgressRecord(progress()), progress());
  assert.throws(() => validateProgressRecord(progress({ status: "not_started" })), /status/);
  assert.throws(() => validateProgressRecord(progress({ attemptCount: 0 })), /attemptCount/);
  assert.throws(() => validateProgressRecord(progress({ passedTestCount: 2 })), /cannot exceed/);
  assert.throws(() => validateProgressRecord(progress({ updatedAt: "invalid" })), /ISO timestamp/);
  assert.throws(() => validateProgressRecord(progress({ status: "completed" })), /completedAt/);
});

test("validates solution records and rejects non-string source", () => {
  assert.deepEqual(validateSolutionRecord(solution()), solution());
  assert.throws(() => validateSolutionRecord(solution({ source: null })), /source/);
  assert.throws(() => validateSolutionRecord(solution({ challengeVersion: 0 })), /challengeVersion/);
  assert.throws(() => validateSolutionRecord(solution({ updatedAt: "invalid" })), /ISO timestamp/);
});

test("merges progress by preserving completion and choosing latest run metadata", () => {
  const local = progress({
    status: "completed",
    attemptCount: 3,
    lastRunStatus: "passed",
    passedTestCount: 2,
    totalTestCount: 2,
    completedAt: "2026-12-04T00:04:00.000Z",
    updatedAt: "2026-12-04T00:04:00.000Z",
  });
  const incoming = progress({
    attemptCount: 5,
    lastRunStatus: "failed",
    passedTestCount: 1,
    totalTestCount: 2,
    lastAttemptAt: "2026-12-04T00:06:00.000Z",
    updatedAt: "2026-12-04T00:06:00.000Z",
  });
  const merged = mergeProgressRecords(local, incoming);
  assert.equal(merged.status, "completed");
  assert.equal(merged.attemptCount, 5);
  assert.equal(merged.lastRunStatus, "failed");
  assert.equal(merged.completedAt, local.completedAt);
  assert.equal(merged.passedTestCount, 1);
});

test("does not add attempt counts when merging progress records", () => {
  const merged = mergeProgressRecords(
    progress({ attemptCount: 4 }),
    progress({ attemptCount: 6, updatedAt: "2026-12-04T00:08:00.000Z" }),
  );
  assert.equal(merged.attemptCount, 6);
});

test("rejects merging progress or solution records from different challenge versions", () => {
  assert.throws(
    () => mergeProgressRecords(progress(), progress({ challengeVersion: 2 })),
    /same challenge version/,
  );
  assert.throws(
    () => mergeSolutionRecords(solution(), solution({ challengeVersion: 2 })),
    /same challenge version/,
  );
});

test("chooses the most recently updated solution during a backup merge", () => {
  const older = solution({ source: "print('old')", updatedAt: "2026-12-04T00:01:00.000Z" });
  const newer = solution({ source: "print('new')", updatedAt: "2026-12-04T00:02:00.000Z" });
  assert.equal(mergeSolutionRecords(older, newer), newer);
});

test("imports backup records with merge semantics in one repository operation", async () => {
  const { repository } = createRepository();
  await repository.saveProgress(progress({
    status: "completed",
    attemptCount: 3,
    passedTestCount: 1,
    totalTestCount: 1,
    completedAt: "2026-12-04T00:03:00.000Z",
    updatedAt: "2026-12-04T00:03:00.000Z",
  }));
  await repository.saveSolution(solution({
    source: "print('local')",
    updatedAt: "2026-12-04T00:04:00.000Z",
  }));

  const result = await repository.importSnapshot({
    progress: [progress({ attemptCount: 5, lastRunStatus: "failed", updatedAt: "2026-12-04T00:05:00.000Z" })],
    solutions: [solution({ source: "print('incoming')", updatedAt: "2026-12-04T00:02:00.000Z" })],
  }, "merge");

  assert.deepEqual(result, { strategy: "merge", progressCount: 1, solutionCount: 1 });
  const restoredProgress = await repository.getProgress("py-basic-001", 1);
  assert.equal(restoredProgress.status, "completed");
  assert.equal(restoredProgress.attemptCount, 5);
  assert.equal(restoredProgress.lastRunStatus, "failed");
  assert.equal((await repository.getSolution("py-basic-001", 1)).source, "print('local')");
  repository.close();
});

test("replace strategy explicitly replaces both object stores", async () => {
  const { repository } = createRepository();
  await repository.saveProgress(progress());
  await repository.saveSolution(solution());
  const result = await repository.importSnapshot({
    progress: [progress({ challengeId: "py-basic-002" })],
    solutions: [],
  }, "replace");
  assert.deepEqual(result, { strategy: "replace", progressCount: 1, solutionCount: 0 });
  assert.equal(await repository.getProgress("py-basic-001", 1), null);
  assert.ok(await repository.getProgress("py-basic-002", 1));
  assert.equal(await repository.getSolution("py-basic-001", 1), null);
  repository.close();
});

test("rolls back a two-store import if any write fails", async () => {
  const { repository } = createRepository();
  await repository.saveProgress(progress());
  await repository.saveSolution(solution());
  const database = await repository.open();
  database.failNextWrite = true;

  await assert.rejects(repository.importSnapshot({
    progress: [progress({ challengeId: "py-basic-002" })],
    solutions: [solution({ challengeId: "py-basic-002" })],
  }, "replace"));

  assert.ok(await repository.getProgress("py-basic-001", 1));
  assert.ok(await repository.getSolution("py-basic-001", 1));
  assert.equal(await repository.getProgress("py-basic-002", 1), null);
  repository.close();
});

test("rejects unsupported strategies and duplicate records before opening a write", async () => {
  const { repository, indexedDB } = createRepository();
  await assert.rejects(repository.importSnapshot({ progress: [], solutions: [] }, "overwrite"), /strategy/);
  await assert.rejects(repository.importSnapshot({
    progress: [progress(), progress()],
    solutions: [],
  }), /Duplicate progress/);
  assert.equal(indexedDB.databases.has(PYTHON_CHALLENGE_DATABASE_NAME), false);
  repository.close();
});
