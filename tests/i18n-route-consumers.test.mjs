import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readSource(file) {
  return readFileSync(path.join(root, file), "utf8");
}

test("global navigation links use the explicit localized route registry", () => {
  const checks = [
    ["src/components/Header.astro", [
      /localizedRoutes\.staticPages\.journal\[currentLang\]/,
      /localizedRoutes\.staticPages\.about\[currentLang\]/,
      /localizedRoutes\.staticPages\.playgroundDirectory\[currentLang\]/,
      /localizedRoutes\.staticPages\.challengesDirectory\[currentLang\]/,
      /Object\.values\(localizedRoutes\.playgrounds\)\.some/,
    ]],
    ["src/components/Footer.astro", [
      /routes\.about\[language\]/,
      /routes\.privacyPolicy\[language\]/,
      /routes\.disclaimer\[language\]/,
      /routes\.termsOfService\[language\]/,
      /routes\.editorialPolicy\[language\]/,
    ]],
    ["src/components/header/SiteLogo.astro", [/localizedRoutes\.staticPages\.home\[currentLang\]/]],
    ["src/components/home/EditorialHero.astro", [
      /localizedRoutes\.staticPages\.journal\[language\]/,
      /localizedRoutes\.staticPages\.playgroundDirectory\[language\]/,
    ]],
    ["src/components/home/HeroProfile.astro", [/localizedRoutes\.staticPages\.about\[language\]/]],
  ];

  for (const [file, patterns] of checks) {
    const source = readSource(file);
    assert.match(source, /i18n\/routes/, `${file} must import the route registry`);
    for (const pattern of patterns) assert.match(source, pattern, `${file} must use its explicit route entry`);
  }
});

test("language switcher resolves only registered static routes without prefix guessing", () => {
  const source = readSource("src/components/header/LanguageSwitcher.astro");
  assert.match(source, /getLocalizedRoute\(currentPath, "id"\)/);
  assert.match(source, /getLocalizedRoute\(currentPath, "en"\)/);
  assert.doesNotMatch(source, /withTrailingSlash|isArchivePath|`\/en\$\{currentPath\}/);
  assert.match(source, /variant === "article"/);
  assert.match(source, /translationHref/);
  assert.match(source, /translationUnavailableId/);
  assert.match(source, /translationUnavailableEn/);
});
