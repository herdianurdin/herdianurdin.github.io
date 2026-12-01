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
  assert.match(component, /<section hidden=\{!giscusEnabled\}/);
  assert.match(component, /define:vars=\{\{[^}]*giscusEnabled/s);
  assert.match(component, /if\s*\(!giscusEnabled\)\s*return;/);
});