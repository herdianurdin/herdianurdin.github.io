import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

import { idHome } from "../src/i18n/dictionaries/id/home.mjs";
import { enHome } from "../src/i18n/dictionaries/en/home.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readSource(file) {
  return readFileSync(path.join(root, file), "utf8");
}

test("author-facing UI copy is read from the localized home dictionary", () => {
  const components = {
    "src/components/article/AuthorBox.astro": ["profilePhotoAlt", "authorBoxLabel"],
    "src/components/author/AuthorIdentityCard.astro": [
      "profilePhotoAlt",
      "authorProfileLabel",
      "profilesAndWorkLabel",
      "professionalProfilesNavLabel",
      "socialMediaLabel",
    ],
    "src/components/author/SocialLinks.astro": ["socialLinksNavLabel", "opensInNewTab"],
    "src/components/home/HeroProfile.astro": ["authorBoxLabel", "socialMediaLabel"],
  };

  for (const [file, keys] of Object.entries(components)) {
    const source = readSource(file);
    assert.match(source, /messages\[language\]\.home/, `${file} must read the home namespace`);
    assert.doesNotMatch(
      source,
      /TENTANG PENULIS|ABOUT THE AUTHOR|PROFIL PENULIS|AUTHOR PROFILE|PROFIL & KARYA|PROFILES & WORK|MEDIA SOSIAL|SOCIAL MEDIA|Foto profil|Profile photo|Media sosial penulis|Author social media|membuka tab baru|opens in a new tab/,
      `${file} must not keep duplicated inline translations`,
    );
    for (const key of keys) {
      assert.match(source, new RegExp(`\\bt\\.${key}\\b`), `${file} must use ${key}`);
    }
  }
});

test("author-facing UI dictionary keys and placeholders match across locales", () => {
  const keys = [
    "authorBoxLabel",
    "authorProfileLabel",
    "profilesAndWorkLabel",
    "socialMediaLabel",
    "profilePhotoAlt",
    "professionalProfilesNavLabel",
    "socialLinksNavLabel",
    "opensInNewTab",
  ];

  for (const key of keys) {
    assert.ok(Object.hasOwn(idHome, key), `ID home dictionary is missing ${key}`);
    assert.ok(Object.hasOwn(enHome, key), `EN home dictionary is missing ${key}`);
  }

  assert.deepEqual(
    [...idHome.profilePhotoAlt.matchAll(/\{([A-Za-z][A-Za-z0-9_]*)\}/g)].map((match) => match[1]),
    [...enHome.profilePhotoAlt.matchAll(/\{([A-Za-z][A-Za-z0-9_]*)\}/g)].map((match) => match[1]),
  );
});
