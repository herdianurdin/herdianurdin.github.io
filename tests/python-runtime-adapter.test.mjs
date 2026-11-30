import test from "node:test";
import assert from "node:assert/strict";
import {
  createSkulptPythonRuntimeAdapter,
  PYTHON_RUNTIME_DEFAULTS,
} from "../src/scripts/playground/adapters/python/skulpt-python-runtime-adapter.mjs";

function createSkulptMock({ execute = async () => undefined } = {}) {
  const state = { config: null, calls: [], execute };
  const Skulpt = {
    builtinFiles: { files: { "src/lib/math.js": "builtin-math" } },
    configure(config) { state.config = config; state.calls.push(["configure", config]); },
    importMainWithBody(...args) { state.calls.push(["importMainWithBody", ...args]); return state.execute(...args); },
    misceval: {
      asyncToPromise(factory) {
        state.calls.push(["asyncToPromise"]);
        return Promise.resolve().then(factory);
      },
    },
  };
  return { Skulpt, state };
}

const files = Object.assign(Object.create(null), {
  "main.py": "print('hello')",
  "helper.py": "value = 42",
});

test("configures Skulpt with output, Python input, file reader, and execution limits", async () => {
  const mock = createSkulptMock();
  const outputs = [];
  const inputs = [];
  const translate = (_key, values, fallback) => fallback.replace("{filename}", values.filename ?? "");
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt,
    getFiles: () => files,
    requestInput: (prompt) => { inputs.push(prompt); return Promise.resolve("answer"); },
    translate,
  });

  const result = await runtime.execute({ source: files["main.py"], output: (value) => outputs.push(value) });
  assert.equal(result.status, "completed");
  assert.equal(mock.state.config.execLimit, PYTHON_RUNTIME_DEFAULTS.executionLimitMs);
  assert.equal(mock.state.config.yieldLimit, PYTHON_RUNTIME_DEFAULTS.yieldIntervalMs);
  mock.state.config.output("shown");
  assert.deepEqual(outputs, ["shown"]);
  assert.equal(mock.state.config.read("./helper.py"), files["helper.py"]);
  assert.equal(mock.state.config.read("src/lib/math.js"), "builtin-math");
  assert.equal(await mock.state.config.inputfun("name? "), "answer");
  assert.deepEqual(inputs, ["name? "]);
  assert.deepEqual(mock.state.calls.find(([name]) => name === "importMainWithBody"), [
    "importMainWithBody", "<stdin>", false, files["main.py"], true,
  ]);
});

test("maps ordinary runtime errors and time-limit errors using existing translation keys", async () => {
  const ordinary = createSkulptMock({ execute: () => { throw new Error("NameError: missing"); } });
  const normalRuntime = createSkulptPythonRuntimeAdapter({
    Skulpt: ordinary.Skulpt, getFiles: () => files, requestInput: async () => "",
    translate: (key, _values, fallback) => key === "errorPrefix" ? "[ERROR-ID]" : fallback,
  });
  const normalResult = await normalRuntime.execute({ source: "bad", output() {} });
  assert.equal(normalResult.status, "error");
  assert.equal(normalResult.kind, "runtime_error");
  assert.match(normalResult.message, /\[ERROR-ID\]: Error: NameError: missing/);

  const timeout = createSkulptMock({ execute: () => { const error = new Error("Program exceeded run time limit"); error.tp$name = "TimeLimitError"; throw error; } });
  const timeoutRuntime = createSkulptPythonRuntimeAdapter({
    Skulpt: timeout.Skulpt, getFiles: () => files, requestInput: async () => "",
  });
  const timeoutResult = await timeoutRuntime.execute({ source: "while True: pass", output() {} });
  assert.equal(timeoutResult.kind, "time_limit");
  assert.match(timeoutResult.message, /10-second execution limit/);
});

test("reports missing project files through the injected translation fallback", async () => {
  const mock = createSkulptMock();
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => files, requestInput: async () => "",
  });
  await runtime.execute({ source: "", output() {} });
  assert.throws(() => mock.state.config.read("./missing.py"), /File not found: 'missing.py'/);
});

test("exposes explicit unsupported cancellation and idempotent disposal", async () => {
  const mock = createSkulptMock();
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => files, requestInput: async () => "",
  });
  assert.deepEqual(await runtime.initialize(), { status: "ready" });
  assert.deepEqual(await runtime.cancel(), { status: "unsupported", reason: "skulpt_cancellation_unavailable" });
  assert.deepEqual(await runtime.dispose(), { status: "disposed" });
  assert.deepEqual(await runtime.dispose(), { status: "disposed" });
  assert.deepEqual(await runtime.execute({ source: "", output() {} }), { status: "disposed" });
});

test("rejects invalid runtime dependencies, limits, and execution requests", async () => {
  assert.throws(() => createSkulptPythonRuntimeAdapter(), /Skulpt runtime/);
  const mock = createSkulptMock();
  assert.throws(() => createSkulptPythonRuntimeAdapter({ Skulpt: mock.Skulpt }), /getFiles/);
  assert.throws(() => createSkulptPythonRuntimeAdapter({ Skulpt: mock.Skulpt, getFiles: () => files }), /requestInput/);
  assert.throws(() => createSkulptPythonRuntimeAdapter({ Skulpt: mock.Skulpt, getFiles: () => files, requestInput() {}, executionLimitMs: 0 }), /executionLimitMs/);
  const runtime = createSkulptPythonRuntimeAdapter({ Skulpt: mock.Skulpt, getFiles: () => files, requestInput() {} });
  assert.deepEqual(await runtime.execute({ source: 3, output() {} }), { status: "invalid", reason: "invalid_source" });
  assert.deepEqual(await runtime.execute({ source: "" }), { status: "invalid", reason: "invalid_output" });
});
