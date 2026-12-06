import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const detail = readFileSync(path.join(root, "src/components/python-challenge/PythonChallengeDetailPage.astro"), "utf8");
const runner = readFileSync(path.join(root, "src/scripts/python-challenge/runner-controller.mjs"), "utf8");
const progress = readFileSync(path.join(root, "src/scripts/python-challenge/progress-page-controller.mjs"), "utf8");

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
