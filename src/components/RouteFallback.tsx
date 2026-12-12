import React from 'react';

import { useI18n } from '../i18n/I18nProvider';

export function RouteFallback() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-0 flex-1 items-center justify-center bg-secondary p-8">
      <div className="animate-pulse text-sm text-secondary">{t('app.loading')}</div>
    </div>
  );
}