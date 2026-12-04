import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import test from "node:test";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function read(relativePath) {
  return readFileSync(path.join(root, relativePath), "utf8");
}

test("AdSense integration has an explicit opt-out switch", () => {
  const source = read("src/config/integrations/adsense.ts");
  assert.match(source, /enabled:\s*true/);
  assert.match(read("src/components/SeoHead.astro"), /adsenseConfig\.enabled/);
});

test("Giscus can be disabled without loading its remote script", () => {
  const config = read("src/config/integrations/giscus.ts");
  const component = read("src/components/article/Giscus.astro");

  assert.match(config, /enabled:\s*true/);
  assert.match(component, /giscusConfig\.enabled\s*&&\s*Boolean/);
  assert.match(component, /hidden=\{!giscusEnabled\}/);
  assert.match(component, /data-giscus-config=\{giscusEnabled \? JSON\.stringify\(/);
  assert.doesNotMatch(component, /is:inline|define:vars/);
});

test("browser enhancement scripts are bundled instead of emitted inline", () => {
  const seoHead = read("src/components/SeoHead.astro");
  const adsenseLoader = read("src/components/AdsenseLoader.astro");
  const header = read("src/components/Header.astro");
  const blogLayout = read("src/layouts/BlogLayout.astro");

  assert.match(seoHead, /<AdsenseLoader \/>/);
  assert.match(adsenseLoader, /<script src="\.\.\/scripts\/adsense-loader\.ts"><\/script>/);
  assert.doesNotMatch(adsenseLoader, /is:inline|define:vars/);
  assert.doesNotMatch(seoHead, /is:inline|define:vars/);

  assert.match(header, /id="reading-progress"/);
  assert.doesNotMatch(header, /is:inline|define:vars/);

  assert.match(blogLayout, /data-youtube-runtime=\{JSON\.stringify\(youtubeRuntime\)\}/);
  assert.match(blogLayout, /<script src="\.\.\/scripts\/article-enhancements\.ts"><\/script>/);
  assert.doesNotMatch(blogLayout, /is:inline|define:vars/);
});
