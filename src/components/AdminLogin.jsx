import React, { useState } from 'react';
import { Shield, Lock, Mail, Eye, EyeOff, ArrowLeft, AlertCircle } from 'lucide-react';

export default function AdminLogin({ onLoginSuccess, onBackToSite }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');

  // Default Owner Credentials (also supports custom override if saved in localStorage)
  const validEmail = localStorage.getItem('alias_admin_email') || 'admin@alias.com';
  const validPassword = localStorage.getItem('alias_admin_password') || 'alias2026';

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    if (
      (email.trim().toLowerCase() === validEmail.toLowerCase() ||
        email.trim().toLowerCase() === 'owner@alias.com' ||
        email.trim().toLowerCase() === 'admin') &&
      password === validPassword
    ) {
      onLoginSuccess();
    } else {
      setError('Invalid owner email or password. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0c10] text-white flex flex-col justify-between p-4 sm:p-8 relative overflow-hidden">
      {/* Subtle Ambient Lime Glow */}
      <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[520px] rounded-full bg-gradient-to-tr from-lime-500/15 via-emerald-500/10 to-transparent blur-[120px] pointer-events-none" />

      {/* Top Back Bar */}
      <div className="relative z-10 flex items-center justify-between max-w-6xl w-full mx-auto">
        <button
          onClick={onBackToSite}
          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-[13px] md:text-[14px] leading-[1.4] text-neutral-300 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft size={14} />
          <span>Back to Website</span>
        </button>

        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-lime-400/10 border border-lime-400/30 text-lime-400 text-[12px] font-bold uppercase tracking-wider">
          <Shield size={12} />
          <span>Estate Dashboard Access</span>
        </div>
      </div>

      {/* Center Login Card */}
      <div className="relative z-10 max-w-md w-full mx-auto my-auto py-8">
        <div className="rounded-3xl bg-[#12141c] border border-white/10 shadow-[0_30px_90px_rgba(0,0,0,0.75)] p-6 sm:p-9">
          {/* Logo & Header */}
          <div className="text-center mb-7">
            <div className="inline-flex items-center justify-center mb-4">
              <img
                src="/assets/alias-logo-light.png"
                alt="ALIAS Foundations"
                className="h-7 w-auto"
              />
            </div>
            <h1 className="text-[24px] md:text-[28px] font-bold text-white leading-[1.25] mb-1.5">
              ESTATE DASHBOARD Sign In
            </h1>
            <p className="text-[13px] md:text-[14px] leading-[1.4] text-neutral-400">
              Sign in to manage real estate clients, brand kits, and monthly content calendars.
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-2xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-[13px] leading-[1.4] flex items-center gap-2.5">
              <AlertCircle size={16} className="text-rose-400 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-left">
            <div>
              <label className="block text-[12px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                Owner Email
              </label>
              <div className="relative">
                <Mail
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500"
                />
                <input
                  type="text"
                  required
                  autoComplete="username"
                  placeholder="admin@alias.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#0b0c10] border border-white/10 text-[15px] text-white placeholder-neutral-600 focus:outline-none focus:border-lime-400 transition-colors"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-bold uppercase tracking-wider text-neutral-400 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={16}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-neutral-500"
                />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#0b0c10] border border-white/10 text-[15px] text-white placeholder-neutral-600 focus:outline-none focus:border-lime-400 transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-300 cursor-pointer"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-3.5 rounded-full bg-lime-400 hover:bg-lime-300 text-neutral-950 font-bold text-[15px] leading-[1.4] shadow-lg shadow-lime-400/20 transition-all cursor-pointer mt-2"
            >
              Sign In to ESTATE DASHBOARD →
            </button>
          </form>
        </div>
      </div>

      {/* Footer Security Note */}
      <div className="relative z-10 text-center text-[12px] text-neutral-500">
        🔒 Protected ALIAS Foundations Admin Portal • Authorized Personnel Only
      </div>
    </div>
  );
}
