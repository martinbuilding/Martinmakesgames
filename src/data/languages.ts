import type { Language } from '../types/puzzle';

export interface LanguageOption {
  code: Language;
  nativeName: string;
  shortCode: string;
  locale: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', shortCode: 'EN', locale: 'en-GB', dir: 'ltr' },
  { code: 'da', nativeName: 'Dansk', shortCode: 'DA', locale: 'da-DK', dir: 'ltr' },
  { code: 'es', nativeName: 'Español', shortCode: 'ES', locale: 'es-ES', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', shortCode: 'FR', locale: 'fr-FR', dir: 'ltr' },
  { code: 'zh', nativeName: '中文', shortCode: '中文', locale: 'zh-CN', dir: 'ltr' },
  { code: 'ja', nativeName: '日本語', shortCode: '日本語', locale: 'ja-JP', dir: 'ltr' },
  { code: 'sv', nativeName: 'Svenska', shortCode: 'SV', locale: 'sv-SE', dir: 'ltr' },
  { code: 'no', nativeName: 'Norsk', shortCode: 'NO', locale: 'nb-NO', dir: 'ltr' },
  { code: 'it', nativeName: 'Italiano', shortCode: 'IT', locale: 'it-IT', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', shortCode: 'AR', locale: 'ar', dir: 'rtl' },
  { code: 'ru', nativeName: 'Русский', shortCode: 'RU', locale: 'ru-RU', dir: 'ltr' },
];

export function getLanguageMeta(code: Language): LanguageOption {
  return LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[0];
}

export function isValidLanguage(value: unknown): value is Language {
  return typeof value === 'string' && LANGUAGES.some((l) => l.code === value);
}
