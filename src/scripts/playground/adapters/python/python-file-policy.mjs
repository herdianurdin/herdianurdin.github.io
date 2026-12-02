const RESERVED_MODULE_NAMES = new Set([
  "math",
  "time",
  "random",
  "turtle",
  "sys",
  "os",
  "re",
  "json",
  "datetime",
  "urllib",
  "string",
  "collections",
  "itertools",
  "functools",
  "document",
  "window",
]);

const PYTHON_FILENAME_PATTERN = /^[a-z0-9_]+\.py$/;

export const pythonFilePolicy = Object.freeze({
  id: "python",

  validatePath(filePath, { operation } = {}) {
    if (
      typeof filePath !== "string" ||
      !PYTHON_FILENAME_PATTERN.test(filePath)
    ) {
      return {
        valid: false,
        code: "invalid_python_filename",
        messageKey: "invalidFileNameError",
      };
    }

    const moduleName = filePath.slice(0, -3);

    // main.py is a required entry point. It may be restored, but not created
    // or reached by renaming a helper module.
    const reservedEntryMutation =
      moduleName === "main" && ["add", "rename"].includes(operation);
    if (
      reservedEntryMutation ||
      (moduleName !== "main" && RESERVED_MODULE_NAMES.has(moduleName))
    ) {
      return {
        valid: false,
        code: "reserved_python_module_name",
        messageKey: "reservedNameError",
      };
    }

    return { valid: true };
  },

  validateWorkspace(files) {
    return Object.hasOwn(files, "main.py")
      ? { valid: true }
      : {
          valid: false,
          code: "missing_entry_file",
          messageKey: "fileNotFoundError",
        };
  },

  getInitialFiles({ starterCode = "" } = {}) {
    return Object.assign(Object.create(null), {
      "main.py": String(starterCode),
    });
  },

  getInitialActiveFile(files) {
    return Object.hasOwn(files, "main.py") ? "main.py" : null;
  },

  canRename(filePath) {
    return filePath !== "main.py";
  },

  canDelete(filePath) {
    return filePath !== "main.py";
  },

  getFallbackActiveFile(files) {
    return Object.hasOwn(files, "main.py")
      ? "main.py"
      : Object.keys(files)[0] ?? null;
  },
});
