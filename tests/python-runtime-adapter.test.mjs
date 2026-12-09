import test from "node:test";
import assert from "node:assert/strict";
import {
  createSkulptPythonRuntimeAdapter,
  isSkulptRuntimeCompatible,
  PYTHON_RUNTIME_DEFAULTS,
} from "../src/scripts/playground/adapters/python/skulpt-python-runtime-adapter.mjs";

function createSkulptMock({ execute = async () => undefined } = {}) {
  const state = { config: null, calls: [], execute };
  const Skulpt = {
    builtinFiles: { files: { "src/lib/math.js": "builtin-math" } },
    python3: { python3: true, division: true, print_function: true },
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

function createPromiseSuspensionSkulpt(promise) {
  const state = { config: null, handlers: null, resumeCount: 0 };
  const suspension = {
    data: { type: "Sk.promise", promise },
    resume() {
      state.resumeCount += 1;
      if (this.data.error) throw this.data.error;
      return this.data.result;
    },
  };
  const Skulpt = {
    builtinFiles: { files: {} },
    python3: { python3: true, division: true, print_function: true },
    configure(config) { state.config = config; },
    importMainWithBody() { return suspension; },
    misceval: {
      asyncToPromise(factory, handlers) {
        state.handlers = handlers;
        try {
          const result = factory();
          const handler = handlers?.["Sk.promise"];
          return handler ? Promise.resolve(handler(result)) : Promise.resolve(result);
        } catch (error) {
          return Promise.reject(error);
        }
      },
    },
  };
  return { Skulpt, state };
}

function createSkulptException(type, message, { filename = "<stdin>", line = 1 } = {}) {
  return {
    tp$name: type,
    traceback: [{ filename, lineno: line }],
    toString() { return `${type}: ${message} on line ${line}`; },
  };
}

const files = Object.assign(Object.create(null), {
  "main.py": "print('hello')",
  "helper.py": "value = 42",
});

const translations = {
  errorPrefix: "[ERROR-ID]",
  pythonSyntaxMessage: "Kesalahan sintaks Python.",
  pythonUnclosedDelimiterMessage: "Ada tanda pembuka yang belum ditutup.",
  pythonUnclosedDelimiterHint: "Periksa pasangan tanda kurung.",
  pythonUnclosedStringMessage: "String belum ditutup.",
  pythonUnclosedStringHint: "Periksa tanda kutip.",
  pythonMissingIndentationMessage: "Blok setelah '{statement}' pada baris {headerLine} belum diberi indentasi.",
  pythonMissingIndentationHint: "Tambahkan 4 spasi setelah '{statement}'.",
  pythonNameMessage: "Nama belum dikenali.",
  pythonNameHint: "Periksa nama variabel atau fungsi.",
  pythonErrorLocation: "Lokasi: {location}",
  pythonErrorLine: "baris {line}",
  pythonErrorColumn: "kolom {column}",
  pythonUnknownMessage: "Kesalahan Python tidak dikenal.",
  pythonUnknownHint: "Periksa kembali kode.",
};

function translate(key, values = {}, fallback = "") {
  const template = translations[key] ?? fallback;
  return String(template).replace(/\{(\w+)\}/g, (match, name) =>
    Object.hasOwn(values, name) ? String(values[name]) : match,
  );
}

test("configures Skulpt with output, Python input, file reader, and execution limits", async () => {
  const mock = createSkulptMock();
  const outputs = [];
  const inputs = [];
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt,
    getFiles: () => files,
    requestInput: (prompt) => { inputs.push(prompt); return Promise.resolve("answer"); },
    translate,
  });

  const result = await runtime.execute({ source: files["main.py"], output: (value) => outputs.push(value) });
  assert.equal(result.status, "completed");
  assert.equal(Object.hasOwn(result, "message"), false, "normal execution must not add a diagnostic spacer");
  assert.equal(mock.state.config.__future__, mock.Skulpt.python3);
  assert.equal(mock.state.config.__future__.python3, true);
  assert.equal(mock.state.config.__future__.division, true);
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

test("normalizes typed Python exceptions and keeps the raw error for diagnostics", async () => {
  const exception = createSkulptException("NameError", "name 'nilai' is not defined", { line: 3 });
  const mock = createSkulptMock({ execute: () => { throw exception; } });
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => files, requestInput: async () => "", translate,
  });

  const result = await runtime.execute({ source: "print(nilai)", output() {} });
  assert.equal(result.status, "error");
  assert.equal(result.kind, "name_error");
  assert.equal(result.errorType, "NameError");
  assert.equal(result.location.filename, "main.py");
  assert.equal(result.location.line, 3);
  assert.match(result.message, /Nama belum dikenali/);
  assert.match(result.message, /main\.py, baris 3/);
  assert.ok(result.message.startsWith("\n[ERROR-ID]"), "diagnostics keep one blank line before the error block");
  assert.doesNotMatch(result.message, /name 'nilai' is not defined/);
  assert.match(result.rawError, /name 'nilai' is not defined/);
});

