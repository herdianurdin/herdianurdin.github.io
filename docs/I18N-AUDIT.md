# Internationalization and Configuration Audit

**Baseline:** `main` at commit `0707bf64e24ba056d3a9a28cd928cf58bb338af2`
**Audit date:** 30 November 2026
**Scope:** `src/config`, UI components, layouts, routes, static API endpoints, and supporting scripts.

## Executive findings

The project already has two complete locale dictionaries. The main issue is not missing translations inside the dictionary; it is responsibility boundaries and UI copy that bypasses the dictionary.

| Finding | Current state |
|---|---:|
| Global dictionary keys | 73 per locale |
| Python Playground dictionary keys | 105 per locale |
| ID/EN key parity | No missing keys in either dictionary |
| Source files using `siteTranslation` | 31 files contain a reference |
| Source files using `siteConfig` | 25 files contain a reference |
| Direct language-conditional lines | 90 |
| Files using the shared config module | `src/config/site.ts` combines identity, integrations, and translations |

The key counts above are source-level counts. They do not measure whether every user-visible string in the rendered site is translated.

## Findings by area

### 1. Site configuration and service integrations are mixed

`src/config/site.ts` currently combines:

- Site and author identity (`author`, `url`, profile and social links).
- Brand/error-page values (`logoText`, `logoHighlight`, `errorBadge`, `errorException`).
- Content behavior (`maxPosts`).
- Giscus repository/category settings.
- Google AdSense publisher ID.
- Both locale dictionaries, including the full Python Playground dictionary.

External integration URLs are additionally embedded in components and layouts. The integrations discovered in source are:

| Integration | Current implementation |
|---|---|
| Google AdSense | Publisher ID in `siteConfig`; loader URL and delay in `SeoHead.astro` |
| Giscus | Repo/category IDs in `siteConfig`; script URL and UI strings in `Giscus.astro` |
| YouTube embeds | Thumbnail/player URLs and translated labels in `BlogLayout.astro` |
| Article search | Browser fetch to the static `/search-index.json` endpoint and result limits in `ArchiveSearch.astro` |
| Python browser runtime | Version-pinned CodeMirror and Skulpt CDN URLs/SRI in `PythonPlaygroundPage.astro` |

The search index is a build-generated internal endpoint, not a third-party API. The Python runtime assets are CDN dependencies rather than API credentials.

### 2. Dictionaries are complete but monolithic

Both locale objects contain the same 73 top-level keys. Each `pythonPlayground` object contains the same 105 keys. There are no missing ID/EN keys in those two existing dictionaries.

The 73 global keys currently cover several different domains: site metadata, navigation, home, search, archive, legal-page labels, error-page text, and Playground directory text. The Python feature dictionary is nested inside the same object even though it is owned by the Python feature.

### 3. UI strings bypass the dictionary

Examples found in source include:

- `Header.astro`: navigation and reading-progress ARIA labels.
- `Footer.astro`: localized route selection.
- `EditorialHero.astro`, `HeroProfile.astro`, and `AuthorIdentityCard.astro`: section labels and accessible names.
- `BlogLayout.astro`: breadcrumb, publication/update labels, FAQ heading, and YouTube controls.
- `AuthorBox.astro`, `RelatedArticles.astro`, and `TableOfContents.astro`: author and article-section labels.
- `ArchivePage.astro` and `ArchiveSearch.astro`: eyebrow and live result-count messages.
- `PaginationNav.astro` and `PlaygroundsDirectory.astro`: ARIA/eyebrow labels.
- `Giscus.astro`: load, loading, and retry messages.

Long-form pages such as About, Disclaimer, Privacy Policy, Terms of Service, and Editorial Policy are already separated into localized page routes. Their paragraphs should remain page content, not be moved wholesale into short UI dictionaries.

### 4. Locale routing is still partly heuristic

Static navigation URLs are repeated in Header, Footer, home components, author components, Playground pages, SEO alternates, RSS, and sitemap code. `LanguageSwitcher.astro` constructs some alternate URLs by adding or removing `/en`, while article routes use explicit `enSlug`/`idSlug` metadata.

The next routing step should use an explicit localized route map for static pages and keep the existing content slug metadata for articles. Unknown routes must not be guessed into a potentially incorrect translation URL.

## Recommended boundaries

- `src/config/`: language-neutral site identity, content behavior, and integration/service settings.
- `src/config/integrations/`: AdSense, Giscus, YouTube, search endpoint/limits, and browser runtime dependency metadata.
- `src/i18n/`: supported locales, locale metadata, locale dictionaries, translation accessors, and localized route mapping.
- `src/i18n/dictionaries/<locale>/`: dictionaries separated by domain (`site`, `navigation`, `home`, `search`, `archive`, `legal`, `errors`, `playgrounds`).
- `src/i18n/dictionaries/<locale>/features/`: feature-owned dictionaries such as `python-playground`.
- `src/content/` and localized page routes: long-form article and legal/editorial page content.

## Migration rules

1. Keep public site IDs and integration identifiers in configuration, never in translation dictionaries.
2. Keep user-facing labels, errors, hints, and ARIA text in locale dictionaries.
3. Do not put article prose or legal-policy paragraphs into UI dictionaries.
4. Keep a temporary flat `siteTranslation` facade during migration so existing imports continue to work while components move to namespaced dictionaries.
5. Validate ID/EN key parity and interpolation placeholders. Do not treat code samples such as Python starter code as interpolation templates.
6. Use explicit paired routes for static pages and the existing `idSlug`/`enSlug` content metadata for articles.
7. Preserve current default locale (`id`), URLs, page metadata, Giscus behavior, AdSense loading behavior, YouTube click-to-load behavior, and search behavior during refactoring.
