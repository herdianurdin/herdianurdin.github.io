export const PYTHON_CHALLENGE_RUNNER_DEFAULTS = Object.freeze({
  executionLimitMs: 10_000,
  suiteTimeoutMs: 30_000,
  outputLimitChars: 100_000,
  maxTestCases: 20,
});

export const PYTHON_CHALLENGE_RUNNER_MARKERS = Object.freeze({
  inputExhausted: "PYTHON_CHALLENGE_INPUT_EXHAUSTED",
  outputLimit: "PYTHON_CHALLENGE_OUTPUT_LIMIT",
});

export function normalizeOutputLineEndings(value) {
  if (typeof value !== "string") throw new TypeError("Output must be a string.");
  return value.replace(/\r\n?/g, "\n");
}

export function compareChallengeOutput(actual, expected) {
  return normalizeOutputLineEndings(actual) === normalizeOutputLineEndings(expected);
}

function validateTestCases(testCases, maxTestCases) {
  if (!Array.isArray(testCases) || testCases.length < 1 || testCases.length > maxTestCases) {
    throw new RangeError(`testCases must contain between 1 and ${maxTestCases} cases.`);
  }

  const ids = new Set();
  for (const [index, testCase] of testCases.entries()) {
    if (!testCase || typeof testCase !== "object" || Array.isArray(testCase)) {
      throw new TypeError(`testCases[${index}] must be an object.`);
    }
    if (typeof testCase.id !== "string" || !testCase.id.trim()) {
      throw new TypeError(`testCases[${index}].id must be a non-empty string.`);
    }
    if (ids.has(testCase.id)) throw new TypeError(`Duplicate test case id: ${testCase.id}`);
    ids.add(testCase.id);
    if (!Array.isArray(testCase.stdin) || testCase.stdin.some((value) => typeof value !== "string")) {
      throw new TypeError(`testCases[${index}].stdin must be an array of strings.`);
    }
    if (typeof testCase.expectedOutput !== "string") {
      throw new TypeError(`testCases[${index}].expectedOutput must be a string.`);
    }
  }
}

function safeNotify(callback, payload) {
  if (typeof callback !== "function") return;
  try {
    callback(payload);
  } catch {
    // Presentation callbacks must not interrupt execution or result collection.
  }
}

function errorText(result) {
  const values = [result?.rawError, result?.message, result?.reason]
    .filter((value) => value !== undefined && value !== null)
    .map(String);
  return values.join("\n");
}

function createTranslator(translate) {
  if (typeof translate !== "function") {
    return (_key, fallback, values = {}) => String(fallback).replace(/\{(\w+)\}/g, (match, name) =>
      Object.hasOwn(values, name) ? String(values[name]) : match,
    );
  }
  return (key, fallback, values = {}) => {
    try {
      const value = translate(key, values, fallback);
      return typeof value === "string" && value ? value : fallback;
    } catch {
      return fallback;
    }
  };
}

function classifyRuntimeResult(runtimeResult, state, caseState, expectedOutput, t) {
  const rawText = errorText(runtimeResult);

  if (caseState.outputLimitReached || rawText.includes(PYTHON_CHALLENGE_RUNNER_MARKERS.outputLimit)) {
    return {
      status: "output_limit",
      stdout: caseState.stdout,
      message: t("messageOutputLimit", "The output limit for this test case was reached."),
    };
  }

  if (caseState.inputExhausted || rawText.includes(PYTHON_CHALLENGE_RUNNER_MARKERS.inputExhausted)) {
    return {
      status: "input_exhausted",
      stdout: caseState.stdout,
      message: t("messageInputExhausted", "The program requested more input than this test case provides."),
    };
  }

  if (runtimeResult?.status === "cancelled") {
    return {
      status: "cancelled",
      stdout: caseState.stdout,
      message: state.stopReason === "suite_timeout"
        ? t("messageSuiteTimeout", "The test suite time limit was reached.")
        : t("messageCancelled", "Execution was stopped."),
    };
  }

  if (runtimeResult?.status === "error") {
    const isTimeout = runtimeResult.kind === "time_limit" ||
      /TimeLimitError|Program exceeded run time limit/i.test(rawText);
    return {
      status: isTimeout ? "timeout" : "runtime_error",
      stdout: caseState.stdout,
      message: typeof runtimeResult.message === "string" && runtimeResult.message
        ? runtimeResult.message
        : t("messageRuntimeFallback", "The Python program could not be completed."),
      ...(runtimeResult.kind ? { errorKind: runtimeResult.kind } : {}),
      ...(runtimeResult.location ? { location: runtimeResult.location } : {}),
    };
  }

  if (runtimeResult?.status !== "completed") {
    return {
      status: "runtime_error",
      stdout: caseState.stdout,
      message: t("messageUnexpectedRuntimeStatus", "Unexpected runtime status: {status}", {
        status: String(runtimeResult?.status ?? "unknown"),
      }),
    };
  }

  const passed = compareChallengeOutput(caseState.stdout, expectedOutput);
  return {
    status: passed ? "passed" : "wrong_output",
    stdout: caseState.stdout,
    expectedOutput,
    ...(passed ? {} : {
      message: t("messageWrongOutput", "The program output does not exactly match the expected output."),
    }),
  };
}

