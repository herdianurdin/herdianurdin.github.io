import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { idArchive } from "../src/i18n/dictionaries/id/archive.mjs";
import { enArchive } from "../src/i18n/dictionaries/en/archive.mjs";
import { idArticle } from "../src/i18n/dictionaries/id/article.mjs";
import { enArticle } from "../src/i18n/dictionaries/en/article.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readSource(file) {
  return readFileSync(path.join(root, file), "utf8");
}

function placeholders(value) {
  return [...value.matchAll(/\{([A-Za-z][A-Za-z0-9_]*)\}/g)]
    .map((match) => match[1])
    .sort();
}

test("article and archive UI copy is read from domain dictionaries", () => {
  const components = {
    "src/layouts/BlogLayout.astro": [
      "t.article.breadcrumbLabel",
      "t.article.journalEyebrow",
      "t.article.publishedLabel",
      "t.article.updatedLabel",
      "t.article.faqHeading",
      "t.article.defaultCoverImageAlt",
    ],
    "src/components/article/TableOfContents.astro": ["t.tableOfContentsTitle"],
    "src/components/article/RelatedArticles.astro": ["t.relatedArticlesTitle"],
  };

  for (const [file, keys] of Object.entries(components)) {
    const source = readSource(file);
    assert.match(source, /messages/, `${file} must import the dictionary API`);
    assert.doesNotMatch(source, /Jejak navigasi|Breadcrumb|JURNAL TEKNOLOGI|TECHNOLOGY JOURNAL|Diterbitkan|Published|Diperbarui|Updated|Pertanyaan yang Sering Diajukan|Frequently Asked Questions|Sampul artikel:|Article cover:/, `${file} must not keep inline article copy`);
    for (const key of keys) {
      assert.ok(source.includes(key), `${file} must use ${key}`);
    }
  }

  const articleCard = readSource("src/components/ui/ArticleCard.astro");
  assert.match(articleCard, /messages\[language\]\.article/);
  assert.match(articleCard, /articleT\.readArticleAriaLabel\.replace/);
  assert.doesNotMatch(articleCard, /Baca artikel lengkap tentang|Read full article about/);

  const pagination = readSource("src/components/ui/PaginationNav.astro");
  assert.match(pagination, /messages\[language\]\.archive/);
  assert.match(pagination, /t\.paginationNavigationLabel/);
  assert.doesNotMatch(pagination, /Navigasi halaman|Page navigation/);

  const archivePage = readSource("src/components/archive/ArchivePage.astro");
  assert.match(archivePage, /messages\[language\]\.archive/);
  assert.match(archivePage, /t\.archiveEyebrow/);
  assert.doesNotMatch(archivePage, /JELAJAHI SEMUA ARTIKEL|EXPLORE ALL ARTICLES/);
});

test("article and archive UI dictionary keys and placeholders match across locales", () => {
  assert.deepEqual(Object.keys(idArticle).sort(), Object.keys(enArticle).sort());
  assert.deepEqual(Object.keys(idArchive).sort(), Object.keys(enArchive).sort());

  for (const [domain, id, en] of [
    ["article", idArticle, enArticle],
    ["archive", idArchive, enArchive],
  ]) {
    for (const [key, idValue] of Object.entries(id)) {
      const enValue = en[key];
      assert.ok(idValue.trim(), `${domain}.${key} is empty in ID`);
      assert.ok(enValue.trim(), `${domain}.${key} is empty in EN`);
      assert.deepEqual(placeholders(idValue), placeholders(enValue), `${domain}.${key} placeholders must match`);
    }
  }

  const indexSource = readSource("src/i18n/index.ts");
  assert.match(indexSource, /article: idArticle/);
  assert.match(indexSource, /article: enArticle/);
});
