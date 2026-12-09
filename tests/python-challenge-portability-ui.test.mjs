import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { idPythonChallenge } from "../src/i18n/dictionaries/id/features/python-challenge.mjs";
import { enPythonChallenge } from "../src/i18n/dictionaries/en/features/python-challenge.mjs";
import { safePythonFilename } from "../src/scripts/python-challenge/download.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (relativePath) => readFileSync(path.join(root, relativePath), "utf8");

test("catalog exposes backup export, restore preview, and explicit replace confirmation", () => {
  const catalog = read("src/components/python-challenge/PythonChallengeCatalogPage.astro");
  const controller = read("src/scripts/python-challenge/portability-controller.mjs");

  for (const selector of [
    "data-portability-translations",
    "data-export-backup",
    "data-export-solutions-zip",
    "data-import-backup-file",
    "data-import-preview",
    "data-import-strategy",
    "data-replace-confirm",
    "data-import-confirm",
    "data-import-cancel",
  ]) {
    assert.ok(catalog.includes(selector), `${selector} must be present in the catalog`);
  }
  assert.match(catalog, /<option value="merge">/);
  assert.match(catalog, /<option value="replace">/);
  assert.match(controller, /repository\.importSnapshot\(pendingBackup, strategy\)/);
  assert.match(controller, /strategy === "replace" && !replaceCheckbox\?\.checked/);
});

test("clearing an import preview resets Replace consent for the next backup", () => {
  const controller = read("src/scripts/python-challenge/portability-controller.mjs");
  const clearPreview = controller.match(/function clearPreview\(\) \{([\s\S]*?)\n  \}/)?.[1] ?? "";

  assert.match(clearPreview, /strategySelect\.value = "merge"/);
  assert.match(clearPreview, /replaceCheckbox\) replaceCheckbox\.checked = false/);
  assert.match(clearPreview, /pendingBackup = null/);
});

test("detail page exposes a keyboard-accessible Python source download control", () => {
  const detail = read("src/components/python-challenge/PythonChallengeDetailPage.astro");
  const downloadController = read("src/scripts/python-challenge-download.js");

  assert.match(detail, /data-download-solution/);
  assert.match(detail, /data-download-filename=\{data\.slug\}/);
  assert.match(detail, /data-download-status/);
  assert.match(detail, /python-challenge-download\.js/);
  assert.match(downloadController, /downloadPythonSolution\(source/);
});

test("the two locale dictionaries expose exactly the same Stage 6 keys", () => {
  assert.deepEqual(Object.keys(idPythonChallenge).sort(), Object.keys(enPythonChallenge).sort());
  for (const key of [
    "portabilityHeading",
    "exportBackupButton",
    "exportSolutionsZipButton",
    "importPreviewSummary",
    "importStrategyMerge",
    "importStrategyReplace",
    "replaceConfirmLabel",
    "downloadSolutionButton",
    "runSolutionNotSavedMessage",
  ]) {
    assert.ok(idPythonChallenge[key], `Indonesian translation ${key} must exist`);
    assert.ok(enPythonChallenge[key], `English translation ${key} must exist`);
  }
});

test("Python solution filenames cannot escape the download filename", () => {
  assert.equal(safePythonFilename("hello-python"), "hello-python.py");
  assert.equal(safePythonFilename("../../My Solution.py"), "my-solution-py.py");
  assert.equal(safePythonFilename("../../"), "solution.py");
});
