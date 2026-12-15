import React from 'react';
import { X } from 'lucide-react';

import { useAddToHomeScreen } from '../hooks/useAddToHomeScreen';
import { useI18n } from '../i18n/I18nProvider';

export function AddToHomeScreenBanner() {
  const { t } = useI18n();
  const { eligible, showIosHint, dismiss, install } = useAddToHomeScreen();

  if (!eligible) {
    return null;
  }

  return (
    <div
      className="shrink-0 border-b border-white/10 bg-tertiary-inverse pt-safe text-inverse"
      data-testid="add-to-home-screen-banner"
      role="region"
      aria-label={t('a2hs.ariaLabel')}
    >
      <div className="flex items-start gap-3 px-4 py-3 pr-3">
        <div className="min-w-0 flex-1">
          <p className="text-sm font-medium text-inverse">{t('a2hs.title')}</p>
          <p className="mt-0.5 text-sm text-inverse/85">{t('a2hs.message')}</p>
          {showIosHint ? (
            <p className="mt-2 text-sm text-inverse/95">{t('a2hs.iosHint')}</p>
          ) : null}
        </div>
        <button
          type="button"
          className="shrink-0 rounded-xs p-1.5 text-inverse/90 hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-white/40"
          onClick={dismiss}
          aria-label={t('common.close')}
        >
          <X className="h-5 w-5" aria-hidden />
        </button>
      </div>
      <div className="flex flex-wrap gap-2 px-4 pb-3">
        <button
          type="button"
          className="rounded-xs bg-white px-4 py-2 text-sm font-medium text-[var(--color-tertiary-inverse)] transition-colors hover:bg-white/90"
          onClick={() => void install()}
        >
          {t('a2hs.add')}
        </button>
        <button
          type="button"
          className="rounded-xs px-4 py-2 text-sm font-medium text-inverse/90 hover:bg-white/10"
          onClick={dismiss}
        >
          {t('a2hs.notNow')}
        </button>
      </div>
    </div>
  );
}