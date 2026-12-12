import React from 'react';
import { ChevronLeft } from 'lucide-react';

import { useI18n } from '../../i18n/I18nProvider';

type MobileNavBarProps = {
  title: string;
  onBack: () => void;
  right?: React.ReactNode;
};

export function MobileNavBar({ title, onBack, right }: MobileNavBarProps) {
  const { t } = useI18n();

  return (
    <header className="sticky top-0 z-30 flex shrink-0 items-center border-b border-weak bg-primary/90 backdrop-blur-md lg:hidden">
      <div
        className="flex w-full items-center gap-1 px-1 pb-2"
        style={{ paddingTop: 'max(0.5rem, env(safe-area-inset-top, 0px))' }}
      >
        <button
          type="button"
          onClick={onBack}
          className="flex min-h-11 min-w-11 items-center justify-center rounded-xs text-accent"
          aria-label={t('common.back')}
        >
          <ChevronLeft className="h-7 w-7" strokeWidth={2} aria-hidden />
        </button>
        <h1 className="min-w-0 flex-1 truncate text-center text-base font-semibold text-primary">
          {title}
        </h1>
        <div className="flex min-h-11 min-w-11 items-center justify-center">{right ?? null}</div>
      </div>
    </header>
  );
}