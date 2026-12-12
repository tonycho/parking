import React, { useEffect, useId } from 'react';
import { LogOut, Moon, Sun, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { moreNavIds, navigationConfig } from '../config/navigation';
import { useI18n } from '../i18n/I18nProvider';
import { useTheme } from '../hooks/useTheme';
import { LanguageSwitcher } from './LanguageSwitcher';
import { OverlayPortal } from './OverlayPortal';

export type AppMoreSheetProps = {
  open: boolean;
  onClose: () => void;
  onLogout: () => void | Promise<void>;
};

export function AppMoreSheet({ open, onClose, onLogout }: AppMoreSheetProps) {
  const { t } = useI18n();
  const { currentTheme, toggleTheme } = useTheme();
  const titleId = useId();

  const moreItems = navigationConfig.filter((item) =>
    (moreNavIds as readonly string[]).includes(item.id),
  );

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  if (!open) return null;

  return (
    <OverlayPortal>
    <div className="fixed inset-0 z-50 lg:hidden" role="presentation">
      <button
        type="button"
        className="absolute inset-0 bg-black/40"
        aria-label={t('common.close')}
        onClick={onClose}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="absolute bottom-0 left-0 right-0 max-h-[min(85dvh,32rem)] overflow-y-auto rounded-t-sm border border-weak border-b-0 bg-primary pb-[env(safe-area-inset-bottom,0px)] shadow-lg"
      >
        <div className="flex items-center justify-between border-b border-weak px-4 py-3">
          <h2 id={titleId} className="text-base font-semibold text-primary">
            {t('nav.more')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-xs text-secondary hover:bg-hover hover:text-primary"
            aria-label={t('common.close')}
          >
            <X className="h-5 w-5" aria-hidden />
          </button>
        </div>

        <ul className="divide-y divide-border-weak px-2 py-2">
          {moreItems.map((item) => {
            const Icon = item.iconActive ?? item.icon;
            return (
              <li key={item.id}>
                <NavLink
                  to={item.path}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex min-h-11 items-center gap-3 rounded-xs px-3 text-base transition-colors ${
                      isActive
                        ? 'bg-accent-weak text-primary font-medium'
                        : 'text-primary hover:bg-hover'
                    }`
                  }
                >
                  <Icon className="h-5 w-5 shrink-0 text-secondary" strokeWidth={2} aria-hidden />
                  <span>{t(item.labelKey)}</span>
                </NavLink>
              </li>
            );
          })}
        </ul>

        <div className="space-y-3 border-t border-weak px-4 py-4">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-secondary">
              {t('language.label')}
            </p>
            <LanguageSwitcher />
          </div>
          <button
            type="button"
            className="flex min-h-11 w-full items-center gap-3 rounded-xs px-1 text-left text-base text-primary hover:bg-hover"
            onClick={toggleTheme}
          >
            {currentTheme === 'dark' ? (
              <Sun className="h-5 w-5 shrink-0 text-secondary" aria-hidden />
            ) : (
              <Moon className="h-5 w-5 shrink-0 text-secondary" aria-hidden />
            )}
            <span>{currentTheme === 'dark' ? t('nav.lightMode') : t('nav.darkMode')}</span>
          </button>
          <button
            type="button"
            className="flex min-h-11 w-full items-center gap-3 rounded-xs px-1 text-left text-base text-danger hover:bg-danger-weak"
            onClick={() => {
              onClose();
              void onLogout();
            }}
          >
            <LogOut className="h-5 w-5 shrink-0" aria-hidden />
            <span>{t('nav.logout')}</span>
          </button>
        </div>
      </div>
    </div>
    </OverlayPortal>
  );
}