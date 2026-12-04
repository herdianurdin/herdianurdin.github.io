import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { localizedRoutes, sitemapRoutes } from "../src/i18n/routes.ts";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readSource(file) {
  return readFileSync(path.join(root, file), "utf8");
}

test("static SEO alternate links use the explicit localized route registry", () => {
  const source = readSource("src/components/SeoHead.astro");

  assert.match(source, /getLocalizedRoute\(currentPath, locale\.alternateLocale\)/);
  assert.match(source, /alternatePathOverride/);
  assert.match(source, /hasAlternate = Boolean\(alternatePath\)/);
  assert.doesNotMatch(source, /`\/en\$\{currentPath\}/);
  assert.doesNotMatch(source, /currentPath\.replace\(\/\^\\\/en/);
});

test("article SEO alternates continue to use explicit translated slugs", () => {
  const source = readSource("src/components/SeoHead.astro");

  assert.match(source, /if \(language === "id" && enSlug\)/);
  assert.match(source, /alternatePath = `\/en\/blog\/\$\{enSlug\}\/`/);
  assert.match(source, /else if \(language === "en" && idSlug\)/);
  assert.match(source, /alternatePath = `\/blog\/\$\{idSlug\}\/`/);
});

test("sitemap route pairs include indexable pages but exclude noindex archives", () => {
  const expectedRoutes = [
    localizedRoutes.staticPages.home,
    localizedRoutes.staticPages.about,
    localizedRoutes.staticPages.privacyPolicy,
    localizedRoutes.staticPages.disclaimer,
    localizedRoutes.staticPages.termsOfService,
    localizedRoutes.staticPages.editorialPolicy,
    localizedRoutes.staticPages.playgroundDirectory,
    localizedRoutes.staticPages.challengesDirectory,
    ...Object.values(localizedRoutes.challengeCategories),
    ...Object.values(localizedRoutes.playgrounds),
  ];

  assert.deepEqual(sitemapRoutes, expectedRoutes);

  const paths = [
    ...sitemapRoutes.map(({ id }) => id),
    ...sitemapRoutes.map(({ en }) => en),
  ];

  assert.equal(new Set(paths).size, paths.length, "sitemap route paths must be unique");
  for (const routes of Object.values(localizedRoutes.playgrounds)) {
    assert.ok(paths.includes(routes.id), `missing ID Playground route from sitemap: ${routes.id}`);
    assert.ok(paths.includes(routes.en), `missing EN Playground route from sitemap: ${routes.en}`);
  }
  assert.ok(!paths.includes("/blog/"));
  assert.ok(!paths.includes("/en/blog/"));
});

test("sitemap generator consumes the shared registry instead of hardcoded paths", () => {
  const source = readSource("src/pages/sitemap.xml.ts");

  assert.match(source, /import \{ localizedRoutes, sitemapRoutes \} from "\.\.\/i18n\/routes"/);
  assert.match(source, /sitemapRoutes\.map\(\(\{ id \}\) => id\)/);
  assert.match(source, /sitemapRoutes\.map\(\(\{ en \}\) => en\)/);
  assert.doesNotMatch(source, /"\/en\/python-playground\/"/);
  assert.match(source, /getCollection\("pythonChallenges"/);
  assert.match(source, /localizedRoutes\.challengeCategories\.python\.id/);
  assert.match(source, /localizedRoutes\.challengeCategories\.python\.en/);
  assert.doesNotMatch(source, /\/python-challenge\//);
  assert.match(source, /data\.order/);

  const routesSource = readSource("src/i18n/routes.ts");
  assert.match(routesSource, /\.\.\.Object\.values\(localizedRoutes\.playgrounds\)/);
});
