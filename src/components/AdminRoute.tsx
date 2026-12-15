import React from 'react';
import { Navigate } from 'react-router';

import { useSession } from '../hooks/useParking';

type AdminRouteProps = {
  children: React.ReactNode;
};

export function AdminRoute({ children }: AdminRouteProps) {
  const { isAdmin } = useSession();
  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }
  return <>{children}</>;
}