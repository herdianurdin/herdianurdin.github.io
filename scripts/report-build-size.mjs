#!/usr/bin/env node
/**
 * Report generated HTML/CSS/JS size and compression estimates for one or more
 * Astro dist folders. This script is read-only and does not alter build output.
 *
 * Usage:
 *   node scripts/report-build-size.mjs dist
 *   node scripts/report-build-size.mjs dist-inline-always dist-auto
 *
 * Notes:
 * - HTML, referenced CSS, and direct script/modulepreload references are
 *   aggregated across the whole site; they are not the transfer size of one page.
 * - Inline CSS/JS are compressed per block for an indicative estimate only.
 * - Dynamically injected third-party scripts and runtime import graphs that are
 *   not exposed through HTML references are reported separately/not included.
 */
import fs from "node:fs";
import path from "node:path";
import { gzipSync, brotliCompressSync } from "node:zlib";

const inputDirs = process.argv.slice(2);
const dirs = inputDirs.length ? inputDirs : ["dist"];
const REPORT_ORIGIN = "https://astro-build-report.invalid";

function walk(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...walk(fullPath));
    else if (entry.isFile()) files.push(fullPath);
  }
  return files;
}

function bytes(buffer) {
  return buffer.length;
}

function format(value) {
  return `${(value / 1024).toFixed(1)} KiB`;
}

function compress(buffer) {
  return {
    raw: bytes(buffer),
    gzip: bytes(gzipSync(buffer)),
    brotli: bytes(brotliCompressSync(buffer)),
  };
}

