import React, { Suspense, useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';

import { AddToHomeScreenBanner } from '../components/AddToHomeScreenBanner';
import { OnboardingGuide } from '../components/onboarding/OnboardingGuide';
import { TabRouteFallback } from '../components/TabRouteFallback';
import { KonstaMobileTabbar } from '../components/konsta/KonstaMobileTabbar';
import { MobilePage } from '../components/konsta/MobilePage';
import { useParking } from '../hooks/useParking';
import { isMobileTaskRoute } from '../config/mobileTaskRoutes';

function preloadTabRoutes(isAdmin: boolean) {
  void import('../pages/Dashboard');
  void import('../pages/Vehicles');
  void import('../pages/Violations');
  if (isAdmin) {
    void import('../pages/NotificationSettings');
    void import('../pages/Users');
  }
}

export function AuthenticatedLayout() {
  const { pathname } = useLocation();
  const {
    handleLogout,
    isLoading,
    isAdmin,
    isWelcomeTeam,
    onboardingComplete,
    completeOnboarding,
  } = useParking();

  useEffect(() => {
    preloadTabRoutes(isAdmin);
  }, [isAdmin]);

  /** Bottom sheets set `body { overflow: hidden }`; reset when navigating away. */
  useEffect(() => {
    document.body.style.removeProperty('overflow');
  }, [pathname]);

  const onLogout = useCallback(async () => {
    await handleLogout();
  }, [handleLogout]);

  const taskScreen = isMobileTaskRoute(pathname);

  const [tourOpen, setTourOpen] = useState(false);
  const showOnboarding = (!isLoading && !onboardingComplete) || tourOpen;

  const finishOnboarding = useCallback(async () => {
    setTourOpen(false);
    if (!onboardingComplete) await completeOnboarding();
  }, [onboardingComplete, completeOnboarding]);

  return (
    <div className="flex h-[100dvh] max-w-full flex-col overflow-hidden bg-primary">
      <OnboardingGuide
        open={showOnboarding}
        isAdmin={isAdmin}
        isWelcomeTeam={isWelcomeTeam}
        onComplete={finishOnboarding}
      />
      {showOnboarding ? null : <AddToHomeScreenBanner />}
      {taskScreen ? (
        <main className="flex min-h-0 flex-1 flex-col overflow-hidden bg-primary">
          <Suspense fallback={<TabRouteFallback />}>
            <Outlet />
          </Suspense>
        </main>
      ) : (
        <MobilePage withTabbar className="flex min-h-0 flex-1 flex-col">
          <main className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <Suspense fallback={<TabRouteFallback />}>
              <Outlet />
            </Suspense>
          </main>
        </MobilePage>
      )}
      {taskScreen ? null : (
        <KonstaMobileTabbar onLogout={onLogout} onShowTour={() => setTourOpen(true)} />
      )}
    </div>
  );
}