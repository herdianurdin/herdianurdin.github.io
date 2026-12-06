import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { initializePythonChallengeCatalogProgress } from "../src/scripts/python-challenge/progress-page-controller.mjs";
import { createPythonChallengeRepository } from "../src/scripts/python-challenge/storage/indexeddb-repository.mjs";
import { FakeIndexedDB } from "./helpers/fake-indexeddb.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const catalog = readFileSync(
  path.join(root, "src/components/python-challenge/PythonChallengeCatalogPage.astro"),
  "utf8",
);
const detail = readFileSync(
  path.join(root, "src/components/python-challenge/PythonChallengeDetailPage.astro"),
  "utf8",
);
const idDictionary = readFileSync(
  path.join(root, "src/i18n/dictionaries/id/features/python-challenge.mjs"),
  "utf8",
);
const enDictionary = readFileSync(
  path.join(root, "src/i18n/dictionaries/en/features/python-challenge.mjs"),
  "utf8",
);
const idRoute = readFileSync(
  path.join(root, "src/pages/challenges/python/[slug].astro"),
  "utf8",
);
const enRoute = readFileSync(
  path.join(root, "src/pages/en/challenges/python/[slug].astro"),
  "utf8",
);

test("Python Challenge catalog uses a dedicated full-viewport Playground layout", () => {
  assert.match(catalog, /import PlaygroundLayout from/);
  assert.doesNotMatch(catalog, /import BaseLayout from/);
  assert.match(catalog, /alternatePath=\{translationHref\}/);
  assert.match(catalog, /data-python-challenge-catalog/);
  assert.doesNotMatch(catalog, /<main\b/);
  assert.match(catalog, /href=\{challengesDirectoryHref\}/);
});

test("Python Challenge catalog presents the challenge list and a progress dashboard", () => {
  assert.match(catalog, /data-challenge-card/);
  assert.match(catalog, /data-progress-panel/);
  assert.match(catalog, /data-progress-storage="pending"/);
  assert.match(catalog, /data-challenge-version=\{data\.challengeVersion\}/);
  assert.match(catalog, /data-card-progress/);
  assert.match(catalog, /data-progress-completed-count/);
  assert.match(catalog, /data-card-attempt-count/);
  assert.doesNotMatch(catalog, /data-progress-attempt-count/);
  assert.match(catalog, /python-challenge-catalog\.js/);
  assert.match(catalog, /challenges\.length/);
  assert.match(catalog, /categoryRoutes\[language\]/);
  assert.ok(catalog.includes('aria-label={`${t.openChallenge}: ${data.title[language]}`}'));
  assert.match(catalog, /data-challenge-order=\{data\.order\}/);
  assert.match(catalog, /const lockedByDefault = index > 0;/);
  assert.match(catalog, /data-lock-state=\{lockedByDefault \? "locked" : "unlocked"\}/);
  assert.match(catalog, /hidden=\{lockedByDefault\}/);
});

test("catalog uses filter tabs, one-column horizontal cards, and responsive pagination", () => {
  assert.match(catalog, /data-challenge-page-size="9"/);
  assert.match(catalog, /data-challenge-group="unfinished"/);
  assert.match(catalog, /data-challenge-group="completed"/);
  assert.match(catalog, /data-challenge-filter="unfinished"/);
  assert.match(catalog, /data-challenge-filter="completed"/);
  assert.match(catalog, /data-challenge-filter-count="unfinished"/);
  assert.match(catalog, /data-challenge-filter-count="completed"/);
  assert.match(catalog, /data-horizontal-challenge-cards/);
  assert.match(catalog, /data-card-tags/);
  assert.match(catalog, /data-card-meta/);
  assert.match(catalog, /data-card-locked/);
  assert.match(catalog, /data-card-lock-message/);
  assert.match(catalog, /data-challenge-empty="unfinished"/);
  assert.match(catalog, /data-challenge-empty="completed"/);
  assert.match(idDictionary, /emptyUnfinishedFilter/);
  assert.match(enDictionary, /emptyCompletedFilter/);
  assert.match(catalog, /class="grid grid-cols-1 gap-3"/);
  assert.match(catalog, /data-challenge-pagination/);
  assert.match(catalog, /grid-cols-2 gap-3 border-t-2/);
  assert.match(catalog, /col-start-1 row-start-2/);
  assert.match(catalog, /col-start-2 row-start-2/);
  assert.match(catalog, /sm:grid-cols-\[auto_minmax\(0,1fr\)_auto\]/);
  assert.match(catalog, /xl:grid-cols-\[minmax\(19rem,22rem\)_minmax\(0,1fr\)\]/);
  assert.match(catalog, /<aside class="order-1[^"]*xl:order-1"/);
  assert.match(catalog, /<div class="order-2[^"]*xl:order-2"/);
});

