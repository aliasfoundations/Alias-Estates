import React, { useRef, useState } from 'react';
import { Check, Camera, Trash2 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

function resizeAvatarToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new window.Image();
      img.onload = () => {
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;

        const sizes = [128, 96, 72, 64];
        const qualities = [0.8, 0.65, 0.5, 0.38, 0.28];
        let best = '';

        for (const size of sizes) {
          const canvas = document.createElement('canvas');
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d');
          ctx.imageSmoothingEnabled = true;
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);

          for (const q of qualities) {
            const url = canvas.toDataURL('image/jpeg', q);
            best = url;
            if (url.length <= 5000) {
              resolve(url);
              return;
            }
          }
        }
        resolve(best);
      };
      img.onerror = () => reject(new Error('Invalid image file'));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error('Failed to read image'));
    reader.readAsDataURL(file);
  });
}

export default function ProfileSettings({ isAdmin = false }) {
  const { realtor, updateProfile } = useAuth();
  const fileInputRef = useRef(null);

  const [form, setForm] = useState({
    full_name: realtor?.full_name || '',
    phone: realtor?.phone || '',
    contact_email: realtor?.contact_email || realtor?.email || '',
    brokerage: realtor?.brokerage || '',
    city_market: realtor?.city_market || '',
    instagram_handle: realtor?.instagram_handle || '',
    facebook_url: realtor?.facebook_url || '',
    website_url: realtor?.website_url || '',
    avatar_url: realtor?.avatar_url || '',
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

  const initials = (form.full_name || realtor?.full_name || 'AE')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    try {
      const dataUrl = await resizeAvatarToDataUrl(file);
      setForm((prev) => ({ ...prev, avatar_url: dataUrl }));
      await updateProfile({ avatar_url: dataUrl });
      setSavedMsg('Profile picture updated.');
    } catch (err) {
      setError(err.message || 'Could not upload profile picture.');
    }
  };

  const handleRemoveAvatar = async () => {
    setError('');
    try {
      setForm((prev) => ({ ...prev, avatar_url: '' }));
      await updateProfile({ avatar_url: '' });
      setSavedMsg('Profile picture removed.');
    } catch (err) {
      setError(err.message || 'Could not remove profile picture.');
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-gray-900">
          {isAdmin ? 'Admin ' : 'Profile & '}
          <span className="font-playfair-accent">{isAdmin ? 'Settings' : 'Details'}</span>
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          {isAdmin
            ? 'Manage your profile picture, locations, phone number, and contact details.'
            : 'Manage your profile picture, locations, contact details, and alerts.'}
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

      {/* Profile Picture Card */}
      <div className="bg-white border border-[#E5E7EB] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[#111827] text-white text-base font-bold flex items-center justify-center overflow-hidden shrink-0 border-2 border-gray-100 shadow-xs">
            {form.avatar_url ? (
              <img src={form.avatar_url} alt={form.full_name} className="w-full h-full object-cover" />
            ) : (
              initials
            )}
          </div>
          <div>
            <h2 className="text-sm font-bold text-gray-900">Profile Picture</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Shown across your dashboard and sidebar.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold bg-gray-900 hover:bg-[#FF184C] text-white transition cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            {form.avatar_url ? 'Change Photo' : 'Upload Photo'}
          </button>
          {form.avatar_url && (
            <button
              type="button"
              onClick={handleRemoveAvatar}
              className="p-2 rounded-full border border-gray-200 text-gray-500 hover:text-red-600 hover:border-red-200 transition cursor-pointer"
              title="Remove Photo"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <form
        onSubmit={handleSaveProfile}
        className="bg-white border border-[#E5E7EB] rounded-2xl p-6 space-y-4"
      >
        <h2 className="text-base font-bold text-gray-900">Personal &amp; Contact Details</h2>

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
            <label className="block text-xs font-medium text-gray-600 mb-1">Locations / City &amp; Market</label>
            <input
              type="text"
              value={form.city_market}
              onChange={(e) => setForm({ ...form, city_market: e.target.value })}
              placeholder="e.g., Austin, TX • Beverly Hills, CA"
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

        {!isAdmin && (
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
        )}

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
