import test from "node:test";
import assert from "node:assert/strict";
import { createAutosaveController } from "../src/scripts/playground/core/autosave-controller.mjs";

function createFakeScheduler() {
  let nextId = 1;
  const tasks = new Map();

  return {
    tasks,
    setTimeout(callback, delayMs) {
      const id = nextId++;
      tasks.set(id, { callback, delayMs });
      return id;
    },
    clearTimeout(id) {
      tasks.delete(id);
    },
    runNext() {
      const next = tasks.entries().next();
      if (next.done) return false;
      const [id, task] = next.value;
      tasks.delete(id);
      task.callback();
      return true;
    },
    runAll() {
      while (this.runNext()) {
        // Run every currently queued debounce callback.
      }
    },
  };
}

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

function makeWorkspace(source) {
  return {
    schemaVersion: 1,
    playgroundId: "python",
    files: { "main.py": source },
    activeFile: "main.py",
    updatedAt: "2026-11-30T00:00:00.000Z",
  };
}

test("requires a workspace reader and a repository save method", () => {
  assert.throws(() => createAutosaveController(), /getWorkspace/);
  assert.throws(
    () => createAutosaveController({ getWorkspace() {} }),
    /repository.save/,
  );
});

test("validates delay, scheduler, and status callback dependencies", () => {
  const base = {
    getWorkspace: () => makeWorkspace("print(1)"),
    repository: { save: async () => ({ status: "saved" }) },
  };
  assert.throws(() => createAutosaveController({ ...base, delayMs: -1 }), /delayMs/);
  assert.throws(() => createAutosaveController({ ...base, delayMs: 1.5 }), /delayMs/);
  assert.throws(() => createAutosaveController({ ...base, scheduler: {} }), /scheduler/);
  assert.throws(() => createAutosaveController({ ...base, onStatus: null }), /onStatus/);
});

test("coalesces changes and reads the latest workspace when the debounce fires", async () => {
  const scheduler = createFakeScheduler();
  const saved = [];
  const statuses = [];
  let source = "first";
  const controller = createAutosaveController({
    getWorkspace: () => makeWorkspace(source),
    repository: { save: async (workspace) => { saved.push(workspace); return { status: "saved" }; } },
    delayMs: 500,
    scheduler,
    onStatus: (status) => statuses.push(status.status),
  });

  assert.deepEqual(controller.schedule(), { status: "scheduled" });
  source = "second";
  controller.schedule();
  assert.equal(scheduler.tasks.size, 1);
  assert.equal([...scheduler.tasks.values()][0].delayMs, 500);
  assert.deepEqual(statuses, ["saving", "saving"]);

  scheduler.runNext();
  const result = await controller.flush();

  assert.equal(result.status, "saved");
  assert.equal(saved.length, 1);
  assert.equal(saved[0].files["main.py"], "second");
  assert.equal(controller.getState().dirty, false);
  assert.deepEqual(statuses, ["saving", "saving", "saved"]);
});

test("manual flush cancels the timer and persists immediately", async () => {
  const scheduler = createFakeScheduler();
  let saveCount = 0;
  const controller = createAutosaveController({
    getWorkspace: () => makeWorkspace("print('manual')"),
    repository: { save: async () => { saveCount += 1; return { status: "saved" }; } },
    scheduler,
  });

  controller.schedule();
  assert.equal(scheduler.tasks.size, 1);
  assert.equal((await controller.flush()).status, "saved");
  assert.equal(scheduler.tasks.size, 0);
  assert.equal(saveCount, 1);
});

test("synchronous workspace readers and repositories persist before flush yields", async () => {
  const events = [];
  const controller = createAutosaveController({
    getWorkspace: () => {
      events.push("snapshot");
      return makeWorkspace("print('pagehide')");
    },
    repository: {
      save: (workspace) => {
        events.push(`save:${workspace.files["main.py"]}`);
        return { status: "saved" };
      },
    },
    scheduler: createFakeScheduler(),
  });

  controller.schedule();
  const pendingFlush = controller.flush();

  // localStorage repositories write synchronously. Do not insert a microtask
  // between snapshot creation and invoking save during page lifecycle events.
  assert.deepEqual(events, ["snapshot", "save:print('pagehide')"]);
  assert.equal((await pendingFlush).status, "saved");
});

