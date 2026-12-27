import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  SupportedLanguage,
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
  TranslationDictionary,
  LanguageOption,
  translateWithFallback,
} from './translations';

interface LanguageContextType {
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: TranslationDictionary;
  translate: (keyPath: string) => string;
  options: LanguageOption[];
  currentLanguageOption: LanguageOption;
  formatLocalizedDate: (dateInput: Date | string) => string;
  formatLocalizedCurrency: (amountRs: number) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

/**
 * Detection order (Part A):
 * 1. Saved User Preference (localStorage / user setting)
 * 2. URL Query Parameter (?lang=hi)
 * 3. Browser Language (navigator.language)
 * 4. Default: English ('en')
 */
function detectInitialLanguage(): SupportedLanguage {
  // 1. Check URL Query Param (?lang=hi)
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const langParam = searchParams.get('lang')?.toLowerCase() as SupportedLanguage;
    if (langParam && ['en', 'hi', 'te', 'mr', 'ta'].includes(langParam)) {
      return langParam;
    }
  } catch (e) {
    // Ignore URL parse errors
  }

  // 2. Check localStorage
  try {
    const saved = localStorage.getItem('bhumi_setu_user_lang') as SupportedLanguage;
    if (saved && ['en', 'hi', 'te', 'mr', 'ta'].includes(saved)) {
      return saved;
    }
  } catch (e) {
    // Ignore localStorage errors
  }

  // 3. Check Browser Locale
  try {
    const browserLang = navigator.language.substring(0, 2).toLowerCase();
    if (['hi', 'te', 'mr', 'ta'].includes(browserLang)) {
      return browserLang as SupportedLanguage;
    }
  } catch (e) {
    // Ignore browser locale errors
  }

  // 4. Default Fallback
  return 'en';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<SupportedLanguage>(detectInitialLanguage);

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
    try {
      localStorage.setItem('bhumi_setu_user_lang', lang);
    } catch (e) {
      // Ignore
    }
  };

  const t = TRANSLATIONS[language] || TRANSLATIONS.en;
  const currentLanguageOption =
    SUPPORTED_LANGUAGES.find((opt) => opt.code === language) || SUPPORTED_LANGUAGES[0];

  const translate = (keyPath: string): string => {
    return translateWithFallback(keyPath, language);
  };

  // Part D: Localized Date Formatting (Intl.DateTimeFormat)
  const formatLocalizedDate = (dateInput: Date | string): string => {
    try {
      const d = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
      if (isNaN(d.getTime())) return String(dateInput);

      const localeMap: Record<SupportedLanguage, string> = {
        en: 'en-IN',
        hi: 'hi-IN',
        te: 'te-IN',
        mr: 'mr-IN',
        ta: 'ta-IN',
      };

      return new Intl.DateTimeFormat(localeMap[language] || 'en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }).format(d);
    } catch (e) {
      return String(dateInput);
    }
  };

  // Part D: Localized Currency Formatting (Intl.NumberFormat)
  const formatLocalizedCurrency = (amountRs: number): string => {
    try {
      const localeMap: Record<SupportedLanguage, string> = {
        en: 'en-IN',
        hi: 'hi-IN',
        te: 'te-IN',
        mr: 'mr-IN',
        ta: 'ta-IN',
      };

      return new Intl.NumberFormat(localeMap[language] || 'en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
      }).format(amountRs);
    } catch (e) {
      return `₹${amountRs.toLocaleString('en-IN')}`;
    }
  };

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
        translate,
        options: SUPPORTED_LANGUAGES,
        currentLanguageOption,
        formatLocalizedDate,
        formatLocalizedCurrency,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
