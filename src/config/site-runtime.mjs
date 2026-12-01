/** Shared canonical origin for Astro and repository-local validators. */
const defaultSiteUrl = "https://herdianurdin.my.id";
const configuredSiteUrl = process.env.SITE_URL?.trim() || defaultSiteUrl;

let parsedSiteUrl;
try {
  parsedSiteUrl = new URL(configuredSiteUrl);
} catch {
  throw new Error("SITE_URL must be a valid absolute HTTP(S) origin.");
}

if (
  !["http:", "https:"].includes(parsedSiteUrl.protocol) ||
  parsedSiteUrl.username ||
  parsedSiteUrl.password ||
  parsedSiteUrl.pathname !== "/" ||
  parsedSiteUrl.search ||
  parsedSiteUrl.hash
) {
  throw new Error("SITE_URL must be an HTTP(S) origin without a path, query, or hash.");
}

export const siteUrl = parsedSiteUrl.origin;