function parseAttributes(tag) {
  const attributes = {};
  const pattern = /([:\w-]+)\s*=\s*(["'])(.*?)\2/g;
  for (const match of tag.matchAll(pattern)) {
    attributes[match[1].toLowerCase()] = match[3];
  }
  return attributes;
}

function readReport(inputDir) {
  const root = path.resolve(inputDir);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    throw new Error(`Build directory not found: ${root}`);
  }

  const files = walk(root);
  const htmlFiles = files.filter((file) => file.toLowerCase().endsWith(".html"));
  const cssFiles = files.filter((file) => file.toLowerCase().endsWith(".css"));
  const jsExtensions = /\.(?:js|mjs|cjs)$/i;
  const generatedJsFiles = files.filter((file) => jsExtensions.test(file));
  const imageExtensions = /\.(?:avif|webp|png|jpe?g|gif|svg)$/i;
  const generatedImageFiles = files.filter((file) =>
    file.includes(`${path.sep}_astro${path.sep}`) && imageExtensions.test(file),
  );
  const legacyPublicImageFiles = files.filter((file) =>
    file.includes(`${path.sep}images${path.sep}`) && imageExtensions.test(file),
  );

  let htmlRaw = 0;
  let htmlGzip = 0;
  let htmlBrotli = 0;
  let inlineStyleRaw = 0;
  let inlineStyleGzip = 0;
  let inlineStyleBrotli = 0;
  let inlineStyleBlocks = 0;
  let inlineScriptRaw = 0;
  let inlineScriptGzip = 0;
  let inlineScriptBrotli = 0;
  let inlineScriptBlocks = 0;
  let htmlWithStylesheetLink = 0;
  let stylesheetReferenceCount = 0;
  let externalStylesheetReferenceCount = 0;
  let scriptReferenceCount = 0;
  let externalScriptReferenceCount = 0;
  const referencedCss = new Set();
  const referencedJs = new Set();
  const externalScripts = new Set();
  const missingLocalJs = new Set();

  function resolveLocalAsset(reference, htmlPath) {
    try {
      const pagePath = `/${path.relative(root, htmlPath).split(path.sep).join("/")}`;
      const url = new URL(reference, `${REPORT_ORIGIN}${pagePath}`);
      if (url.origin !== REPORT_ORIGIN) return { external: true, url };

      const relativePath = decodeURIComponent(url.pathname).replace(/^\/+/, "");
      const filePath = path.resolve(root, relativePath);
      if (filePath !== root && !filePath.startsWith(`${root}${path.sep}`)) {
        return { external: false, unsafe: true, url };
      }
      return { external: false, filePath, url };
    } catch {
      return null;
    }
  }

  for (const htmlPath of htmlFiles) {
    const content = fs.readFileSync(htmlPath);
    const source = content.toString("utf8");
    htmlRaw += bytes(content);
    htmlGzip += bytes(gzipSync(content));
    htmlBrotli += bytes(brotliCompressSync(content));

    for (const match of source.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/gi)) {
      inlineStyleBlocks += 1;
      const stats = compress(Buffer.from(match[1], "utf8"));
      inlineStyleRaw += stats.raw;
      inlineStyleGzip += stats.gzip;
      inlineStyleBrotli += stats.brotli;
    }

    const linkTags = [...source.matchAll(/<link\b[^>]*>/gi)].map((match) => match[0]);
    const stylesheetTags = linkTags.filter((tag) => {
      const rel = parseAttributes(tag).rel ?? "";
      return rel.toLowerCase().split(/\s+/).includes("stylesheet");
    });
    if (stylesheetTags.length) htmlWithStylesheetLink += 1;

    for (const tag of stylesheetTags) {
      const href = parseAttributes(tag).href;
      if (!href) continue;
      stylesheetReferenceCount += 1;
      const resolved = resolveLocalAsset(href, htmlPath);
      if (!resolved || resolved.unsafe) continue;
      if (resolved.external) {
        externalStylesheetReferenceCount += 1;
      } else if (resolved.filePath && fs.existsSync(resolved.filePath) && fs.statSync(resolved.filePath).isFile()) {
        referencedCss.add(resolved.filePath);
      }
    }

    // Count direct script files and modulepreload/preload references. A script
    // inserted later by runtime interaction is not a static HTML reference.
    for (const match of source.matchAll(/<script\b[^>]*>[\s\S]*?<\/script>/gi)) {
      const tag = match[0].match(/^<script\b[^>]*>/i)?.[0] ?? "";
      const attrs = parseAttributes(tag);
      const type = (attrs.type ?? "").toLowerCase();
      const isExecutableScript = !type || [
        "module",
        "text/javascript",
        "application/javascript",
        "text/ecmascript",
        "application/ecmascript",
      ].includes(type);
      if (!isExecutableScript) continue;

      if (attrs.src) {
        scriptReferenceCount += 1;
        const resolved = resolveLocalAsset(attrs.src, htmlPath);
        if (!resolved || resolved.unsafe) continue;
        if (resolved.external) {
          externalScriptReferenceCount += 1;
          externalScripts.add(resolved.url.href);
        } else if (resolved.filePath && jsExtensions.test(resolved.filePath)) {
          if (fs.existsSync(resolved.filePath) && fs.statSync(resolved.filePath).isFile()) {
            referencedJs.add(resolved.filePath);
          } else {
            missingLocalJs.add(resolved.url.pathname);
          }
        }
      } else {
        inlineScriptBlocks += 1;
        const body = match[0].replace(/^<script\b[^>]*>/i, "").replace(/<\/script>\s*$/i, "");
        const stats = compress(Buffer.from(body, "utf8"));
        inlineScriptRaw += stats.raw;
        inlineScriptGzip += stats.gzip;
        inlineScriptBrotli += stats.brotli;
      }
    }

    for (const tag of linkTags) {
      const attrs = parseAttributes(tag);
      const rels = (attrs.rel ?? "").toLowerCase().split(/\s+/);
      const isScriptPreload = rels.includes("modulepreload") || (rels.includes("preload") && attrs.as === "script");
      if (!isScriptPreload || !attrs.href) continue;
      scriptReferenceCount += 1;
      const resolved = resolveLocalAsset(attrs.href, htmlPath);
      if (!resolved || resolved.unsafe) continue;
      if (resolved.external) {
        externalScriptReferenceCount += 1;
        externalScripts.add(resolved.url.href);
      } else if (resolved.filePath && jsExtensions.test(resolved.filePath)) {
        if (fs.existsSync(resolved.filePath) && fs.statSync(resolved.filePath).isFile()) {
          referencedJs.add(resolved.filePath);
        } else {
          missingLocalJs.add(resolved.url.pathname);
        }
      }
    }
  }

  let cssRaw = 0;
  let cssGzip = 0;
  let cssBrotli = 0;
  for (const cssPath of referencedCss) {
    const stats = compress(fs.readFileSync(cssPath));
    cssRaw += stats.raw;
    cssGzip += stats.gzip;
    cssBrotli += stats.brotli;
  }

  let jsRaw = 0;
  let jsGzip = 0;
  let jsBrotli = 0;
  for (const jsPath of referencedJs) {
    const stats = compress(fs.readFileSync(jsPath));
    jsRaw += stats.raw;
    jsGzip += stats.gzip;
    jsBrotli += stats.brotli;
  }

  const allCssRaw = cssFiles.reduce((sum, file) => sum + fs.statSync(file).size, 0);
  const allJsRaw = generatedJsFiles.reduce((sum, file) => sum + fs.statSync(file).size, 0);
  const generatedImageRaw = generatedImageFiles.reduce((sum, file) => sum + fs.statSync(file).size, 0);
  const legacyPublicImageRaw = legacyPublicImageFiles.reduce((sum, file) => sum + fs.statSync(file).size, 0);
  const imageFormats = Object.fromEntries(["avif", "webp", "png", "jpg", "jpeg", "gif", "svg"].map((extension) => [
    extension,
    generatedImageFiles.filter((file) => path.extname(file).toLowerCase() === `.${extension}`).length,
  ]));
  const totalRaw = htmlRaw + cssRaw + jsRaw;
  const totalGzip = htmlGzip + cssGzip + jsGzip;
  const totalBrotli = htmlBrotli + cssBrotli + jsBrotli;

  return {
    label: inputDir,
    htmlCount: htmlFiles.length,
    cssFileCount: cssFiles.length,
    jsFileCount: generatedJsFiles.length,
    htmlRaw,
    htmlGzip,
    htmlBrotli,
    inlineStyleBlocks,
    inlineStyleRaw,
    inlineStyleGzip,
    inlineStyleBrotli,
    inlineScriptBlocks,
    inlineScriptRaw,
    inlineScriptGzip,
    inlineScriptBrotli,
    htmlWithStylesheetLink,
    stylesheetReferenceCount,
    externalStylesheetReferenceCount,
    scriptReferenceCount,
    externalScriptReferenceCount,
    externalScriptCount: externalScripts.size,
    missingLocalJs: [...missingLocalJs],
    referencedCssCount: referencedCss.size,
    cssRaw,
    cssGzip,
    cssBrotli,
    allCssRaw,
    referencedJsCount: referencedJs.size,
    jsRaw,
    jsGzip,
    jsBrotli,
    allJsRaw,
    generatedImageCount: generatedImageFiles.length,
    generatedImageRaw,
    legacyPublicImageCount: legacyPublicImageFiles.length,
    legacyPublicImageRaw,
    imageFormats,
    totalRaw,
    totalGzip,
    totalBrotli,
  };
}

