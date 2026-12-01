/** Public Giscus integration settings. UI copy belongs in locale dictionaries. */
export const giscusConfig = {
  // Set false in a fresh template until its own repository/category are configured.
  enabled: true,
  scriptUrl: "https://giscus.app/client.js",
  repo: "herdianurdin/herdianurdin.github.io",
  repoId: "R_kgDOHl0njQ",
  category: "Announcements",
  categoryId: "DIC_kwDOHl0njc4DGOzd",
  locales: { id: "id", en: "en" },
} as const;
