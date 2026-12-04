import test from "node:test";
import assert from "node:assert/strict";
import {
  compareChallengeOutput,
  createPythonChallengeRunner,
} from "../src/scripts/python-challenge/runner.mjs";

const twoCases = [
  { id: "case-1", stdin: [], expectedOutput: "Hello\n" },
  { id: "case-2", stdin: [], expectedOutput: "World\n" },
];

function createRuntimeFactory(execute) {
  const state = { createCount: 0, executeCount: 0, disposed: 0, cancelled: 0 };
  const createRuntime = async ({ requestInput }) => {
    state.createCount += 1;
    return {
      async execute(args) {
        state.executeCount += 1;
        return execute(args, { requestInput, state });
      },
      async cancel() {
        state.cancelled += 1;
        return { status: "requested" };
      },
      async dispose() {
        state.disposed += 1;
        return { status: "disposed" };
      },
    };
  };
  return { createRuntime, state };
}

function runtimeError(error, kind = "runtime_error") {
  const message = error instanceof Error ? error.toString() : String(error);
  return { status: "error", kind, message, rawError: message };
}

test("normalizes line endings only and preserves whitespace and trailing newlines", () => {
  assert.equal(compareChallengeOutput("a\r\nb\r", "a\nb\n"), true);
  assert.equal(compareChallengeOutput("  a\n", "a\n"), false);
  assert.equal(compareChallengeOutput("a", "a\n"), false);
  assert.equal(compareChallengeOutput("a\n\n", "a\n"), false);
});

test("creates one runtime and executes every case sequentially", async () => {
  const order = [];
  const mock = createRuntimeFactory(async ({ source, output }, { state }) => {
    order.push(state.executeCount);
    output(source);
    return { status: "completed" };
  });
  const runner = createPythonChallengeRunner({ createRuntime: mock.createRuntime });

  const result = await runner.runAll({
    source: "unused",
    testCases: [
      { id: "one", stdin: [], expectedOutput: "unused" },
      { id: "two", stdin: [], expectedOutput: "unused" },
      { id: "three", stdin: [], expectedOutput: "unused" },
    ],
  });

  assert.equal(result.status, "passed");
  assert.deepEqual(order, [1, 2, 3]);
  assert.equal(mock.state.createCount, 1);
  assert.equal(mock.state.executeCount, 3);
  assert.equal(mock.state.disposed, 1);
});

test("prints input prompts to stdout but never echoes fixture values", async () => {
  const mock = createRuntimeFactory(async ({ output }, { requestInput }) => {
    const name = await requestInput("Name? ");
    assert.equal(name, "PRIVATE_FIXTURE");
    output("Welcome\n");
    return { status: "completed" };
  });
  const runner = createPythonChallengeRunner({ createRuntime: mock.createRuntime });
  const result = await runner.runAll({
    source: "unused",
    testCases: [{ id: "prompt", stdin: ["PRIVATE_FIXTURE"], expectedOutput: "Name? Welcome\n" }],
  });

  assert.equal(result.status, "passed");
  assert.equal(result.results[0].stdout, "Name? Welcome\n");
  assert.doesNotMatch(result.results[0].stdout, /PRIVATE_FIXTURE/);
});

test("distinguishes an empty input line from an empty input fixture", async () => {
  const mock = createRuntimeFactory(async (_args, { requestInput }) => {
    const value = await requestInput("");
    return { status: "completed", value };
  });
  const runner = createPythonChallengeRunner({ createRuntime: mock.createRuntime });

  const withEmptyLine = await runner.runAll({
    source: "unused",
    testCases: [{ id: "empty-line", stdin: [""], expectedOutput: "" }],
  });
  const withoutInput = await runner.runAll({
    source: "unused",
    testCases: [{ id: "no-input", stdin: [], expectedOutput: "" }],
  });

  assert.equal(withEmptyLine.results[0].status, "passed");
  assert.equal(withoutInput.results[0].status, "input_exhausted");
});

test("marks additional input() requests as input_exhausted", async () => {
  const mock = createRuntimeFactory(async (_args, { requestInput }) => {
    await requestInput("");
    return runtimeError(await requestInput("second: "));
  });
  const runner = createPythonChallengeRunner({ createRuntime: mock.createRuntime });
  const result = await runner.runAll({
    source: "unused",
    testCases: [{ id: "too-many-inputs", stdin: ["1"], expectedOutput: "" }],
  });

  assert.equal(result.results[0].status, "input_exhausted");
});

test("uses exact output matching and reports wrong_output", async () => {
  const mock = createRuntimeFactory(async ({ output }) => {
    output("5\n");
    return { status: "completed" };
  });
  const runner = createPythonChallengeRunner({ createRuntime: mock.createRuntime });
  const result = await runner.runAll({
    source: "unused",
    testCases: [{ id: "strict", stdin: [], expectedOutput: "5" }],
  });

  assert.equal(result.status, "failed");
  assert.equal(result.results[0].status, "wrong_output");
});

