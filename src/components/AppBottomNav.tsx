import React, { useState } from 'react';
import { Menu } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';

import { bottomNavPrimaryIds, moreNavIds, navigationConfig } from '../config/navigation';
import { useI18n } from '../i18n/I18nProvider';
import { AppMoreSheet } from './AppMoreSheet';

export type AppBottomNavProps = {
  onLogout: () => void | Promise<void>;
};

function isMoreRoute(pathname: string): boolean {
  return (
    moreNavIds.some((id) => {
      const item = navigationConfig.find((n) => n.id === id);
      return item ? pathname.startsWith(item.path) : false;
    }) || pathname === '/more'
  );
}

export function AppBottomNav({ onLogout }: AppBottomNavProps) {
  const { t } = useI18n();
  const { pathname } = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);

  const primaryItems = navigationConfig.filter((item) =>
    (bottomNavPrimaryIds as readonly string[]).includes(item.id),
  );

  const moreActive = isMoreRoute(pathname);

  return (
    <>
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-weak bg-primary/90 backdrop-blur-lg lg:hidden"
        style={{ paddingBottom: 'env(safe-area-inset-bottom, 0px)' }}
        aria-label={t('a11y.mobileNav')}
      >
        <ul className="flex h-14 items-stretch">
          {primaryItems.map((item) => {
            const Icon = item.iconActive ?? item.icon;
            return (
              <li key={item.id} className="min-w-0 flex-1">
                <NavLink
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `flex h-full min-h-11 flex-col items-center justify-center gap-0.5 px-1 text-center transition-colors ${
                      isActive ? 'text-accent' : 'text-secondary hover:text-primary'
                    }`
                  }
                >
                  <Icon className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden />
                  <span className="max-w-full truncate text-[10px] font-medium leading-tight">
                    {t(item.labelKey)}
                  </span>
                </NavLink>
              </li>
            );
          })}
          <li className="min-w-0 flex-1">
            <button
              type="button"
              onClick={() => setMoreOpen(true)}
              className={`flex h-full min-h-11 w-full flex-col items-center justify-center gap-0.5 px-1 text-center transition-colors ${
                moreActive ? 'text-accent' : 'text-secondary hover:text-primary'
              }`}
              aria-expanded={moreOpen}
              aria-haspopup="dialog"
            >
              <Menu className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden />
              <span className="max-w-full truncate text-[10px] font-medium leading-tight">
                {t('nav.more')}
              </span>
            </button>
          </li>
        </ul>
      </nav>

      <AppMoreSheet open={moreOpen} onClose={() => setMoreOpen(false)} onLogout={onLogout} />
    </>
  );
}