test("normalizes Skulpt's stdin.py traceback label to the active entry file", async () => {
  const exception = createSkulptException("NameError", "name not defined", {
    filename: "<stdin>.py", line: 2,
  });
  const mock = createSkulptMock({ execute: () => { throw exception; } });
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => files, requestInput: async () => "", translate,
  });

  const result = await runtime.execute({ source: "print('hello')\nprint(unknown)", output() {} });
  assert.equal(result.location.filename, "main.py");
  assert.equal(result.location.line, 2);
});

test("points an unfinished opening delimiter to its source position, not the EOF line", async () => {
  const source = 'print("Say What!!"';
  const exception = createSkulptException("SyntaxError", "EOF in multi-line statement", { line: 2 });
  const mock = createSkulptMock({ execute: () => { throw exception; } });
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => files, requestInput: async () => "", translate,
  });

  const result = await runtime.execute({ source, output() {} });
  assert.equal(result.kind, "syntax_error");
  assert.deepEqual(result.location, { filename: "main.py", line: 1, column: 6 });
  assert.match(result.message, /Ada tanda pembuka yang belum ditutup/);
  assert.match(result.message, /main\.py, baris 1, kolom 6/);
  assert.doesNotMatch(result.message, /EOF in multi-line statement/);
});

test("detects an unclosed string without confusing its contents for delimiters", async () => {
  const source = "print('teks [ masih terbuka)";
  const exception = createSkulptException("SyntaxError", "EOF in multi-line string", { line: 1 });
  const mock = createSkulptMock({ execute: () => { throw exception; } });
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => files, requestInput: async () => "", translate,
  });

  const result = await runtime.execute({ source, output() {} });
  assert.equal(result.kind, "syntax_error");
  assert.equal(result.location.line, 1);
  assert.equal(result.location.column, 7);
  assert.match(result.message, /String belum ditutup/);
});

test("uses the traceback filename to inspect syntax errors in imported workspace files", async () => {
  const workspaceFiles = Object.assign(Object.create(null), files, {
    "helper.py": "def helper():\n    print('not closed'",
  });
  const exception = createSkulptException("SyntaxError", "EOF in multi-line statement", {
    filename: "helper.py", line: 3,
  });
  const mock = createSkulptMock({ execute: () => { throw exception; } });
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => workspaceFiles, requestInput: async () => "", translate,
  });

  const result = await runtime.execute({ source: "import helper", output() {} });
  assert.equal(result.location.filename, "helper.py");
  assert.equal(result.location.line, 2);
  assert.match(result.message, /helper\.py, baris 2/);
});

test("suggests a missing indentation after an if block when Skulpt reports a generic SyntaxError", async () => {
  const source = "if True:\nprint('hello')";
  const exception = createSkulptException("SyntaxError", "bad input", { line: 2 });
  const mock = createSkulptMock({ execute: () => { throw exception; } });
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => files, requestInput: async () => "", translate,
  });

  const result = await runtime.execute({ source, output() {} });
  assert.equal(result.status, "error");
  assert.equal(result.kind, "indentation_error");
  assert.deepEqual(result.location, { filename: "main.py", line: 2, column: 1 });
  assert.match(result.message, /Blok setelah 'if' pada baris 1 belum diberi indentasi/);
  assert.match(result.message, /Tambahkan 4 spasi setelah 'if'/);
  assert.ok(result.message.startsWith("\n[ERROR-ID]"));
});

test("detects missing indentation after compound statements with comments and blank lines", async () => {
  const source = "def hitung():  # function body\n\n# komentar pengantar\nprint(1)";
  const exception = createSkulptException("SyntaxError", "bad input", { line: 4 });
  const mock = createSkulptMock({ execute: () => { throw exception; } });
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => files, requestInput: async () => "", translate,
  });

  const result = await runtime.execute({ source, output() {} });
  assert.equal(result.kind, "indentation_error");
  assert.deepEqual(result.location, { filename: "main.py", line: 4, column: 1 });
  assert.match(result.message, /'def' pada baris 1/);
});