const reports = dirs.map(readReport);
for (const report of reports) {
  console.log(`\n[${report.label}]`);
  console.log(`HTML files:                  ${report.htmlCount}`);
  console.log(`Generated CSS files:         ${report.cssFileCount}`);
  console.log(`Generated JS files:          ${report.jsFileCount}`);
  console.log(`HTML total:                  ${format(report.htmlRaw)} raw | ${format(report.htmlGzip)} gzip | ${format(report.htmlBrotli)} brotli`);
  console.log(`Inline CSS:                  ${report.inlineStyleBlocks} block(s), ${format(report.inlineStyleRaw)} raw | ${format(report.inlineStyleGzip)} gzip* | ${format(report.inlineStyleBrotli)} brotli*`);
  console.log(`Inline JS:                   ${report.inlineScriptBlocks} block(s), ${format(report.inlineScriptRaw)} raw | ${format(report.inlineScriptGzip)} gzip* | ${format(report.inlineScriptBrotli)} brotli*`);
  console.log(`HTML with stylesheet link:   ${report.htmlWithStylesheetLink}`);
  console.log(`* Inline blocks compressed separately; indicative only.`);
  console.log(`Stylesheet references:       ${report.stylesheetReferenceCount} total (${report.externalStylesheetReferenceCount} external)`);
  console.log(`Unique referenced CSS:       ${report.referencedCssCount} file(s), ${format(report.cssRaw)} raw | ${format(report.cssGzip)} gzip | ${format(report.cssBrotli)} brotli`);
  console.log(`All CSS emitted:             ${format(report.allCssRaw)} raw`);
  console.log(`Script references:           ${report.scriptReferenceCount} total (${report.externalScriptReferenceCount} external)`);
  console.log(`Unique referenced JS:        ${report.referencedJsCount} file(s), ${format(report.jsRaw)} raw | ${format(report.jsGzip)} gzip | ${format(report.jsBrotli)} brotli`);
  console.log(`All JS emitted:              ${format(report.allJsRaw)} raw`);
  console.log(`Unique external scripts:     ${report.externalScriptCount}`);
  if (report.missingLocalJs.length) {
    console.warn(`Missing local JS references: ${report.missingLocalJs.join(", ")}`);
  }
  console.log(`Generated optimized images:  ${report.generatedImageCount} file(s), ${format(report.generatedImageRaw)} raw (${Object.entries(report.imageFormats).filter(([, count]) => count).map(([formatName, count]) => `${formatName.toUpperCase()} ${count}`).join(", ") || "none"})`);
  console.log(`Legacy public images:        ${report.legacyPublicImageCount} file(s), ${format(report.legacyPublicImageRaw)} raw (retained for direct-URL compatibility)`);
  console.log(`HTML + unique referenced CSS/JS aggregate: ${format(report.totalRaw)} raw | ${format(report.totalGzip)} gzip | ${format(report.totalBrotli)} brotli`);
  console.log(`Note: aggregate across all HTML pages; not a single-page transfer size. Dynamically injected third-party scripts and unreferenced runtime imports are not included in the JS total.`);
}

if (reports.length > 1) {
  const baseline = reports[0];
  console.log(`\nComparison (first: ${baseline.label})`);
  for (const current of reports.slice(1)) {
    console.log(`\n${current.label}`);
    for (const key of ["htmlRaw", "htmlGzip", "htmlBrotli", "cssRaw", "cssGzip", "jsRaw", "jsGzip", "totalRaw", "totalGzip", "totalBrotli"]) {
      const delta = current[key] - baseline[key];
      const percent = baseline[key] === 0 ? "n/a" : `${((delta / baseline[key]) * 100).toFixed(1)}%`;
      const direction = delta < 0 ? "reduced" : delta > 0 ? "increased" : "unchanged";
      console.log(`  ${key}: ${direction} by ${format(Math.abs(delta))} (${percent})`);
    }
  }
}
