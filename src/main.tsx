import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { KonstaRoot } from './components/konsta/KonstaRoot';
import { unregisterServiceWorkersInDev } from './dev/unregisterServiceWorkers';
import { I18nProvider } from './i18n/I18nProvider';
import { ParkingProvider } from './hooks/useParking';
import './index.css';

unregisterServiceWorkersInDev();

if (import.meta.env.PROD) {
  void import('virtual:pwa-register').then(({ registerSW }) => {
    registerSW({ immediate: true });
  });
}

// StrictMode double-mounts in dev only; parking bootstrap uses module singletons to dedupe fetches.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {/* v7_startTransition: navigating to a lazy page keeps the current page on screen until
        its chunk is ready, instead of flashing the skeleton fallback. */}
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <I18nProvider>
        <ParkingProvider>
          <KonstaRoot>
            <App />
          </KonstaRoot>
        </ParkingProvider>
      </I18nProvider>
    </BrowserRouter>
  </StrictMode>,
);