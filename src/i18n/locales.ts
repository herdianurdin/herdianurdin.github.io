export const supportedLocales = ["id", "en"] as const;

export type Locale = (typeof supportedLocales)[number];

export const defaultLocale: Locale = "id";

/** Locale metadata shared by date formatting, document metadata, and switchers. */
export const localeSettings = {
  id: {
    htmlLang: "id",
    dateTimeLocale: "id-ID",
    openGraphLocale: "id_ID",
    alternateLocale: "en",
  },
  en: {
    htmlLang: "en",
    dateTimeLocale: "en-US",
    openGraphLocale: "en_US",
    alternateLocale: "id",
  },
} as const satisfies Record<Locale, {
  htmlLang: string;
  dateTimeLocale: string;
  openGraphLocale: string;
  alternateLocale: Locale;
}>;

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (supportedLocales as readonly string[]).includes(value);
}
