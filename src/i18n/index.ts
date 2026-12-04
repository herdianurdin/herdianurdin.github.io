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
import { idArticle } from "./dictionaries/id/article.mjs";
import { idComments } from "./dictionaries/id/comments.mjs";
import { idMedia } from "./dictionaries/id/media.mjs";
import { idPythonPlayground } from "./dictionaries/id/features/python-playground.mjs";
import { idPythonChallenge } from "./dictionaries/id/features/python-challenge.mjs";
import { idChallenges } from "./dictionaries/id/features/challenges.mjs";
import { enSite } from "./dictionaries/en/site.mjs";
import { enNavigation } from "./dictionaries/en/navigation.mjs";
import { enPlaygrounds } from "./dictionaries/en/playgrounds.mjs";
import { enSearch } from "./dictionaries/en/search.mjs";
import { enHome } from "./dictionaries/en/home.mjs";
import { enLegal } from "./dictionaries/en/legal.mjs";
import { enErrors } from "./dictionaries/en/errors.mjs";
import { enArchive } from "./dictionaries/en/archive.mjs";
import { enArticle } from "./dictionaries/en/article.mjs";
import { enComments } from "./dictionaries/en/comments.mjs";
import { enMedia } from "./dictionaries/en/media.mjs";
import { enPythonPlayground } from "./dictionaries/en/features/python-playground.mjs";
import { enPythonChallenge } from "./dictionaries/en/features/python-challenge.mjs";
import { enChallenges } from "./dictionaries/en/features/challenges.mjs";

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
    article: idArticle,
    comments: idComments,
    media: idMedia,
    features: { pythonPlayground: idPythonPlayground, pythonChallenge: idPythonChallenge, challenges: idChallenges },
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
    article: enArticle,
    comments: enComments,
    media: enMedia,
    features: { pythonPlayground: enPythonPlayground, pythonChallenge: enPythonChallenge, challenges: enChallenges },
  },
};

// Localized card copy for the public Playground directory, keyed by catalog ID.
// Feature-specific runtime strings remain in messages[locale].features.<feature>.
export const playgroundMessages = {
  id: {
    python: idPythonPlayground.catalog,
  },
  en: {
    python: enPythonPlayground.catalog,
  },
} as const;

export function getMessages(locale: Locale) {
  return messages[locale];
}