test("supports an asynchronous workspace reader", async () => {
  let saveCount = 0;
  const controller = createAutosaveController({
    getWorkspace: async () => makeWorkspace("print('async snapshot')"),
    repository: {
      save: async () => {
        saveCount += 1;
        return { status: "saved" };
      },
    },
    scheduler: createFakeScheduler(),
  });

  controller.schedule();
  assert.equal((await controller.flush()).status, "saved");
  assert.equal(saveCount, 1);
});

test("flush without pending changes does not write again", async () => {
  let saveCount = 0;
  const controller = createAutosaveController({
    getWorkspace: () => makeWorkspace("print(1)"),
    repository: { save: async () => { saveCount += 1; return { status: "saved" }; } },
    scheduler: createFakeScheduler(),
  });

  assert.deepEqual(await controller.flush(), { status: "idle" });
  assert.equal(saveCount, 0);
});

test("concurrent flush calls share one in-flight repository write", async () => {
  const started = deferred();
  const pendingSave = deferred();
  let saveCount = 0;
  const controller = createAutosaveController({
    getWorkspace: () => makeWorkspace("print('once')"),
    repository: {
      save: async () => {
        saveCount += 1;
        started.resolve();
        await pendingSave.promise;
        return { status: "saved" };
      },
    },
    scheduler: createFakeScheduler(),
  });

  controller.schedule();
  const firstFlush = controller.flush();
  await started.promise;
  const secondFlush = controller.flush();
  pendingSave.resolve();

  const results = await Promise.all([firstFlush, secondFlush]);
  assert.equal(saveCount, 1);
  assert.deepEqual(results.map((result) => result.status), ["saved", "saved"]);
});

test("a change during an in-flight save is persisted afterward", async () => {
  const firstStarted = deferred();
  const firstSave = deferred();
  const savedSources = [];
  let source = "first";
  const controller = createAutosaveController({
    getWorkspace: () => makeWorkspace(source),
    repository: {
      save: async (workspace) => {
        savedSources.push(workspace.files["main.py"]);
        if (savedSources.length === 1) {
          firstStarted.resolve();
          return firstSave.promise;
        }
        return { status: "saved" };
      },
    },
    scheduler: createFakeScheduler(),
  });

  controller.schedule();
  const flushPromise = controller.flush();
  await firstStarted.promise;
  source = "second";
  controller.schedule();
  firstSave.resolve({ status: "failed", reason: "temporary_write_failure" });

  const result = await flushPromise;
  assert.equal(result.status, "saved");
  assert.deepEqual(savedSources, ["first", "second"]);
  assert.equal(controller.getState().dirty, false);
});

test("preserves repository result statuses and remains dirty after a failed save", async () => {
  const scheduler = createFakeScheduler();
  const statuses = [];
  let nextResult = { status: "blocked", reason: "unsupported_version", version: 2 };
  const controller = createAutosaveController({
    getWorkspace: () => makeWorkspace("print(1)"),
    repository: { save: async () => nextResult },
    scheduler,
    onStatus: (status) => statuses.push(status),
  });

  controller.schedule();
  const blocked = await controller.flush();
  assert.deepEqual(blocked, { status: "blocked", reason: "unsupported_version", version: 2 });
  assert.equal(controller.getState().dirty, true);

  nextResult = { status: "saved" };
  assert.equal((await controller.flush()).status, "saved");
  assert.equal(controller.getState().dirty, false);
  assert.deepEqual(statuses.map((status) => status.status), ["saving", "blocked", "saved"]);
});

test("maps workspace-reader exceptions and invalid snapshots to invalid", async () => {
  const scheduler = createFakeScheduler();
  const controller = createAutosaveController({
    getWorkspace: () => { throw new Error("missing workspace"); },
    repository: { save: async () => ({ status: "saved" }) },
    scheduler,
  });

  controller.schedule();
  assert.deepEqual(await controller.flush(), { status: "invalid", reason: "workspace_snapshot_failed" });

  const invalidController = createAutosaveController({
    getWorkspace: () => null,
    repository: { save: async () => ({ status: "saved" }) },
    scheduler: createFakeScheduler(),
  });
  invalidController.schedule();
  assert.deepEqual(await invalidController.flush(), { status: "invalid", reason: "invalid_workspace_snapshot" });
});

