const DEFAULT_DELAY_MS = 500;

function createDefaultScheduler() {
  return {
    setTimeout(callback, delayMs) {
      return setTimeout(callback, delayMs);
    },
    clearTimeout(handle) {
      clearTimeout(handle);
    },
  };
}

function isRepository(repository) {
  return repository !== null &&
    typeof repository === "object" &&
    typeof repository.save === "function";
}

function normalizeRepositoryResult(result) {
  if (
    result === null ||
    typeof result !== "object" ||
    typeof result.status !== "string" ||
    result.status.length === 0
  ) {
    return { status: "failed", reason: "invalid_repository_result" };
  }

  return result;
}

/**
 * Create a debounced autosave controller independent from browser DOM APIs.
 *
 * `getWorkspace` is called when a save is flushed, not when it is scheduled,
 * so a debounced save always reads the latest editor/workspace state.
 *
 * `repository.save` may be synchronous or asynchronous. A newer workspace
 * scheduled while a save is in flight is flushed after the current save,
 * preventing an older snapshot from becoming the final persisted state.
 */
export function createAutosaveController({
  getWorkspace,
  repository,
  delayMs = DEFAULT_DELAY_MS,
  scheduler = createDefaultScheduler(),
  onStatus = () => {},
} = {}) {
  if (typeof getWorkspace !== "function") {
    throw new TypeError("getWorkspace must be a function.");
  }
  if (!isRepository(repository)) {
    throw new TypeError("repository.save must be a function.");
  }
  if (!Number.isSafeInteger(delayMs) || delayMs < 0) {
    throw new TypeError("delayMs must be a non-negative safe integer.");
  }
  if (
    scheduler === null ||
    typeof scheduler !== "object" ||
    typeof scheduler.setTimeout !== "function" ||
    typeof scheduler.clearTimeout !== "function"
  ) {
    throw new TypeError("scheduler must provide setTimeout() and clearTimeout().");
  }
  if (typeof onStatus !== "function") {
    throw new TypeError("onStatus must be a function.");
  }

  let timerHandle = null;
  let disposed = false;
  let dirty = false;
  let revision = 0;
  /** @type {{ revision: number, promise: ReturnType<typeof persistSnapshot> } | null} */
  let inFlight = null;
  let lastResult = { status: "idle" };

  function notify(result) {
    if (disposed) return;
    try {
      onStatus(result);
    } catch {
      // A presentation callback must not interrupt persistence.
    }
  }

  function cancelTimer() {
    if (timerHandle === null) return;
    try {
      scheduler.clearTimeout(timerHandle);
    } catch {
      // A late timer callback is harmless because flush() checks disposal/state.
    } finally {
      timerHandle = null;
    }
  }

  async function persistSnapshot(snapshotRevision) {
    let workspace;
    try {
      workspace = getWorkspace();
      // Keep synchronous snapshot readers synchronous. This matters for
      // pagehide/visibility flushes backed by synchronous localStorage writes.
      if (workspace && typeof workspace.then === "function") {
        workspace = await workspace;
      }
    } catch {
      const result = {
        status: "invalid",
        reason: "workspace_snapshot_failed",
      };
      lastResult = result;
      dirty = true;
      notify(result);
      return result;
    }

    if (workspace === null || typeof workspace !== "object") {
      const result = { status: "invalid", reason: "invalid_workspace_snapshot" };
      lastResult = result;
      dirty = true;
      notify(result);
      return result;
    }

    let result;
    try {
      result = normalizeRepositoryResult(await repository.save(workspace));
    } catch {
      result = { status: "failed", reason: "repository_save_failed" };
    }

    lastResult = result;
    dirty = result.status !== "saved" || revision !== snapshotRevision;

    notify(result);
    return result;
  }

  async function flush() {
    if (disposed) return { status: "disposed" };
    cancelTimer();

    if (inFlight !== null) {
      const pending = inFlight;
      const result = await pending.promise;
      if (disposed) return { status: "disposed" };

      if (dirty && revision !== pending.revision) {
        return flush();
      }
      return result;
    }

    if (!dirty) return lastResult;

    const snapshotRevision = revision;
    const pending = {
      revision: snapshotRevision,
      promise: persistSnapshot(snapshotRevision),
    };
    inFlight = pending;

    const result = await pending.promise;
    if (inFlight === pending) inFlight = null;

    if (disposed) return result;
    if (dirty && revision !== snapshotRevision) {
      return flush();
    }

    return result;
  }

  function schedule() {
    if (disposed) return { status: "disposed" };

    revision += 1;
    dirty = true;
    notify({ status: "saving" });
    cancelTimer();

    try {
      const handle = scheduler.setTimeout(() => {
        timerHandle = null;
        void flush();
      }, delayMs);
      if (handle === null || handle === undefined) {
        throw new Error("scheduler did not return a timer handle");
      }
      timerHandle = handle;
      return { status: "scheduled" };
    } catch {
      notify({ status: "failed", reason: "scheduler_error" });
      return { status: "failed", reason: "scheduler_error" };
    }
  }

  function dispose() {
    if (disposed) return;
    cancelTimer();
    disposed = true;
  }

  function getState() {
    return Object.freeze({
      disposed,
      dirty,
      scheduled: timerHandle !== null,
      saving: inFlight !== null,
      revision,
    });
  }

  return Object.freeze({ schedule, flush, dispose, getState });
}
