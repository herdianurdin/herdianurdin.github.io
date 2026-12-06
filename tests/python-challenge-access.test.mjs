import assert from "node:assert/strict";
import test from "node:test";
import { initializePythonChallengeAccess } from "../src/scripts/python-challenge/progress-page-controller.mjs";

function makeRepository(records = []) {
  return {
    async open() {},
    async listProgress() { return records; },
    close() {},
  };
}

function makePage({
  challengeId = "py-basic-002",
  challengeVersion = 1,
  challengeOrder = 20,
  prerequisites = [{
    challengeId: "py-basic-001",
    challengeVersion: 1,
    order: 10,
    title: "Hello Python",
    href: "/challenges/python/hello-python/",
  }],
} = {}) {
  const nodes = {
    "[data-challenge-locked-panel]": { hidden: true },
    "[data-run-all-tests]": { disabled: true },
    "[data-challenge-locked-title]": { textContent: "" },
    "[data-challenge-locked-message]": { textContent: "" },
    "[data-challenge-prerequisite-link]": { hidden: true, href: "", textContent: "" },
  };
  return {
    dataset: {
      challengeId,
      challengeVersion: String(challengeVersion),
      challengeOrder: String(challengeOrder),
      challengePrerequisites: JSON.stringify(prerequisites),
      challengeLockedTitle: "Challenge locked",
      challengeLockedMessage: "Complete {title} first.",
      challengeStorageLockMessage: "Storage unavailable; this challenge remains locked.",
    },
    querySelector: (selector) => nodes[selector] ?? null,
    nodes,
  };
}

const completed = (challengeId, challengeVersion = 1) => ({
  challengeId,
  challengeVersion,
  status: "completed",
  attemptCount: 1,
  firstAttemptAt: "2026-12-05T00:00:00.000Z",
  lastAttemptAt: "2026-12-05T00:00:00.000Z",
  lastRunStatus: "passed",
  passedTestCount: 1,
  totalTestCount: 1,
  completedAt: "2026-12-05T00:00:00.000Z",
  updatedAt: "2026-12-05T00:00:00.000Z",
});

test("first challenge is unlocked without needing IndexedDB", async () => {
  const page = makePage({ challengeId: "py-basic-001", challengeOrder: 10, prerequisites: [] });
  const result = await initializePythonChallengeAccess({ pageRoot: page });
  assert.equal(result.unlocked, true);
  assert.equal(page.dataset.challengeAccess, "unlocked");
  assert.equal(page.nodes["[data-run-all-tests]"].disabled, false);
  assert.equal(page.nodes["[data-challenge-locked-panel]"].hidden, true);
});

test("later challenge stays locked until its immediate prerequisite is completed", async () => {
  const repository = makeRepository();
  const page = makePage();
  const result = await initializePythonChallengeAccess({ pageRoot: page, repositoryFactory: () => repository });
  assert.equal(result.unlocked, false);
  assert.equal(result.prerequisite.challengeId, "py-basic-001");
  assert.equal(page.dataset.challengeAccess, "locked");
  assert.equal(page.nodes["[data-run-all-tests]"].disabled, true);
  assert.equal(page.nodes["[data-challenge-locked-panel]"].hidden, false);
  assert.equal(page.nodes["[data-challenge-prerequisite-link]"].href, "/challenges/python/hello-python/");
});

test("later challenge unlocks only when every earlier current-version prerequisite is completed", async () => {
  const repository = makeRepository([completed("py-basic-001")]);
  const page = makePage({
    challengeId: "py-basic-003",
    challengeOrder: 30,
    prerequisites: [
      { challengeId: "py-basic-001", challengeVersion: 1, order: 10, title: "Hello Python", href: "/one/" },
      { challengeId: "py-basic-002", challengeVersion: 1, order: 20, title: "Sum Two Numbers", href: "/two/" },
    ],
  });
  const result = await initializePythonChallengeAccess({ pageRoot: page, repositoryFactory: () => repository });
  assert.equal(result.unlocked, false);
  assert.equal(result.prerequisite.challengeId, "py-basic-002");
});

test("an existing completed challenge remains accessible even when older progress has a gap", async () => {
  const repository = makeRepository([completed("py-basic-002")]);
  const page = makePage();
  const result = await initializePythonChallengeAccess({ pageRoot: page, repositoryFactory: () => repository });
  assert.equal(result.unlocked, true);
  assert.equal(result.completed, true);
  assert.equal(page.nodes["[data-run-all-tests]"].disabled, false);
  assert.equal(page.nodes["[data-challenge-locked-panel]"].hidden, true);
});

test("a previous challenge completion from an outdated version does not unlock the next challenge", async () => {
  const repository = makeRepository([completed("py-basic-001", 2)]);
  const page = makePage();
  const result = await initializePythonChallengeAccess({ pageRoot: page, repositoryFactory: () => repository });
  assert.equal(result.unlocked, false);
  assert.equal(result.prerequisite.challengeId, "py-basic-001");
});

test("storage failure fails closed for later challenges", async () => {
  const page = makePage();
  const result = await initializePythonChallengeAccess({
    pageRoot: page,
    repositoryFactory: () => { throw new Error("IndexedDB unavailable"); },
  });
  assert.equal(result.status, "unavailable");
  assert.equal(result.unlocked, false);
  assert.equal(page.dataset.challengeAccess, "unavailable");
  assert.equal(page.nodes["[data-run-all-tests]"].disabled, true);
  assert.equal(page.nodes["[data-challenge-locked-message]"].textContent, "Storage unavailable; this challenge remains locked.");
});
