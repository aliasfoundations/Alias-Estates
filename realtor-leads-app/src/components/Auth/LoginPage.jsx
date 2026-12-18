import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function LoginPage({ mode = 'client' }) {
  const { login, logout } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const isAdminPortal = mode === 'admin';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login({ email, password, rememberMe });
      if (isAdminPortal && user?.role !== 'ADMIN') {
        await logout();
        setError('This portal is for ALIAS Admins only. Please use the Client CRM login.');
        return;
      }
      if (!isAdminPortal && user?.role === 'ADMIN') {
        await logout();
        setError('Please sign in through the CRM Admin app (/crm-admin).');
        return;
      }
      navigate(isAdminPortal ? '/' : '/app');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-dvh bg-[#FAFAFA] flex items-center justify-center px-4 py-6">
      <div className="max-w-md w-full mx-auto">
        <div className="text-center mb-6">
          <img
            src="/crm/assets/alias-logo.png"
            alt="ALIAS Estates"
            className="h-8 mx-auto mb-3.5 object-contain"
          />
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900">
            <span className="font-kyrilla text-[#FF184C]">Vantage</span>{' '}
            <span>{isAdminPortal ? 'Admin' : 'Client CRM'}</span>
          </h1>
          <p className="mt-1.5 text-sm text-gray-500">
            {isAdminPortal
              ? 'Sign in with your ALIAS Estates Admin credentials.'
              : 'Sign in with your private client email & password to access your CRM.'}
          </p>
        </div>

        <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-8 shadow-xs">
          {error && (
            <div className="mb-4 rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Email ID</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={isAdminPortal ? 'admin@aliasestates.com' : 'you@brokerage.com'}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-gray-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-gray-300 text-[#FF184C] focus:ring-[#FF184C]"
                />
                Keep me signed in
              </label>
              <Link
                to="/forgot-password"
                className="font-medium text-[#FF184C] hover:text-[#E01442]"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#FF184C] hover:bg-[#E01442] text-white font-medium py-2.5 rounded-full text-sm transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Signing in...' : 'Sign In'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