test("maps repository exceptions and malformed results to failed", async () => {
  for (const repository of [
    { save: async () => { throw new Error("storage failure"); } },
    { save: async () => undefined },
  ]) {
    const controller = createAutosaveController({
      getWorkspace: () => makeWorkspace("print(1)"),
      repository,
      scheduler: createFakeScheduler(),
    });
    controller.schedule();
    const result = await controller.flush();
    assert.equal(result.status, "failed");
  }
});

test("a throwing status callback cannot interrupt persistence", async () => {
  let saveCount = 0;
  const controller = createAutosaveController({
    getWorkspace: () => makeWorkspace("print(1)"),
    repository: { save: async () => { saveCount += 1; return { status: "saved" }; } },
    scheduler: createFakeScheduler(),
    onStatus: () => { throw new Error("render failure"); },
  });

  controller.schedule();
  assert.equal((await controller.flush()).status, "saved");
  assert.equal(saveCount, 1);
});

test("dispose cancels a scheduled save and rejects future operations", async () => {
  const scheduler = createFakeScheduler();
  let saveCount = 0;
  const controller = createAutosaveController({
    getWorkspace: () => makeWorkspace("print(1)"),
    repository: { save: async () => { saveCount += 1; return { status: "saved" }; } },
    scheduler,
  });

  controller.schedule();
  controller.dispose();
  controller.dispose();
  scheduler.runAll();

  assert.equal(scheduler.tasks.size, 0);
  assert.equal(saveCount, 0);
  assert.deepEqual(controller.schedule(), { status: "disposed" });
  assert.deepEqual(await controller.flush(), { status: "disposed" });
  assert.equal(controller.getState().disposed, true);
});

test("disposing during a save does not abort the already-started repository write", async () => {
  const started = deferred();
  const pendingSave = deferred();
  const statuses = [];
  let saveCount = 0;
  const controller = createAutosaveController({
    getWorkspace: () => makeWorkspace("print(1)"),
    repository: {
      save: async () => {
        saveCount += 1;
        started.resolve();
        await pendingSave.promise;
        return { status: "saved" };
      },
    },
    scheduler: createFakeScheduler(),
    onStatus: (status) => statuses.push(status.status),
  });

  controller.schedule();
  const flushPromise = controller.flush();
  await started.promise;
  controller.dispose();
  pendingSave.resolve();

  assert.equal((await flushPromise).status, "saved");
  assert.equal(saveCount, 1);
  assert.deepEqual(statuses, ["saving"]);
});

test("reports scheduler errors but allows a later manual flush", async () => {
  let saveCount = 0;
  const statuses = [];
  const scheduler = {
    setTimeout() { throw new Error("timer unavailable"); },
    clearTimeout() {},
  };
  const controller = createAutosaveController({
    getWorkspace: () => makeWorkspace("print(1)"),
    repository: { save: async () => { saveCount += 1; return { status: "saved" }; } },
    scheduler,
    onStatus: (status) => statuses.push(status.status),
  });

  assert.deepEqual(controller.schedule(), { status: "failed", reason: "scheduler_error" });
  assert.equal(controller.getState().dirty, true);
  assert.equal((await controller.flush()).status, "saved");
  assert.equal(saveCount, 1);
  assert.deepEqual(statuses, ["saving", "failed", "saved"]);
});

test("exposes an immutable diagnostic state snapshot", () => {
  const controller = createAutosaveController({
    getWorkspace: () => makeWorkspace("print(1)"),
    repository: { save: async () => ({ status: "saved" }) },
    scheduler: createFakeScheduler(),
  });

  const state = controller.getState();
  assert.deepEqual(state, {
    disposed: false,
    dirty: false,
    scheduled: false,
    saving: false,
    revision: 0,
  });
  assert.equal(Object.isFrozen(state), true);
});
