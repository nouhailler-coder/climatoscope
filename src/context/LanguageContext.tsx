import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

export type Language = 'fr' | 'en';

interface LanguageContextType {
  language: Language;
  isEn: boolean;
  setLanguage: (lang: Language) => void;
  toggleLanguage: () => void;
  tr: (fr: string, en: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const STORAGE_KEY_LANGUAGE = 'climatoscope_language';

function getInitialLanguage(): Language {
  if (typeof window === 'undefined') return 'fr';

  try {
    const params = new URLSearchParams(window.location.search);
    const urlLang = params.get('lang');
    if (urlLang === 'en' || urlLang === 'fr') {
      localStorage.setItem(STORAGE_KEY_LANGUAGE, urlLang);
      return urlLang;
    }

    const stored = localStorage.getItem(STORAGE_KEY_LANGUAGE);
    if (stored === 'en' || stored === 'fr') {
      return stored;
    }

    if (navigator.language && navigator.language.toLowerCase().startsWith('en')) {
      return 'en';
    }
  } catch {
    // ignore storage / URL access issues
  }

  return 'fr';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(getInitialLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
    document.title =
      language === 'en'
        ? 'ClimatOSCOPE — Scientific Observatory of Open Climate Data'
        : 'ClimatOSCOPE — Observatoire scientifique des mesures climatiques ouvertes';

    try {
      localStorage.setItem(STORAGE_KEY_LANGUAGE, language);
    } catch {
      // ignore
    }
  }, [language]);

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => (prev === 'fr' ? 'en' : 'fr'));
  }, []);

  const tr = useCallback(
    (fr: string, en: string) => (language === 'en' ? en : fr),
    [language]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        isEn: language === 'en',
        setLanguage,
        toggleLanguage,
        tr,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export function useLanguage(): LanguageContextType {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
