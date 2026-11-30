import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

async function source(relativePath) {
  return readFile(path.join(projectRoot, relativePath), "utf8");
}

test("shared shell has no Python runtime or translation dependency", async () => {
  const shell = await source("src/components/playground/PlaygroundShell.astro");

  assert.doesNotMatch(shell, /pythonPlayground|CodeMirror|Skulpt|python-playground/);
  assert.match(shell, /Astro\.slots\.has\("explorer"\)/);
  assert.match(shell, /Astro\.slots\.has\("primary"\)/);
  assert.match(shell, /Astro\.slots\.has\("secondary"\)/);
});

test("shell makes secondary and explorer panels optional but protects slot pairing", async () => {
  const shell = await source("src/components/playground/PlaygroundShell.astro");

  assert.match(shell, /if \(hasExplorer !== hasExplorerResizer\)/);
  assert.match(shell, /if \(hasSecondary !== hasSecondaryResizer\)/);
  assert.match(shell, /if \(hasSecondary && !hasMobileTabs\)/);
  assert.match(shell, /data-layout=\{layout\}/);
  assert.match(shell, /\.playground-workspace\[data-layout\]\s*\{\s*grid-template-columns: minmax\(0, 1fr\);/);
});

test("Python workspace composes stable panels through named slots", async () => {
  const workspace = await source("src/components/playground/PlaygroundWorkspace.astro");

  for (const slot of [
    "mobile-tabs",
    "explorer",
    "explorer-resizer",
    "primary",
    "secondary-resizer",
    "secondary",
    "overlay",
  ]) {
    assert.match(workspace, new RegExp(`slot="${slot}"`), `missing ${slot} slot`);
  }
  const shell = await source("src/components/playground/PlaygroundShell.astro");
  assert.match(shell, /id=\{id\}/);
  assert.match(shell, /id = "playground-workspace"/);
  assert.match(workspace, /id="file-explorer"/);
  assert.match(workspace, /id="project-import-input"/);
  assert.match(workspace, /id="resize-explorer"/);
  assert.match(workspace, /id="resize-editor-terminal"/);
});

test("Python editor and terminal expose stable primary/secondary panel roles", async () => {
  const editor = await source("src/components/playground/CodeEditor.astro");
  const terminal = await source("src/components/playground/Terminal.astro");

  assert.match(editor, /id="code-editor-panel"[\s\S]*data-workspace-panel="primary"/);
  assert.match(editor, /id=\{id\}/);
  assert.match(editor, /id="run-btn"/);
  assert.match(terminal, /id="terminal-panel"[\s\S]*data-workspace-panel="secondary"/);
  assert.match(terminal, /id=\{id\}/);
  assert.match(terminal, /id="terminal-container"/);
});

test("reusable resizer keeps an accessible separator contract", async () => {
  const resizer = await source("src/components/playground/WorkspaceResizer.astro");

  assert.match(resizer, /role="separator"/);
  assert.match(resizer, /aria-orientation=\{orientation\}/);
  assert.match(resizer, /aria-valuemin=\{valueMin\}/);
  assert.match(resizer, /aria-valuemax=\{valueMax\}/);
  assert.match(resizer, /aria-valuenow=\{valueNow\}/);
  assert.match(resizer, /tabindex="0"/);
});
