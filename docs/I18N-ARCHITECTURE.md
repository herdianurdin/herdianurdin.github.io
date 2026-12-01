# Internationalization and Configuration Architecture

This document defines the current boundaries for multilingual site configuration. UI dictionaries are consumed through explicit locale and domain namespaces.

## Responsibilities

### Site and content configuration

`src/config/site.ts` owns stable, language-neutral site identity, profile, social, and brand settings. `src/config/content.ts` owns content publication behavior such as archive page size.

### External integrations and endpoints

`src/config/integrations/` owns settings required to connect to external services or internal feature endpoints:

- `adsense.ts`: publisher identifier, script URL, and load timing.
- `giscus.ts`: repository/category configuration, script URL, and provider locale mapping.
- `youtube.ts`: thumbnail and privacy-enhanced player URL structure.
- `search.ts`: local search-index endpoint and query limits.
- `python-playground.ts`: pinned CodeMirror/Skulpt assets and integrity hashes.

These modules contain no UI copy. Loading states, accessible labels, and error messages belong to i18n dictionaries.

### Locale definitions and dictionaries

`src/i18n/locales.ts` defines supported locales and the default locale. `src/i18n/dictionaries/<locale>/` groups UI strings by responsibility. Feature dictionaries live under `features/`.

`src/i18n/index.ts` exposes:

- `messages[locale].<domain>` for namespaced access.
- `messages[locale].features.<feature>` for feature-owned translations.
- `playgroundMessages[locale].<id>` for localized Playground directory-card copy.
- `getMessages(locale)` for typed access to the namespaced dictionary.

All UI consumers use namespaced access. New code must select the narrowest domain or feature namespace that owns the displayed copy.

### Routes and localized content

Localized UI strings and localized content routes are separate concerns. `src/i18n/routes.ts` owns explicit URL pairs for static pages and feature pages. `getLocalizedRoute(pathname, targetLocale)` resolves only registered paths; unknown paths are not converted by guessing a locale prefix. Header, footer, brand home link, homepage calls to action, and the language switcher consume this registry. Paginated journal archives intentionally switch to the first page in the target locale because the two locale collections may contain different numbers of pages.

Article pairs continue to use `idSlug` and `enSlug` metadata because their slugs may differ. The switcher and SEO alternate links must use those explicit mappings rather than assuming every English slug is an Indonesian slug with an `/en` prefix.

Long-form localized content remains in the relevant localized page route or content collection. It should not be copied into UI dictionaries.

## Target layout

```text
src/
├── config/
│   ├── site.ts
│   ├── content.ts
│   └── integrations/
│       ├── adsense.ts
│       ├── giscus.ts
│       ├── youtube.ts
│       ├── search.ts
│       └── python-playground.ts
└── i18n/
    ├── locales.ts
    ├── index.ts
    ├── routes.ts
    └── dictionaries/
        ├── id/
        │   ├── site.mjs
        │   ├── navigation.mjs
        │   ├── home.mjs
        │   ├── search.mjs
        │   ├── archive.mjs
        │   ├── article.mjs
        │   ├── legal.mjs
        │   ├── errors.mjs
        │   ├── playgrounds.mjs
        │   ├── comments.mjs
        │   ├── media.mjs
        │   └── features/
        │       └── python-playground.mjs
        └── en/
            └── (same domain files)
```

## Compatibility and removal policy

`src/config/site.ts` does not export translations. `src/i18n/index.ts` exposes only the namespaced `messages` API, the Playground directory catalog messages, and `getMessages(locale)`. A regression test scans source files under `src/` and rejects references to the retired flat facade.
