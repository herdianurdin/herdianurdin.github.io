import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { idSite } from "../src/i18n/dictionaries/id/site.mjs";
import { enSite } from "../src/i18n/dictionaries/en/site.mjs";
import { idNavigation } from "../src/i18n/dictionaries/id/navigation.mjs";
import { enNavigation } from "../src/i18n/dictionaries/en/navigation.mjs";
import { idPlaygrounds } from "../src/i18n/dictionaries/id/playgrounds.mjs";
import { enPlaygrounds } from "../src/i18n/dictionaries/en/playgrounds.mjs";
import { idSearch } from "../src/i18n/dictionaries/id/search.mjs";
import { enSearch } from "../src/i18n/dictionaries/en/search.mjs";
import { idHome } from "../src/i18n/dictionaries/id/home.mjs";
import { enHome } from "../src/i18n/dictionaries/en/home.mjs";
import { idLegal } from "../src/i18n/dictionaries/id/legal.mjs";
import { enLegal } from "../src/i18n/dictionaries/en/legal.mjs";
import { idErrors } from "../src/i18n/dictionaries/id/errors.mjs";
import { enErrors } from "../src/i18n/dictionaries/en/errors.mjs";
import { idArchive } from "../src/i18n/dictionaries/id/archive.mjs";
import { enArchive } from "../src/i18n/dictionaries/en/archive.mjs";
import { idComments } from "../src/i18n/dictionaries/id/comments.mjs";
import { enComments } from "../src/i18n/dictionaries/en/comments.mjs";
import { idMedia } from "../src/i18n/dictionaries/id/media.mjs";
import { enMedia } from "../src/i18n/dictionaries/en/media.mjs";
import { idPythonPlayground } from "../src/i18n/dictionaries/id/features/python-playground.mjs";
import { enPythonPlayground } from "../src/i18n/dictionaries/en/features/python-playground.mjs";
import { idPythonChallenge } from "../src/i18n/dictionaries/id/features/python-challenge.mjs";
import { enPythonChallenge } from "../src/i18n/dictionaries/en/features/python-challenge.mjs";
import { idChallenges } from "../src/i18n/dictionaries/id/features/challenges.mjs";
import { enChallenges } from "../src/i18n/dictionaries/en/features/challenges.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const domains = {
  site: [idSite, enSite],
  navigation: [idNavigation, enNavigation],
  playgrounds: [idPlaygrounds, enPlaygrounds],
  search: [idSearch, enSearch],
  home: [idHome, enHome],
  legal: [idLegal, enLegal],
  errors: [idErrors, enErrors],
  archive: [idArchive, enArchive],
  comments: [idComments, enComments],
  media: [idMedia, enMedia],
  pythonPlayground: [idPythonPlayground, enPythonPlayground],
  pythonChallenge: [idPythonChallenge, enPythonChallenge],
  challenges: [idChallenges, enChallenges],
};

function collectStrings(value, prefix = "", output = new Map()) {
  if (typeof value === "string") {
    output.set(prefix, value);
  } else if (Array.isArray(value)) {
    value.forEach((item, index) => collectStrings(item, `${prefix}[${index}]`, output));
  } else if (value && typeof value === "object") {
    for (const [key, nested] of Object.entries(value)) {
      collectStrings(nested, prefix ? `${prefix}.${key}` : key, output);
    }
  }
  return output;
}

function placeholders(value) {
  return [...value.matchAll(/\{([A-Za-z][A-Za-z0-9_]*)\}/g)]
    .map((match) => match[1])
    .sort();
}

test("every dictionary domain has matching ID and EN keys", () => {
  for (const [domain, [id, en]] of Object.entries(domains)) {
    assert.deepEqual(
      Object.keys(id).sort(),
      Object.keys(en).sort(),
      `${domain} must have the same keys in both locales`,
    );
  }
});

test("user-facing dictionary values are non-empty and interpolation placeholders match", () => {
  for (const [domain, [id, en]] of Object.entries(domains)) {
    const idStrings = collectStrings(id);
    const enStrings = collectStrings(en);
    assert.deepEqual([...idStrings.keys()].sort(), [...enStrings.keys()].sort(), `${domain} string paths must match`);

    for (const [key, idValue] of idStrings) {
      const enValue = enStrings.get(key);
      assert.ok(idValue.trim(), `${domain}.${key} is empty in ID`);
      assert.ok(enValue.trim(), `${domain}.${key} is empty in EN`);
      if (domain === "pythonPlayground" && key === "starterCode") continue;
      assert.deepEqual(
        placeholders(idValue),
        placeholders(enValue),
        `${domain}.${key} must use matching interpolation placeholders`,
      );
    }
  }
});

function collectSourceFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const filePath = path.join(directory, entry.name);
    if (entry.isDirectory()) return collectSourceFiles(filePath);
    return /\.(?:astro|[cm]?[jt]sx?)$/.test(entry.name) ? [filePath] : [];
  });
}