test("measures tab indentation correctly and points to the under-indented nested body", async () => {
  const source = "if True:\n\tif True:\n\tprint('hello')";
  const exception = createSkulptException("SyntaxError", "bad input", { line: 3 });
  const mock = createSkulptMock({ execute: () => { throw exception; } });
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => files, requestInput: async () => "", translate,
  });

  const result = await runtime.execute({ source, output() {} });
  assert.equal(result.kind, "indentation_error");
  assert.deepEqual(result.location, { filename: "main.py", line: 3, column: 9 });
  assert.match(result.message, /pada baris 2/);
});

test("reports a block header with no body at end of file", async () => {
  const source = "if True:";
  const exception = createSkulptException("SyntaxError", "bad input", { line: 1 });
  const mock = createSkulptMock({ execute: () => { throw exception; } });
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => files, requestInput: async () => "", translate,
  });

  const result = await runtime.execute({ source, output() {} });
  assert.equal(result.kind, "indentation_error");
  assert.deepEqual(result.location, { filename: "main.py", line: 1, column: 1 });
});

test("does not mistake code-like text inside a multiline string for a block header", async () => {
  const source = '"""\nif True:\nprint("not a block")\n"""\nprint("done")';
  const exception = createSkulptException("SyntaxError", "bad input", { line: 5 });
  const mock = createSkulptMock({ execute: () => { throw exception; } });
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => files, requestInput: async () => "", translate,
  });

  const result = await runtime.execute({ source, output() {} });
  assert.equal(result.kind, "syntax_error");
  assert.match(result.message, /Kesalahan sintaks Python/);
  assert.doesNotMatch(result.message, /belum diberi indentasi/);
});

test("does not inspect apparent block headers after an unterminated single-line string", async () => {
  const source = 'text = "string belum ditutup\nif True:\nprint("hello")';
  const exception = createSkulptException("SyntaxError", "bad input", { line: 3 });
  const mock = createSkulptMock({ execute: () => { throw exception; } });
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => files, requestInput: async () => "", translate,
  });

  const result = await runtime.execute({ source, output() {} });
  assert.equal(result.kind, "syntax_error");
  assert.doesNotMatch(result.message, /belum diberi indentasi/);
});

test("does not report missing indentation when the block body is indented", async () => {
  const source = "if True:\n    print('hello')";
  const exception = createSkulptException("SyntaxError", "unrelated syntax failure", { line: 2 });
  const mock = createSkulptMock({ execute: () => { throw exception; } });
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => files, requestInput: async () => "", translate,
  });

  const result = await runtime.execute({ source, output() {} });
  assert.equal(result.kind, "syntax_error");
  assert.match(result.message, /Kesalahan sintaks Python/);
  assert.doesNotMatch(result.message, /belum diberi indentasi/);
});

test("maps time-limit errors without exposing the raw English runtime message", async () => {
  const timeout = createSkulptMock({
    execute: () => { throw createSkulptException("TimeLimitError", "Program exceeded run time limit"); },
  });
  const timeoutRuntime = createSkulptPythonRuntimeAdapter({
    Skulpt: timeout.Skulpt, getFiles: () => files, requestInput: async () => "",
  });
  const timeoutResult = await timeoutRuntime.execute({ source: "while True: pass", output() {} });
  assert.equal(timeoutResult.kind, "time_limit");
  assert.match(timeoutResult.message, /10-second execution limit/);
  assert.ok(timeoutResult.message.startsWith("\n[PROGRAM STOPPED]"));
  assert.doesNotMatch(timeoutResult.message, /Program exceeded run time limit/);
  assert.match(timeoutResult.rawError, /Program exceeded run time limit/);
});

test("falls back to a localized generic diagnostic for unknown JavaScript-side errors", async () => {
  const mock = createSkulptMock({ execute: () => { throw new Error("unexpected native failure"); } });
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => files, requestInput: async () => "", translate,
  });
  const result = await runtime.execute({ source: "print('hello')", output() {} });

  assert.equal(result.kind, "runtime_error");
  assert.equal(result.errorType, "UnknownError");
  assert.match(result.message, /Kesalahan Python tidak dikenal/);
  assert.doesNotMatch(result.message, /unexpected native failure/);
  assert.match(result.rawError, /unexpected native failure/);
});

test("reports missing project files through the injected translation fallback", async () => {
  const mock = createSkulptMock();
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => files, requestInput: async () => "",
  });
  await runtime.execute({ source: "", output() {} });
  assert.throws(() => mock.state.config.read("./missing.py"), /File not found: 'missing.py'/);
});

