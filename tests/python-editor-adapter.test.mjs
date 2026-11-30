import test from "node:test";
import assert from "node:assert/strict";
import {
  createPythonCodeMirrorEditorAdapter,
  PYTHON_CODEMIRROR_DEFAULT_OPTIONS,
} from "../src/scripts/playground/adapters/python/codemirror-editor-adapter.mjs";

function createCodeMirrorMock() {
  const calls = [];
  let value = "";
  const handlers = new Map();
  const instance = {
    setSize: (...args) => calls.push(["setSize", ...args]),
    setValue: (next) => { value = next; calls.push(["setValue", next]); },
    getValue: () => value,
    on: (event, callback) => { handlers.set(event, callback); calls.push(["on", event]); },
    off: (event, callback) => { if (handlers.get(event) === callback) handlers.delete(event); calls.push(["off", event]); },
    focus: () => calls.push(["focus"]),
    refresh: () => calls.push(["refresh"]),
    toTextArea: () => calls.push(["toTextArea"]),
  };
  function CodeMirror() {}
  CodeMirror.fromTextArea = (textarea, options) => {
    calls.push(["fromTextArea", textarea, options]);
    return instance;
  };
  return { calls, instance, handlers, CodeMirror };
}

test("mounts CodeMirror with the existing Python mode and visual defaults", () => {
  const mock = createCodeMirrorMock();
  const textarea = { id: "code-editor" };
  const adapter = createPythonCodeMirrorEditorAdapter({ CodeMirror: mock.CodeMirror });
  const editor = adapter.mount({ textarea, initialValue: "print('hello')" });

  const mountCall = mock.calls.find(([name]) => name === "fromTextArea");
  assert.equal(mountCall[1], textarea);
  assert.deepEqual(mountCall[2], { ...PYTHON_CODEMIRROR_DEFAULT_OPTIONS });
  assert.equal(editor.getValue(), "print('hello')");
  assert.deepEqual(mock.calls.filter(([name]) => name === "setSize"), [["setSize", "100%", "100%"]]);
});

test("forwards language options and change callbacks without firing on initial value", () => {
  const mock = createCodeMirrorMock();
  const changes = [];
  const editor = createPythonCodeMirrorEditorAdapter({
    CodeMirror: mock.CodeMirror,
    options: { theme: "default", lineWrapping: false },
  }).mount({ textarea: {}, initialValue: "initial", onChange: (change) => changes.push(change) });

  assert.equal(mock.calls.find(([name]) => name === "fromTextArea")[2].theme, "default");
  assert.equal(mock.calls.find(([name]) => name === "fromTextArea")[2].lineWrapping, false);
  assert.equal(changes.length, 0);
  const change = { origin: "+input" };
  mock.handlers.get("change")(mock.instance, change);
  assert.deepEqual(changes, [change]);
  editor.setValue("updated");
  assert.equal(editor.getValue(), "updated");
});

test("exposes focus and refresh and destroys its change listener once", () => {
  const mock = createCodeMirrorMock();
  const editor = createPythonCodeMirrorEditorAdapter({ CodeMirror: mock.CodeMirror })
    .mount({ textarea: {}, onChange() {} });

  editor.focus();
  editor.refresh();
  editor.destroy();
  editor.destroy();
  editor.refresh();

  assert.equal(mock.calls.filter(([name]) => name === "focus").length, 1);
  assert.equal(mock.calls.filter(([name]) => name === "refresh").length, 1);
  assert.equal(mock.calls.filter(([name]) => name === "off").length, 1);
  assert.equal(mock.calls.filter(([name]) => name === "toTextArea").length, 1);
  assert.throws(() => editor.getValue(), /destroyed/);
});

test("rejects a CodeMirror instance without the required lifecycle API", () => {
  function CodeMirror() {}
  CodeMirror.fromTextArea = () => ({ getValue() { return ""; }, setValue() {} });
  const adapter = createPythonCodeMirrorEditorAdapter({ CodeMirror });
  assert.throws(() => adapter.mount({ textarea: {} }), /invalid editor instance/);
});

test("rejects missing CodeMirror, textarea, invalid options, and bad input", () => {
  assert.throws(() => createPythonCodeMirrorEditorAdapter(), /CodeMirror.fromTextArea/);
  const mock = createCodeMirrorMock();
  assert.throws(() => createPythonCodeMirrorEditorAdapter({ CodeMirror: mock.CodeMirror, options: [] }), /options/);
  const adapter = createPythonCodeMirrorEditorAdapter({ CodeMirror: mock.CodeMirror });
  assert.throws(() => adapter.mount({ initialValue: 1 }), /textarea/);
  assert.throws(() => adapter.mount({ textarea: {}, initialValue: 1 }), /initialValue/);
  assert.throws(() => adapter.mount({ textarea: {}, onChange: true }), /onChange/);
});
