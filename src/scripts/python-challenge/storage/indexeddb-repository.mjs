import {
  getChallengeRecordKey,
  mergeProgressRecords,
  mergeSolutionRecords,
  validateProgressRecord,
  validateSolutionRecord,
} from "./records.mjs";

export const PYTHON_CHALLENGE_DATABASE_NAME = "jurnal-it-python-challenge";
export const PYTHON_CHALLENGE_DATABASE_VERSION = 1;
export const PYTHON_CHALLENGE_OBJECT_STORES = Object.freeze({
  progress: "progress",
  solutions: "solutions",
});

export class PythonChallengeStorageError extends Error {
  constructor(message, { cause, code = "storage_error" } = {}) {
    super(message, cause === undefined ? undefined : { cause });
    this.name = "PythonChallengeStorageError";
    this.code = code;
  }
}

function requestToPromise(request) {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("IndexedDB request failed."));
  });
}

function transactionToPromise(transaction) {
  return new Promise((resolve, reject) => {
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(transaction.error ?? new Error("IndexedDB transaction aborted."));
    transaction.onerror = () => reject(transaction.error ?? new Error("IndexedDB transaction failed."));
  });
}

function normalizeStorageError(error, operation) {
  if (error instanceof PythonChallengeStorageError) return error;
  const name = error?.name ?? "UnknownError";
  const code = name === "QuotaExceededError"
    ? "quota_exceeded"
    : name === "AbortError"
      ? "transaction_aborted"
      : name === "InvalidStateError"
        ? "database_unavailable"
        : "storage_error";
  return new PythonChallengeStorageError(
    `Python Challenge storage ${operation} failed (${name}).`,
    { cause: error, code },
  );
}

function hasStore(database, storeName) {
  return database.objectStoreNames.contains(storeName);
}

