import type { Locale } from "./locales";
export { defaultLocale, isLocale, localeSettings, supportedLocales } from "./locales";
export type { Locale } from "./locales";
import { idSite } from "./dictionaries/id/site.mjs";
import { idNavigation } from "./dictionaries/id/navigation.mjs";
import { idPlaygrounds } from "./dictionaries/id/playgrounds.mjs";
import { idSearch } from "./dictionaries/id/search.mjs";
import { idHome } from "./dictionaries/id/home.mjs";
import { idLegal } from "./dictionaries/id/legal.mjs";
import { idErrors } from "./dictionaries/id/errors.mjs";
import { idArchive } from "./dictionaries/id/archive.mjs";
import { idComments } from "./dictionaries/id/comments.mjs";
import { idMedia } from "./dictionaries/id/media.mjs";
import { idPythonPlayground } from "./dictionaries/id/features/python-playground.mjs";
import { enSite } from "./dictionaries/en/site.mjs";
import { enNavigation } from "./dictionaries/en/navigation.mjs";
import { enPlaygrounds } from "./dictionaries/en/playgrounds.mjs";
import { enSearch } from "./dictionaries/en/search.mjs";
import { enHome } from "./dictionaries/en/home.mjs";
import { enLegal } from "./dictionaries/en/legal.mjs";
import { enErrors } from "./dictionaries/en/errors.mjs";
import { enArchive } from "./dictionaries/en/archive.mjs";
import { enComments } from "./dictionaries/en/comments.mjs";
import { enMedia } from "./dictionaries/en/media.mjs";
import { enPythonPlayground } from "./dictionaries/en/features/python-playground.mjs";

export const messages = {
  id: {
    site: idSite,
    navigation: idNavigation,
    playgrounds: idPlaygrounds,
    search: idSearch,
    home: idHome,
    legal: idLegal,
    errors: idErrors,
    archive: idArchive,
    comments: idComments,
    media: idMedia,
    features: { pythonPlayground: idPythonPlayground },
  },
  en: {
    site: enSite,
    navigation: enNavigation,
    playgrounds: enPlaygrounds,
    search: enSearch,
    home: enHome,
    legal: enLegal,
    errors: enErrors,
    archive: enArchive,
    comments: enComments,
    media: enMedia,
    features: { pythonPlayground: enPythonPlayground },
  },
};

// Legacy flat dictionary for existing components during the staged migration.
export const siteTranslation = {
  id: {
    ...messages.id.site,
    ...messages.id.navigation,
    ...messages.id.playgrounds,
    ...messages.id.search,
    ...messages.id.home,
    ...messages.id.legal,
    ...messages.id.errors,
    ...messages.id.archive,
    ...messages.id.comments,
    ...messages.id.media,
    pythonPlayground: messages.id.features.pythonPlayground,
  },
  en: {
    ...messages.en.site,
    ...messages.en.navigation,
    ...messages.en.playgrounds,
    ...messages.en.search,
    ...messages.en.home,
    ...messages.en.legal,
    ...messages.en.errors,
    ...messages.en.archive,
    ...messages.en.comments,
    ...messages.en.media,
    pythonPlayground: messages.en.features.pythonPlayground,
  },
};

export function getMessages(locale: Locale) {
  return messages[locale];
}
