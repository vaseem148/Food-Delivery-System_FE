import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from '@/context/AuthContext';
import DashboardLayout from '@/layouts/DashboardLayout';
import Login from '@/pages/Login';
import Dashboard from '@/pages/Dashboard';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Login />} />

          <Route path="/dashboard" element={<DashboardLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="users" element={<Dashboard />} />
            <Route path="restaurants" element={<Dashboard />} />
            <Route path="orders" element={<Dashboard />} />
            <Route path="revenue" element={<Dashboard />} />
            <Route path="menu" element={<Dashboard />} />
            <Route path="analytics" element={<Dashboard />} />
            <Route path="payouts" element={<Dashboard />} />
            <Route path="map" element={<Dashboard />} />
            <Route path="earnings" element={<Dashboard />} />
            <Route path="history" element={<Dashboard />} />
            <Route path="favourites" element={<Dashboard />} />
            <Route path="receipts" element={<Dashboard />} />
            <Route path="profile" element={<Dashboard />} />
            <Route path="settings" element={<Dashboard />} />
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