test("continues to later cases after a Python runtime error", async () => {
  const mock = createRuntimeFactory(async ({ output }, { state }) => {
    if (state.executeCount === 1) return runtimeError(new Error("ValueError"));
    output("World\n");
    return { status: "completed" };
  });
  const runner = createPythonChallengeRunner({ createRuntime: mock.createRuntime });
  const result = await runner.runAll({ source: "unused", testCases: twoCases });

  assert.deepEqual(result.results.map((item) => item.status), ["runtime_error", "passed"]);
  assert.equal(mock.state.executeCount, 2);
});

test("maps the Skulpt per-case time limit to timeout and continues", async () => {
  const mock = createRuntimeFactory(async ({ output }, { state }) => {
    if (state.executeCount === 1) {
      return { status: "error", kind: "time_limit", rawError: "TimeLimitError" };
    }
    output("World\n");
    return { status: "completed" };
  });
  const runner = createPythonChallengeRunner({ createRuntime: mock.createRuntime });
  const result = await runner.runAll({ source: "unused", testCases: twoCases });

  assert.deepEqual(result.results.map((item) => item.status), ["timeout", "passed"]);
});

test("maps the stdout cap to output_limit", async () => {
  const mock = createRuntimeFactory(async ({ output }) => {
    try {
      output("12345");
      return { status: "completed" };
    } catch (error) {
      return runtimeError(error);
    }
  });
  const runner = createPythonChallengeRunner({ createRuntime: mock.createRuntime, outputLimitChars: 4 });
  const result = await runner.runAll({
    source: "unused",
    testCases: [{ id: "long", stdin: [], expectedOutput: "12345" }],
  });

  assert.equal(result.results[0].status, "output_limit");
  assert.equal(result.results[0].stdout, "");
  assert.match(result.results[0].message, /output limit/i);
});

test("manual stop cancels the active case and skips the remaining cases", async () => {
  let resolveExecution;
  const mock = createRuntimeFactory(async () => new Promise((resolve) => {
    resolveExecution = resolve;
  }));
  mock.createRuntime = async () => {
    mock.state.createCount += 1;
    return {
      execute() {
        return new Promise((resolve) => { resolveExecution = resolve; });
      },
      async cancel() {
        mock.state.cancelled += 1;
        resolveExecution({ status: "cancelled" });
        return { status: "requested" };
      },
      async dispose() { mock.state.disposed += 1; },
    };
  };
  const runner = createPythonChallengeRunner({ createRuntime: mock.createRuntime });
  const pending = runner.runAll({ source: "unused", testCases: twoCases });
  await new Promise((resolve) => setImmediate(resolve));
  await runner.stop();
  const result = await pending;

  assert.equal(result.status, "cancelled");
  assert.deepEqual(result.results.map((item) => item.status), ["cancelled", "skipped"]);
  assert.equal(mock.state.cancelled, 1);
});

test("suite deadline requests cancellation and skips the remaining cases", async () => {
  let resolveExecution;
  const mock = createRuntimeFactory(async () => new Promise((resolve) => {
    resolveExecution = resolve;
  }));
  mock.createRuntime = async () => {
    mock.state.createCount += 1;
    return {
      execute() {
        return new Promise((resolve) => { resolveExecution = resolve; });
      },
      async cancel() {
        mock.state.cancelled += 1;
        resolveExecution({ status: "cancelled" });
        return { status: "requested" };
      },
      async dispose() { mock.state.disposed += 1; },
    };
  };
  const runner = createPythonChallengeRunner({
    createRuntime: mock.createRuntime,
    suiteTimeoutMs: 10,
  });
  const result = await runner.runAll({ source: "unused", testCases: twoCases });

  assert.equal(result.status, "timeout");
  assert.deepEqual(result.results.map((item) => item.status), ["cancelled", "skipped"]);
  assert.equal(mock.state.cancelled, 1);
});

test("runtime initialization failure marks all cases skipped without execution", async () => {
  const runner = createPythonChallengeRunner({
    createRuntime: async () => { throw new Error("CDN unavailable"); },
  });
  const result = await runner.runAll({ source: "unused", testCases: twoCases });

  assert.equal(result.status, "runtime_error");
  assert.deepEqual(result.results.map((item) => item.status), ["skipped", "skipped"]);
  assert.match(result.error.message, /CDN unavailable/);
});

