import React from 'react';
import { LogOut, Moon, Sun } from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { navigationConfig } from '../config/navigation';
import { useI18n } from '../i18n/I18nProvider';
import { useTheme } from '../hooks/useTheme';

export type AppSideNavProps = {
  onLogout: () => void | Promise<void>;
};

export function AppSideNav({ onLogout }: AppSideNavProps) {
  const { t } = useI18n();
  const { currentTheme, toggleTheme } = useTheme();

  const navItemClasses = (active: boolean) =>
    active ? 'bg-secondary text-primary' : 'text-secondary hover:text-primary';

  return (
    <nav
      className="hidden h-full w-16 shrink-0 flex-col items-center border-r border-weak bg-primary z-20 lg:flex"
      aria-label={t('a11y.primaryNav')}
    >
      <ul className="mt-3 flex w-full flex-1 flex-col gap-1 px-1">
        {navigationConfig.map((item) => {
          const Icon = item.iconActive ?? item.icon;
          return (
            <li key={item.id} className="relative flex w-full justify-center">
              <NavLink
                to={item.path}
                end={item.path === '/'}
                title={t(item.tooltipKey)}
                className={({ isActive }) =>
                  `flex w-full flex-col items-center justify-center gap-0.5 px-1 py-2 text-center transition-colors ${navItemClasses(isActive)}`
                }
              >
                <span className="flex h-6 w-6 items-center justify-center">
                  <Icon className="h-5 w-5" strokeWidth={2} aria-hidden />
                </span>
                <span className="max-w-full truncate px-0.5 text-[10px] leading-tight">{t(item.labelKey)}</span>
                {item.badge != null ? (
                  <span className="absolute right-0.5 top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-danger text-[10px] text-white">
                    {item.badge}
                  </span>
                ) : null}
              </NavLink>
            </li>
          );
        })}
      </ul>
      <div className="mb-3 mt-auto flex w-full shrink-0 flex-col items-center gap-2 px-1">
        <button
          type="button"
          className="flex w-full flex-col items-center py-1 text-secondary hover:text-primary"
          onClick={toggleTheme}
          aria-label={t('a11y.toggleTheme')}
        >
          <span className="flex h-8 w-8 items-center justify-center">
            {currentTheme === 'dark' ? (
              <Sun className="h-5 w-5" strokeWidth={2} aria-hidden />
            ) : (
              <Moon className="h-5 w-5" strokeWidth={2} aria-hidden />
            )}
          </span>
          <span className="text-[10px] leading-tight">
            {currentTheme === 'dark' ? t('nav.light') : t('nav.dark')}
          </span>
        </button>
        <button
          type="button"
          className="flex w-full flex-col items-center py-1 text-secondary hover:text-primary"
          onClick={() => void onLogout()}
          aria-label={t('a11y.logout')}
        >
          <span className="flex h-8 w-8 items-center justify-center">
            <LogOut className="h-5 w-5" strokeWidth={2} aria-hidden />
          </span>
          <span className="text-[10px] leading-tight">{t('nav.logout')}</span>
        </button>
      </div>
    </nav>
  );
}