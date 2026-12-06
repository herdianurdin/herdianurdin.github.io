import assert from "node:assert/strict";
import test from "node:test";
import { createPythonChallengeProgressController } from "../src/scripts/python-challenge/storage/progress-controller.mjs";
import { FakeIndexedDB } from "./helpers/fake-indexeddb.mjs";
import { createPythonChallengeRepository } from "../src/scripts/python-challenge/storage/indexeddb-repository.mjs";

function makeTestRepository() {
  const indexedDB = new FakeIndexedDB();
  const repository = createPythonChallengeRepository({ indexedDB });
  return { indexedDB, repository };
}

function createClock() {
  let time = Date.parse("2026-12-04T00:00:00.000Z");
  return {
    now: () => time,
    advance: (milliseconds) => { time += milliseconds; },
  };
}

function createScheduler() {
  let nextId = 0;
  const jobs = new Map();
  return {
    schedule(callback, delay) {
      const id = ++nextId;
      jobs.set(id, { callback, delay });
      return id;
    },
    cancel(id) { jobs.delete(id); },
    run(id) {
      const job = jobs.get(id);
      if (!job) return false;
      jobs.delete(id);
      job.callback();
      return job.delay;
    },
    firstId() { return jobs.keys().next().value; },
    get size() { return jobs.size; },
  };
}

function createController({ repository, clock, scheduler, onStatus } = {}) {
  return createPythonChallengeProgressController({
    challengeId: "py-basic-001",
    challengeVersion: 1,
    starterCode: "# starter\n",
    repository,
    clock: clock?.now,
    schedule: scheduler?.schedule,
    cancelSchedule: scheduler?.cancel,
    debounceMs: 500,
    onStatus,
  });
}

test("restores the previous solution and progress for the current challenge version", async () => {
  const { repository } = makeTestRepository();
  await repository.saveSolution({
    challengeId: "py-basic-001",
    challengeVersion: 1,
    source: "print('restored')\n",
    updatedAt: "2026-12-04T00:00:00.000Z",
  });
  await repository.saveProgress({
    challengeId: "py-basic-001",
    challengeVersion: 1,
    status: "completed",
    attemptCount: 2,
    firstAttemptAt: "2026-12-04T00:00:00.000Z",
    lastAttemptAt: "2026-12-04T00:01:00.000Z",
    lastRunStatus: "passed",
    passedTestCount: 2,
    totalTestCount: 2,
    completedAt: "2026-12-04T00:01:00.000Z",
    updatedAt: "2026-12-04T00:01:00.000Z",
  });

  const controller = createController({ repository });
  const result = await controller.initialize();
  assert.equal(result.status, "ready");
  assert.equal(result.source, "print('restored')\n");
  assert.equal(result.progress.status, "completed");
  repository.close();
});

test("uses starter code when no saved solution exists without creating a solution record", async () => {
  const { repository } = makeTestRepository();
  const controller = createController({ repository });
  const result = await controller.initialize();
  assert.equal(result.source, "# starter\n");
  assert.equal(await repository.getSolution("py-basic-001", 1), null);
  repository.close();
});

test("debounces solution autosave for the agreed 500 milliseconds", async () => {
  const { repository } = makeTestRepository();
  const scheduler = createScheduler();
  const controller = createController({ repository, scheduler });
  await controller.initialize();

  controller.scheduleSourceSave("print('one')\n");
  controller.scheduleSourceSave("print('two')\n");
  assert.equal(scheduler.size, 1);
  assert.equal(scheduler.run(scheduler.firstId()), 500);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal((await repository.getSolution("py-basic-001", 1)).source, "print('two')\n");
  repository.close();
});

test("flushes the pending solution immediately before a test run", async () => {
  const { repository } = makeTestRepository();
  const scheduler = createScheduler();
  const controller = createController({ repository, scheduler });
  await controller.initialize();
  controller.scheduleSourceSave("print('before run')\n");
  const result = await controller.flushSource();
  assert.equal(result.status, "saved");
  assert.equal(scheduler.size, 0);
  assert.equal((await repository.getSolution("py-basic-001", 1)).source, "print('before run')\n");
  repository.close();
});

test("does not write an unchanged starter or previously saved source", async () => {
  const { repository } = makeTestRepository();
  const controller = createController({ repository });
  await controller.initialize();
  controller.scheduleSourceSave("# starter\n");
  assert.equal((await controller.flushSource()).status, "ready");
  assert.equal(await repository.getSolution("py-basic-001", 1), null);
  repository.close();
});

test("increments attemptCount once when a run starts and stores an in-progress record", async () => {
  const { repository } = makeTestRepository();
  const clock = createClock();
  const controller = createController({ repository, clock });
  await controller.initialize();
  const started = await controller.beginAttempt(2);
  assert.equal(started.status, "saved");
  assert.equal(started.progress.status, "in_progress");
  assert.equal(started.progress.attemptCount, 1);
  assert.equal(started.progress.totalTestCount, 2);
  assert.equal(started.progress.firstAttemptAt, "2026-12-04T00:00:00.000Z");
  repository.close();
});

test("marks the challenge completed when every public test passes", async () => {
  const { repository } = makeTestRepository();
  const clock = createClock();
  const controller = createController({ repository, clock });
  await controller.initialize();
  await controller.beginAttempt(2);
  clock.advance(5_000);
  const finished = await controller.finishAttempt({ status: "passed", passedCount: 2, totalCount: 2 });
  assert.equal(finished.progress.status, "completed");
  assert.equal(finished.progress.lastRunStatus, "passed");
  assert.equal(finished.progress.passedTestCount, 2);
  assert.equal(finished.progress.completedAt, "2026-12-04T00:00:05.000Z");
  repository.close();
});

