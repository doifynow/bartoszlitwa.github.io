import { useEffect, useState, type ReactNode } from 'react';
import { LanguageContext, getNestedValue } from '../../hooks/useLanguage';
import { LANGUAGE_PATHS } from '../../utils/localization';
import type { Language, Translations } from '../../types';
import translationsData from '../../data/translations.json';

interface LanguageProviderProps {
  children: ReactNode;
  /** Set by the build when it renders each language's page. */
  initialLanguage?: Language;
}

const translations: Translations = translationsData;

const languageOfPath = (path: string): Language => (/^\/pl(\/|$)/.test(path) ? 'pl' : 'en');

const getInitialLanguage = (): Language => {
  if (typeof window === 'undefined') return 'en';
  // The Polish page has its own address, which outranks a saved choice.
  if (languageOfPath(window.location.pathname) === 'pl') return 'pl';
  try {
    const savedLanguage = localStorage.getItem('preferred-language');
    if (savedLanguage === 'en' || savedLanguage === 'pl') {
      return savedLanguage;
    }
  } catch {
    // Language selection still works when browser storage is unavailable.
  }
  // English is the default for everyone. Polish is a choice, not a guess from the browser.
  return 'en';
};

export const LanguageProvider: React.FC<LanguageProviderProps> = ({
  children,
  initialLanguage
}) => {
  const [language, setLanguage] = useState<Language>(initialLanguage ?? getInitialLanguage);

  useEffect(() => {
    const { pathname, search, hash } = window.location;
    const path = LANGUAGE_PATHS[language];
    // Keep the address, canonical and description on the language being read.
    if (languageOfPath(pathname) !== language) {
      window.history.replaceState(window.history.state, '', `${path}${search}${hash}`);
    }
    document
      .querySelector('link[rel="canonical"]')
      ?.setAttribute('href', `https://litwa.dev${path}`);
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', String(getNestedValue(translations[language], 'meta.description')));
    document.documentElement.lang = language;
    document.title = String(getNestedValue(translations[language], 'meta.title'));
  }, [language]);

  useEffect(() => {
    // Back and Forward can cross between the two pages without a reload.
    const followAddress = () => setLanguage(languageOfPath(window.location.pathname));
    window.addEventListener('popstate', followAddress);
    return () => window.removeEventListener('popstate', followAddress);
  }, []);

  const t = (key: string): string => {
    const value = get<string>(key, key);
    if (typeof value !== 'string') {
      console.warn(`Translation key "${key}" resolved to non-string value`);
      return key;
    }
    return value;
  };

  const get = <T = unknown,>(key: string, fallback?: T): T => {
    const currentTranslations = translations[language];
    if (!currentTranslations) {
      console.warn(`Language "${language}" not found in translations`);
      return fallback ?? (key as unknown as T);
    }

    const value = getNestedValue(currentTranslations, key);
    if (value === key) {
      console.warn(`Translation key "${key}" not found for language "${language}"`);
      return fallback ?? (key as unknown as T);
    }

    return value as T;
  };

  const handleSetLanguage = (lang: Language) => {
    setLanguage(lang);
    try {
      // Only an explicit choice is remembered, not a visit to one language's page.
      localStorage.setItem('preferred-language', lang);
    } catch {
      // Keep the selected language for this session when storage is unavailable.
    }
  };

  const contextValue = {
    language,
    setLanguage: handleSetLanguage,
    t,
    get
  };

  return <LanguageContext.Provider value={contextValue}>{children}</LanguageContext.Provider>;
};
