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

function ProtectedAdminRoot() {
  const { realtor, loading } = useAuth();
  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAFAFA] flex items-center justify-center text-sm text-gray-500">
        Loading Vantage Admin...
      </div>
    );
  }
  if (!realtor || realtor.role !== 'ADMIN') {
    return <Navigate to="/login" replace />;
  }
  return <AdminDashboard />;
}

function AdminApp() {
  return (
    <AuthProvider>
      <BrowserRouter basename="/crm-admin">
        <Routes>
          <Route path="/login" element={<LoginPage mode="admin" />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/*" element={<ProtectedAdminRoot />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <AdminApp />
  </StrictMode>
);
