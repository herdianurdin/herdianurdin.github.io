import assert from "node:assert/strict";
import test from "node:test";
import { createPythonChallengeCatalogViewController } from "../src/scripts/python-challenge/catalog-view-controller.mjs";

class FakeElement {
  constructor({ dataset = {} } = {}) {
    this.dataset = dataset;
    this.children = [];
    this.hidden = false;
    this.disabled = false;
    this.textContent = "";
    this.listeners = new Map();
  }
  addEventListener(type, callback) { this.listeners.set(type, callback); }
  removeEventListener(type) { this.listeners.delete(type); }
  replaceChildren(...children) { this.children = children; }
  click() { this.listeners.get("click")?.(); }
}

function makeCard(id, state = "not_started") {
  const progress = new FakeElement({ dataset: { state } });
  return {
    id,
    querySelector(selector) { return selector === "[data-card-progress]" ? progress : null; },
    progress,
  };
}

function makeView(cards, pageSize = 9) {
  const elements = {
    '[data-challenge-group="unfinished"]': new FakeElement(),
    '[data-challenge-group="completed"]': new FakeElement(),
    '[data-challenge-group-items="unfinished"]': new FakeElement(),
    '[data-challenge-group-items="completed"]': new FakeElement(),
    "[data-challenge-pagination]": new FakeElement(),
    "[data-challenge-pagination-previous]": new FakeElement(),
    "[data-challenge-pagination-next]": new FakeElement(),
    "[data-challenge-page-label]": new FakeElement(),
    "[data-challenge-page-summary]": new FakeElement(),
  };
  const root = {
    dataset: {
      challengePageLabel: "Page {current} of {total}",
      challengePageSummary: "Showing {start}–{end} of {total} challenges",
    },
    querySelector(selector) { return elements[selector] ?? null; },
    querySelectorAll() { return cards; },
  };
  const controller = createPythonChallengeCatalogViewController({ root, pageSize });
  return { controller, elements };
}

test("initializes nine cards on the first page", () => {
  const cards = Array.from({ length: 13 }, (_, index) => makeCard(index + 1));
  const { elements } = makeView(cards);
  assert.equal(elements['[data-challenge-group-items="unfinished"]'].children.length, 9);
  assert.equal(elements['[data-challenge-group-items="completed"]'].children.length, 0);
  assert.equal(elements["[data-challenge-pagination]"].hidden, false);
  assert.equal(elements["[data-challenge-page-label]"].textContent, "Page 1 of 2");
});

test("next page shows the remaining four cards", () => {
  const cards = Array.from({ length: 13 }, (_, index) => makeCard(index + 1));
  const { elements } = makeView(cards);
  elements["[data-challenge-pagination-next]"].click();
  assert.deepEqual(elements['[data-challenge-group-items="unfinished"]'].children.map(({ id }) => id), [10, 11, 12, 13]);
  assert.equal(elements["[data-challenge-page-summary]"].textContent, "Showing 10–13 of 13 challenges");
});

test("previous page returns to the first page", () => {
  const cards = Array.from({ length: 13 }, (_, index) => makeCard(index + 1));
  const { controller, elements } = makeView(cards);
  controller.goToPage(2);
  elements["[data-challenge-pagination-previous]"].click();
  assert.equal(elements["[data-challenge-page-label]"].textContent, "Page 1 of 2");
  assert.equal(elements['[data-challenge-group-items="unfinished"]'].children.length, 9);
});

test("unfinished challenges appear before completed challenges", () => {
  const cards = Array.from({ length: 13 }, (_, index) => makeCard(index + 1, index >= 8 ? "completed" : "not_started"));
  const { elements } = makeView(cards);
  assert.deepEqual(elements['[data-challenge-group-items="unfinished"]'].children.map(({ id }) => id), [1, 2, 3, 4, 5, 6, 7, 8]);
  assert.deepEqual(elements['[data-challenge-group-items="completed"]'].children.map(({ id }) => id), [9]);
});

test("completed challenges render in their own section on page two", () => {
  const cards = Array.from({ length: 13 }, (_, index) => makeCard(index + 1, index >= 8 ? "completed" : "in_progress"));
  const { controller, elements } = makeView(cards);
  controller.goToPage(2);
  assert.deepEqual(elements['[data-challenge-group-items="unfinished"]'].children.map(({ id }) => id), []);
  assert.deepEqual(elements['[data-challenge-group-items="completed"]'].children.map(({ id }) => id), [10, 11, 12, 13]);
  assert.equal(elements['[data-challenge-group="completed"]'].hidden, false);
  assert.equal(elements['[data-challenge-group="unfinished"]'].hidden, true);
});

test("hides pagination when nine or fewer challenges exist", () => {
  const cards = Array.from({ length: 9 }, (_, index) => makeCard(index + 1));
  const { elements } = makeView(cards);
  assert.equal(elements["[data-challenge-pagination]"].hidden, true);
});

test("hides empty challenge groups", () => {
  const cards = Array.from({ length: 12 }, (_, index) => makeCard(index + 1, "completed"));
  const { elements } = makeView(cards);
  assert.equal(elements['[data-challenge-group="unfinished"]'].hidden, true);
  assert.equal(elements['[data-challenge-group="completed"]'].hidden, false);
});

test("all-completed catalog still paginates and keeps completed cards together", () => {
  const cards = Array.from({ length: 13 }, (_, index) => makeCard(index + 1, "completed"));
  const { controller, elements } = makeView(cards);
  controller.goToPage(2);
  assert.equal(elements['[data-challenge-group-items="completed"]'].children.length, 4);
  assert.equal(elements['[data-challenge-group-items="unfinished"]'].children.length, 0);
  assert.equal(elements["[data-challenge-page-label]"].textContent, "Page 2 of 2");
});

test("page navigation buttons are disabled at their boundaries", () => {
  const cards = Array.from({ length: 13 }, (_, index) => makeCard(index + 1));
  const { controller, elements } = makeView(cards);
  assert.equal(elements["[data-challenge-pagination-previous]"].disabled, true);
  assert.equal(elements["[data-challenge-pagination-next]"].disabled, false);
  controller.goToPage(2);
  assert.equal(elements["[data-challenge-pagination-previous]"].disabled, false);
  assert.equal(elements["[data-challenge-pagination-next]"].disabled, true);
});

test("refresh reorders cards after completion and clamps the active page", () => {
  const cards = Array.from({ length: 13 }, (_, index) => makeCard(index + 1));
  const { controller, elements } = makeView(cards);
  controller.goToPage(2);
  cards[0].progress.dataset.state = "completed";
  cards[1].progress.dataset.state = "completed";
  const state = controller.refresh();
  assert.equal(state.currentPage, 2);
  assert.deepEqual(elements['[data-challenge-group-items="unfinished"]'].children.map(({ id }) => id), [12, 13]);
  assert.deepEqual(elements['[data-challenge-group-items="completed"]'].children.map(({ id }) => id), [1, 2]);
});
