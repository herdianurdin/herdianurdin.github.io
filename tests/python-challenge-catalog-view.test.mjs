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
    this.attributes = new Map();
    this.listeners = new Map();
  }
  addEventListener(type, callback) { this.listeners.set(type, callback); }
  removeEventListener(type) { this.listeners.delete(type); }
  replaceChildren(...children) { this.children = children; }
  setAttribute(name, value) { this.attributes.set(name, String(value)); }
  getAttribute(name) { return this.attributes.get(name) ?? null; }
  click() { this.listeners.get("click")?.({ currentTarget: this }); }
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
    '[data-challenge-filter-count="unfinished"]': new FakeElement(),
    '[data-challenge-filter-count="completed"]': new FakeElement(),
    "[data-challenge-empty=unfinished]": new FakeElement(),
    "[data-challenge-empty=completed]": new FakeElement(),
    "[data-challenge-pagination]": new FakeElement(),
    "[data-challenge-pagination-previous]": new FakeElement(),
    "[data-challenge-pagination-next]": new FakeElement(),
    "[data-challenge-page-label]": new FakeElement(),
    "[data-challenge-page-summary]": new FakeElement(),
  };
  const filters = [
    new FakeElement({ dataset: { challengeFilter: "unfinished" } }),
    new FakeElement({ dataset: { challengeFilter: "completed" } }),
  ];
  const root = {
    dataset: {
      challengePageLabel: "Page {current} of {total}",
      challengePageSummary: "Showing {start}–{end} of {total} challenges",
    },
    querySelector(selector) { return elements[selector] ?? null; },
    querySelectorAll(selector) { return selector === "[data-challenge-filter]" ? filters : cards; },
  };
  const controller = createPythonChallengeCatalogViewController({ root, cards, pageSize });
  return { controller, elements, filters };
}

test("unfinished challenges are the default filter", () => {
  const cards = Array.from({ length: 13 }, (_, index) => makeCard(index + 1));
  const { elements, filters } = makeView(cards);
  assert.equal(elements['[data-challenge-group="unfinished"]'].hidden, false);
  assert.equal(elements['[data-challenge-group="completed"]'].hidden, true);
  assert.equal(elements['[data-challenge-group-items="unfinished"]'].children.length, 9);
  assert.equal(elements["[data-challenge-page-label]"].textContent, "Page 1 of 2");
  assert.equal(filters[0].getAttribute("aria-pressed"), "true");
  assert.equal(filters[1].getAttribute("aria-pressed"), "false");
});

test("counts reflect current progress and completed filter shows only completed cards", () => {
  const cards = Array.from({ length: 13 }, (_, index) => makeCard(index + 1, index >= 8 ? "completed" : "not_started"));
  const { controller, elements, filters } = makeView(cards);
  assert.equal(elements['[data-challenge-filter-count="unfinished"]'].textContent, "8");
  assert.equal(elements['[data-challenge-filter-count="completed"]'].textContent, "5");
  filters[1].click();
  assert.equal(controller.getFilter(), "completed");
  assert.equal(elements['[data-challenge-group="unfinished"]'].hidden, true);
  assert.equal(elements['[data-challenge-group="completed"]'].hidden, false);
  assert.deepEqual(elements['[data-challenge-group-items="completed"]'].children.map(({ id }) => id), [9, 10, 11, 12, 13]);
  assert.equal(filters[1].getAttribute("aria-pressed"), "true");
});

test("pagination is calculated independently for the active filter", () => {
  const cards = Array.from({ length: 25 }, (_, index) => makeCard(index + 1, index >= 7 ? "completed" : "not_started"));
  const { controller, elements, filters } = makeView(cards, 5);
  assert.equal(elements["[data-challenge-page-label]"].textContent, "Page 1 of 2");
  controller.goToPage(2);
  assert.deepEqual(elements['[data-challenge-group-items="unfinished"]'].children.map(({ id }) => id), [6, 7]);
  filters[1].click();
  assert.equal(elements["[data-challenge-page-label]"].textContent, "Page 1 of 4");
  assert.deepEqual(elements['[data-challenge-group-items="completed"]'].children.map(({ id }) => id), [8, 9, 10, 11, 12]);
  elements["[data-challenge-pagination-next]"].click();
  assert.equal(elements["[data-challenge-page-label]"].textContent, "Page 2 of 4");
  assert.deepEqual(elements['[data-challenge-group-items="completed"]'].children.map(({ id }) => id), [13, 14, 15, 16, 17]);
});

test("filter changes reset pagination and refresh clamps pages", () => {
  const cards = Array.from({ length: 13 }, (_, index) => makeCard(index + 1));
  const { controller, elements, filters } = makeView(cards, 3);
  controller.goToPage(4);
  filters[1].click();
  assert.equal(elements["[data-challenge-page-label]"].textContent, "Page 1 of 1");
  assert.equal(elements["[data-challenge-pagination]"].hidden, true);
  controller.setFilter("unfinished");
  controller.goToPage(5);
  cards[0].progress.dataset.state = "completed";
  const result = controller.refresh();
  assert.equal(result.totalItems, 12);
  assert.equal(result.currentPage, 4);
});

test("previous and next buttons enforce pagination boundaries", () => {
  const cards = Array.from({ length: 13 }, (_, index) => makeCard(index + 1));
  const { controller, elements } = makeView(cards, 5);
  assert.equal(elements["[data-challenge-pagination-previous]"].disabled, true);
  assert.equal(elements["[data-challenge-pagination-next]"].disabled, false);
  controller.goToPage(3);
  assert.equal(elements["[data-challenge-pagination-previous]"].disabled, false);
  assert.equal(elements["[data-challenge-pagination-next]"].disabled, true);
});

test("empty filters show zero count and hide their group", () => {
  const cards = Array.from({ length: 2 }, (_, index) => makeCard(index + 1, "completed"));
  const { elements } = makeView(cards);
  assert.equal(elements['[data-challenge-filter-count="unfinished"]'].textContent, "0");
  assert.equal(elements['[data-challenge-group="unfinished"]'].hidden, false);
  assert.equal(elements["[data-challenge-empty=unfinished]"].hidden, false);
  assert.equal(elements['[data-challenge-group-items="unfinished"]'].children.length, 0);
  assert.equal(elements["[data-challenge-page-summary]"].textContent, "Showing 0–0 of 0 challenges");
});


test("completed filter exposes its empty-state when there are no completed records", () => {
  const cards = Array.from({ length: 3 }, (_, index) => makeCard(index + 1));
  const { filters, elements } = makeView(cards);
  filters[1].click();
  assert.equal(elements["[data-challenge-empty=completed]"].hidden, false);
  assert.equal(elements['[data-challenge-group-items="completed"]'].children.length, 0);
});