test("all challenge cards share the horizontal compact CTA layout and completion accent", () => {
  assert.match(catalog, /\[data-horizontal-challenge-cards\] > \[data-challenge-group-items\] > \[data-challenge-card\]\s*\{/);
  assert.match(catalog, /grid-template-columns:\s*minmax\(0, 1fr\) auto;/);
  assert.match(catalog, /\[data-horizontal-challenge-cards\] > \[data-challenge-group-items="completed"\] > \[data-challenge-card\]/);
  assert.match(catalog, /border-left-color:\s*var\(--color-brand-lime\);/);
  assert.match(catalog, /data-card-open-link/);
  assert.match(catalog, /min-height:\s*3rem;/);
  const mobileStyles = catalog.slice(catalog.indexOf("@media (max-width: 767px)"));
  assert.match(mobileStyles, /grid-template-columns:\s*minmax\(0, 1fr\);/);
  assert.match(mobileStyles, /width:\s*100%;/);
  assert.match(mobileStyles, /min-width:\s*0;/);
});

test("catalog progress reads persisted completion and attempt metrics from IndexedDB", () => {
  assert.match(catalog, /progressStorageNotice/);
  assert.match(idDictionary, /progressStorageNotice/);
  assert.match(enDictionary, /progressStorageNotice/);
  for (const key of [
    "progressStorageLoading",
    "progressStorageReady",
    "progressStorageFailed",
    "progressStatusNotStarted",
    "progressStatusInProgress",
    "progressStatusCompleted",
  ]) {
    assert.match(idDictionary, new RegExp(key));
    assert.match(enDictionary, new RegExp(key));
  }
});

test("the detail page has server-derived sequential prerequisites and a local access gate", () => {
  assert.match(idRoute, /\.sort\(\(a, b\) => a\.data\.order - b\.data\.order\)/);
  assert.match(enRoute, /\.sort\(\(a, b\) => a\.data\.order - b\.data\.order\)/);
  assert.match(idRoute, /prerequisiteChallenges:\s*challenges\.slice\(0, index\)/);
  assert.match(enRoute, /prerequisiteChallenges:\s*challenges\.slice\(0, index\)/);
  assert.match(detail, /data-challenge-prerequisites=\{JSON\.stringify\(prerequisiteChallenges\)\}/);
  assert.match(detail, /data-challenge-locked-panel/);
  assert.match(detail, /data-challenge-prerequisite-link/);
  const controller = readFileSync(
    path.join(root, "src/scripts/python-challenge/progress-page-controller.mjs"),
    "utf8",
  );
  assert.match(controller, /initializePythonChallengeAccess/);
  assert.match(controller, /getChallengeAccessState/);
  assert.match(controller, /repository\.listProgress\(\)/);
});

test("detail page moves the long runtime notice into an info dialog and exposes result states", () => {
  assert.match(detail, /data-open-challenge-info/);
  assert.match(detail, /data-challenge-info-dialog/);
  assert.match(detail, /data-info-storage-copy/);
  assert.match(detail, /data-challenge-result-dialog/);
  assert.match(detail, /data-result-next/);
  assert.match(detail, /data-result-retry/);
  assert.doesNotMatch(detail, /id="challenge-execution-notice"/);
  assert.match(idDictionary, /runSavedFailedTitle/);
  assert.match(enDictionary, /runSavedFailedTitle/);
});


test("catalog progress controller counts only the current challenge versions", () => {
  const controller = readFileSync(
    path.join(root, "src/scripts/python-challenge/progress-page-controller.mjs"),
    "utf8",
  );
  assert.match(controller, /repository\.listProgress\(\)/);
  assert.match(controller, /dataset\.challengeVersion/);
  assert.match(controller, /record\.status === "completed"/);
  assert.match(controller, /record\?\.attemptCount/);
  assert.match(controller, /progressStorageNoticeFailed/);
  assert.doesNotMatch(controller, /document\.addEventListener\("DOMContentLoaded"/);
  assert.match(
    readFileSync(path.join(root, "src/scripts/python-challenge-catalog.js"), "utf8"),
    /initializePythonChallengeCatalogProgress\(\)/,
  );
});


test("hydrates dashboard metrics and challenge labels from current-version IndexedDB records", async () => {
  const repository = createPythonChallengeRepository({ indexedDB: new FakeIndexedDB() });
  const makeLabel = () => ({ dataset: {}, textContent: "", hidden: false });
  const cardOneLabel = makeLabel();
  const cardTwoLabel = makeLabel();
  const cardOneAttempts = makeLabel();
  const cardTwoAttempts = makeLabel();
  const cards = [
    {
      dataset: { challengeId: "py-basic-001", challengeVersion: "1", challengeOrder: "10" },
      querySelector: (selector) => selector === "[data-card-progress]" ? cardOneLabel
        : selector === "[data-card-attempt-count]" ? cardOneAttempts : makeLabel(),
    },
    {
      dataset: { challengeId: "py-basic-002", challengeVersion: "1", challengeOrder: "20" },
      querySelector: (selector) => selector === "[data-card-progress]" ? cardTwoLabel
        : selector === "[data-card-attempt-count]" ? cardTwoAttempts : makeLabel(),
    },
  ];
  const nodes = {
    "[data-progress-panel]": { dataset: {} },
    "[data-progress-storage-badge]": makeLabel(),
    "[data-progress-notice]": makeLabel(),
    "[data-progress-completed-count]": makeLabel(),
  };
  const root = {
    dataset: {
      progressStorageReady: "Storage ready",
      progressStorageFailed: "Storage unavailable",
      progressStorageLoading: "Loading storage",
      progressStorageNoticeReady: "Progress is available",
      progressStorageNoticeFailed: "Progress unavailable",
      progressStorageNoticeLoading: "Loading progress",
      progressUnavailableValue: "—",
      progressStatusNotStarted: "Not started",
      progressStatusInProgress: "In progress",
      progressStatusCompleted: "Completed",
      challengeAttemptsLabel: "attempts",
    },
    querySelector: (selector) => nodes[selector] ?? null,
    querySelectorAll: (selector) => selector === "[data-challenge-card]" ? cards : [],
  };

  await repository.saveProgress({
    challengeId: "py-basic-001", challengeVersion: 1, status: "completed",
    attemptCount: 3, firstAttemptAt: "2026-12-04T00:00:00.000Z",
    lastAttemptAt: "2026-12-04T00:05:00.000Z", lastRunStatus: "passed",
    passedTestCount: 2, totalTestCount: 2,
    completedAt: "2026-12-04T00:05:00.000Z", updatedAt: "2026-12-04T00:05:00.000Z",
  });
  await repository.saveProgress({
    challengeId: "py-basic-002", challengeVersion: 1, status: "in_progress",
    attemptCount: 4, firstAttemptAt: "2026-12-04T00:00:00.000Z",
    lastAttemptAt: "2026-12-04T00:05:00.000Z", lastRunStatus: "failed",
    passedTestCount: 1, totalTestCount: 2, updatedAt: "2026-12-04T00:05:00.000Z",
  });
  await repository.saveProgress({
    challengeId: "py-basic-001", challengeVersion: 2, status: "completed",
    attemptCount: 99, firstAttemptAt: "2026-12-04T00:00:00.000Z",
    lastAttemptAt: "2026-12-04T00:05:00.000Z", lastRunStatus: "passed",
    passedTestCount: 2, totalTestCount: 2,
    completedAt: "2026-12-04T00:05:00.000Z", updatedAt: "2026-12-04T00:05:00.000Z",
  });

  const result = await initializePythonChallengeCatalogProgress({
    root,
    repositoryFactory: () => repository,
  });

  assert.equal(result.status, "ready");
  assert.equal(nodes["[data-progress-completed-count]"].textContent, "1");
  assert.equal(cardOneAttempts.textContent, "3 attempts");
  assert.equal(cardTwoAttempts.textContent, "4 attempts");
  assert.equal(cardOneLabel.textContent, "Completed");
  assert.equal(cardTwoLabel.textContent, "In progress");
  assert.equal(nodes["[data-progress-storage-badge]"].textContent, "Storage ready");
  assert.equal(nodes["[data-progress-panel]"].dataset.progressStorage, "ready");
});