test("rejects invalid dependencies and malformed test case data", async () => {
  assert.throws(() => createPythonChallengeRunner(), /createRuntime/);
  assert.throws(() => createPythonChallengeRunner({ createRuntime() {}, suiteTimeoutMs: 0 }), /suiteTimeoutMs/);
  const runner = createPythonChallengeRunner({ createRuntime: async () => ({ execute() {} }) });
  await assert.rejects(runner.runAll({ source: 3, testCases: twoCases }), /source/);
  await assert.rejects(runner.runAll({ source: "ok", testCases: [] }), /testCases/);
  await assert.rejects(runner.runAll({
    source: "ok",
    testCases: [{ id: "x", stdin: [1], expectedOutput: "" }],
  }), /stdin/);
  await assert.rejects(runner.runAll({
    source: "ok",
    testCases: [{ id: "x", stdin: [], expectedOutput: 3 }],
  }), /expectedOutput/);
});

test("does not let a presentation callback exception interrupt a run", async () => {
  const mock = createRuntimeFactory(async ({ output }) => {
    output("Hello\n");
    return { status: "completed" };
  });
  const runner = createPythonChallengeRunner({ createRuntime: mock.createRuntime });
  const result = await runner.runAll({
    source: "unused",
    testCases: [{ id: "one", stdin: [], expectedOutput: "Hello\n" }],
    onCase() { throw new Error("presentation failure"); },
    onProgress() { throw new Error("presentation failure"); },
  });

  assert.equal(result.status, "passed");
});

test("returns busy when a second suite is started while another is active", async () => {
  let resolveExecution;
  const mock = createRuntimeFactory(async () => new Promise((resolve) => {
    resolveExecution = resolve;
  }));
  const runner = createPythonChallengeRunner({ createRuntime: mock.createRuntime });
  const first = runner.runAll({ source: "unused", testCases: [twoCases[0]] });
  await new Promise((resolve) => setImmediate(resolve));
  const second = await runner.runAll({ source: "unused", testCases: [twoCases[1]] });
  assert.equal(second.status, "busy");
  await runner.stop();
  resolveExecution?.({ status: "cancelled" });
  await first;
});

test("suite deadline includes runtime loading and skips every case when setup stalls", async () => {
  const runner = createPythonChallengeRunner({
    createRuntime: () => new Promise(() => {}),
    suiteTimeoutMs: 10,
  });
  const result = await runner.runAll({ source: "unused", testCases: twoCases });

  assert.equal(result.status, "timeout");
  assert.deepEqual(result.results.map((item) => item.status), ["skipped", "skipped"]);
});

test("manual stop during runtime loading settles the run without waiting for the loader", async () => {
  const runner = createPythonChallengeRunner({
    createRuntime: () => new Promise(() => {}),
    suiteTimeoutMs: 1_000,
  });
  const pending = runner.runAll({ source: "unused", testCases: twoCases });
  await new Promise((resolve) => setImmediate(resolve));
  await runner.stop();
  const result = await pending;

  assert.equal(result.status, "cancelled");
  assert.deepEqual(result.results.map((item) => item.status), ["skipped", "skipped"]);
});

test("uses the supplied locale translator for runner-generated result messages", async () => {
  const mock = createRuntimeFactory(async ({ output }) => {
    output("wrong\n");
    return { status: "completed" };
  });
  const runner = createPythonChallengeRunner({
    createRuntime: mock.createRuntime,
    translate(key, _values, fallback) {
      return key === "messageWrongOutput" ? "El resultado no coincide." : fallback;
    },
  });
  const result = await runner.runAll({
    source: "unused",
    testCases: [{ id: "localized", stdin: [], expectedOutput: "right\n" }],
  });

  assert.equal(result.results[0].message, "El resultado no coincide.");
});

test("disposes a runtime that finishes loading after the run was stopped", async () => {
  let resolveRuntime;
  let disposed = 0;
  const runner = createPythonChallengeRunner({
    createRuntime: () => new Promise((resolve) => { resolveRuntime = resolve; }),
    suiteTimeoutMs: 1_000,
  });
  const pending = runner.runAll({ source: "unused", testCases: twoCases });
  await new Promise((resolve) => setImmediate(resolve));
  await runner.stop();
  const result = await pending;

  resolveRuntime({
    async execute() { throw new Error("A stopped run must not execute."); },
    async dispose() { disposed += 1; },
  });
  await new Promise((resolve) => setImmediate(resolve));

  assert.equal(result.status, "cancelled");
  assert.equal(disposed, 1);
});

test("yields between fast cases so Stop can be processed before the next case", async () => {
  const mock = createRuntimeFactory(async ({ output }) => {
    output("Hello\n");
    return { status: "completed" };
  });
  const runner = createPythonChallengeRunner({ createRuntime: mock.createRuntime });
  const pending = runner.runAll({ source: "unused", testCases: twoCases });
  setTimeout(() => { void runner.stop(); }, 0);
  const result = await pending;

  assert.equal(result.status, "cancelled");
  assert.deepEqual(result.results.map((item) => item.status), ["passed", "skipped"]);
  assert.equal(mock.state.executeCount, 1);
});
