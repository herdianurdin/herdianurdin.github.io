const DEFAULT_EXECUTION_LIMIT_MS = 10_000;
const DEFAULT_YIELD_INTERVAL_MS = 25;

const PYTHON_ERROR_DIAGNOSTICS = Object.freeze({
  SyntaxError: { kind: "syntax_error", messageKey: "pythonSyntaxMessage", hintKey: "pythonSyntaxHint" },
  IndentationError: { kind: "indentation_error", messageKey: "pythonIndentationMessage", hintKey: "pythonIndentationHint" },
  NameError: { kind: "name_error", messageKey: "pythonNameMessage", hintKey: "pythonNameHint" },
  UnboundLocalError: { kind: "name_error", messageKey: "pythonUnboundLocalMessage", hintKey: "pythonUnboundLocalHint" },
  TypeError: { kind: "type_error", messageKey: "pythonTypeMessage", hintKey: "pythonTypeHint" },
  ZeroDivisionError: { kind: "zero_division_error", messageKey: "pythonZeroDivisionMessage", hintKey: "pythonZeroDivisionHint" },
  ImportError: { kind: "import_error", messageKey: "pythonImportMessage", hintKey: "pythonImportHint" },
  ModuleNotFoundError: { kind: "import_error", messageKey: "pythonImportMessage", hintKey: "pythonImportHint" },
  IndexError: { kind: "index_error", messageKey: "pythonIndexMessage", hintKey: "pythonIndexHint" },
  KeyError: { kind: "key_error", messageKey: "pythonKeyMessage", hintKey: "pythonKeyHint" },
  AttributeError: { kind: "attribute_error", messageKey: "pythonAttributeMessage", hintKey: "pythonAttributeHint" },
  ValueError: { kind: "value_error", messageKey: "pythonValueMessage", hintKey: "pythonValueHint" },
  AssertionError: { kind: "assertion_error", messageKey: "pythonAssertionMessage", hintKey: "pythonAssertionHint" },
  OverflowError: { kind: "overflow_error", messageKey: "pythonOverflowMessage", hintKey: "pythonOverflowHint" },
  IOError: { kind: "io_error", messageKey: "pythonIOMessage", hintKey: "pythonIOHint" },
  OSError: { kind: "io_error", messageKey: "pythonIOMessage", hintKey: "pythonIOHint" },
  FileNotFoundError: { kind: "io_error", messageKey: "pythonIOMessage", hintKey: "pythonIOHint" },
  RuntimeError: { kind: "runtime_error", messageKey: "pythonRuntimeMessage", hintKey: "pythonRuntimeHint" },
});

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

function getRawError(error, fallback) {
  try {
    const value = error?.toString?.();
    return typeof value === "string" && value ? value : fallback;
  } catch {
    return fallback;
  }
}

function getErrorType(error) {
  if (typeof error?.tp$name === "string" && error.tp$name) return error.tp$name;
  if (typeof error?.ob$type?.tp$name === "string" && error.ob$type.tp$name) {
    return error.ob$type.tp$name;
  }
  return "UnknownError";
}

function getTracebackLocation(error) {
  const frames = Array.isArray(error?.traceback) ? error.traceback : [];
  const frame = frames.find((candidate) =>
    candidate && (
      (Number.isSafeInteger(candidate.lineno) && candidate.lineno > 0) ||
      (typeof candidate.filename === "string" && candidate.filename.trim())
    ),
  );

  if (!frame) return null;

  const rawFilename = typeof frame.filename === "string" && frame.filename.trim()
    ? frame.filename
    : "main.py";
  return {
    filename: rawFilename === "<stdin>" || rawFilename === "<unknown>" ? "main.py" : rawFilename.replace(/^\.\//, ""),
    ...(Number.isSafeInteger(frame.lineno) && frame.lineno > 0 ? { line: frame.lineno } : {}),
  };
}

/**
 * Locate an unfinished quote or opening delimiter without treating comments
 * and quoted text as Python syntax. This is only used for Skulpt's EOF tokenizer
 * errors; it is not intended to replace Python's parser.
 */
function findUnclosedToken(source) {
  const delimiters = [];
  let quote = null;
  let tripleQuoted = false;
  let quoteStart = -1;
  let escaped = false;

  for (let index = 0; index < source.length; index += 1) {
    const character = source[index];

    if (quote) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (character === "\\") {
        escaped = true;
        continue;
      }
      if (tripleQuoted) {
        if (source.startsWith(quote.repeat(3), index)) {
          quote = null;
          tripleQuoted = false;
          index += 2;
        }
        continue;
      }
      if (character === quote) {
        quote = null;
        continue;
      }
      if (character === "\n" || character === "\r") {
        return { kind: "unclosed_string", index: quoteStart };
      }
      continue;
    }

    if (character === "#") {
      const newline = source.indexOf("\n", index);
      if (newline === -1) break;
      index = newline;
      continue;
    }

    if (character === "'" || character === '"') {
      quote = character;
      tripleQuoted = source.startsWith(character.repeat(3), index);
      quoteStart = index;
      if (tripleQuoted) index += 2;
      continue;
    }

    if (character === "(" || character === "[" || character === "{") {
      delimiters.push({ character, index });
      continue;
    }

    if (character === ")" || character === "]" || character === "}") {
      const expected = character === ")" ? "(" : character === "]" ? "[" : "{";
      if (delimiters.at(-1)?.character === expected) delimiters.pop();
    }
  }

  if (quote) return { kind: "unclosed_string", index: quoteStart };
  if (delimiters.length > 0) {
    const opening = delimiters.at(-1);
    return { kind: "unclosed_delimiter", index: opening.index };
  }
  return null;
}

