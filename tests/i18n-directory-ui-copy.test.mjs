import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { idSite } from "../src/i18n/dictionaries/id/site.mjs";
import { enSite } from "../src/i18n/dictionaries/en/site.mjs";
import { idPlaygrounds } from "../src/i18n/dictionaries/id/playgrounds.mjs";
import { enPlaygrounds } from "../src/i18n/dictionaries/en/playgrounds.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readSource(file) {
  return readFileSync(path.join(root, file), "utf8");
}

test("homepage and playground directory eyebrow labels use domain dictionaries", () => {
  const editorialHero = readSource("src/components/home/EditorialHero.astro");
  assert.match(editorialHero, /t\.site\.editorialEyebrow/);
  assert.doesNotMatch(editorialHero, /JURNAL TEKNOLOGI & PEMROGRAMAN|TECHNOLOGY & PROGRAMMING JOURNAL/);

  const directory = readSource("src/components/playgrounds/PlaygroundsDirectory.astro");
  assert.match(directory, /t\.directoryEyebrow/);
  assert.doesNotMatch(directory, /LABORATORIUM INTERAKTIF|INTERACTIVE LABS/);
});

test("site and playground eyebrow translations are present and non-empty in both locales", () => {
  for (const [domain, id, en, key] of [
    ["site", idSite, enSite, "editorialEyebrow"],
    ["playgrounds", idPlaygrounds, enPlaygrounds, "directoryEyebrow"],
  ]) {
    assert.ok(Object.hasOwn(id, key), `ID ${domain} dictionary is missing ${key}`);
    assert.ok(Object.hasOwn(en, key), `EN ${domain} dictionary is missing ${key}`);
    assert.ok(id[key].trim(), `ID ${domain}.${key} is empty`);
    assert.ok(en[key].trim(), `EN ${domain}.${key} is empty`);
  }
});
