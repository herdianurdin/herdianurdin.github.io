import { pythonPlaygroundRuntimeAssets } from "../../config/integrations/python-playground.ts";
import {
  createSkulptPythonRuntimeAdapter,
  PYTHON_RUNTIME_DEFAULTS,
} from "../playground/adapters/python/skulpt-python-runtime-adapter.mjs";
import { createPythonChallengeRunner } from "./runner.mjs";
import { loadSkulptRuntimeAssets } from "./runtime-loader.mjs";

const STATUS_DATA_KEYS = Object.freeze({
  pending: "statusPending",
  running: "statusRunning",
  passed: "statusPassed",
  wrong_output: "statusWrongOutput",
  runtime_error: "statusRuntimeError",
  input_exhausted: "statusInputExhausted",
  timeout: "statusTimeout",
  output_limit: "statusOutputLimit",
  cancelled: "statusCancelled",
  skipped: "statusSkipped",
});

function interpolate(template, values = {}) {
  return String(template).replace(/\{(\w+)\}/g, (match, name) =>
    Object.hasOwn(values, name) ? String(values[name]) : match,
  );
}

function getStatusLabel(root, status) {
  const key = STATUS_DATA_KEYS[status];
  return key && root.dataset[key] ? root.dataset[key] : status;
}

function updateCaseItem(item, result, root) {
  if (!item || !result) return;
  const status = item.querySelector("[data-test-status]");
  const actualWrap = item.querySelector("[data-test-actual-wrap]");
  const actualOutput = item.querySelector("[data-test-actual]");

  if (status) {
    status.textContent = getStatusLabel(root, result.status);
    status.dataset.state = result.status;
  }

  if (actualWrap && actualOutput && result.status !== "running") {
    actualWrap.hidden = false;
    const outputText = typeof result.stdout === "string" ? result.stdout : "";
    const messageText = typeof result.message === "string" ? result.message : "";
    actualOutput.textContent = [outputText, messageText].filter(Boolean).join(outputText && messageText ? "\n" : "");
  }
}

function pageRootSetCompleted(root) {
  // Completion remains true for the life of this page after a successful run.
  root.dataset.challengeCompleted = "true";
}

function setSummary(root, status, summary) {
  const output = root.querySelector("[data-challenge-output]");
  if (!output) return;

  const passed = summary?.passedCount ?? 0;
  const total = summary?.totalCount ?? 0;
  const labels = {
    passed: root.dataset.runPassed,
    failed: root.dataset.runFailed,
    timeout: root.dataset.runTimeout,
    cancelled: root.dataset.runCancelled,
    runtime_error: root.dataset.runtimeLoadFailed,
  };
  const template = labels[status] ?? root.dataset.runFailed ?? "The test run did not complete.";
  output.textContent = interpolate(template, { passed, total });
  output.dataset.state = status;
  if (status === "passed") pageRootSetCompleted(root);

}

function parseTestCases(root) {
  const items = [...root.querySelectorAll("[data-test-case]")];
  return items.map((item) => {
    let stdin;
    try {
      stdin = JSON.parse(item.dataset.stdin ?? "[]");
    } catch {
      throw new Error("A test case contains invalid input fixture data.");
    }
    let expectedOutput;
    try {
      expectedOutput = JSON.parse(item.dataset.expectedOutput ?? "\"\"");
    } catch {
      throw new Error("A test case contains invalid expected output data.");
    }
    return {
      id: item.dataset.testId,
      stdin,
      expectedOutput,
    };
  });
}

function createDictionaryTranslator(root, dataKey) {
  let translations = {};
  try {
    translations = JSON.parse(root.dataset[dataKey] ?? "{}");
  } catch {
    translations = {};
  }

  return (key, values = {}, fallback = "") => {
    const template = typeof translations[key] === "string" ? translations[key] : fallback;
    return interpolate(template, values);
  };
}

