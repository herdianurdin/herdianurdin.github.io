const DEFAULT_EXECUTION_LIMIT_MS = 10_000;
const DEFAULT_YIELD_INTERVAL_MS = 25;

export function isSkulptRuntimeCompatible(Skulpt) {
  return Boolean(
    Skulpt &&
      typeof Skulpt.configure === "function" &&
      typeof Skulpt.importMainWithBody === "function" &&
      typeof Skulpt.misceval?.asyncToPromise === "function",
  );
}

function makeTranslator(translate) {
  if (typeof translate === "function") return translate;
  return (_key, values = {}, fallback = "") =>
    String(fallback).replace(/\{(\w+)\}/g, (match, name) =>
      Object.hasOwn(values, name) ? String(values[name]) : match,
    );
}

/**
 * Adapt Skulpt to the Playground runtime contract.
 * Skulpt is injected; this module never reads window or touches the DOM.
 */
export function createSkulptPythonRuntimeAdapter({
  Skulpt,
  getFiles,
  requestInput,
  translate,
  executionLimitMs = DEFAULT_EXECUTION_LIMIT_MS,
  yieldIntervalMs = DEFAULT_YIELD_INTERVAL_MS,
} = {}) {
  if (!isSkulptRuntimeCompatible(Skulpt)) {
    throw new TypeError("A compatible Skulpt runtime must be provided.");
  }
  if (typeof getFiles !== "function") throw new TypeError("getFiles must be a function.");
  if (typeof requestInput !== "function") throw new TypeError("requestInput must be a function.");
  if (!Number.isSafeInteger(executionLimitMs) || executionLimitMs < 1) {
    throw new TypeError("executionLimitMs must be a positive safe integer.");
  }
  if (!Number.isSafeInteger(yieldIntervalMs) || yieldIntervalMs < 1) {
    throw new TypeError("yieldIntervalMs must be a positive safe integer.");
  }

  const t = makeTranslator(translate);
  let disposed = false;
  let executionCount = 0;

  function read(path) {
    const builtins = Skulpt.builtinFiles?.files;
    if (builtins && builtins[path] !== undefined) return builtins[path];

    const filename = String(path).replace(/^\.\//, "");
    const files = getFiles();
    if (files && Object.hasOwn(files, filename)) return files[filename];
    throw new Error(t("fileNotFoundError", { filename }, "File not found: '{filename}'"));
  }

  function mapRuntimeError(error) {
    const rawError = error?.toString?.() ?? t("unknownError", {}, "Unknown error");
    const isTimeLimitError =
      error?.tp$name === "TimeLimitError" ||
      /TimeLimitError|Program exceeded run time limit/i.test(rawError);
    const message = isTimeLimitError
      ? `\n${t("programStoppedMessage", { seconds: executionLimitMs / 1000 }, "[PROGRAM STOPPED] The {seconds}-second execution limit was reached.")}\n${rawError}\n`
      : `\n${t("errorPrefix", {}, "[ERROR]")}: ${rawError}\n`;

    return {
      status: "error",
      kind: isTimeLimitError ? "time_limit" : "runtime_error",
      message,
      rawError,
    };
  }

  return Object.freeze({
    async initialize() {
      if (disposed) return { status: "disposed" };
      return { status: "ready" };
    },

    async execute({ source, output } = {}) {
      if (disposed) return { status: "disposed" };
      if (typeof source !== "string") return { status: "invalid", reason: "invalid_source" };
      if (typeof output !== "function") return { status: "invalid", reason: "invalid_output" };

      executionCount += 1;
      const currentExecution = executionCount;
      try {
        Skulpt.configure({
          output,
          read,
          inputfun: requestInput,
          inputfunTakesPrompt: true,
          execLimit: executionLimitMs,
          yieldLimit: yieldIntervalMs,
        });

        await Skulpt.misceval.asyncToPromise(() =>
          Skulpt.importMainWithBody("<stdin>", false, source, true),
        );

        if (disposed) return { status: "disposed" };
        return { status: "completed", executionId: currentExecution };
      } catch (error) {
        if (disposed) return { status: "disposed" };
        return { ...mapRuntimeError(error), executionId: currentExecution };
      }
    },

    async cancel() {
      if (disposed) return { status: "disposed" };
      // Skulpt 1.2.0 does not expose a documented cancellation handle for asyncToPromise.
      return { status: "unsupported", reason: "skulpt_cancellation_unavailable" };
    },

    async dispose() {
      disposed = true;
      return { status: "disposed" };
    },
  });
}

export const PYTHON_RUNTIME_DEFAULTS = Object.freeze({
  executionLimitMs: DEFAULT_EXECUTION_LIMIT_MS,
  yieldIntervalMs: DEFAULT_YIELD_INTERVAL_MS,
});