/** Native IndexedDB repository for Python Challenge progress and solutions. */
export function createPythonChallengeRepository({
  indexedDB = globalThis.indexedDB,
  databaseName = PYTHON_CHALLENGE_DATABASE_NAME,
  databaseVersion = PYTHON_CHALLENGE_DATABASE_VERSION,
} = {}) {
  if (!indexedDB || typeof indexedDB.open !== "function") {
    throw new PythonChallengeStorageError("IndexedDB is not available in this browser.", {
      code: "storage_unavailable",
    });
  }
  if (typeof databaseName !== "string" || !databaseName.trim()) {
    throw new TypeError("databaseName must be a non-empty string.");
  }
  if (!Number.isSafeInteger(databaseVersion) || databaseVersion < 1) {
    throw new TypeError("databaseVersion must be a positive safe integer.");
  }

  let databasePromise = null;
  let database = null;
  let closed = false;

  function open() {
    if (closed) return Promise.reject(new PythonChallengeStorageError("The repository has been closed.", { code: "closed" }));
    if (database) return Promise.resolve(database);
    if (databasePromise) return databasePromise;

    databasePromise = new Promise((resolve, reject) => {
      let settled = false;
      let request;
      try {
        request = indexedDB.open(databaseName, databaseVersion);
      } catch (error) {
        reject(normalizeStorageError(error, "open"));
        return;
      }

      request.onupgradeneeded = () => {
        const upgradedDatabase = request.result;
        try {
          if (!hasStore(upgradedDatabase, PYTHON_CHALLENGE_OBJECT_STORES.progress)) {
            upgradedDatabase.createObjectStore(PYTHON_CHALLENGE_OBJECT_STORES.progress, {
              keyPath: ["challengeId", "challengeVersion"],
            });
          }
          if (!hasStore(upgradedDatabase, PYTHON_CHALLENGE_OBJECT_STORES.solutions)) {
            upgradedDatabase.createObjectStore(PYTHON_CHALLENGE_OBJECT_STORES.solutions, {
              keyPath: ["challengeId", "challengeVersion"],
            });
          }
        } catch (error) {
          try { request.transaction?.abort(); } catch { /* already inactive */ }
          if (!settled) {
            settled = true;
            reject(normalizeStorageError(error, "upgrade"));
          }
        }
      };

      request.onblocked = () => {
        if (settled) return;
        settled = true;
        reject(new PythonChallengeStorageError(
          "Python Challenge storage is blocked by another open tab. Close other tabs and try again.",
          { code: "database_blocked" },
        ));
      };

      request.onerror = () => {
        if (settled) return;
        settled = true;
        reject(normalizeStorageError(request.error, "open"));
      };

      request.onsuccess = () => {
        const openedDatabase = request.result;
        if (settled || closed) {
          openedDatabase.close();
          if (!settled) {
            settled = true;
            reject(new PythonChallengeStorageError("The repository was closed before the database opened.", { code: "closed" }));
          }
          return;
        }
        database = openedDatabase;
        database.onversionchange = () => {
          database?.close();
          database = null;
          databasePromise = null;
        };
        settled = true;
        resolve(database);
      };
    }).catch((error) => {
      databasePromise = null;
      throw error instanceof PythonChallengeStorageError
        ? error
        : normalizeStorageError(error, "open");
    });

    return databasePromise;
  }

  async function withTransaction(storeNames, mode, operation, work) {
    const db = await open();
    let transaction;
    try {
      transaction = db.transaction(storeNames, mode);
    } catch (error) {
      throw normalizeStorageError(error, operation);
    }

    const done = transactionToPromise(transaction);
    try {
      const value = await work(transaction);
      await done;
      return value;
    } catch (error) {
      try { transaction.abort(); } catch { /* it may already have aborted/completed */ }
      await done.catch(() => {});
      throw normalizeStorageError(error, operation);
    }
  }

  function getFromStore(storeName, key, operation) {
    return withTransaction([storeName], "readonly", operation, async (transaction) => {
      const value = await requestToPromise(transaction.objectStore(storeName).get(key));
      if (value == null) return null;
      return storeName === PYTHON_CHALLENGE_OBJECT_STORES.progress
        ? validateProgressRecord(value)
        : validateSolutionRecord(value);
    });
  }

  function getAllFromStore(storeName, operation) {
    return withTransaction([storeName], "readonly", operation, async (transaction) => {
      const records = await requestToPromise(transaction.objectStore(storeName).getAll());
      const validate = storeName === PYTHON_CHALLENGE_OBJECT_STORES.progress
        ? validateProgressRecord
        : validateSolutionRecord;
      return records.map(validate);
    });
  }

  function putToStore(storeName, record, operation) {
    return withTransaction([storeName], "readwrite", operation, (transaction) =>
      requestToPromise(transaction.objectStore(storeName).put(record)).then(() => record),
    );
  }

  function updateProgress(challengeId, challengeVersion, updater) {
    const key = getChallengeRecordKey(challengeId, challengeVersion);
    if (typeof updater !== "function") throw new TypeError("updater must be a function.");

    return open().then((db) => new Promise((resolve, reject) => {
      let transaction;
      try {
        transaction = db.transaction([PYTHON_CHALLENGE_OBJECT_STORES.progress], "readwrite");
      } catch (error) {
        reject(normalizeStorageError(error, "update progress"));
        return;
      }

      const done = transactionToPromise(transaction);
      let nextRecord = null;
      let request;
      try {
        const store = transaction.objectStore(PYTHON_CHALLENGE_OBJECT_STORES.progress);
        request = store.get(key);
      } catch (error) {
        try { transaction.abort(); } catch { /* already aborted */ }
        reject(normalizeStorageError(error, "update progress"));
        return;
      }

      request.onerror = () => {
        try { transaction.abort(); } catch { /* request may already abort transaction */ }
      };
      request.onsuccess = () => {
        try {
          nextRecord = validateProgressRecord(updater(request.result ?? null));
          if (nextRecord.challengeId !== challengeId || nextRecord.challengeVersion !== challengeVersion) {
            throw new TypeError("Progress updates must preserve the requested challenge version key.");
          }
          transaction.objectStore(PYTHON_CHALLENGE_OBJECT_STORES.progress).put(nextRecord);
        } catch (error) {
          try { transaction.abort(); } catch { /* already inactive */ }
          reject(normalizeStorageError(error, "update progress"));
        }
      };

      done.then(() => resolve(nextRecord), (error) => reject(normalizeStorageError(error, "update progress")));
    }));
  }

  return Object.freeze({
    open,
    getProgress(challengeId, challengeVersion) {
      return getFromStore(
        PYTHON_CHALLENGE_OBJECT_STORES.progress,
        getChallengeRecordKey(challengeId, challengeVersion),
        "read progress",
      );
    },
    listProgress() {
      return getAllFromStore(PYTHON_CHALLENGE_OBJECT_STORES.progress, "list progress");
    },
    saveProgress(record) {
      return putToStore(
        PYTHON_CHALLENGE_OBJECT_STORES.progress,
        validateProgressRecord(record),
        "save progress",
      );
    },
    updateProgress,
    getSolution(challengeId, challengeVersion) {
      return getFromStore(
        PYTHON_CHALLENGE_OBJECT_STORES.solutions,
        getChallengeRecordKey(challengeId, challengeVersion),
        "read solution",
      );
    },
    listSolutions() {
      return getAllFromStore(PYTHON_CHALLENGE_OBJECT_STORES.solutions, "list solutions");
    },
    saveSolution(record) {
      return putToStore(
        PYTHON_CHALLENGE_OBJECT_STORES.solutions,
        validateSolutionRecord(record),
        "save solution",
      );
    },
    async importSnapshot(snapshot, strategy = "merge") {
      if (strategy !== "merge" && strategy !== "replace") {
        throw new TypeError("Import strategy must be merge or replace.");
      }
      if (!snapshot || typeof snapshot !== "object" || Array.isArray(snapshot)) {
        throw new TypeError("Import snapshot must be an object.");
      }
      if (!Array.isArray(snapshot.progress) || !Array.isArray(snapshot.solutions)) {
        throw new TypeError("Import snapshot must contain progress and solutions arrays.");
      }

      const validateUniqueRecords = (records, validate, label) => {
        const seen = new Set();
        return records.map((record, index) => {
          const valid = validate(record);
          const key = JSON.stringify(getChallengeRecordKey(valid.challengeId, valid.challengeVersion));
          if (seen.has(key)) throw new TypeError(`Duplicate ${label} record at index ${index}.`);
          seen.add(key);
          return valid;
        });
      };

      const incomingProgress = validateUniqueRecords(snapshot.progress, validateProgressRecord, "progress");
      const incomingSolutions = validateUniqueRecords(snapshot.solutions, validateSolutionRecord, "solution");

      return withTransaction(
        [PYTHON_CHALLENGE_OBJECT_STORES.progress, PYTHON_CHALLENGE_OBJECT_STORES.solutions],
        "readwrite",
        "import snapshot",
        (transaction) => new Promise((resolve, reject) => {
          const progressStore = transaction.objectStore(PYTHON_CHALLENGE_OBJECT_STORES.progress);
          const solutionsStore = transaction.objectStore(PYTHON_CHALLENGE_OBJECT_STORES.solutions);

          const queueWrites = (nextProgress, nextSolutions) => {
            try {
              for (const record of nextProgress) progressStore.put(record);
              for (const record of nextSolutions) solutionsStore.put(record);
              resolve({
                strategy,
                progressCount: nextProgress.length,
                solutionCount: nextSolutions.length,
              });
            } catch (error) {
              reject(error);
            }
          };

          if (strategy === "replace") {
            try {
              progressStore.clear();
              solutionsStore.clear();
              queueWrites(incomingProgress, incomingSolutions);
            } catch (error) {
              reject(error);
            }
            return;
          }

          let localProgress = null;
          let localSolutions = null;
          let completedReads = 0;

          const finishRead = () => {
            completedReads += 1;
            if (completedReads !== 2) return;

            try {
              const progressByKey = new Map(localProgress.map((record) => [
                JSON.stringify(getChallengeRecordKey(record.challengeId, record.challengeVersion)),
                validateProgressRecord(record),
              ]));
              const solutionsByKey = new Map(localSolutions.map((record) => [
                JSON.stringify(getChallengeRecordKey(record.challengeId, record.challengeVersion)),
                validateSolutionRecord(record),
              ]));

              for (const record of incomingProgress) {
                const key = JSON.stringify(getChallengeRecordKey(record.challengeId, record.challengeVersion));
                const local = progressByKey.get(key);
                progressByKey.set(key, local ? mergeProgressRecords(local, record) : record);
              }
              for (const record of incomingSolutions) {
                const key = JSON.stringify(getChallengeRecordKey(record.challengeId, record.challengeVersion));
                const local = solutionsByKey.get(key);
                solutionsByKey.set(key, local ? mergeSolutionRecords(local, record) : record);
              }

              queueWrites([...progressByKey.values()], [...solutionsByKey.values()]);
            } catch (error) {
              reject(error);
            }
          };

          const progressRequest = progressStore.getAll();
          const solutionsRequest = solutionsStore.getAll();
          progressRequest.onsuccess = () => {
            localProgress = progressRequest.result;
            finishRead();
          };
          solutionsRequest.onsuccess = () => {
            localSolutions = solutionsRequest.result;
            finishRead();
          };
          progressRequest.onerror = () => reject(progressRequest.error ?? new Error("Unable to read progress for import."));
          solutionsRequest.onerror = () => reject(solutionsRequest.error ?? new Error("Unable to read solutions for import."));
        }),
      );
    },
    readSnapshot() {
      return withTransaction(
        [PYTHON_CHALLENGE_OBJECT_STORES.progress, PYTHON_CHALLENGE_OBJECT_STORES.solutions],
        "readonly",
        "read snapshot",
        async (transaction) => {
          const progressRequest = requestToPromise(
            transaction.objectStore(PYTHON_CHALLENGE_OBJECT_STORES.progress).getAll(),
          );
          const solutionsRequest = requestToPromise(
            transaction.objectStore(PYTHON_CHALLENGE_OBJECT_STORES.solutions).getAll(),
          );
          const [progress, solutions] = await Promise.all([progressRequest, solutionsRequest]);
          return {
            progress: progress.map(validateProgressRecord),
            solutions: solutions.map(validateSolutionRecord),
          };
        },
      );
    },
    close() {
      closed = true;
      database?.close();
      database = null;
      databasePromise = null;
    },
  });
}
