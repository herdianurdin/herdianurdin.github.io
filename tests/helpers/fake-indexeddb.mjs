function makeEvent(target) {
  return { target, currentTarget: target, preventDefault() {}, stopPropagation() {} };
}

function invoke(target, type) {
  const handler = target[`on${type}`];
  if (typeof handler === "function") handler.call(target, makeEvent(target));
}

function clone(value) {
  return value === undefined ? undefined : structuredClone(value);
}

function makeError(name, message) {
  return new DOMException(message, name);
}

class FakeRequest {
  constructor() {
    this.result = undefined;
    this.error = null;
    this.onsuccess = null;
    this.onerror = null;
    this.onupgradeneeded = null;
    this.onblocked = null;
  }
}

class FakeObjectStore {
  constructor(transaction, name) {
    this.transaction = transaction;
    this.name = name;
    this.definition = transaction.database.stores.get(name);
    this.keyPath = this.definition?.keyPath;
  }

  get(key) {
    return this.transaction.enqueue(() => {
      const record = this.definition.records.get(JSON.stringify(key));
      return clone(record);
    });
  }

  getAll() {
    return this.transaction.enqueue(() => [...this.definition.records.values()].map(clone));
  }

  clear() {
    if (this.transaction.mode !== "readwrite" && this.transaction.mode !== "versionchange") {
      throw makeError("ReadOnlyError", "Cannot clear in a readonly transaction.");
    }
    return this.transaction.enqueue(() => {
      this.definition.records.clear();
      return undefined;
    });
  }

  put(record) {
    if (this.transaction.mode !== "readwrite" && this.transaction.mode !== "versionchange") {
      throw makeError("ReadOnlyError", "Cannot write in a readonly transaction.");
    }
    return this.transaction.enqueue(() => {
      if (this.transaction.database.failNextWrite) {
        this.transaction.database.failNextWrite = false;
        throw makeError("QuotaExceededError", "Simulated storage quota failure.");
      }
      const key = Array.isArray(this.keyPath)
        ? this.keyPath.map((field) => record[field])
        : record[this.keyPath];
      if (key.some?.((part) => part === undefined) || key === undefined) {
        throw makeError("DataError", "A key path field is missing.");
      }
      this.definition.records.set(JSON.stringify(key), clone(record));
      return key;
    });
  }
}

class FakeTransaction {
  constructor(database, storeNames, mode) {
    this.database = database;
    this.storeNames = Array.isArray(storeNames) ? storeNames : [storeNames];
    this.mode = mode;
    this.oncomplete = null;
    this.onabort = null;
    this.onerror = null;
    this.pending = 0;
    this.finished = false;
    this.aborted = false;
    this.error = null;
    this.backup = new Map();
    for (const name of this.storeNames) {
      const store = database.stores.get(name);
      if (store) this.backup.set(name, new Map([...store.records].map(([key, value]) => [key, clone(value)])));
    }
  }

  objectStore(name) {
    if (!this.storeNames.includes(name)) throw makeError("NotFoundError", `Store ${name} is outside this transaction.`);
    if (!this.database.stores.has(name)) throw makeError("NotFoundError", `Store ${name} does not exist.`);
    return new FakeObjectStore(this, name);
  }

  enqueue(operation) {
    const request = new FakeRequest();
    if (this.finished || this.aborted) {
      request.error = makeError("InvalidStateError", "Transaction is no longer active.");
      queueMicrotask(() => invoke(request, "error"));
      return request;
    }
    this.pending += 1;
    queueMicrotask(() => {
      if (this.aborted) return;
      try {
        request.result = operation();
        invoke(request, "success");
      } catch (error) {
        request.error = error;
        invoke(request, "error");
        this.error = error;
        invoke(this, "error");
        this.abort(error);
      } finally {
        this.pending -= 1;
        this.scheduleCompletion();
      }
    });
    return request;
  }

  scheduleCompletion() {
    if (this.pending !== 0 || this.finished || this.aborted) return;
    queueMicrotask(() => {
      if (this.pending !== 0 || this.finished || this.aborted) return;
      this.finished = true;
      invoke(this, "complete");
    });
  }

  abort(error = makeError("AbortError", "Transaction aborted.")) {
    if (this.finished || this.aborted) return;
    this.aborted = true;
    this.error = error;
    for (const [name, records] of this.backup) {
      const store = this.database.stores.get(name);
      if (store) store.records = records;
    }
    queueMicrotask(() => invoke(this, "abort"));
  }
}

class FakeDatabase {
  constructor(name, version = 0) {
    this.name = name;
    this.version = version;
    this.stores = new Map();
    this.closed = false;
    this.onversionchange = null;
    this.objectStoreNames = {
      contains: (storeName) => this.stores.has(storeName),
    };
  }

  createObjectStore(name, options = {}) {
    if (this.stores.has(name)) throw makeError("ConstraintError", `Store ${name} already exists.`);
    this.stores.set(name, { keyPath: options.keyPath, records: new Map() });
    return new FakeObjectStore(new FakeTransaction(this, [name], "versionchange"), name);
  }

  transaction(storeNames, mode = "readonly") {
    if (this.closed) throw makeError("InvalidStateError", "Database is closed.");
    const names = Array.isArray(storeNames) ? storeNames : [storeNames];
    if (names.some((name) => !this.stores.has(name))) throw makeError("NotFoundError", "Object store does not exist.");
    return new FakeTransaction(this, names, mode);
  }

  close() {
    this.closed = true;
  }
}

export class FakeIndexedDB {
  constructor() {
    this.databases = new Map();
    this.blockNextOpen = false;
    this.failNextWrite = false;
  }

  open(name, version = 1) {
    const request = new FakeRequest();
    queueMicrotask(() => {
      if (this.blockNextOpen) {
        this.blockNextOpen = false;
        invoke(request, "blocked");
        return;
      }
      let database = this.databases.get(name);
      const isNew = !database;
      if (!database) {
        database = new FakeDatabase(name, 0);
        this.databases.set(name, database);
      }
      if (version < database.version) {
        request.error = makeError("VersionError", "Requested database version is older.");
        invoke(request, "error");
        return;
      }
      if (isNew || version > database.version) {
        database.version = version;
        request.result = database;
        request.transaction = new FakeTransaction(database, [], "versionchange");
        invoke(request, "upgradeneeded");
      }
      database.closed = false;
      request.result = database;
      invoke(request, "success");
    });
    return request;
  }
}
