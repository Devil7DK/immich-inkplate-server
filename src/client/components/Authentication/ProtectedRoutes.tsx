import axios from 'axios';
import { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';

import type { IObjectResponse, IUser } from '../../../common';
import { LoadingOverlay } from '../LoadingOverlay/LoadingOverlay';
import { useAuth } from './AuthContext';

export const ProtectedRoutes: React.FC = () => {
  const { user, setUser } = useAuth();

  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    axios
      .get<IObjectResponse<IUser>>('/api/auth/me')
      .then((response) => {
        setUser(response.data.data);
      })
      .catch(() => {
        setUser(null);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [setUser]);

  if (loading) {
    return <LoadingOverlay />;
  }

  if (!user) {
    return <Navigate to='/login' />;
  }

  return <Outlet />;
};
