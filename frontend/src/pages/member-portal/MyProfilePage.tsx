import React, { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { memberPortalApi, authApi } from '../../api/api';
import { Button } from '../../components/ui/Button';
import { useToast } from '../../components/ui/Toast';
import { User, Lock, ShieldCheck, Mail, Phone, Calendar, CreditCard, Building2 } from 'lucide-react';

export const MyProfilePage: React.FC = () => {
  const { showToast } = useToast();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const { data: card, isLoading } = useQuery({
    queryKey: ['member-card'],
    queryFn: () => memberPortalApi.getMyCard(),
  });

  const passwordMutation = useMutation({
    mutationFn: () => authApi.changePassword(currentPassword, newPassword),
    onSuccess: () => {
      showToast('Password updated successfully!');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
    },
    onError: (err: any) => {
      showToast(err.response?.data?.message || 'Password change failed. Verify current password.', 'error');
    },
  });

  const handlePasswordSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }
    if (newPassword.length < 6) {
      showToast('Password must be at least 6 characters', 'error');
      return;
    }
    passwordMutation.mutate();
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight">
          My Member Profile & Security
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
          Review institutional identity details, validity dates, and manage account credentials
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Profile / Digital Card Preview */}
        <div className="lg:col-span-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6">
          <div className="flex items-center space-x-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="rounded-xl bg-emerald-100 dark:bg-emerald-950/60 p-2 text-emerald-600 dark:text-emerald-400">
              <User className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Membership Credentials</h3>
              <p className="text-xs text-slate-500">Official institutional record</p>
            </div>
          </div>

          {card && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">Full Name</span>
                  <p className="font-bold text-slate-900 dark:text-slate-100 text-sm mt-0.5">{card.fullName}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">Member Code</span>
                  <p className="font-mono font-bold text-slate-900 dark:text-slate-100 text-sm mt-0.5">{card.memberCode}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">Email Address</span>
                  <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">{card.email}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">Membership Tier</span>
                  <p className="font-semibold text-emerald-600 dark:text-emerald-400 mt-0.5">{card.membershipType}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">Department</span>
                  <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{card.department || 'General'}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/40">
                  <span className="text-slate-400 font-bold uppercase text-[10px]">Valid Until</span>
                  <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{new Date(card.validUntil).toLocaleDateString()}</p>
                </div>
              </div>

              {card.qrCodeBase64 && (
                <div className="flex items-center justify-between p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800">
                  <div>
                    <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100">Personal Patron QR Code</h5>
                    <p className="text-[11px] text-slate-500">Scan at self-service kiosks and circulation desks</p>
                  </div>
                  <img src={card.qrCodeBase64} alt="Patron QR" className="h-16 w-16 rounded-xl bg-white p-1" />
                </div>
              )}
            </div>
          )}
        </div>

        {/* Change Password Card */}
        <div className="lg:col-span-6 rounded-3xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-sm space-y-6">
          <div className="flex items-center space-x-3 pb-4 border-b border-slate-100 dark:border-slate-800">
            <div className="rounded-xl bg-slate-100 dark:bg-slate-800 p-2 text-slate-600 dark:text-slate-400">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">Update Portal Password</h3>
              <p className="text-xs text-slate-500">Secure your self-service account</p>
            </div>
          </div>

          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Current Password *
              </label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                New Password *
              </label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-1">
                Confirm New Password *
              </label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
            </div>

            <div className="pt-2">
              <Button type="submit" variant="primary" isLoading={passwordMutation.isPending}>
                Update Password
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