test("requests cancellation and interrupts a cooperative Skulpt loop", async () => {
  const state = { config: null, calls: [], loop: true };
  const Skulpt = {
    builtinFiles: { files: {} },
    python3: { python3: true, division: true, print_function: true },
    configure(config) { state.config = config; },
    importMainWithBody() {},
    misceval: {
      asyncToPromise(_factory, suspensionHandlers) {
        state.suspensionHandlers = suspensionHandlers;
        return new Promise((resolve, reject) => {
          const tick = () => {
            try {
              if (state.config.breakpoints()) suspensionHandlers["*"]();
              if (state.loop) setTimeout(tick, 2);
              else resolve();
            } catch (error) {
              reject(error);
            }
          };
          tick();
        });
      },
    },
  };
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt, getFiles: () => files, requestInput: async () => "",
  });
  const execution = runtime.execute({ source: "while True: pass", output() {} });
  await new Promise((resolve) => setTimeout(resolve, 5));

  assert.equal(state.config.killableWhile, true);
  assert.equal(state.config.killableFor, true);
  assert.equal(typeof state.config.breakpoints, "function");
  assert.equal(typeof state.suspensionHandlers["*"], "function");
  assert.deepEqual(await runtime.cancel(), { status: "requested", executionId: 1 });
  assert.deepEqual(await execution, { status: "cancelled", executionId: 1 });
  assert.deepEqual(await runtime.cancel(), { status: "idle" });
});

test("cancels a pending Skulpt Promise suspension without resuming Python", async () => {
  let resolvePending;
  const pendingPromise = new Promise((resolve) => { resolvePending = resolve; });
  const mock = createPromiseSuspensionSkulpt(pendingPromise);
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt,
    getFiles: () => files,
    requestInput: async () => "",
  });

  const execution = runtime.execute({ source: "time.sleep(30)\nprint('after')", output() {} });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(typeof mock.state.handlers["Sk.promise"], "function");

  await runtime.cancel();
  assert.deepEqual(await execution, { status: "cancelled", executionId: 1 });
  assert.equal(mock.state.resumeCount, 0, "a cancelled Promise must not resume the Python continuation");

  resolvePending("late completion");
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(mock.state.resumeCount, 0, "a late Promise settlement must not resume cancelled Python code");
});

test("resumes a normal Skulpt Promise suspension and preserves its result", async () => {
  const mock = createPromiseSuspensionSkulpt(Promise.resolve("sleep completed"));
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt,
    getFiles: () => files,
    requestInput: async () => "",
  });

  const result = await runtime.execute({ source: "time.sleep(0.01)", output() {} });
  assert.equal(result.status, "completed");
  assert.equal(mock.state.resumeCount, 1);
});
test("forwards an AbortSignal to pending input and aborts it on cancellation", async () => {
  let receivedSignal;
  const mock = createSkulptMock();
  mock.state.execute = () => mock.state.config.inputfun("name? ");
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt,
    getFiles: () => files,
    requestInput: (_prompt, { signal } = {}) => {
      receivedSignal = signal;
      return new Promise((_resolve, reject) => {
        signal.addEventListener("abort", () => reject(signal.reason), { once: true });
      });
    },
  });

  const execution = runtime.execute({ source: "answer = input()", output() {} });
  await new Promise((resolve) => setImmediate(resolve));
  assert.ok(receivedSignal instanceof AbortSignal);
  await runtime.cancel();
  assert.deepEqual(await execution, { status: "cancelled", executionId: 1 });
});

test("returns idle cancellation and keeps disposal idempotent", async () => {
  const mock = createSkulptMock();
  const runtime = createSkulptPythonRuntimeAdapter({
    Skulpt: mock.Skulpt, getFiles: () => files, requestInput: async () => "",
  });
  assert.deepEqual(await runtime.initialize(), { status: "ready" });
  assert.deepEqual(await runtime.cancel(), { status: "idle" });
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

test("requires Skulpt's Python 3 future flags instead of silently falling back to Python 2", () => {
  const mock = createSkulptMock();
  assert.equal(isSkulptRuntimeCompatible(mock.Skulpt), true);
  assert.equal(isSkulptRuntimeCompatible({ ...mock.Skulpt, python3: undefined }), false);
  assert.equal(isSkulptRuntimeCompatible({ ...mock.Skulpt, python3: { python3: false } }), false);
  assert.throws(() => createSkulptPythonRuntimeAdapter({
    Skulpt: { ...mock.Skulpt, python3: undefined },
    getFiles: () => files,
    requestInput: async () => "",
  }), /Skulpt runtime/);
});
