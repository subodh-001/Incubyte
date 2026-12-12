import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Eye, EyeOff, Mail, ShieldCheck, Ticket } from 'lucide-react';
import { authApi } from '../api/endpoints';
import { extractErrorMessage } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { ProfileStats, User } from '../types';

const inputClass =
  'w-full px-3 py-2 bg-[#F7F5F0] border border-[#171614]/12 rounded-lg text-sm text-[#171614] focus:bg-white focus:border-[#171614]/40 focus:outline-none';

export function Profile() {
  const { user: authUser, updateUser } = useAuth();
  const [profile, setProfile] = useState<User | null>(authUser);
  const [stats, setStats] = useState<ProfileStats>({
    totalBookings: 0,
    activeTickets: 0,
    totalSpent: 0,
  });

  const [name, setName] = useState(authUser?.name || '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [savingName, setSavingName] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    authApi
      .getProfile()
      .then((res) => {
        setProfile(res.user);
        setStats(res.stats);
        setName(res.user.name);
        updateUser(res.user);
      })
      .catch((err) => {
        setBanner({ type: 'error', text: extractErrorMessage(err) });
      });
  }, []);

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setSavingName(true);
    try {
      const updated = await authApi.updateProfile({ name });
      setProfile(updated);
      updateUser(updated);
      setBanner({ type: 'success', text: 'Profile name updated' });
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setSavingName(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setBanner(null);
    setSavingPassword(true);
    try {
      await authApi.updateProfile({ currentPassword, newPassword });
      setCurrentPassword('');
      setNewPassword('');
      setBanner({ type: 'success', text: 'Password changed successfully' });
    } catch (err) {
      setBanner({ type: 'error', text: extractErrorMessage(err) });
    } finally {
      setSavingPassword(false);
    }
  };

  const initials = (profile?.name || 'U')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="max-w-4xl mx-auto px-6 py-8 space-y-6">
      {/* Member Pass Header */}
      <div className="bg-white rounded-xl border border-[#171614]/12 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-[#171614] text-[#F7F5F0] text-lg font-semibold flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-semibold text-[#171614]">{profile?.name}</h1>
              <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#EDEAE2] text-[#171614]">
                {profile?.role === 'ADMIN' ? 'Admin' : 'Member'}
              </span>
              {profile?.emailVerified && (
                <span className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded bg-[#15803D]/10 text-[#15803D] font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} />
                  Verified
                </span>
              )}
            </div>
            <p className="text-sm text-[#5C5852] flex items-center gap-1.5 mt-1">
              <Mail className="w-4 h-4 text-[#847F77]" strokeWidth={1.5} />
              {profile?.email}
            </p>
            {profile?.createdAt && (
              <p className="text-xs text-[#847F77] mt-1 tabular-nums">
                Member since {new Date(profile.createdAt).toLocaleDateString('en-IN')}
              </p>
            )}
          </div>
        </div>

        <Link
          to="/bookings"
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#171614] hover:bg-[#2C2A26] text-[#F7F5F0] text-sm font-medium rounded-lg transition-colors self-start sm:self-center"
        >
          <Ticket className="w-4 h-4" strokeWidth={1.5} />
          View my bookings
        </Link>
      </div>

      {/* Account Booking Summary */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-xl border border-[#171614]/12">
          <span className="text-xs text-[#5C5852]">Total bookings</span>
          <p className="text-2xl font-semibold text-[#171614] tabular-nums mt-1">
            {stats.totalBookings}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#171614]/12">
          <span className="text-xs text-[#5C5852]">Active tickets</span>
          <p className="text-2xl font-semibold text-[#C84323] tabular-nums mt-1">
            {stats.activeTickets}
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-[#171614]/12">
          <span className="text-xs text-[#5C5852]">Total spent</span>
          <p className="text-2xl font-semibold text-[#171614] tabular-nums mt-1">
            ₹{stats.totalSpent.toLocaleString('en-IN')}
          </p>
        </div>
      </div>

      {banner && (
        <div
          className={`p-3 rounded-lg border text-sm flex items-center gap-2 ${
            banner.type === 'success'
              ? 'bg-[#15803D]/10 border-[#15803D]/25 text-[#14532D]'
              : 'bg-[#B42318]/10 border-[#B42318]/25 text-[#7A271A]'
          }`}
        >
          {banner.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />}
          <span>{banner.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Edit Name */}
        <form
          onSubmit={handleSaveName}
          className="bg-white p-6 rounded-xl border border-[#171614]/12 space-y-4 h-fit"
        >
          <h2 className="text-base font-semibold text-[#171614]">Personal details</h2>
          <div>
            <label htmlFor="profile-name" className="block text-xs font-medium text-[#5C5852] mb-1">
              Full name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C5852] mb-1">Email</label>
            <input
              type="email"
              disabled
              value={profile?.email || ''}
              className={`${inputClass} opacity-60 cursor-not-allowed`}
            />
          </div>
          <button
            type="submit"
            disabled={savingName}
            className="px-4 py-2 bg-[#C84323] hover:bg-[#AD3619] text-white text-sm font-medium rounded-lg transition-colors disabled:opacity-60"
          >
            {savingName ? 'Saving...' : 'Save changes'}
          </button>
        </form>

        {/* Change Password */}
        <form
          onSubmit={handleChangePassword}
          className="bg-white p-6 rounded-xl border border-[#171614]/12 space-y-4 h-fit"
        >
          <h2 className="text-base font-semibold text-[#171614]">Change password</h2>
          <div>
            <label
              htmlFor="current-password"
              className="block text-xs font-medium text-[#5C5852] mb-1"
            >
              Current password
            </label>
            <div className="relative">
              <input
                id="current-password"
                type={showCurrent ? 'text' : 'password'}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className={`${inputClass} pr-10`}
              />
              <button
                type="button"
                onClick={() => setShowCurrent((s) => !s)}
                aria-label={showCurrent ? 'Hide current password' : 'Show current password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#847F77] hover:text-[#171614]"
              >
                {showCurrent ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>
          <div>
            <label
              htmlFor="new-password-profile"
              className="block text-xs font-medium text-[#5C5852] mb-1"
            >
              New password
            </label>
            <div className="relative">
              <input
                id="new-password-profile"
                type={showNew ? 'text' : 'password'}
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className={`${inputClass} pr-10`}
                placeholder="At least 6 characters"
              />
              <button
                type="button"
                onClick={() => setShowNew((s) => !s)}
                aria-label={showNew ? 'Hide new password' : 'Show new password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#847F77] hover:text-[#171614]"
              >
                {showNew ? (
                  <EyeOff className="w-4 h-4" strokeWidth={1.5} />
                ) : (
                  <Eye className="w-4 h-4" strokeWidth={1.5} />
                )}
              </button>
            </div>
          </div>
          <button
            type="submit"
            disabled={savingPassword}
            className="px-4 py-2 bg-[#171614] hover:bg-[#2C2A26] text-[#F7F5F0] text-sm font-medium rounded-lg transition-colors disabled:opacity-60"
          >
            {savingPassword ? 'Updating...' : 'Update password'}
          </button>
        </form>
      </div>
    </div>
  );
}
