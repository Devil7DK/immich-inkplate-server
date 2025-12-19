import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';

import { NavigationBar, ProtectedRoutes } from '../components';
import { Home } from './Home/Home';
import { Login } from './Login/Login';
import { Logout } from './Logout/Logout';

export const Pages: React.FC = () => {
  return (
    <Routes>
      <Route path='/login' element={<Login />} />

      <Route element={<ProtectedRoutes />}>
        <Route element={<NavigationBar />}>
          <Route path='/' element={<Home />} />
        </Route>

        <Route path='/logout' element={<Logout />} />
      </Route>

      <Route path='*' element={<Navigate to='/' />} />
    </Routes>
  );
};
