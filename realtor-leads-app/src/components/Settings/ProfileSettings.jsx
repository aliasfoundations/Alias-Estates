import React, { useRef, useState } from 'react';
import { Check, Camera, Trash2, ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { uploadDataUrlToHostinger } from '../../lib/hostingerStorage';
import AvatarCropModal from './AvatarCropModal';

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
  const [cropSrc, setCropSrc] = useState('');
  const [savingAvatar, setSavingAvatar] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [confirmText, setConfirmText] = useState('');

  const executeSaveProfile = async () => {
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

  const executeChangePassword = async () => {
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

  const executeConfirmCrop = async (dataUrl) => {
    setSavingAvatar(true);
    setError('');
    try {
      const storedUrl = await uploadDataUrlToHostinger(dataUrl, {
        folder: 'avatars',
        ownerId: realtor?.id || 'user',
        filename: 'avatar.jpg',
      });
      setForm((prev) => ({ ...prev, avatar_url: storedUrl }));
      await updateProfile({ avatar_url: storedUrl });
      setCropSrc('');
      setSavedMsg('Profile picture updated.');
    } catch (err) {
      setError(err.message || 'Could not upload profile picture.');
    } finally {
      setSavingAvatar(false);
    }
  };

  const executeRemoveAvatar = async () => {
    setError('');
    try {
      setForm((prev) => ({ ...prev, avatar_url: '' }));
      await updateProfile({ avatar_url: '' });
      setSavedMsg('Profile picture removed.');
    } catch (err) {
      setError(err.message || 'Could not remove profile picture.');
    }
  };

  const openConfirmModal = (action) => {
    setConfirmText('');
    setPendingAction(action);
  };

  const handleConfirmModalSubmit = async (e) => {
    e.preventDefault();
    if (!pendingAction || confirmText.trim() !== 'CONFIRM') return;
    const action = pendingAction;
    setPendingAction(null);
    setConfirmText('');
    if (action.type === 'profile') await executeSaveProfile();
    else if (action.type === 'password') await executeChangePassword();
    else if (action.type === 'avatar_save') await executeConfirmCrop(action.payload);
    else if (action.type === 'avatar_remove') await executeRemoveAvatar();
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!isAdmin) {
      openConfirmModal({
        type: 'profile',
        title: 'Confirm Profile Changes',
        description: 'Type CONFIRM below to save your updated profile details and alert preferences.',
      });
      return;
    }
    await executeSaveProfile();
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (!isAdmin) {
      openConfirmModal({
        type: 'password',
        title: 'Confirm Password Change',
        description: 'Type CONFIRM below to update your account password.',
      });
      return;
    }
    await executeChangePassword();
  };

  const initials = (form.full_name || realtor?.full_name || 'AE')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleAvatarUpload = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError('');
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setCropSrc(reader.result);
      }
    };
    reader.onerror = () => setError('Failed to read image.');
    reader.readAsDataURL(file);
  };

  const handleConfirmCrop = async (dataUrl) => {
    if (!isAdmin) {
      setCropSrc('');
      openConfirmModal({
        type: 'avatar_save',
        payload: dataUrl,
        title: 'Confirm Profile Picture',
        description: 'Type CONFIRM below to update your profile picture.',
      });
      return;
    }
    await executeConfirmCrop(dataUrl);
  };

  const handleRemoveAvatar = async () => {
    if (!isAdmin) {
      openConfirmModal({
        type: 'avatar_remove',
        title: 'Remove Profile Picture',
        description: 'Type CONFIRM below to remove your profile picture.',
      });
      return;
    }
    await executeRemoveAvatar();
  };

  return (
    <div className="stagger-children space-y-6 max-w-2xl">
      {cropSrc && (
        <AvatarCropModal
          imageSrc={cropSrc}
          saving={savingAvatar}
          onCancel={() => setCropSrc('')}
          onConfirm={handleConfirmCrop}
        />
      )}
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
      <div className="glass-interactive bg-white border border-[#E5E7EB] rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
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

      {pendingAction && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs"
          onClick={() => {
            setPendingAction(null);
            setConfirmText('');
          }}
        >
          <form
            onSubmit={handleConfirmModalSubmit}
            onClick={(e) => e.stopPropagation()}
            className="modal-pop-in w-full max-w-sm rounded-3xl bg-white/95 backdrop-blur-xl border border-white/80 shadow-2xl p-6 space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-[#FF184C]/10 text-[#FF184C] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-gray-900">{pendingAction.title}</h3>
                  <p className="text-xs text-gray-500 mt-0.5">{pendingAction.description}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPendingAction(null);
                  setConfirmText('');
                }}
                className="text-gray-400 hover:text-gray-700 p-1 rounded-full cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                Type <span className="text-[#FF184C]">CONFIRM</span> to proceed
              </label>
              <input
                type="text"
                autoFocus
                value={confirmText}
                onChange={(e) => setConfirmText(e.target.value)}
                placeholder="CONFIRM"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-sm font-semibold tracking-wide focus:outline-none focus:border-[#FF184C]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  setPendingAction(null);
                  setConfirmText('');
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-gray-600 hover:bg-gray-100 transition cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={confirmText.trim() !== 'CONFIRM' || saving || savingAvatar}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-[#FF184C] text-white hover:bg-[#E01442] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              >
                Confirm &amp; Save
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
