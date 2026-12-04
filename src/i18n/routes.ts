import type { Locale } from "./locales";

/**
 * Explicit localized route pairs.
 * Static page paths live here; article paths continue to come from content slugs.
 */
export const localizedRoutes = {
  staticPages: {
    home: {
      id: "/",
      en: "/en/",
    },
    journal: {
      id: "/blog/",
      en: "/en/blog/",
    },
    playgroundDirectory: {
      id: "/playgrounds/",
      en: "/en/playgrounds/",
    },
    challengesDirectory: {
      id: "/challenges/",
      en: "/en/challenges/",
    },
    about: {
      id: "/about/",
      en: "/en/about/",
    },
    privacyPolicy: {
      id: "/privacy-policy/",
      en: "/en/privacy-policy/",
    },
    disclaimer: {
      id: "/disclaimer/",
      en: "/en/disclaimer/",
    },
    termsOfService: {
      id: "/terms-of-service/",
      en: "/en/terms-of-service/",
    },
    editorialPolicy: {
      id: "/editorial-policy/",
      en: "/en/editorial-policy/",
    },
  },
  challengeCategories: {
    python: {
      id: "/challenges/python/",
      en: "/en/challenges/python/",
    },
  },
  playgrounds: {
    python: {
      id: "/python-playground/",
      en: "/en/python-playground/",
    },
  },
} as const;

/**
 * Routes that are intended to be indexed and included in the XML sitemap.
 * Journal archive routes are intentionally excluded because they are noindex.
 */
export const sitemapRoutes = [
  localizedRoutes.staticPages.home,
  localizedRoutes.staticPages.about,
  localizedRoutes.staticPages.privacyPolicy,
  localizedRoutes.staticPages.disclaimer,
  localizedRoutes.staticPages.termsOfService,
  localizedRoutes.staticPages.editorialPolicy,
  localizedRoutes.staticPages.playgroundDirectory,
  localizedRoutes.staticPages.challengesDirectory,
  ...Object.values(localizedRoutes.challengeCategories),
  ...Object.values(localizedRoutes.playgrounds),
] as const;

const localizedRoutePairs = [
  ...Object.values(localizedRoutes.staticPages),
  ...Object.values(localizedRoutes.challengeCategories),
  ...Object.values(localizedRoutes.playgrounds),
];

function normalizeRoutePath(pathname: string): string | undefined {
  if (
    !pathname.startsWith("/") ||
    /[?#\\]/.test(pathname) ||
    pathname.split("/").some((segment) => segment === "." || segment === "..")
  ) {
    return undefined;
  }

  const compactPath = pathname.replace(/\/{2,}/g, "/");
  if (compactPath === "/") return "/";
  return `${compactPath.replace(/\/+$/, "")}/`;
}

/**
 * Resolve a known localized page to its counterpart. Unknown paths are not
 * transformed by guessing a locale prefix. Paginated archives intentionally
 * switch to the first page because the two locale collections may differ.
 */
export function getLocalizedRoute(
  pathname: string,
  targetLocale: Locale,
): string | undefined {
  const normalizedPath = normalizeRoutePath(pathname);
  if (!normalizedPath) return undefined;

  const matchingPair = localizedRoutePairs.find(
    (routes) => routes.id === normalizedPath || routes.en === normalizedPath,
  );
  if (matchingPair) return matchingPair[targetLocale];

  if (/^\/(?:en\/)?blog\/\d+\/$/.test(normalizedPath)) {
    return localizedRoutes.staticPages.journal[targetLocale];
  }

  return undefined;
}
