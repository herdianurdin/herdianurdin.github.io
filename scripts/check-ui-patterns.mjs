import { readFile } from "node:fs/promises";

const read = (path) => readFile(path, "utf8");
const css = await read("src/styles/global.css");
const errors = [];

const requiredCssSelectors = [
  ".ui-button {",
  ".ui-button--primary {",
  ".ui-button--secondary {",
  ".ui-button--outline {",
  ".ui-button--surface {",
  ".ui-button--light {",
  ".ui-button--compact {",
  ".ui-button--large {",
  ".ui-button--full {",
  ".ui-card {",
  ".ui-card--stack {",
  ".ui-card--interactive {",
  ".ui-card--hover-lime:hover",
  ".ui-card--cyan {",
  ".ui-card--cyan-hover:hover",
];

for (const selector of requiredCssSelectors) {
  if (!css.includes(selector)) errors.push(`global.css: missing shared UI selector ${selector}`);
}

if (!/\.ui-button:focus-visible\s*\{/.test(css)) {
  errors.push("Buttons: shared keyboard focus treatment is missing");
}
if (!/\.ui-button:active:not\(:disabled\)\s*\{/.test(css)) {
  errors.push("Buttons: shared pressed state is missing");
}
if (!/\.ui-button:disabled\s*\{/.test(css)) {
  errors.push("Buttons: disabled state is missing");
}
if (!/\.ui-card--interactive:hover,\s*\.ui-card--interactive:focus-within/.test(css)) {
  errors.push("Cards: interactive hover/focus-within state is missing");
}

const requiredUsage = [
  ["src/components/home/EditorialHero.astro", ["ui-button ui-button--primary", "ui-button ui-button--secondary"]],
  ["src/components/home/HeroProfile.astro", ["ui-button ui-button--light", "ui-button ui-button--surface"]],
  ["src/components/home/Portfolio.astro", ["ui-card ui-card--stack ui-card--interactive ui-card--cyan ui-card--cyan-hover", "ui-button ui-button--surface", "ui-button ui-button--light"]],
  ["src/components/playgrounds/PlaygroundsDirectory.astro", ["ui-card ui-card--stack ui-card--cyan", "ui-button ui-button--primary"]],
  ["src/components/ui/ArticleCard.astro", ["ui-card ui-card--stack ui-card--interactive ui-card--hover-lime"]],
  ["src/components/article/Giscus.astro", ["ui-button ui-button--primary ui-button--large"]],
  ["src/pages/index.astro", ["ui-button ui-button--outline"]],
  ["src/pages/en/index.astro", ["ui-button ui-button--outline"]],
];

for (const [path, fragments] of requiredUsage) {
  const source = await read(path);
  for (const fragment of fragments) {
    if (!source.includes(fragment)) errors.push(`${path}: expected shared pattern ${fragment}`);
  }
}

if (errors.length) {
  console.error(`UI pattern validation failed (${errors.length} issue(s)):`);
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("UI pattern validation passed: shared button hierarchy, focus/active/disabled states, and article/portfolio/playground card variants verified.");
}