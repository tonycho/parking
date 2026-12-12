import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Vehicles from './pages/Vehicles';
import Violations from './pages/Violations';
import NotificationSettings from './pages/NotificationSettings';
import Users from './pages/Users';
import { AuthenticatedLayout } from './layouts/AuthenticatedLayout';
import { useI18n } from './i18n/I18nProvider';
import { useParking } from './hooks/useParking';

function App() {
  const { isAuthenticated, isLoading } = useParking();
  const { t } = useI18n();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary">
        <div className="animate-pulse text-secondary">{t('app.loading')}</div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={<Navigate to="/" replace />} />
      <Route element={<AuthenticatedLayout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/vehicles" element={<Vehicles />} />
        <Route path="/violations" element={<Violations />} />
        <Route path="/settings/notifications" element={<NotificationSettings />} />
        <Route path="/users" element={<Users />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;