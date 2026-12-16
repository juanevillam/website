// THE WEBSITE'S OWN: the same words as the app's (i18n/ui.ts, `player.*`),
// handed over by the page in every language, and read in the one that
// html[data-lang] names.
import type { Locale } from '../../i18n/ui';

export type { Locale };

let words: Partial<Record<Locale, Record<string, string>>> = {};

/** A live binding: importers read the current language, not the first. */
export let locale: Locale = 'en';

const read = () => {
  const named = document.documentElement.dataset.lang as Locale;
  locale = words[named] ? named : 'en';
};

/** Take the page's words, and follow its language from here on. */
export const setWords = (all: typeof words, onLanguage: () => void) => {
  words = all;
  read();
  new MutationObserver(() => {
    read();
    onLanguage();
  }).observe(document.documentElement, { attributeFilter: ['data-lang'] });
};

export const t = (key: string, values?: Record<string, string>): string => {
  const text = words[locale]?.[key] ?? key;
  return values
    ? text.replace(/\{(\w+)\}/g, (match, name) => values[name] ?? match)
    : text;
};
