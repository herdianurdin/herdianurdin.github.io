import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import test from "node:test";
import { playgroundCatalog } from "../src/config/playgrounds.mjs";
import { localizedRoutes } from "../src/i18n/routes.ts";
import { idPythonPlayground } from "../src/i18n/dictionaries/id/features/python-playground.mjs";
import { enPythonPlayground } from "../src/i18n/dictionaries/en/features/python-playground.mjs";

test("Python Playground SEO titles are non-empty and distinct across locales", () => {
  assert.ok(idPythonPlayground.seoTitle.trim());
  assert.ok(enPythonPlayground.seoTitle.trim());
  assert.notEqual(
    idPythonPlayground.seoTitle.toLocaleLowerCase(),
    enPythonPlayground.seoTitle.toLocaleLowerCase(),
  );
});

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const i18nIndexPath = path.join(root, "src/i18n/index.ts");
const i18nIndexSource = readFileSync(i18nIndexPath, "utf8");
const languages = ["id", "en"];
const localizedFields = ["title", "description", "category", "interfaceLanguage", "cta"];
function getPlaygroundMessageEntries(locale) {
  const registryMatch = i18nIndexSource.match(
    /export const playgroundMessages = \{\s*id:\s*\{([\s\S]*?)\},\s*en:\s*\{([\s\S]*?)\},\s*\} as const;/,
  );
  if (!registryMatch) return null;

  const section = locale === "id" ? registryMatch[1] : registryMatch[2];
  return Object.fromEntries(
    [...section.matchAll(/^\s*([a-z0-9]+(?:-[a-z0-9]+)*)\s*:\s*([A-Za-z_$][\w$]*)\.catalog,\s*$/gm)]
      .map((match) => [match[1], match[2]]),
  );
}

async function loadFeatureCatalog(exportName) {
  const escapedName = exportName.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const importMatch = i18nIndexSource.match(
    new RegExp(`^import\\s*\\{\\s*${escapedName}\\s*\\}\\s*from\\s*["']([^"']+)["'];?\\s*$`, "m"),
  );
  assert.ok(importMatch, `missing dictionary import for ${exportName} in src/i18n/index.ts`);

  const dictionaryPath = path.resolve(path.dirname(i18nIndexPath), importMatch[1]);
  const dictionaryModule = await import(pathToFileURL(dictionaryPath).href);
  return dictionaryModule[exportName]?.catalog;
}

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

test("playground catalog contains unique language-neutral feature metadata", async () => {
  const errors = [];
  const ids = new Set();
  const routesByLanguage = { id: new Set(), en: new Set() };
  const messageEntries = {
    id: getPlaygroundMessageEntries("id"),
    en: getPlaygroundMessageEntries("en"),
  };
  const cardMessages = { id: Object.create(null), en: Object.create(null) };

  for (const language of languages) {
    if (!messageEntries[language]) {
      errors.push(`playgroundMessages.${language} registry is missing or malformed in src/i18n/index.ts.`);
      continue;
    }

    for (const [id, exportName] of Object.entries(messageEntries[language])) {
      cardMessages[language][id] = await loadFeatureCatalog(exportName);
      if (!cardMessages[language][id]) {
        errors.push(`${id}: ${language.toUpperCase()} feature dictionary has no catalog export.`);
      }
    }
  }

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

    for (const field of ["title", "description", "href", "category", "interfaceLanguage", "cta"]) {
      if (Object.hasOwn(item, field)) {
        errors.push(`${item.id}: localized field '${field}' must not live in the config catalog.`);
      }
    }

    if (item.status !== "available") {
      errors.push(`${item.id ?? "unknown"}: only real, available tools may be listed in the public catalog.`);
    }

    if (!Array.isArray(item.technologies) || item.technologies.length === 0
      || item.technologies.some((technology) => typeof technology !== "string" || !technology.trim())) {
      errors.push(`${item.id ?? "unknown"}: technologies must be a non-empty string array.`);
    }

    const routes = localizedRoutes.playgrounds[item.id];
    const copies = {
      id: cardMessages.id[item.id],
      en: cardMessages.en[item.id],
    };
    if (!routes) errors.push(`${item.id}: localized routes are missing from src/i18n/routes.ts.`);
    if (!copies.id || !copies.en) errors.push(`${item.id}: localized card copy is missing from playgroundMessages.`);
    if (!routes || !copies.id || !copies.en) continue;

    for (const language of languages) {
      const route = routes[language];
      const copy = copies[language];
      if (!isSafeLocalRoute(route)) {
        errors.push(`${item.id}: route.${language} must be a safe local route ending with a slash.`);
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

      for (const field of localizedFields) {
        if (typeof copy?.[field] !== "string" || !copy[field].trim()) {
          errors.push(`${item.id}: ${field} must be a non-empty ${language.toUpperCase()} dictionary value.`);
        }
      }
    }
  }

  const catalogIds = [...ids].sort();
  for (const [label, registeredIds] of [
    ["routes", Object.keys(localizedRoutes.playgrounds)],
    ["ID card copy", Object.keys(cardMessages.id)],
    ["EN card copy", Object.keys(cardMessages.en)],
  ]) {
    if (JSON.stringify([...registeredIds].sort()) !== JSON.stringify(catalogIds)) {
      errors.push(`Playground catalog IDs must match ${label}.`);
    }
  }

  assert.deepEqual(errors, [], errors.join("\n"));
});

test("directory reads localized copy and routes outside the language-neutral catalog", () => {
  const directorySource = readFileSync(
    path.join(root, "src/components/playgrounds/PlaygroundsDirectory.astro"),
    "utf8",
  );

  assert.match(directorySource, /playgroundMessages\[language\]/);
  assert.match(directorySource, /localizedRoutes\.playgrounds/);
  assert.doesNotMatch(directorySource, /playground\.(?:title|description|href|category|interfaceLanguage|cta)\s*\[/);
  assert.doesNotMatch(directorySource, /playground\.id\s*===\s*["']python["']/);

  const i18nSource = readFileSync(path.join(root, "src/i18n/index.ts"), "utf8");
  assert.match(i18nSource, /export const playgroundMessages = \{/);
});

test("shared playground layout uses global translation instead of Python adapter strings", () => {
  const layoutSource = readFileSync(path.join(root, "src/layouts/PlaygroundLayout.astro"), "utf8");

  assert.match(layoutSource, /messages\[language\]\.playgrounds\.playgroundSkipLink/);
  assert.doesNotMatch(layoutSource, /pythonPlayground/);
});
