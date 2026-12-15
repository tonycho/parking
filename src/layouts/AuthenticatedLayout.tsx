import { Suspense, useCallback, useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router';

import { AddToHomeScreenBanner } from '../components/AddToHomeScreenBanner';
import { OnboardingGuide } from '../components/onboarding/OnboardingGuide';
import { TabRouteFallback } from '../components/TabRouteFallback';
import { KonstaMobileTabbar } from '../components/konsta/KonstaMobileTabbar';
import { MobilePage } from '../components/konsta/MobilePage';
import { useSession } from '../hooks/useParking';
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

/**
 * Task screens (spot / vehicle / violation forms) are lazy chunks too. Load them while the
 * app is idle so the first tap on a spot opens as fast as later ones.
 */
function preloadTaskRoutes() {
  void import('../pages/mobile/SpotVehiclePage');
  void import('../pages/mobile/VehicleEditPage');
  void import('../pages/mobile/VehicleNewPage');
  void import('../pages/mobile/VehicleParkPage');
  void import('../pages/mobile/ViolationNewPage');
  void import('../pages/mobile/ViolationHistoryPage');
}

function whenIdle(fn: () => void): () => void {
  if (typeof window.requestIdleCallback === 'function') {
    const id = window.requestIdleCallback(fn, { timeout: 2000 });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(fn, 300);
  return () => window.clearTimeout(id);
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
  } = useSession();

  useEffect(() => {
    preloadTabRoutes(isAdmin);
  }, [isAdmin]);

  useEffect(() => whenIdle(preloadTaskRoutes), []);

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