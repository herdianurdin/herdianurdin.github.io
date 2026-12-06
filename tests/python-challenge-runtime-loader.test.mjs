import test from "node:test";
import assert from "node:assert/strict";
import { loadSkulptRuntimeAssets } from "../src/scripts/python-challenge/runtime-loader.mjs";

function createDocumentMock() {
  const scripts = [];
  return {
    scripts,
    createElement(name) {
      assert.equal(name, "script");
      const listeners = new Map();
      return {
        addEventListener(type, callback) { listeners.set(type, callback); },
        remove() { this.removed = true; },
        dispatch(type) { listeners.get(type)?.(); },
      };
    },
    head: {
      appendChild(script) {
        scripts.push(script);
        queueMicrotask(() => script.dispatch("load"));
      },
    },
  };
}

test("loads Skulpt and its standard library sequentially with SRI", async () => {
  const documentRef = createDocumentMock();
  const Sk = { configure() {}, importMainWithBody() {}, misceval: { asyncToPromise() {} }, python3: { python3: true } };
  const runtimeAssets = {
    script: { url: "https://runtime.example/skulpt.js", integrity: "sha384-runtime" },
    standardLibrary: { url: "https://runtime.example/stdlib.js", integrity: "sha384-stdlib" },
  };

  const loaded = await loadSkulptRuntimeAssets({
    runtimeAssets,
    documentRef,
    globalRef: { Sk },
  });

  assert.equal(loaded, Sk);
  assert.deepEqual(documentRef.scripts.map((script) => script.src), [
    runtimeAssets.script.url,
    runtimeAssets.standardLibrary.url,
  ]);
  assert.deepEqual(documentRef.scripts.map((script) => script.integrity), [
    runtimeAssets.script.integrity,
    runtimeAssets.standardLibrary.integrity,
  ]);
  assert.ok(documentRef.scripts.every((script) => script.crossOrigin === "anonymous" && script.async === true));
});

test("reuses successfully loaded assets on later calls", async () => {
  const documentRef = createDocumentMock();
  const Sk = { configure() {}, importMainWithBody() {}, misceval: { asyncToPromise() {} }, python3: { python3: true } };
  const runtimeAssets = {
    script: { url: "https://cache.example/skulpt.js", integrity: "sha384-runtime" },
    standardLibrary: { url: "https://cache.example/stdlib.js", integrity: "sha384-stdlib" },
  };

  await loadSkulptRuntimeAssets({ runtimeAssets, documentRef, globalRef: { Sk } });
  await loadSkulptRuntimeAssets({ runtimeAssets, documentRef, globalRef: { Sk } });
  assert.equal(documentRef.scripts.length, 2);
});

test("rejects incomplete assets or a missing browser document", async () => {
  await assert.rejects(loadSkulptRuntimeAssets({ runtimeAssets: {} }), /browser document/);
  await assert.rejects(loadSkulptRuntimeAssets({
    runtimeAssets: { script: {}, standardLibrary: {} },
    documentRef: createDocumentMock(),
    globalRef: { Sk: { configure() {}, importMainWithBody() {}, misceval: { asyncToPromise() {} } } },
  }), /URL and integrity/);
});

test("rejects when the runtime script does not initialize Skulpt", async () => {
  const documentRef = createDocumentMock();
  await assert.rejects(loadSkulptRuntimeAssets({
    runtimeAssets: {
      script: { url: "https://missing.example/skulpt.js", integrity: "sha384-runtime" },
      standardLibrary: { url: "https://missing.example/stdlib.js", integrity: "sha384-stdlib" },
    },
    documentRef,
    globalRef: {},
  }), /did not initialize/);
});

test("rejects a Skulpt runtime that does not expose Python 3 semantics", async () => {
  const documentRef = createDocumentMock();
  await assert.rejects(loadSkulptRuntimeAssets({
    runtimeAssets: {
      script: { url: "https://legacy.example/skulpt.js", integrity: "sha384-runtime" },
      standardLibrary: { url: "https://legacy.example/stdlib.js", integrity: "sha384-stdlib" },
    },
    documentRef,
    globalRef: {
      Sk: { configure() {}, importMainWithBody() {}, misceval: { asyncToPromise() {} } },
    },
  }), /compatible Python 3 runtime/);
});
