const DEFAULT_OPTIONS = Object.freeze({
  mode: "python",
  theme: "dracula",
  lineNumbers: true,
  indentUnit: 4,
  matchBrackets: true,
  lineWrapping: true,
  fixedGutter: false,
});

/**
 * Build an editor adapter for CodeMirror 5 without reading browser globals.
 * The textarea and CodeMirror constructor are injected by the page adapter.
 */
export function createPythonCodeMirrorEditorAdapter({
  CodeMirror,
  options = {},
} = {}) {
  if (typeof CodeMirror !== "function" || typeof CodeMirror.fromTextArea !== "function") {
    throw new TypeError("CodeMirror.fromTextArea must be provided.");
  }
  if (options === null || typeof options !== "object" || Array.isArray(options)) {
    throw new TypeError("options must be an object.");
  }

  return Object.freeze({
    mount({ textarea, initialValue = "", onChange } = {}) {
      if (!textarea || typeof textarea !== "object") {
        throw new TypeError("A textarea element is required.");
      }
      if (typeof initialValue !== "string") {
        throw new TypeError("initialValue must be a string.");
      }
      if (onChange !== undefined && typeof onChange !== "function") {
        throw new TypeError("onChange must be a function when provided.");
      }

      const instance = CodeMirror.fromTextArea(textarea, {
        ...DEFAULT_OPTIONS,
        ...options,
      });
      const requiredMethods = ["getValue", "setValue", "on", "off", "focus", "refresh", "toTextArea"];
      if (!instance || requiredMethods.some((method) => typeof instance[method] !== "function")) {
        throw new TypeError("CodeMirror returned an invalid editor instance.");
      }

      let destroyed = false;
      let changeHandler = null;

      function assertActive() {
        if (destroyed) throw new Error("The Python editor has been destroyed.");
      }

      instance.setSize?.("100%", "100%");
      instance.setValue(initialValue);

      if (onChange) {
        changeHandler = (_editor, change) => onChange(change);
        instance.on("change", changeHandler);
      }

      return Object.freeze({
        getValue() {
          assertActive();
          return instance.getValue();
        },
        setValue(value) {
          assertActive();
          if (typeof value !== "string") throw new TypeError("Editor value must be a string.");
          instance.setValue(value);
        },
        focus() {
          assertActive();
          instance.focus?.();
        },
        refresh() {
          if (!destroyed) instance.refresh();
        },
        destroy() {
          if (destroyed) return;
          if (changeHandler) instance.off("change", changeHandler);
          instance.toTextArea();
          destroyed = true;
        },
      });
    },
  });
}

export { DEFAULT_OPTIONS as PYTHON_CODEMIRROR_DEFAULT_OPTIONS };
