import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("header landmark and reading progress labels use the navigation dictionary", () => {
  const source = readFileSync(path.join(root, "src/components/Header.astro"), "utf8");
  assert.equal((source.match(/aria-label=\{nav\.mainNavigationLabel\}/g) ?? []).length, 2);
  assert.match(source, /aria-label=\{nav\.readingProgressLabel\}/);
  assert.doesNotMatch(source, /Navigasi utama|Main navigation|Progres membaca|Reading progress/);
});

test("navigation label translations exist in both locale dictionaries", () => {
  const id = readFileSync(path.join(root, "src/i18n/dictionaries/id/navigation.mjs"), "utf8");
  const en = readFileSync(path.join(root, "src/i18n/dictionaries/en/navigation.mjs"), "utf8");
  for (const key of ["mainNavigationLabel", "readingProgressLabel", "challengesNav"]) {
    assert.match(id, new RegExp(`${key}:`));
    assert.match(en, new RegExp(`${key}:`));
  }
});
