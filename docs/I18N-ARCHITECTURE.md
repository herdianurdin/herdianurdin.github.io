# Internationalization and Configuration Architecture

This document defines the target boundaries for multilingual site configuration. It is being introduced in stages; the compatibility facade is temporary and will be removed only after all consumers have migrated.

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
- `getMessages(locale)` for typed access to the namespaced dictionary.
- `siteTranslation[locale]` as a temporary flat compatibility facade for existing components.

New code should prefer namespaced access. Existing consumers can migrate incrementally without changing all imports in one commit.

### Routes and localized content

Localized UI strings and localized content routes are separate concerns. Static page pairs should be declared explicitly in an i18n route registry. Article pairs continue to use `idSlug` and `enSlug` metadata. The switcher and SEO alternate links must use those explicit mappings rather than assuming every English slug is an Indonesian slug with an `/en` prefix.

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

`src/config/site.ts` no longer exports translations. `src/i18n/index.ts` keeps a temporary flat `siteTranslation` facade for components that have not yet migrated to namespaced dictionaries. All translation imports now originate from `src/i18n`; remove the facade after the remaining consumers use domain namespaces and a test prevents new flat-dictionary usage.
