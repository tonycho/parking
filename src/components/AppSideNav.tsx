import React, { useEffect, useRef, useState } from 'react';
import { LogOut, Moon, Sun } from 'lucide-react';
import { NavLink } from 'react-router-dom';

import { navigationConfig } from '../config/navigation';
import { useI18n } from '../i18n/I18nProvider';
import { useTheme } from '../hooks/useTheme';
import { LanguageSwitcher } from './LanguageSwitcher';

export type AppSideNavProps = {
  onLogout: () => void | Promise<void>;
};

export function AppSideNav({ onLogout }: AppSideNavProps) {
  const { t } = useI18n();
  const { currentTheme, toggleTheme } = useTheme();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const openMenuButtonRef = useRef<HTMLButtonElement>(null);
  const closeMenuButtonRef = useRef<HTMLButtonElement>(null);
  const wasMenuOpenRef = useRef(false);

  const closeMenu = () => setIsMenuOpen(false);

  useEffect(() => {
    if (isMenuOpen) {
      wasMenuOpenRef.current = true;
      const focusClose = () => closeMenuButtonRef.current?.focus();
      const id = window.requestAnimationFrame(() => {
        window.requestAnimationFrame(focusClose);
      });
      return () => window.cancelAnimationFrame(id);
    }
    if (wasMenuOpenRef.current) {
      wasMenuOpenRef.current = false;
      openMenuButtonRef.current?.focus();
    }
  }, [isMenuOpen]);

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeMenu();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isMenuOpen]);

  const navItemClasses = (active: boolean) =>
    active ? 'bg-secondary text-primary' : 'text-secondary hover:text-primary';

  return (
    <>
      <nav
        className="hidden sm:flex h-full w-16 shrink-0 flex-col items-center border-r border-weak bg-primary z-20"
        aria-label="Primary"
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
          <LanguageSwitcher variant="sidebar" />
          <button
            type="button"
            className="flex w-full flex-col items-center py-1 text-secondary hover:text-primary"
            onClick={toggleTheme}
            aria-label="Toggle theme mode"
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
            aria-label="Log out"
          >
            <span className="flex h-8 w-8 items-center justify-center">
              <LogOut className="h-5 w-5" strokeWidth={2} aria-hidden />
            </span>
            <span className="text-[10px] leading-tight">{t('nav.logout')}</span>
          </button>
        </div>
      </nav>

      <button
        ref={openMenuButtonRef}
        type="button"
        onClick={() => setIsMenuOpen(true)}
        className={`fixed left-0 top-0 flex h-[2.25rem] items-center px-1 text-secondary transition-colors hover:text-primary sm:hidden ${
          isMenuOpen ? 'z-20' : 'z-50'
        }`}
        aria-label="Open navigation menu"
        aria-expanded={isMenuOpen}
        aria-controls="app-mobile-nav"
      >
        <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>

      <div
        className={`fixed inset-0 z-50 sm:hidden ${isMenuOpen ? 'pointer-events-auto' : 'pointer-events-none'}`}
      >
        <div
          className={`absolute inset-0 bg-black/50 transition-opacity duration-300 ease-out ${
            isMenuOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={closeMenu}
          aria-hidden={!isMenuOpen}
        />
        <nav
          id="app-mobile-nav"
          className={`absolute left-0 top-0 flex h-full w-80 max-w-[85vw] flex-col overflow-y-auto border-r border-weak bg-primary transition-transform duration-300 ease-out ${
            isMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
          aria-label="Primary mobile"
          aria-hidden={!isMenuOpen}
        >
          <div className="p-4">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-base font-semibold text-primary">{t('nav.menu')}</span>
              <button
                ref={closeMenuButtonRef}
                type="button"
                onClick={closeMenu}
                className="p-2 text-secondary transition-colors hover:text-primary"
                aria-label="Close navigation menu"
              >
                <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <ul className="space-y-2">
              {navigationConfig.map((item) => {
                const Icon = item.iconActive ?? item.icon;
                return (
                  <li key={item.id}>
                    <NavLink
                      to={item.path}
                      end={item.path === '/'}
                      onClick={closeMenu}
                      className={({ isActive: navActive }) =>
                        `flex items-center gap-3 rounded-md px-4 py-3 text-base transition-colors ${
                          navActive
                            ? 'bg-secondary text-primary'
                            : 'text-secondary hover:bg-accent-weak hover:text-primary'
                        }`
                      }
                    >
                      <Icon className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden />
                      <span>{t(item.labelKey)}</span>
                    </NavLink>
                  </li>
                );
              })}
            </ul>

            <div className="mt-8 border-t border-weak pt-4">
              <div className="px-4 pb-3">
                <LanguageSwitcher variant="row" />
              </div>
              <button
                type="button"
                className="flex w-full items-center gap-3 px-4 py-3 text-base text-secondary transition-colors hover:text-primary"
                onClick={toggleTheme}
                aria-label="Toggle theme mode"
              >
                {currentTheme === 'dark' ? (
                  <Sun className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden />
                ) : (
                  <Moon className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden />
                )}
                <span>{currentTheme === 'dark' ? t('nav.lightMode') : t('nav.darkMode')}</span>
              </button>
              <button
                type="button"
                className="mt-1 flex w-full items-center gap-3 px-4 py-3 text-base text-secondary transition-colors hover:text-primary"
                onClick={() => {
                  closeMenu();
                  void onLogout();
                }}
                aria-label="Log out"
              >
                <LogOut className="h-5 w-5 shrink-0" strokeWidth={2} aria-hidden />
                <span>{t('nav.logout')}</span>
              </button>
            </div>
          </div>
        </nav>
      </div>
    </>
  );
}
