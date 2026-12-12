import React from 'react';
import { Languages } from 'lucide-react';

import { useI18n } from '../i18n/I18nProvider';
import type { AppLocale } from '../i18n/translate';

type LanguageSwitcherProps = {
  variant?: 'sidebar' | 'row';
};

const options: { value: AppLocale; labelKey: 'language.shortEn' | 'language.shortZh' }[] = [
  { value: 'en', labelKey: 'language.shortEn' },
  { value: 'zh-TW', labelKey: 'language.shortZh' },
];

export function LanguageSwitcher({ variant = 'sidebar' }: LanguageSwitcherProps) {
  const { locale, setLocale, t } = useI18n();

  if (variant === 'row') {
    return (
      <div className="flex flex-col items-stretch gap-1">
        <span className="text-xs text-secondary">{t('language.label')}</span>
        <div
          className="inline-flex rounded-xs border border-weak bg-primary p-0.5"
          role="group"
          aria-label={t('language.label')}
        >
          {options.map((opt) => {
            const active = locale === opt.value;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => setLocale(opt.value)}
                className={`min-w-[2.5rem] rounded-xs px-2 py-1 text-xs font-medium transition-colors ${
                  active ? 'bg-accent text-inverse' : 'text-secondary hover:text-primary hover:bg-hover'
                }`}
                aria-pressed={active}
              >
                {t(opt.labelKey)}
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="flex w-full flex-col items-center gap-1">
      <div
        className="flex w-full items-center justify-center gap-0.5 rounded-xs border border-weak bg-primary p-0.5"
        role="group"
        aria-label={t('language.label')}
      >
        <Languages className="mx-0.5 h-3.5 w-3.5 shrink-0 text-secondary" aria-hidden />
        {options.map((opt) => {
          const active = locale === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => setLocale(opt.value)}
              className={`flex-1 rounded-xs px-1 py-0.5 text-[10px] font-medium leading-tight transition-colors ${
                active ? 'bg-accent text-inverse' : 'text-secondary hover:text-primary hover:bg-hover'
              }`}
              aria-pressed={active}
            >
              {t(opt.labelKey)}
            </button>
          );
        })}
      </div>
    </div>
  );
}