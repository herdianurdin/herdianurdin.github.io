import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const pageSource = readFileSync(
  new URL("../src/components/playground/PythonPlaygroundPage.astro", import.meta.url),
  "utf8",
);

function relativeLuminance(hex) {
  const channels = hex.replace("#", "").match(/.{2}/g).map((channel) => Number.parseInt(channel, 16) / 255);
  const linear = channels.map((value) =>
    value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4,
  );
  return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
}

function contrastRatio(foreground, background) {
  const values = [relativeLuminance(foreground), relativeLuminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

test("CodeMirror and Dracula stylesheets do not block the initial page render", () => {
  const nonBlockingStylesheets = pageSource.match(/rel="stylesheet"\s+media="print"\s+onload="this\.media='all'"/g) ?? [];
  assert.equal(nonBlockingStylesheets.length, 2, "both CodeMirror core and Dracula theme must be non-blocking");
  assert.equal((pageSource.match(/<noscript>/g) ?? []).length, 2, "both stylesheets need a no-JavaScript fallback");
});

test("Dracula Python comments meet WCAG AA contrast for normal text", () => {
  const match = pageSource.match(/\.CodeMirror\.cm-s-dracula span\.cm-comment\s*\{\s*color:\s*(#[0-9a-f]{6})\s*!important;/i);
  assert.ok(match, "an explicit comment-color override must exist");
  const ratio = contrastRatio(match[1], "#282a36");
  const selectedLineRatio = contrastRatio(match[1], "#3e3f4a");
  assert.ok(ratio >= 4.5, `comment color contrast must be at least 4.5:1 (received ${ratio.toFixed(2)}:1)`);
  assert.ok(selectedLineRatio >= 4.5, `comment color contrast on selected/active lines must be at least 4.5:1 (received ${selectedLineRatio.toFixed(2)}:1)`);
});
