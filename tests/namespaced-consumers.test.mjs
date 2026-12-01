import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

test("author identity components consume the namespaced home dictionary", () => {
  const files = [
    "src/components/article/AuthorBox.astro",
    "src/components/author/AuthorIdentityCard.astro",
    "src/components/home/HeroProfile.astro",
  ];

  for (const file of files) {
    const source = readFileSync(path.join(root, file), "utf8");
    assert.match(source, /import \{ messages \} from/);
    assert.doesNotMatch(source, /siteTranslation/, `${file} must not use the legacy facade`);
    assert.match(source, /messages\[language\]\.home/, `${file} must use the home namespace`);
  }
});

test("article and pagination consumers use namespaced dictionaries", () => {
  const articleCard = readFileSync(path.join(root, "src/components/ui/ArticleCard.astro"), "utf8");
  assert.match(articleCard, /messages\[language\]\.home/);
  assert.doesNotMatch(articleCard, /siteTranslation/);

  const pagination = readFileSync(path.join(root, "src/components/ui/PaginationNav.astro"), "utf8");
  assert.match(pagination, /messages\[language\]\.archive/);
  assert.doesNotMatch(pagination, /siteTranslation/);
});

test("article layout reads from the namespaced dictionaries", () => {
  const layout = readFileSync(path.join(root, "src/layouts/BlogLayout.astro"), "utf8");
  assert.doesNotMatch(layout, /siteTranslation/);
  assert.match(layout, /t\.navigation\.skipToContent/);
  assert.match(layout, /t\.navigation\.journalNav/);
  assert.match(layout, /t\.home\.writtenBy/);
  assert.match(layout, /t\.media\.youtubePlayAriaLabel/);
});

test("static and legal consumers use namespaced dictionaries", () => {
  const checks = [
    ["src/pages/404.astro", /messages\.id\.errors/, /messages\.en\.errors/],
    ["src/pages/privacy-policy.astro", /messages\.id\.legal/],
    ["src/pages/en/privacy-policy.astro", /messages\.en\.legal/],
    ["src/pages/editorial-policy.astro", /messages\.id\.legal/],
    ["src/pages/en/editorial-policy.astro", /messages\.en\.legal/],
    ["src/components/header/LanguageSwitcher.astro", /messages\[currentLang\]\.navigation/],
  ];

  for (const [file, ...patterns] of checks) {
    const source = readFileSync(path.join(root, file), "utf8");
    assert.doesNotMatch(source, /siteTranslation/, `${file} must not use the legacy facade`);
    for (const pattern of patterns) assert.match(source, pattern, `${file} must use a namespaced dictionary`);
  }
});