function getSourcePosition(source, index) {
  const before = source.slice(0, index);
  const lines = before.split(/\r\n|\r|\n/);
  return {
    line: lines.length,
    column: lines.at(-1).length + 1,
  };
}

function getDiagnosticSource(filename, fallbackSource, getFiles) {
  if (!filename || filename === "main.py") return fallbackSource;

  try {
    const files = getFiles();
    const candidates = [filename, filename.replace(/^\.\//, ""), filename.split("/").at(-1)];
    for (const candidate of candidates) {
      if (candidate && files && Object.hasOwn(files, candidate) && typeof files[candidate] === "string") {
        return files[candidate];
      }
    }
  } catch {
    // Diagnostics should never hide the original Python exception.
  }

  return fallbackSource;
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

  function mapRuntimeError(error, source) {
    const rawError = getRawError(error, t("unknownError", {}, "Unknown error"));
    const errorType = getErrorType(error);
    const isTimeLimitError =
      errorType === "TimeLimitError" ||
      /TimeLimitError|Program exceeded run time limit/i.test(rawError);

    if (isTimeLimitError) {
      return {
        status: "error",
        kind: "time_limit",
        errorType,
        location: null,
        message: `\n${t("programStoppedMessage", { seconds: executionLimitMs / 1000 }, "[PROGRAM STOPPED] The {seconds}-second execution limit was reached.")}\n`,
        rawError,
      };
    }

    const diagnostic = PYTHON_ERROR_DIAGNOSTICS[errorType] ?? {
      kind: "runtime_error",
      messageKey: "pythonUnknownMessage",
      hintKey: "pythonUnknownHint",
    };
    let location = getTracebackLocation(error);
    let messageKey = diagnostic.messageKey;
    let hintKey = diagnostic.hintKey;

    if (errorType === "SyntaxError") {
      const isUnclosedStatement = /EOF in multi-line statement/i.test(rawError);
      const isUnclosedString = /EOF in multi-line string/i.test(rawError);

      if (isUnclosedStatement || isUnclosedString) {
        const diagnosticSource = getDiagnosticSource(location?.filename, source, getFiles);
        const unfinishedToken = findUnclosedToken(diagnosticSource);

        if (unfinishedToken && (isUnclosedStatement || unfinishedToken.kind === "unclosed_string")) {
          const position = getSourcePosition(diagnosticSource, unfinishedToken.index);
          location = {
            filename: location?.filename || "main.py",
            ...position,
          };
          if (unfinishedToken.kind === "unclosed_string") {
            messageKey = "pythonUnclosedStringMessage";
            hintKey = "pythonUnclosedStringHint";
          } else {
            messageKey = "pythonUnclosedDelimiterMessage";
            hintKey = "pythonUnclosedDelimiterHint";
          }
        } else if (isUnclosedStatement) {
          messageKey = "pythonIncompleteStatementMessage";
          hintKey = "pythonIncompleteStatementHint";
        }
      }
    }

    const locationParts = [];
    if (location?.filename) locationParts.push(location.filename);
    if (location?.line) locationParts.push(t("pythonErrorLine", { line: location.line }, "line {line}"));
    if (location?.column) locationParts.push(t("pythonErrorColumn", { column: location.column }, "column {column}"));
    const locationText = locationParts.length > 0 ? locationParts.join(", ") : "";

    const messageParts = [
      `\n${t("errorPrefix", {}, "[ERROR]")}: ${t(messageKey, {}, "An error occurred while running the Python program.")}`,
    ];
    if (locationText) {
      messageParts.push(`\n${t("pythonErrorLocation", { location: locationText }, "Location: {location}")}`);
    }
    if (hintKey) {
      messageParts.push(`\n${t(hintKey, {}, "Check the code and try again.")}`);
    }

    return {
      status: "error",
      kind: diagnostic.kind,
      errorType,
      location,
      message: `${messageParts.join("")}\n`,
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
        return { ...mapRuntimeError(error, source), executionId: currentExecution };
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
