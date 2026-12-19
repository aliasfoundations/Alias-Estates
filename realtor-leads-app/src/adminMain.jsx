import React from 'react';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './index.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './components/Auth/LoginPage';
import ForgotPasswordPage from './components/Auth/ForgotPasswordPage';
import ResetPasswordPage from './components/Auth/ResetPasswordPage';
import AdminDashboard from './components/Admin/AdminDashboard';
import SplashScreen from './components/Layout/SplashScreen';

function ProtectedAdminRoot() {
  const { realtor, loading } = useAuth();
  if (loading) {
    return <div className="min-h-screen bg-[#FAFAFA]" />;
  }
  if (!realtor || realtor.role !== 'ADMIN') {
    return <Navigate to="/login" replace />;
  }
  return <AdminDashboard />;
}

function AdminWithSplash() {
  const { loading } = useAuth();
  return (
    <>
      <SplashScreen isAdmin ready={!loading} />
      <BrowserRouter basename="/crm-admin">
        <Routes>
          <Route path="/login" element={<LoginPage mode="admin" />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/*" element={<ProtectedAdminRoot />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

function AdminApp() {
  return (
    <AuthProvider>
      <AdminWithSplash />
    </AuthProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AdminApp />
  </StrictMode>
);
