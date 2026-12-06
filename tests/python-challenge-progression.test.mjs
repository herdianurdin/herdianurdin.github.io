import assert from "node:assert/strict";
import test from "node:test";
import { getChallengeAccessState, getNextChallengeHref } from "../src/scripts/python-challenge/progression.mjs";

const challenges = [
  { challengeId: "py-001", challengeVersion: 1, order: 10, slug: "first" },
  { challengeId: "py-002", challengeVersion: 1, order: 20, slug: "second" },
  { challengeId: "py-003", challengeVersion: 1, order: 30, slug: "third" },
];
const record = (id, version = 1) => ({ challengeId: id, challengeVersion: version, status: "completed" });

test("first challenge is unlocked without any progress", () => {
  assert.deepEqual(getChallengeAccessState({ challenge: challenges[0], orderedChallenges: challenges, progressRecords: [] }), {
    unlocked: true, completed: false, prerequisite: null,
  });
});

test("next challenge stays locked until every previous challenge is completed", () => {
  const state = getChallengeAccessState({
    challenge: challenges[2], orderedChallenges: challenges, progressRecords: [record("py-001")],
  });
  assert.equal(state.unlocked, false);
  assert.equal(state.prerequisite.challengeId, "py-002");
});

test("completion is sticky for access even when earlier legacy progress has a gap", () => {
  const state = getChallengeAccessState({
    challenge: challenges[2], orderedChallenges: challenges, progressRecords: [record("py-003")],
  });
  assert.equal(state.unlocked, true);
  assert.equal(state.completed, true);
});

test("previous challenge records must match the current challenge version", () => {
  const state = getChallengeAccessState({
    challenge: challenges[1], orderedChallenges: challenges, progressRecords: [record("py-001", 2)],
  });
  assert.equal(state.unlocked, false);
  assert.equal(state.prerequisite.challengeId, "py-001");
});

test("next challenge navigation follows collection order rather than ID or slug arithmetic", () => {
  assert.equal(
    getNextChallengeHref(challenges, "py-001", (item) => `/challenges/python/${item.slug}/`, "/challenges/python/"),
    "/challenges/python/second/",
  );
  assert.equal(
    getNextChallengeHref(challenges, "py-003", (item) => `/challenges/python/${item.slug}/`, "/challenges/python/"),
    "/challenges/python/",
  );
});