/**
 * Run public Python challenge cases sequentially against one injected runtime.
 * The runtime must expose execute({ source, output }), cancel(), and dispose().
 */
export function createPythonChallengeRunner({
  createRuntime,
  suiteTimeoutMs = PYTHON_CHALLENGE_RUNNER_DEFAULTS.suiteTimeoutMs,
  outputLimitChars = PYTHON_CHALLENGE_RUNNER_DEFAULTS.outputLimitChars,
  maxTestCases = PYTHON_CHALLENGE_RUNNER_DEFAULTS.maxTestCases,
  translate,
} = {}) {
  if (typeof createRuntime !== "function") throw new TypeError("createRuntime must be a function.");
  if (!Number.isSafeInteger(suiteTimeoutMs) || suiteTimeoutMs < 1) {
    throw new TypeError("suiteTimeoutMs must be a positive safe integer.");
  }
  if (!Number.isSafeInteger(outputLimitChars) || outputLimitChars < 1) {
    throw new TypeError("outputLimitChars must be a positive safe integer.");
  }
  if (!Number.isSafeInteger(maxTestCases) || maxTestCases < 1) {
    throw new TypeError("maxTestCases must be a positive safe integer.");
  }

  const t = createTranslator(translate);
  let activeRun = null;

  async function stop() {
    const state = activeRun;
    if (!state) return { status: "idle" };
    if (!state.stopReason) state.stopReason = "cancelled";
    if (!state.runtime || typeof state.runtime.cancel !== "function") {
      state.resolveSetupStop?.({ type: "stopped", reason: state.stopReason });
      return { status: "requested" };
    }
    try {
      return await state.runtime.cancel();
    } catch {
      return { status: "requested" };
    }
  }

  async function runAll({ source, testCases, onCase, onProgress } = {}) {
    if (activeRun) return { status: "busy", results: [], passedCount: 0, totalCount: 0 };
    if (typeof source !== "string") throw new TypeError("source must be a string.");
    validateTestCases(testCases, maxTestCases);

    const state = {
      runtime: null,
      stopReason: null,
      activeCase: null,
      results: [],
      startedAt: null,
      suiteTimer: null,
      resolveSetupStop: null,
    };
    activeRun = state;

    const requestInput = (promptText = "", { signal } = {}) => {
      const caseState = state.activeCase;
      if (!caseState) return Promise.reject(new Error("No active Python Challenge test case."));
      if (signal?.aborted) {
        return Promise.reject(signal.reason instanceof Error ? signal.reason : new Error("Python input was cancelled."));
      }

      if (promptText !== undefined && promptText !== null && String(promptText).length > 0) {
        try {
          appendOutput(caseState, String(promptText), outputLimitChars);
        } catch (error) {
          return Promise.reject(error);
        }
      }

      if (caseState.inputIndex >= caseState.stdin.length) {
        caseState.inputExhausted = true;
        return Promise.reject(new Error(PYTHON_CHALLENGE_RUNNER_MARKERS.inputExhausted));
      }

      const value = caseState.stdin[caseState.inputIndex];
      caseState.inputIndex += 1;
      return Promise.resolve(value);
    };

    const skippedResult = (testCase, index, reason) => ({
      id: testCase.id,
      index,
      status: "skipped",
      stdout: "",
      message: reason === "suite_timeout"
        ? t("messageSkippedSuiteTimeout", "Not run because the test suite time limit was reached.")
        : reason === "runtime_error"
          ? t("messageRuntimeUnavailable", "Not run because the Python runtime could not be initialized.")
          : t("messageSkippedCancelled", "Not run because execution was stopped."),
    });

    let runtimeCreationError = null;
    try {
      state.startedAt = Date.now();
      let resolveSetupStop;
      const setupStopped = new Promise((resolve) => { resolveSetupStop = resolve; });
      state.resolveSetupStop = resolveSetupStop;
      state.suiteTimer = setTimeout(() => {
        if (state.stopReason) return;
        state.stopReason = "suite_timeout";
        if (typeof state.runtime?.cancel === "function") {
          void Promise.resolve(state.runtime.cancel()).catch(() => {});
        }
        state.resolveSetupStop?.({ type: "stopped", reason: "suite_timeout" });
      }, suiteTimeoutMs);

      safeNotify(onProgress, { status: "loading_runtime", totalCount: testCases.length });
      const runtimeCreation = Promise.resolve()
        .then(() => createRuntime({ requestInput }))
        .then((runtime) => ({ type: "runtime", runtime }), (error) => ({ type: "error", error }));
      const setupResult = await Promise.race([runtimeCreation, setupStopped]);
      state.resolveSetupStop = null;

      if (setupResult.type === "stopped") {
        void runtimeCreation.then(async (lateResult) => {
          if (lateResult.type === "runtime") {
            try {
              await lateResult.runtime?.dispose?.();
            } catch {
              // A runtime that loads after cancellation is never used.
            }
          }
        });
      } else if (setupResult.type === "error") {
        runtimeCreationError = setupResult.error;
      } else {
        state.runtime = setupResult.runtime;
        if (!state.runtime || typeof state.runtime.execute !== "function") {
          throw new TypeError("createRuntime must return a runtime with execute().");
        }
      }

      if (!runtimeCreationError && !state.stopReason && state.runtime) {
        safeNotify(onProgress, { status: "running", totalCount: testCases.length });
      }

      for (const [index, testCase] of testCases.entries()) {
        if (runtimeCreationError) break;
        if (state.stopReason) {
          const skipped = skippedResult(testCase, index, state.stopReason);
          state.results.push(skipped);
          safeNotify(onCase, skipped);
          continue;
        }

        const caseState = {
          id: testCase.id,
          stdin: [...testCase.stdin],
          inputIndex: 0,
          stdout: "",
          outputLimitReached: false,
          inputExhausted: false,
        };
        state.activeCase = caseState;
        safeNotify(onCase, {
          id: testCase.id,
          index,
          status: "running",
          stdout: "",
        });

        let runtimeResult;
        try {
          runtimeResult = await state.runtime.execute({
            source,
            output: (value) => appendOutput(caseState, String(value), outputLimitChars),
          });
        } catch (error) {
          runtimeResult = {
            status: "error",
            kind: "runtime_error",
            message: error instanceof Error ? error.message : String(error),
            rawError: error instanceof Error ? error.toString() : String(error),
          };
        }

        state.activeCase = null;
        const result = {
          id: testCase.id,
          index,
          ...classifyRuntimeResult(runtimeResult, state, caseState, testCase.expectedOutput, t),
        };
        state.results.push(result);
        safeNotify(onCase, result);
        if (index < testCases.length - 1 && !state.stopReason) {
          // Let the browser paint status updates and process Stop between fast cases.
          await new Promise((resolve) => setTimeout(resolve, 0));
        }
      }
    } catch (error) {
      runtimeCreationError = error;
    } finally {
      if (state.suiteTimer !== null) clearTimeout(state.suiteTimer);
      state.activeCase = null;
      try {
        await state.runtime?.dispose?.();
      } catch {
        // Disposal must not replace collected test results.
      }
      if (activeRun === state) activeRun = null;
    }

    if (runtimeCreationError) {
      for (const [index, testCase] of testCases.entries()) {
        if (state.results[index]) continue;
        const skipped = {
          id: testCase.id,
          index,
          status: "skipped",
          stdout: "",
          message: t("messageRuntimeUnavailable", "Not run because the Python runtime could not be initialized."),
        };
        state.results[index] = skipped;
        safeNotify(onCase, skipped);
      }
      safeNotify(onProgress, { status: "runtime_error", error: runtimeCreationError });
      return {
        status: "runtime_error",
        error: runtimeCreationError,
        results: state.results,
        passedCount: 0,
        totalCount: testCases.length,
        durationMs: state.startedAt === null ? 0 : Math.max(0, Date.now() - state.startedAt),
      };
    }

    const passedCount = state.results.filter((result) => result.status === "passed").length;
    let suiteStatus = "failed";
    if (state.stopReason === "suite_timeout") suiteStatus = "timeout";
    else if (state.stopReason === "cancelled") suiteStatus = "cancelled";
    else if (passedCount === testCases.length) suiteStatus = "passed";

    const summary = {
      status: suiteStatus,
      results: state.results,
      passedCount,
      totalCount: testCases.length,
      durationMs: state.startedAt === null ? 0 : Math.max(0, Date.now() - state.startedAt),
    };
    safeNotify(onProgress, summary);
    return summary;
  }

  return Object.freeze({ runAll, stop });
}

function appendOutput(caseState, value, outputLimitChars) {
  if (caseState.outputLimitReached) {
    throw new Error(PYTHON_CHALLENGE_RUNNER_MARKERS.outputLimit);
  }
  if (caseState.stdout.length + value.length > outputLimitChars) {
    caseState.outputLimitReached = true;
    throw new Error(PYTHON_CHALLENGE_RUNNER_MARKERS.outputLimit);
  }
  caseState.stdout += value;
}
