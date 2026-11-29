export type SupportedLanguage =
  | 'en'
  | 'es'
  | 'tr'
  | 'az'
  | 'fr'
  | 'ru'
  | 'de'
  | 'ar'
  | 'pt'
  | 'zh';

export interface LanguageMeta {
  code: SupportedLanguage;
  nativeName: string;
  shortCode: string;
  dir: 'ltr' | 'rtl';
  bcp47: string;
}

export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  { code: 'en', nativeName: 'English', shortCode: 'EN', dir: 'ltr', bcp47: 'en-US' },
  { code: 'es', nativeName: 'Español', shortCode: 'ES', dir: 'ltr', bcp47: 'es-ES' },
  { code: 'tr', nativeName: 'Türkçe', shortCode: 'TR', dir: 'ltr', bcp47: 'tr-TR' },
  { code: 'az', nativeName: 'Azərbaycan', shortCode: 'AZ', dir: 'ltr', bcp47: 'az-AZ' },
  { code: 'fr', nativeName: 'Français', shortCode: 'FR', dir: 'ltr', bcp47: 'fr-FR' },
  { code: 'ru', nativeName: 'Русский', shortCode: 'RU', dir: 'ltr', bcp47: 'ru-RU' },
  { code: 'de', nativeName: 'Deutsch', shortCode: 'DE', dir: 'ltr', bcp47: 'de-DE' },
  { code: 'ar', nativeName: 'العربية', shortCode: 'AR', dir: 'rtl', bcp47: 'ar-SA' },
  { code: 'pt', nativeName: 'Português', shortCode: 'PT', dir: 'ltr', bcp47: 'pt-PT' },
  { code: 'zh', nativeName: '中文', shortCode: 'ZH', dir: 'ltr', bcp47: 'zh-CN' },
];

export const LANGUAGE_META_MAP: Record<SupportedLanguage, LanguageMeta> = SUPPORTED_LANGUAGES.reduce(
  (acc, item) => {
    acc[item.code] = item;
    return acc;
  },
  {} as Record<SupportedLanguage, LanguageMeta>,
);

export function isSupportedLanguage(value: string | null | undefined): value is SupportedLanguage {
  if (!value) return false;
  return Object.prototype.hasOwnProperty.call(LANGUAGE_META_MAP, value);
}

export function getLanguageMeta(lang: SupportedLanguage): LanguageMeta {
  return LANGUAGE_META_MAP[lang] ?? LANGUAGE_META_MAP.en;
}

export function splitUnits(text: string): string[] {
  return Array.from(text);
}

export function normalizeWord(word: string, lang: SupportedLanguage = 'en'): string {
  const trimmed = word.trim();
  if (!trimmed) return '';
  if (lang === 'tr') return trimmed.toLocaleUpperCase('tr-TR');
  if (lang === 'az') return trimmed.toLocaleUpperCase('az-AZ');
  if (lang === 'ar' || lang === 'zh') {
    // Strip optional Arabic harakat/tashkeel marks if typed
    return trimmed.replace(/[\u064B-\u065F\u0670]/g, '');
  }
  const locale = getLanguageMeta(lang).bcp47;
  return trimmed.toLocaleUpperCase(locale);
}

export function normalizeChar(ch: string, lang: SupportedLanguage = 'en'): string {
  return normalizeWord(ch, lang);
}
