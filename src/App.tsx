import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

import { AdminRoute } from './components/AdminRoute';
import { RouteFallback } from './components/RouteFallback';
import { AuthenticatedLayout } from './layouts/AuthenticatedLayout';
import { useI18n } from './i18n/I18nProvider';
import { useParking } from './hooks/useParking';

const Login = lazy(() => import('./pages/Login'));

const Dashboard = lazy(() => import('./pages/Dashboard'));
const Vehicles = lazy(() => import('./pages/Vehicles'));
const Violations = lazy(() => import('./pages/Violations'));
const NotificationSettings = lazy(() => import('./pages/NotificationSettings'));
const Users = lazy(() => import('./pages/Users'));

const SpotVehiclePage = lazy(() =>
  import('./pages/mobile/SpotVehiclePage').then((m) => ({ default: m.SpotVehiclePage })),
);
const VehicleEditPage = lazy(() =>
  import('./pages/mobile/VehicleEditPage').then((m) => ({ default: m.VehicleEditPage })),
);
const VehicleNewPage = lazy(() =>
  import('./pages/mobile/VehicleNewPage').then((m) => ({ default: m.VehicleNewPage })),
);
const VehicleParkPage = lazy(() =>
  import('./pages/mobile/VehicleParkPage').then((m) => ({ default: m.VehicleParkPage })),
);
const ViolationHistoryPage = lazy(() =>
  import('./pages/mobile/ViolationHistoryPage').then((m) => ({ default: m.ViolationHistoryPage })),
);
const ViolationNewPage = lazy(() =>
  import('./pages/mobile/ViolationNewPage').then((m) => ({ default: m.ViolationNewPage })),
);

function App() {
  const { isAuthenticated, isLoading } = useParking();
  const { t } = useI18n();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-primary">
        <div className="animate-pulse text-secondary">{t('app.loading')}</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Suspense fallback={<RouteFallback />}>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Suspense>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route element={<AuthenticatedLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/vehicles" element={<Vehicles />} />
        <Route path="/violations" element={<Violations />} />
        <Route path="/violations/new" element={<ViolationNewPage />} />
        <Route path="/violations/history/:licensePlate" element={<ViolationHistoryPage />} />
        <Route path="/vehicles/new" element={<VehicleNewPage />} />
        <Route path="/vehicles/edit/:licensePlate" element={<VehicleEditPage />} />
        <Route path="/vehicles/park/:licensePlate" element={<VehicleParkPage />} />
        <Route path="/spot/:spotId" element={<SpotVehiclePage />} />
        <Route
          path="/settings/notifications"
          element={
            <AdminRoute>
              <NotificationSettings />
            </AdminRoute>
          }
        />
        <Route
          path="/users"
          element={
            <AdminRoute>
              <Users />
            </AdminRoute>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;