import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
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
    {/* React Router 7+ wraps navigations in startTransition, so a lazy page keeps the
        current page on screen until its chunk is ready (no skeleton flash). */}
    {/* BASE_URL is '/' in a normal build; a dev server under a sub-path (such as a C3 Code preview) sets it. */}
    <BrowserRouter basename={import.meta.env.BASE_URL}>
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