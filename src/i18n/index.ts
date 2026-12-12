import { SupportedLocale } from './seoConfig';
import { TranslationDictionary } from './types';
import { en } from './locales/en';
import { fr } from './locales/fr';
import { sw } from './locales/sw';
import { lg } from './locales/lg';
import { ar } from './locales/ar';
import { es } from './locales/es';
import { de } from './locales/de';

export const DICTIONARIES: Record<SupportedLocale, TranslationDictionary> = {
  en,
  fr,
  sw,
  lg,
  ar,
  es,
  de
};

export function getDictionary(locale: SupportedLocale): TranslationDictionary {
  return DICTIONARIES[locale] || en;
}

export * from './seoConfig';
export * from './types';
