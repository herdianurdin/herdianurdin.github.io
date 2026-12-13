import assert from "node:assert/strict";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { pythonChallengeSchema } from "../src/config/challenges/python/schema.mjs";
import { localizedRoutes } from "../src/i18n/routes.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const contentDirectory = path.join(root, "src/content/python-challenges");
const challengeFiles = readdirSync(contentDirectory)
  .filter((filename) => filename.endsWith(".json"))
  .sort();

const challenges = challengeFiles.map((filename) => {
  const source = readFileSync(path.join(contentDirectory, filename), "utf8");
  const parsed = pythonChallengeSchema.safeParse(JSON.parse(source));
  assert.equal(parsed.success, true, `${filename} must satisfy the Python Challenge schema`);
  return parsed.data;
});

test("Python Challenge content has unique IDs and slugs with bilingual copy", () => {
  assert.ok(challenges.length > 0, "at least one sample challenge must exist");
  assert.ok(challenges.length >= 13, "the catalogue should include the original three and ten additional challenges");
  assert.equal(new Set(challenges.map(({ challengeId }) => challengeId)).size, challenges.length);
  assert.equal(new Set(challenges.map(({ slug }) => slug)).size, challenges.length);
  assert.equal(new Set(challenges.map(({ order }) => order)).size, challenges.length);

  for (const challenge of challenges) {
    for (const field of ["title", "problemStatement"]) {
      assert.ok(challenge[field].id.trim(), `${challenge.challengeId}.${field}.id must not be empty`);
      assert.ok(challenge[field].en.trim(), `${challenge.challengeId}.${field}.en must not be empty`);
    }
    assert.ok(challenge.tags.length > 0);
    assert.ok(challenge.instructions.id.length > 0);
    assert.ok(challenge.instructions.en.length > 0);
    assert.ok(challenge.testCases.length > 0 && challenge.testCases.length <= 20);
    assert.equal(new Set(challenge.testCases.map(({ id }) => id)).size, challenge.testCases.length);
  }
});

test("the catalogue includes ten additional bilingual practice challenges", () => {
  const expectedIds = Array.from({ length: 10 }, (_, index) => `py-basic-${String(index + 4).padStart(3, "0")}`);
  const actualIds = new Set(challenges.map(({ challengeId }) => challengeId));
  for (const challengeId of expectedIds) assert.ok(actualIds.has(challengeId), `${challengeId} must be present`);
  assert.ok(challenges.some(({ order }) => order > 100), "later exercises must extend beyond the first catalogue page");
});

test("catalog and bilingual detail routes have matching Astro pages", () => {
  assert.equal(localizedRoutes.staticPages.challengesDirectory.id, "/challenges/");
  assert.equal(localizedRoutes.staticPages.challengesDirectory.en, "/en/challenges/");
  assert.equal(localizedRoutes.challengeCategories.python.id, "/challenges/python/");
  assert.equal(localizedRoutes.challengeCategories.python.en, "/en/challenges/python/");

  for (const route of [
    "src/pages/challenges/index.astro",
    "src/pages/en/challenges/index.astro",
    "src/pages/challenges/python/index.astro",
    "src/pages/en/challenges/python/index.astro",
    "src/pages/challenges/python/[slug].astro",
    "src/pages/en/challenges/python/[slug].astro",
  ]) {
    assert.ok(existsSync(path.join(root, route)), `${route} must exist`);
  }
});

test("detail page exposes public cases and connects the Run All Tests controls", () => {
  const source = readFileSync(
    path.join(root, "src/components/python-challenge/PythonChallengeDetailPage.astro"),
    "utf8",
  );
  assert.match(source, /data\.problemStatement\[language\]/);
  assert.match(source, /data\.instructions\[language\]/);
  assert.match(source, /data\.testCases\.map/);
  assert.match(source, /data-test-case/);
  assert.match(source, /data-stdin=\{JSON\.stringify\(testCase\.stdin\)\}/);
  assert.match(source, /data-expected-output=\{JSON\.stringify\(testCase\.expectedOutput\)\}/);
  assert.match(source, /data-runner-translations=\{JSON\.stringify\(t\)\}/);
  assert.match(source, /data-run-all-tests/);
  assert.match(source, /data-run-label=\{t\.runButton\}/);
  assert.match(source, /data-stop-label=\{t\.stopButton\}/);
  assert.doesNotMatch(source, /data-stop-tests/);
  assert.doesNotMatch(source, /data-challenge-progress-status/);
  const runnerController = readFileSync(
    path.join(root, "src/scripts/python-challenge/runner-controller.mjs"),
    "utf8",
  );
  assert.match(runnerController, /if \(isRunning\)/);
  assert.match(runnerController, /void runner\.stop\(\)/);
  assert.doesNotMatch(runnerController, /data-stop-tests/);
  assert.match(source, /pythonPlaygroundRuntimeAssets\.codeMirror/);
  assert.match(source, /\{t\.executionSecurityNotice\}/);
  assert.match(source, /\{t\.privacyNotice\}/);
});

