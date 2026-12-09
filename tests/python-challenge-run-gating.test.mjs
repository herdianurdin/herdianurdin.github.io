import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const detail = readFileSync(path.join(root, "src/components/python-challenge/PythonChallengeDetailPage.astro"), "utf8");
const runner = readFileSync(path.join(root, "src/scripts/python-challenge/runner-controller.mjs"), "utf8");
const progress = readFileSync(path.join(root, "src/scripts/python-challenge/progress-page-controller.mjs"), "utf8");
const progressStorage = readFileSync(path.join(root, "src/scripts/python-challenge/storage/progress-controller.mjs"), "utf8");

test("shows a source-save warning without discarding successfully saved progress", () => {
  assert.match(progressStorage, /const sourceSaveResult = await flushSource\(\)/);
  assert.match(progressStorage, /sourceSaveResult\s*\}/);
  assert.match(runner, /sourceSaveResult = attemptStartResult\?\.sourceSaveResult/);
  assert.match(runner, /dialogs\.show\(result\.status, result, persistenceResult, sourceSaveResult\)/);
  assert.match(runner, /data-result-save-warning/);
  assert.match(runner, /data-result-download/);
  assert.match(detail, /data-result-save-warning/);
  assert.match(detail, /data-result-download/);
  assert.match(runner, /downloadButton\?\.click\(\)/);
});

test("result success requires completed progress to be persisted", () => {
  assert.match(runner, /persistenceResult\.status === "saved"/);
  assert.match(runner, /persistenceResult\.progress\?\.status === "completed"/);
  assert.match(runner, /pageRoot\.dataset\.challengeCompleted = "true"/);
  assert.match(runner, /status === "passed" && saved/);
  assert.match(runner, /runSavedFailedTitle/);
});

test("cancelled runs use a neutral result state and are not marked complete", () => {
  assert.match(runner, /status === "cancelled"/);
  assert.match(runner, /runCancelledTitle/);
  assert.match(runner, /status === "cancelled"\);/);
});

test("the runner refuses to execute until the direct-page access check passes", () => {
  assert.match(runner, /pageRoot\.dataset\.challengeAccess !== "unlocked"/);
  assert.match(progress, /getChallengeAccessState/);
  assert.match(progress, /pageRoot\.dataset\.challengeAccess = "unlocked"/);
  assert.match(progress, /pageRoot\.dataset\.challengeAccess = status/);
  assert.doesNotMatch(progress, /runButton\.disabled = false/);
  assert.match(runner, /runButton\.disabled = pageRoot\.dataset\.challengeAccess !== "unlocked"/);
});

test("the detail page provides localized labels for every active challenge tag", () => {
  for (const mapping of [
    "fundamentals: t.tagFundamentals",
    "output: t.tagOutput",
    "\"input-output\": t.tagInputOutput",
    "arithmetic: t.tagArithmetic",
    "variables: t.tagVariables",
    "conditionals: t.tagConditionals",
    "loops: t.tagLoops",
    "strings: t.tagStrings",
  ]) {
    assert.ok(detail.includes(mapping), `detail page must map ${mapping}`);
  }
});

test("the execution notice is behind the info dialog and storage status is dynamic", () => {
  assert.match(detail, /data-open-challenge-info/);
  assert.match(detail, /data-challenge-info-dialog/);
  assert.match(detail, /data-info-storage-copy/);
  assert.match(detail, /\{t\.executionNotice\}/);
  assert.doesNotMatch(detail, /id="challenge-execution-notice"/);
  assert.match(progress, /data-info-storage-copy/);
  assert.match(progress, /setStorageLabel\(pageRoot, "unavailable"/);
});
