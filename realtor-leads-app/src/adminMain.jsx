import React, { Suspense, lazy, StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import './index.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import LoginPage from './components/Auth/LoginPage';
import SplashScreen from './components/Layout/SplashScreen';

const ForgotPasswordPage = lazy(() => import('./components/Auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('./components/Auth/ResetPasswordPage'));
const AdminDashboard = lazy(() => import('./components/Admin/AdminDashboard'));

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
        <Suspense fallback={<div className="min-h-screen bg-[#FAFAFA]" />}>
          <Routes>
            <Route path="/login" element={<LoginPage mode="admin" />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
            <Route path="/*" element={<ProtectedAdminRoot />} />
          </Routes>
        </Suspense>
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
