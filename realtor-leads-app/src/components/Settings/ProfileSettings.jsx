import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function ProfileSettings() {
  const { realtor, updateProfile } = useAuth();

  const [form, setForm] = useState({
    full_name: realtor?.full_name || '',
    phone: realtor?.phone || '',
    contact_email: realtor?.contact_email || realtor?.email || '',
    brokerage: realtor?.brokerage || '',
    city_market: realtor?.city_market || '',
    instagram_handle: realtor?.instagram_handle || '',
    facebook_url: realtor?.facebook_url || '',
    website_url: realtor?.website_url || '',
    notify_hot_email: Boolean(realtor?.notify_hot_email),
    notify_hot_sms: Boolean(realtor?.notify_hot_sms),
  });

  const [passwords, setPasswords] = useState({
    current_password: '',
    new_password: '',
  });

  const [savedMsg, setSavedMsg] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSavedMsg('');
    setSaving(true);
    try {
      await updateProfile(form);
      setSavedMsg('Profile and notification preferences saved.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setSavedMsg('');
    setSaving(true);
    try {
      await updateProfile(passwords);
      setPasswords({ current_password: '', new_password: '' });
      setSavedMsg('Password updated successfully.');
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          Profile &amp; <span className="font-playfair-accent">Alerts</span>
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Manage your client identity, target market, and content &amp; proposal notifications.
        </p>
      </div>

      {error && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {savedMsg && (
        <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4" />
          {savedMsg}
        </div>
      )}

      <form
        onSubmit={handleSaveProfile}
        className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4"
      >
        <h2 className="text-base font-bold text-gray-900">Professional &amp; Contact Details</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Full Name</label>
            <input
              type="text"
              required
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Email ID</label>
            <input
              type="email"
              disabled
              value={realtor?.email || ''}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 bg-gray-50 text-sm text-gray-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Phone</label>
            <input
              type="tel"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">City / Target Market</label>
            <input
              type="text"
              value={form.city_market}
              onChange={(e) => setForm({ ...form, city_market: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Contact Email</label>
            <input
              type="email"
              value={form.contact_email}
              onChange={(e) => setForm({ ...form, contact_email: e.target.value })}
              placeholder="contact@yourdomain.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Instagram Account</label>
            <input
              type="text"
              value={form.instagram_handle}
              onChange={(e) => setForm({ ...form, instagram_handle: e.target.value })}
              placeholder="@yourhandle"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Facebook Account</label>
            <input
              type="text"
              value={form.facebook_url}
              onChange={(e) => setForm({ ...form, facebook_url: e.target.value })}
              placeholder="facebook.com/yourpage"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Website (if any)</label>
            <input
              type="text"
              value={form.website_url}
              onChange={(e) => setForm({ ...form, website_url: e.target.value })}
              placeholder="https://yourwebsite.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-gray-600 mb-1">Brokerage</label>
          <input
            type="text"
            value={form.brokerage}
            onChange={(e) => setForm({ ...form, brokerage: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
          />
        </div>

        <div className="pt-2 border-t border-gray-100 space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-gray-500">
            Content &amp; Proposal Alerts
          </h3>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.notify_hot_email}
              onChange={(e) => setForm({ ...form, notify_hot_email: e.target.checked })}
              className="w-4 h-4 accent-[#FF184C]"
            />
            <span className="text-sm text-gray-700">Email alert when new content or proposal updates are ready</span>
          </label>
          <label className="flex items-center gap-2.5 cursor-pointer">
            <input
              type="checkbox"
              checked={form.notify_hot_sms}
              onChange={(e) => setForm({ ...form, notify_hot_sms: e.target.checked })}
              className="w-4 h-4 accent-[#FF184C]"
            />
            <span className="text-sm text-gray-700">SMS / WhatsApp alert for scheduled posts &amp; approvals</span>
          </label>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="bg-[#FF184C] hover:bg-[#E01442] text-white px-5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer"
          >
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>

      <form
        onSubmit={handleChangePassword}
        className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4"
      >
        <h2 className="text-base font-bold text-gray-900">Change Password</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Current Password</label>
            <input
              type="password"
              required
              value={passwords.current_password}
              onChange={(e) => setPasswords({ ...passwords, current_password: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">New Password</label>
            <input
              type="password"
              required
              value={passwords.new_password}
              onChange={(e) => setPasswords({ ...passwords, new_password: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm focus:outline-none focus:border-[#FF184C]"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 rounded-xl border border-gray-200 hover:border-[#FF184C] text-xs font-semibold text-gray-800 cursor-pointer"
        >
          Update Password
        </button>
      </form>
    </div>
  );
}
