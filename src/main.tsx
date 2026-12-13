import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import { KonstaRoot } from './components/konsta/KonstaRoot';
import { MuiAppProvider } from './components/mui/MuiAppProvider';
import { I18nProvider } from './i18n/I18nProvider';
import { ParkingProvider } from './hooks/useParking';
import './index.css';

// StrictMode double-mounts in dev only; parking bootstrap uses module singletons to dedupe fetches.
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <I18nProvider>
        <ParkingProvider>
          <KonstaRoot>
            <MuiAppProvider>
              <App />
            </MuiAppProvider>
          </KonstaRoot>
        </ParkingProvider>
      </I18nProvider>
    </BrowserRouter>
  </StrictMode>,
);