test("Python Challenge uses a separate UI entry and does not import the Playground controller", () => {
  const editor = readFileSync(path.join(root, "src/scripts/python-challenge-editor.js"), "utf8");
  assert.match(editor, /createPythonCodeMirrorEditorAdapter/);
  assert.match(editor, /initializePythonChallengeRunner/);
  assert.doesNotMatch(editor, /python-playground\.js/);
  const controller = readFileSync(path.join(root, "src/scripts/python-challenge/runner-controller.mjs"), "utf8");
  assert.match(controller, /createDictionaryTranslator\(pageRoot, "runnerTranslations"\)/);
  assert.match(controller, /createDictionaryTranslator\(pageRoot, "runtimeTranslations"\)/);
});

test("Challenges directory only displays categories that are ready to use", () => {
  const directory = readFileSync(
    path.join(root, "src/components/challenges/ChallengesDirectoryPage.astro"),
    "utf8",
  );
  const catalog = readFileSync(
    path.join(root, "src/components/python-challenge/PythonChallengeCatalogPage.astro"),
    "utf8",
  );
  const log = readFileSync(path.join(root, "docs/python-challenge/DEVELOPMENT-LOG-ARCHIVE.md"), "utf8");

  assert.match(directory, /localizedRoutes\.challengeCategories\.python\[language\]/);
  assert.doesNotMatch(directory, /plannedCategories|sqlTitle|SQL Challenge/i);
  assert.match(catalog, /localizedRoutes\.staticPages\.challengesDirectory\[language\]/);
  assert.match(catalog, /t\.backToChallenges/);
  assert.match(log, /SQL Challenge.*setelah SQL Playground/i);
});

test("Python Challenge detail uses a dedicated full-viewport workspace layout", () => {
  const detail = readFileSync(
    path.join(root, "src/components/python-challenge/PythonChallengeDetailPage.astro"),
    "utf8",
  );
  const layout = readFileSync(path.join(root, "src/layouts/PlaygroundLayout.astro"), "utf8");

  assert.match(detail, /import PlaygroundLayout from/);
  assert.doesNotMatch(detail, /import BaseLayout from/);
  assert.match(detail, /alternatePath=\{translationHref\}/);
  assert.match(detail, /xl:grid-cols-\[minmax\(0,1\.2fr\)_minmax\(22rem,0\.8fr\)\]/);
  assert.match(detail, /data-python-challenge-page/);
  assert.match(layout, /alternatePath\?: string/);
  assert.match(layout, /alternatePath=\{alternatePath\}/);
});


test("detail page restores and saves the solution with IndexedDB-backed progress", () => {
  const detail = readFileSync(
    path.join(root, "src/components/python-challenge/PythonChallengeDetailPage.astro"),
    "utf8",
  );
  const editor = readFileSync(path.join(root, "src/scripts/python-challenge-editor.js"), "utf8");
  const controller = readFileSync(
    path.join(root, "src/scripts/python-challenge/runner-controller.mjs"),
    "utf8",
  );
  const persistence = readFileSync(
    path.join(root, "src/scripts/python-challenge/storage/progress-controller.mjs"),
    "utf8",
  );

  assert.match(detail, /data-challenge-version=\{data\.challengeVersion\}/);
  assert.match(detail, /data-challenge-save-status/);
  assert.doesNotMatch(detail, /data-challenge-progress-status/);
  assert.match(detail, /data-progress-status-not-started=\{t\.progressStatusNotStarted\}/);
  assert.match(editor, /initializePythonChallengePersistence/);
  assert.match(editor, /onChange:\s*\(\)\s*=>\s*scheduleSave/);
  assert.match(controller, /persistence\?\.beginAttempt/);
  assert.match(controller, /show\(status, summary, persistenceResult, sourceSaveResult\)/);
  assert.match(controller, /persistence\?\.finishAttempt/);
  assert.match(controller, /sourceSaveResult = attemptStartResult\?\.sourceSaveResult/);
  assert.match(controller, /dialogs\.show\(result\.status, result, persistenceResult, sourceSaveResult\)/);
  assert.match(persistence, /const sourceSaveResult = await flushSource\(\)/);
  assert.match(persistence, /DEFAULT_DEBOUNCE_MS = 500/);
  assert.match(persistence, /requestPersistentStorageBestEffort/);
});


test("IndexedDB storage remains isolated from the Python Playground workspace", () => {
  const repository = readFileSync(
    path.join(root, "src/scripts/python-challenge/storage/indexeddb-repository.mjs"),
    "utf8",
  );
  const editor = readFileSync(path.join(root, "src/scripts/python-challenge-editor.js"), "utf8");

  assert.match(repository, /jurnal-it-python-challenge/);
  assert.match(repository, /progress/);
  assert.match(repository, /solutions/);
  assert.doesNotMatch(repository, /localStorage|jurnal-it:python-playground:workspace:v1/);
  assert.doesNotMatch(editor, /python-playground\.js/);
});
