import React, { useCallback } from 'react';
import { Outlet, useLocation } from 'react-router-dom';

import { AppBottomNav } from '../components/AppBottomNav';
import { AppContentTopNav } from '../components/AppContentTopNav';
import { AppSideNav } from '../components/AppSideNav';
import { LanguageSwitcher } from '../components/LanguageSwitcher';
import { useI18n } from '../i18n/I18nProvider';
import { useParking } from '../hooks/useParking';
import { isMobileTaskRoute } from '../config/mobileTaskRoutes';

export function AuthenticatedLayout() {
  const { pathname } = useLocation();
  const { handleLogout } = useParking();
  const { t } = useI18n();

  const onLogout = useCallback(async () => {
    await handleLogout();
  }, [handleLogout]);

  const taskScreen = isMobileTaskRoute(pathname);

  return (
    <div className="flex h-[100dvh] max-w-full overflow-hidden bg-secondary">
      <AppSideNav onLogout={onLogout} />
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="hidden shrink-0 lg:block">
          <AppContentTopNav title={t('app.name')} rightContent={<LanguageSwitcher />} />
        </div>
        <main
          className={`flex min-h-0 flex-1 flex-col overflow-hidden bg-secondary ${
            taskScreen ? '' : 'max-lg:pb-[calc(3.5rem+env(safe-area-inset-bottom,0px))]'
          }`}
        >
          <div
            key={pathname}
            className="flex min-h-0 flex-1 flex-col max-lg:pt-[env(safe-area-inset-top,0px)]"
          >
            <Outlet />
          </div>
        </main>
      </div>
      {taskScreen ? null : <AppBottomNav onLogout={onLogout} />}
    </div>
  );
}