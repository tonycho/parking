import { en, type TranslationTree } from './locales/en';
import { zhCN } from './locales/zh-CN';
import { zhTW } from './locales/zh-TW';

export type AppLocale = 'en' | 'zh-CN' | 'zh-TW';

const catalogs: Record<AppLocale, TranslationTree> = {
  en,
  'zh-CN': zhCN,
  'zh-TW': zhTW,
};

export function isAppLocale(value: string | null | undefined): value is AppLocale {
  return value === 'en' || value === 'zh-CN' || value === 'zh-TW';
}

function getNestedValue(tree: TranslationTree, keyPath: string[]): string | undefined {
  let node: unknown = tree;
  for (const segment of keyPath) {
    if (!node || typeof node !== 'object' || !(segment in node)) {
      return undefined;
    }
    node = (node as Record<string, unknown>)[segment];
  }
  return typeof node === 'string' ? node : undefined;
}

export function translate(
  locale: AppLocale,
  key: string,
  params?: Record<string, string | number>,
): string {
  const parts = key.split('.');
  const raw = getNestedValue(catalogs[locale], parts) ?? getNestedValue(catalogs.en, parts) ?? key;
  if (!params) {
    return raw;
  }
  return Object.entries(params).reduce(
    (text, [name, value]) => text.replaceAll(`{{${name}}}`, String(value)),
    raw,
  );
}

export function dateLocaleForApp(locale: AppLocale): string {
  if (locale === 'zh-TW') return 'zh-TW';
  if (locale === 'zh-CN') return 'zh-CN';
  return 'en-US';
}

export const LOCALE_STORAGE_KEY = 'ui-locale';