test("i18n exposes only the namespaced dictionary API", () => {
  const indexSource = readFileSync(path.join(root, "src/i18n/index.ts"), "utf8");
  assert.match(indexSource, /export const messages = \{/);
  assert.match(indexSource, /features: \{ pythonPlayground:/);
  assert.match(indexSource, /pythonChallenge: idPythonChallenge/);
  assert.match(indexSource, /pythonChallenge: enPythonChallenge/);
  assert.match(indexSource, /challenges: idChallenges/);
  assert.match(indexSource, /challenges: enChallenges/);
  assert.match(indexSource, /export function getMessages\(locale: Locale\)/);
  assert.doesNotMatch(indexSource, /siteTranslation/);

  for (const filePath of collectSourceFiles(path.join(root, "src"))) {
    const source = readFileSync(filePath, "utf8");
    assert.doesNotMatch(
      source,
      /siteTranslation/,
      `${path.relative(root, filePath)} must use a namespaced dictionary`,
    );
  }
});

test("site identity config no longer owns integrations, content pagination, or locale dictionaries", () => {
  const siteSource = readFileSync(path.join(root, "src/config/site.ts"), "utf8");
  assert.match(siteSource, /export const siteConfig = \{/);
  assert.doesNotMatch(siteSource, /siteTranslation|pythonPlayground/);
  assert.doesNotMatch(siteSource, /giscus|googleAdsenseId|maxPosts|pythonPlayground/);

  const adsenseSource = readFileSync(path.join(root, "src/config/integrations/adsense.ts"), "utf8");
  const giscusSource = readFileSync(path.join(root, "src/config/integrations/giscus.ts"), "utf8");
  const searchSource = readFileSync(path.join(root, "src/config/integrations/search.ts"), "utf8");
  const youtubeSource = readFileSync(path.join(root, "src/config/integrations/youtube.ts"), "utf8");
  const contentSource = readFileSync(path.join(root, "src/config/content.ts"), "utf8");
  const pythonAssetsSource = readFileSync(path.join(root, "src/config/integrations/python-playground.ts"), "utf8");

  assert.match(adsenseSource, /publisherId/);
  assert.match(adsenseSource, /scriptUrl/);
  assert.match(giscusSource, /repoId/);
  assert.match(giscusSource, /scriptUrl/);
  assert.match(searchSource, /indexEndpoint/);
  assert.match(youtubeSource, /playerBaseUrl/);
  assert.match(contentSource, /postsPerPage/);
  assert.match(pythonAssetsSource, /integrity/);
});

test("service consumers read integration config instead of embedding provider endpoints", () => {
  const seo = readFileSync(path.join(root, "src/components/SeoHead.astro"), "utf8");
  const giscus = readFileSync(path.join(root, "src/components/article/Giscus.astro"), "utf8");
  const youtube = readFileSync(path.join(root, "src/layouts/BlogLayout.astro"), "utf8");
  const search = readFileSync(path.join(root, "src/components/archive/ArchiveSearch.astro"), "utf8");
  const python = readFileSync(path.join(root, "src/components/playground/PythonPlaygroundPage.astro"), "utf8");

  assert.match(seo, /adsenseConfig\.publisherId/);
  assert.doesNotMatch(seo, /pagead2\.googlesyndication\.com/);
  assert.match(giscus, /giscusConfig/);
  assert.doesNotMatch(giscus, /https:\/\/giscus\.app\/client\.js/);
  assert.match(youtube, /youtubeConfig/);
  assert.doesNotMatch(youtube, /img\.youtube\.com|youtube-nocookie\.com/);
  assert.match(search, /searchConfig\.indexEndpoint/);
  assert.match(python, /pythonPlaygroundRuntimeAssets/);
  assert.doesNotMatch(python, /cdnjs\.cloudflare\.com|cdn\.jsdelivr\.net/);
});


test("core and feature components consume their namespaced dictionaries", () => {
  const featureFiles = [
    "src/components/playground/CodeEditor.astro",
    "src/components/playground/PlaygroundModals.astro",
    "src/components/playground/PlaygroundWorkspace.astro",
    "src/components/playground/PythonPlaygroundPage.astro",
    "src/components/playground/Terminal.astro",
  ];
  for (const file of featureFiles) {
    const source = readFileSync(path.join(root, file), "utf8");
    assert.match(source, /messages\[language\]\.features\.pythonPlayground/, `${file} should use the Python feature namespace`);
    assert.doesNotMatch(source, /siteTranslation/, `${file} should not depend on the legacy flat facade`);
  }

  const shell = readFileSync(path.join(root, "src/layouts/PlaygroundLayout.astro"), "utf8");
  const directory = readFileSync(path.join(root, "src/components/playgrounds/PlaygroundsDirectory.astro"), "utf8");
  const base = readFileSync(path.join(root, "src/layouts/BaseLayout.astro"), "utf8");
  assert.match(shell, /messages\[language\]\.playgrounds\.playgroundSkipLink/);
  assert.match(directory, /messages\[language\]\.playgrounds/);
  assert.match(base, /messages\[language\]\.navigation/);
});

test("homepage components consume their namespaced dictionaries", () => {
  const checks = [
    ["src/pages/index.astro", /messages\.id\.site/, /messages\.id\.home/],
    ["src/pages/en/index.astro", /messages\.en\.site/, /messages\.en\.home/],
  ];

  for (const [file, sitePattern, homePattern] of checks) {
    const source = readFileSync(path.join(root, file), "utf8");
    assert.doesNotMatch(source, /siteTranslation/, `${file} must not use the legacy facade`);
    assert.match(source, sitePattern, `${file} must use the site namespace`);
    assert.match(source, homePattern, `${file} must use the home namespace`);
  }

  for (const file of ["src/components/home/HeroProfile.astro", "src/components/home/Portfolio.astro"]) {
    const source = readFileSync(path.join(root, file), "utf8");
    assert.doesNotMatch(source, /siteTranslation/, `${file} must not use the legacy facade`);
    assert.match(source, /messages\[language\]\.home/, `${file} must use the home namespace`);
  }

  const editorialHero = readFileSync(path.join(root, "src/components/home/EditorialHero.astro"), "utf8");
  assert.doesNotMatch(editorialHero, /siteTranslation/);
  assert.match(editorialHero, /t\.site\.editorialHeading/);
  assert.match(editorialHero, /t\.navigation\.browseJournal/);
});
