type Locale = 'en' | 'pl';

/** Each language has one public address. */
export const LANGUAGE_PATHS: Record<Locale, string> = { en: '/', pl: '/pl/' };

export type LocalizedField<T> = T | { en: T; pl: T };

export const resolveLocalizedField = <T>(value: LocalizedField<T>, language: Locale): T => {
  if (value && typeof value === 'object' && 'en' in value && 'pl' in value) {
    return value[language];
  }
  return value as T;
};

export function rememberLanguage(language: Locale) {
  try {
    localStorage.setItem('preferred-language', language);
  } catch {
    // Following the language link still works without browser storage.
  }
}