test("keeps completion sticky when a later attempt fails", async () => {
  const { repository } = makeTestRepository();
  const clock = createClock();
  const controller = createController({ repository, clock });
  await controller.initialize();
  await controller.beginAttempt(2);
  const complete = await controller.finishAttempt({ status: "passed", passedCount: 2, totalCount: 2 });
  clock.advance(5_000);
  await controller.beginAttempt(2);
  const failed = await controller.finishAttempt({ status: "failed", passedCount: 1, totalCount: 2 });
  assert.equal(failed.progress.status, "completed");
  assert.equal(failed.progress.completedAt, complete.progress.completedAt);
  assert.equal(failed.progress.lastRunStatus, "failed");
  assert.equal(failed.progress.attemptCount, 1);
  assert.equal(failed.progress.lastAttemptAt, complete.progress.lastAttemptAt);
  repository.close();
});

test("records timeout, cancellation, and runtime errors without marking completion", async () => {
  for (const status of ["timeout", "cancelled", "runtime_error"]) {
    const { repository } = makeTestRepository();
    const controller = createController({ repository });
    await controller.initialize();
    await controller.beginAttempt(2);
    const result = await controller.finishAttempt({ status, passedCount: 0, totalCount: 2 });
    assert.equal(result.progress.status, "in_progress");
    assert.equal(result.progress.lastRunStatus, status);
    repository.close();
  }
});

test("updates attempt count and latest run metadata without replacing firstAttemptAt", async () => {
  const { repository } = makeTestRepository();
  const clock = createClock();
  const controller = createController({ repository, clock });
  await controller.initialize();
  await controller.beginAttempt(2);
  const first = await controller.finishAttempt({ status: "failed", passedCount: 1, totalCount: 2 });
  clock.advance(60_000);
  await controller.beginAttempt(2);
  const second = await controller.finishAttempt({ status: "failed", passedCount: 0, totalCount: 2 });
  assert.equal(second.progress.attemptCount, 2);
  assert.equal(second.progress.firstAttemptAt, first.progress.firstAttemptAt);
  assert.equal(second.progress.passedTestCount, 0);
  repository.close();
});

test("keeps run execution available when browser storage is unavailable", async () => {
  const statuses = [];
  const controller = createController({
    repository: null,
    onStatus: (event) => statuses.push(event.status),
  });
  const result = await controller.initialize();
  assert.equal(result.status, "unavailable");
  assert.ok(statuses.includes("unavailable"));
  assert.equal((await controller.beginAttempt(1)).status, "unavailable");
});

test("reports solution write failures without claiming that the source was saved", async () => {
  const { repository } = makeTestRepository();
  const statuses = [];
  const controller = createController({ repository, onStatus: (event) => statuses.push(event.status) });
  await controller.initialize();
  const database = await repository.open();
  database.failNextWrite = true;
  controller.scheduleSourceSave("print('lost')\n");
  const result = await controller.flushSource();
  assert.equal(result.status, "failed");
  assert.ok(statuses.includes("failed"));
  assert.equal(await repository.getSolution("py-basic-001", 1), null);
  repository.close();
});

test("surfaces failed progress writes while preserving the running session", async () => {
  const { repository } = makeTestRepository();
  const controller = createController({ repository });
  await controller.initialize();
  const database = await repository.open();
  database.failNextWrite = true;
  const result = await controller.beginAttempt(1);
  assert.equal(result.status, "failed");
  assert.equal((await repository.getProgress("py-basic-001", 1)), null);
  repository.close();
});

test("rejects invalid attempt summaries before writing progress", async () => {
  const { repository } = makeTestRepository();
  const controller = createController({ repository });
  await controller.initialize();
  await assert.rejects(controller.beginAttempt(0), /totalTestCount/);
  await assert.rejects(controller.finishAttempt({ status: "unknown", passedCount: 0, totalCount: 1 }), /status/);
  await assert.rejects(controller.finishAttempt({ status: "passed", passedCount: 2, totalCount: 1 }), /totalCount/);
  repository.close();
});


test("keeps source-save failure distinct when progress can still be saved", async () => {
  const { repository } = makeTestRepository();
  const controller = createController({ repository });
  await controller.initialize();

  const database = await repository.open();
  database.failNextWrite = true;
  controller.scheduleSourceSave("print('not persisted')\n");

  const started = await controller.beginAttempt(1);
  assert.equal(started.status, "saved");
  assert.equal(started.sourceSaveResult.status, "failed");
  assert.equal(started.progress.status, "in_progress");
  assert.equal(await repository.getSolution("py-basic-001", 1), null);

  const finished = await controller.finishAttempt({ status: "passed", passedCount: 1, totalCount: 1 });
  assert.equal(finished.status, "saved");
  assert.equal(finished.progress.status, "completed");
  repository.close();
});

test("finishing a run records its timestamp when the initial attempt write failed", async () => {
  const { repository } = makeTestRepository();
  const clock = createClock();
  const controller = createController({ repository, clock });
  await controller.initialize();
  const database = await repository.open();
  database.failNextWrite = true;
  const started = await controller.beginAttempt(2);
  assert.equal(started.status, "failed");
  clock.advance(5_000);
  const finished = await controller.finishAttempt({ status: "failed", passedCount: 1, totalCount: 2 });
  assert.equal(finished.status, "saved");
  assert.equal(finished.progress.attemptCount, 1);
  assert.equal(finished.progress.lastAttemptAt, "2026-12-04T00:00:05.000Z");
  repository.close();
});