export function initializePythonChallengeRunner({ pageRoot, editor = null, persistence = null } = {}) {
  if (!pageRoot || pageRoot.dataset.runnerInitialized === "true") return null;

  const runButton = pageRoot.querySelector("[data-run-all-tests]");
  const textarea = pageRoot.querySelector("[data-python-challenge-editor] textarea");
  const caseItems = [...pageRoot.querySelectorAll("[data-test-case]")];
  if (!runButton || !textarea || caseItems.length === 0) return null;

  pageRoot.dataset.runnerInitialized = "true";
  let editorHandle = editor;
  const runner = createPythonChallengeRunner({
    translate: createDictionaryTranslator(pageRoot, "runnerTranslations"),
    createRuntime: async ({ requestInput }) => {
      const Skulpt = await loadSkulptRuntimeAssets({
        runtimeAssets: pythonPlaygroundRuntimeAssets.skulpt,
      });
      return createSkulptPythonRuntimeAdapter({
        Skulpt,
        getFiles: () => Object.create(null),
        requestInput,
        translate: createDictionaryTranslator(pageRoot, "runtimeTranslations"),
        executionLimitMs: PYTHON_RUNTIME_DEFAULTS.executionLimitMs,
        yieldIntervalMs: PYTHON_RUNTIME_DEFAULTS.yieldIntervalMs,
      });
    },
  });

  let isRunning = false;
  const setRunButtonState = (running) => {
    const label = running
      ? runButton.dataset.stopLabel ?? "Stop"
      : runButton.dataset.runLabel ?? "Run All Tests";
    runButton.textContent = label;
    runButton.setAttribute("aria-label", label);
    runButton.dataset.state = running ? "running" : "idle";
    runButton.classList.toggle("ui-button--primary", !running);
    runButton.classList.toggle("ui-button--secondary", running);
  };

  runButton.disabled = false;
  setRunButtonState(false);

  runButton.addEventListener("click", async () => {
    if (isRunning) {
      if (runButton.disabled) return;
      runButton.disabled = true;
      void runner.stop();
      return;
    }
    if (runButton.disabled) return;

    let testCases;
    try {
      testCases = parseTestCases(pageRoot);
    } catch (error) {
      // Invalid public case data means a run never started; do not create an attempt record.
      setSummary(pageRoot, "runtime_error", { error });
      const output = pageRoot.querySelector("[data-challenge-output]");
      if (output) output.textContent = error instanceof Error ? error.message : String(error);
      return;
    }

    const source = editorHandle?.getValue?.() ?? textarea.value;
    for (const item of caseItems) {
      updateCaseItem(item, { status: "pending" }, pageRoot);
      const actualWrap = item.querySelector("[data-test-actual-wrap]");
      if (actualWrap) actualWrap.hidden = true;
    }

    runButton.disabled = true;
    pageRoot.setAttribute("aria-busy", "true");
    const output = pageRoot.querySelector("[data-challenge-output]");
    if (output) {
      output.textContent = pageRoot.dataset.runLoading ?? "Loading Python runtime...";
      output.dataset.state = "loading";
    }

    try {
      persistence?.scheduleSourceSave?.(source);
      await persistence?.flushSource?.();
      await persistence?.beginAttempt?.(testCases.length);
      isRunning = true;
      setRunButtonState(true);
      runButton.disabled = false;
      const result = await runner.runAll({
        source,
        testCases,
        onCase: (caseResult) => updateCaseItem(caseItems[caseResult.index], caseResult, pageRoot),
        onProgress: (progress) => {
          if (!output) return;
          if (progress.status === "loading_runtime") {
            output.textContent = pageRoot.dataset.runLoading ?? "Loading Python runtime...";
          } else if (progress.status === "running") {
            output.textContent = pageRoot.dataset.runInProgress ?? "Running test cases...";
          }
        },
      });
      setSummary(pageRoot, result.status, result);
      await persistence?.finishAttempt?.(result);
    } catch (error) {
      setSummary(pageRoot, "runtime_error", { error });
      await persistence?.finishAttempt?.({
        status: "runtime_error",
        passedCount: 0,
        totalCount: testCases.length,
      });
      if (output) output.textContent = error instanceof Error ? error.message : String(error);
      console.error("Python Challenge: test run failed.", error);
    } finally {
      isRunning = false;
      runButton.disabled = false;
      setRunButtonState(false);
      pageRoot.removeAttribute("aria-busy");
    }
  });

  return Object.freeze({
    setEditor(nextEditor) {
      editorHandle = nextEditor;
    },
    runner,
  });
}
