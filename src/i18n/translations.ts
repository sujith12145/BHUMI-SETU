import enBundle from '../locales/en.json';
import hiBundle from '../locales/hi.json';
import teBundle from '../locales/te.json';
import mrBundle from '../locales/mr.json';
import taBundle from '../locales/ta.json';

export type SupportedLanguage = 'en' | 'hi' | 'te' | 'ta' | 'mr';

export interface LanguageOption {
  code: SupportedLanguage;
  name: string;
  nativeName: string;
  flag: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇬🇧' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', flag: '🇮🇳' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', flag: '🇮🇳' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', flag: '🇮🇳' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', flag: '🇮🇳' },
];

export interface TranslationDictionary {
  appTitle: string;
  appSubtitle: string;
  common: {
    login: string;
    logout: string;
    save: string;
    cancel: string;
    search: string;
    accept: string;
    reject: string;
    revise: string;
    submit: string;
    filter: string;
    download: string;
    view: string;
    export: string;
    edit: string;
    close: string;
    loading: string;
    status: string;
    actions: string;
  };
  nav: {
    commandCenter: string;
    projectTwin: string;
    gisMap: string;
    geoIntelligence: string;
    policyIntelligence: string;
    landRecords: string;
    proposals: string;
    workflow: string;
    workflowDesigner?: string;
    documents: string;
    compensation: string;
    rrCenter: string;
    possession: string;
    objections?: string;
    sia?: string;
    legal?: string;
    encumbrances?: string;
    readiness?: string;
    leaderboard?: string;
    actionCenter: string;
    alertsCenter?: string;
    fieldPwa: string;
    citizen: string;
    analytics: string;
    admin: string;
    audit: string;
  };
  header: {
    nationalScope: string;
    urgentAlerts: string;
    switchRole: string;
    language?: string;
    userRole?: string;
  };
  status?: Record<string, string>;
  messages?: Record<string, string>;
  calculator?: Record<string, string>;
  documents?: Record<string, string>;
  apiGateway?: {
    title: string;
    subtitle: string;
    activeEndpoints: string;
    avgLatency: string;
    dailyVolume: string;
    syncAll: string;
    payloadInspector: string;
  };
}

export const TRANSLATIONS: Record<SupportedLanguage, TranslationDictionary> = {
  en: enBundle as any,
  hi: hiBundle as any,
  te: teBundle as any,
  mr: mrBundle as any,
  ta: taBundle as any,
};

// Missing Key Audit Logger
export const missingKeysLog: Array<{ key: string; lang: SupportedLanguage; timestamp: string }> = [];

export function translateWithFallback(keyPath: string, lang: SupportedLanguage): string {
  const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
  const parts = keyPath.split('.');
  let current: any = dict;
  
  for (const p of parts) {
    if (current && typeof current === 'object' && p in current) {
      current = current[p];
    } else {
      current = undefined;
      break;
    }
  }

  if (typeof current === 'string') {
    return current;
  }

  // Fallback to English
  let enCurrent: any = TRANSLATIONS.en;
  for (const p of parts) {
    if (enCurrent && typeof enCurrent === 'object' && p in enCurrent) {
      enCurrent = enCurrent[p];
    } else {
      enCurrent = undefined;
      break;
    }
  }

  if (lang !== 'en') {
    missingKeysLog.push({
      key: keyPath,
      lang,
      timestamp: new Date().toISOString(),
    });
  }

  return typeof enCurrent === 'string' ? enCurrent : keyPath;
}
