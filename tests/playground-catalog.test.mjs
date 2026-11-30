import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { playgroundCatalog } from "../src/config/playgrounds.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const languages = ["id", "en"];
const localizedFields = ["title", "description", "category", "interfaceLanguage", "cta"];

function isSafeLocalRoute(route) {
  if (typeof route !== "string" || !route.startsWith("/") || route.startsWith("//") || !route.endsWith("/")) {
    return false;
  }

  if (/[\\?#\u0000-\u001f]/.test(route)) return false;

  return !route.split("/").some((segment) => segment === "." || segment === "..");
}

function routeExists(route) {
  const relativeRoute = route.replace(/^\/+|\/+$/g, "");
  const candidates = [
    path.join(root, "src/pages", `${relativeRoute}.astro`),
    path.join(root, "src/pages", relativeRoute, "index.astro"),
  ];

  return candidates.some((candidate) => existsSync(candidate));
}

test("playground catalog has unique entries, localized routes, and bilingual metadata", () => {
  const errors = [];
  const ids = new Set();
  const routesByLanguage = { id: new Set(), en: new Set() };

  if (!Array.isArray(playgroundCatalog) || playgroundCatalog.length === 0) {
    errors.push("Playground catalog must contain at least one registered tool.");
  }

  for (const item of playgroundCatalog) {
    if (!item || typeof item !== "object") {
      errors.push("Catalog entry must be an object.");
      continue;
    }

    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(item.id ?? "")) {
      errors.push(`Invalid playground id: ${String(item.id)}`);
    } else if (ids.has(item.id)) {
      errors.push(`Duplicate playground id: ${item.id}`);
    } else {
      ids.add(item.id);
    }

    for (const field of localizedFields) {
      if (!item[field] || languages.some((language) => (
        typeof item[field][language] !== "string" || !item[field][language].trim()
      ))) {
        errors.push(`${item.id ?? "unknown"}: ${field} must provide non-empty ID and EN values.`);
      }
    }

    if (!item.href || typeof item.href !== "object") {
      errors.push(`${item.id ?? "unknown"}: href must provide an explicit route for every language.`);
    } else {
      for (const language of languages) {
        const route = item.href[language];
        if (!isSafeLocalRoute(route)) {
          errors.push(`${item.id ?? "unknown"}: href.${language} must be a safe local route ending with a slash.`);
          continue;
        }

        if (routesByLanguage[language].has(route)) {
          errors.push(`Duplicate ${language.toUpperCase()} playground route: ${route}`);
        } else {
          routesByLanguage[language].add(route);
        }

        if (!routeExists(route)) {
          errors.push(`${item.id}: no Astro route file found for ${language.toUpperCase()} route ${route}.`);
        }
      }
    }

    if (item.status !== "available") {
      errors.push(`${item.id ?? "unknown"}: only real, available tools may be listed in the public catalog.`);
    }

    if (!Array.isArray(item.technologies) || item.technologies.length === 0
      || item.technologies.some((technology) => typeof technology !== "string" || !technology.trim())) {
      errors.push(`${item.id ?? "unknown"}: technologies must be a non-empty string array.`);
    }
  }

  const localizedPlaygroundDictionaries = ["id", "en"].map((language) => readFileSync(
    path.join(root, `src/i18n/dictionaries/${language}/playgrounds.mjs`),
    "utf8",
  ));
  const localizedDirectoryTitles = localizedPlaygroundDictionaries.map((source) => (
    source.match(/playgroundsTitle:\s*"([^"]+)"/)?.[1]
  ));
  if (localizedDirectoryTitles.some((title) => !title)
    || localizedDirectoryTitles[0] === localizedDirectoryTitles[1]) {
    errors.push("Indonesian and English playground directory titles must be distinct for localized page metadata.");
  }

  const genericSkipLabels = localizedPlaygroundDictionaries.map((source) => (
    source.match(/playgroundSkipLink:\s*"([^"]+)"/)?.[1]
  ));
  if (genericSkipLabels.some((label) => !label?.trim())) {
    errors.push("A non-empty generic playground skip-link label is required for ID and EN.");
  }

  for (const route of ["src/pages/playgrounds/index.astro", "src/pages/en/playgrounds/index.astro"]) {
    if (!existsSync(path.join(root, route))) errors.push(`Localized directory route missing: ${route}`);
  }

  assert.deepEqual(errors, [], errors.join("\n"));
});

test("directory renders catalog metadata and localized paths without Python-specific branches", () => {
  const directorySource = readFileSync(
    path.join(root, "src/components/playgrounds/PlaygroundsDirectory.astro"),
    "utf8",
  );

  assert.match(directorySource, /playground\.interfaceLanguage\[language\]/);
  assert.match(directorySource, /href=\{playground\.href\[language\]\}/);
  assert.doesNotMatch(directorySource, /playground\.id\s*===\s*["']python["']/);
  assert.doesNotMatch(directorySource, /`\/en\$\{playground\.href\}`/);
});

test("shared playground layout uses global translation instead of Python adapter strings", () => {
  const layoutSource = readFileSync(path.join(root, "src/layouts/PlaygroundLayout.astro"), "utf8");

  assert.match(layoutSource, /messages\[language\]\.playgrounds\.playgroundSkipLink/);
  assert.doesNotMatch(layoutSource, /pythonPlayground/);
});
