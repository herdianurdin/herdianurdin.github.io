import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { getLocalizedRoute, localizedRoutes } from "../src/i18n/routes.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function routeFileExists(route) {
  const relativeRoute = route.replace(/^\/+|\/+$/g, "");
  const candidates = [
    path.join(root, "src/pages", `${relativeRoute}.astro`),
    path.join(root, "src/pages", relativeRoute, "index.astro"),
  ];
  return candidates.some((candidate) => existsSync(candidate));
}

const staticRouteFiles = {
  home: { id: "src/pages/index.astro", en: "src/pages/en/index.astro" },
  journal: { id: "src/pages/blog/[...page].astro", en: "src/pages/en/blog/[...page].astro" },
  playgroundDirectory: { id: "src/pages/playgrounds/index.astro", en: "src/pages/en/playgrounds/index.astro" },
  challengesDirectory: { id: "src/pages/challenges/index.astro", en: "src/pages/en/challenges/index.astro" },
  about: { id: "src/pages/about.astro", en: "src/pages/en/about.astro" },
  privacyPolicy: { id: "src/pages/privacy-policy.astro", en: "src/pages/en/privacy-policy.astro" },
  disclaimer: { id: "src/pages/disclaimer.astro", en: "src/pages/en/disclaimer.astro" },
  termsOfService: { id: "src/pages/terms-of-service.astro", en: "src/pages/en/terms-of-service.astro" },
  editorialPolicy: { id: "src/pages/editorial-policy.astro", en: "src/pages/en/editorial-policy.astro" },
};

test("static localized routes have matching ID and EN pairs with canonical paths", () => {
  const allPaths = [];

  for (const [key, routes] of Object.entries(localizedRoutes.staticPages)) {
    assert.deepEqual(Object.keys(routes).sort(), ["en", "id"], `${key} must define both locales`);
    for (const [locale, route] of Object.entries(routes)) {
      assert.ok(route.startsWith("/"), `${key}.${locale} must start with /`);
      assert.ok(route === "/" || route.endsWith("/"), `${key}.${locale} must end with /`);
      assert.doesNotMatch(route, /[?#\\]/, `${key}.${locale} must not contain query, hash, or backslash`);
      assert.ok(!route.split("/").some((segment) => segment === "." || segment === ".."), `${key}.${locale} must not traverse directories`);
      allPaths.push(route);
    }
  }

  for (const [id, routes] of Object.entries(localizedRoutes.challengeCategories)) {
    assert.deepEqual(Object.keys(routes).sort(), ["en", "id"], `${id} must define both locales`);

    for (const [locale, route] of Object.entries(routes)) {
      assert.ok(route.startsWith("/") && !route.startsWith("//"), `${id}.${locale} must be a local absolute path`);
      assert.ok(route.endsWith("/"), `${id}.${locale} must end with /`);
      assert.doesNotMatch(route, /[?#\\]/, `${id}.${locale} must not contain query, hash, or backslash`);
      assert.doesNotMatch(route, /[\u0000-\u001f]/, `${id}.${locale} must not contain control characters`);
      assert.ok(!route.split("/").some((segment) => segment === "." || segment === ".."), `${id}.${locale} must not traverse directories`);
      allPaths.push(route);
    }
  }

  for (const [id, routes] of Object.entries(localizedRoutes.playgrounds)) {
    assert.deepEqual(Object.keys(routes).sort(), ["en", "id"], `${id} must define both locales`);

    for (const [locale, route] of Object.entries(routes)) {
      assert.ok(route.startsWith("/") && !route.startsWith("//"), `${id}.${locale} must be a local absolute path`);
      assert.ok(route.endsWith("/"), `${id}.${locale} must end with /`);
      assert.doesNotMatch(route, /[?#\\]/, `${id}.${locale} must not contain query, hash, or backslash`);
      assert.doesNotMatch(route, /[\u0000-\u001f]/, `${id}.${locale} must not contain control characters`);
      assert.ok(!route.split("/").some((segment) => segment === "." || segment === ".."), `${id}.${locale} must not traverse directories`);
      allPaths.push(route);
    }
  }

  assert.equal(new Set(allPaths).size, allPaths.length, "localized route paths must be unique");
});

const challengeCategoryRouteFiles = {
  python: {
    id: "src/pages/challenges/python/index.astro",
    en: "src/pages/en/challenges/python/index.astro",
  },
};

test("static, challenge-category, and Playground routes point to existing Astro pages", () => {
  assert.deepEqual(
    Object.keys(localizedRoutes.staticPages).sort(),
    Object.keys(staticRouteFiles).sort(),
    "the route registry and Astro route-file map must cover the same static pages",
  );

  for (const [key, files] of Object.entries(staticRouteFiles)) {
    for (const [locale, relativePath] of Object.entries(files)) {
      assert.ok(existsSync(path.join(root, relativePath)), `${key}.${locale} route file is missing: ${relativePath}`);
    }
  }

  for (const [id, routes] of Object.entries(localizedRoutes.challengeCategories)) {
    const files = challengeCategoryRouteFiles[id];
    assert.ok(files, `missing route-file mapping for challenge category: ${id}`);
    for (const [locale, route] of Object.entries(routes)) {
      assert.ok(existsSync(path.join(root, files[locale])), `${id}.${locale} route file is missing: ${files[locale]}`);
      assert.ok(routeFileExists(route), `${id}.${locale} route is missing for ${route}`);
    }
  }

  for (const [id, routes] of Object.entries(localizedRoutes.playgrounds)) {
    for (const [locale, route] of Object.entries(routes)) {
      assert.ok(routeFileExists(route), `${id}.${locale} route file is missing for ${route}`);
    }
  }
});

test("known static paths resolve to their explicit localized counterparts", () => {
  for (const routes of Object.values(localizedRoutes.staticPages)) {
    assert.equal(getLocalizedRoute(routes.id, "en"), routes.en);
    assert.equal(getLocalizedRoute(routes.en, "id"), routes.id);
  }

  for (const routes of Object.values(localizedRoutes.challengeCategories)) {
    assert.equal(getLocalizedRoute(routes.id, "en"), routes.en);
    assert.equal(getLocalizedRoute(routes.en, "id"), routes.id);
  }

  for (const routes of Object.values(localizedRoutes.playgrounds)) {
    assert.equal(getLocalizedRoute(routes.id, "en"), routes.en);
    assert.equal(getLocalizedRoute(routes.en, "id"), routes.id);
  }
});

test("header active state recognizes the shared Challenges directory", () => {
  const source = readFileSync(path.join(root, "src/components/Header.astro"), "utf8");

  assert.match(source, /localizedRoutes\.staticPages\.challengesDirectory\[currentLang\]/);
  assert.match(source, /currentPath\.startsWith\(challengesUrl\)/);
  assert.doesNotMatch(source, /pythonChallengeUrl|isPythonChallenge/);
});

test("paginated archives switch to the first page and unknown paths are not guessed", () => {
  assert.equal(getLocalizedRoute("/blog/3/", "en"), "/en/blog/");
  assert.equal(getLocalizedRoute("/en/blog/2", "id"), "/blog/");
  assert.equal(getLocalizedRoute("/unregistered-page/", "en"), undefined);
  assert.equal(getLocalizedRoute("/../about/", "en"), undefined);
});
