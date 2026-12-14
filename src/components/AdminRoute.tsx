import React from 'react';
import { Navigate } from 'react-router-dom';

import { useParking } from '../hooks/useParking';

type AdminRouteProps = {
  children: React.ReactNode;
};

export function AdminRoute({ children }: AdminRouteProps) {
  const { isAdmin } = useParking();
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}