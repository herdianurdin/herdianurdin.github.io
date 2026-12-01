import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";
import { siteUrl } from "../src/config/site-runtime.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function readProjectFile(relativePath) {
  return readFileSync(path.join(root, relativePath), "utf8");
}

test("shared site URL is a normalized HTTP(S) origin", () => {
  const parsed = new URL(siteUrl);

  assert.ok(["http:", "https:"].includes(parsed.protocol));
  assert.equal(parsed.origin, siteUrl);
  assert.equal(parsed.pathname, "/");
  assert.equal(parsed.search, "");
  assert.equal(parsed.hash, "");
});

test("Astro and site identity consume the shared site URL", () => {
  assert.match(readProjectFile("astro.config.mjs"), /site:\s*siteUrl/);
  assert.match(readProjectFile("src/config/site.ts"), /url:\s*siteUrl/);
});

test("build validators consume the shared site URL", () => {
  const validatorPaths = [
    "scripts/check-seo.mjs",
    "scripts/check-route-links.mjs",
    "scripts/check-page-metadata.mjs",
    "scripts/check-structured-data.mjs",
    "scripts/check-image-assets.mjs",
    "scripts/check-onpage.mjs",
    "scripts/check-internal-links.mjs",
    "scripts/check-social-meta.mjs",
  ];

  for (const relativePath of validatorPaths) {
    const source = readProjectFile(relativePath);
    assert.match(source, /siteUrl\s+as\s+configuredSiteUrl/, relativePath);
    assert.doesNotMatch(source, /https:\/\/herdianurdin\.my\.id/, relativePath);
  }
});