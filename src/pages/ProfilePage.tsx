import React, { useEffect, useState } from 'react';
import { AppShell } from '../layouts/AppShell';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';

export function ProfilePage() {
  const { user, updateUserLocal } = useAuth();
  const { theme, setTheme } = useTheme();
  const { notify } = useToast();

  const [name, setName] = useState(user?.name ?? '');
  const [saving, setSaving] = useState(false);
  const [stats, setStats] = useState<{
    testCount: number;
    evalCount: number;
    susCount: number;
    feedbackCount: number;
    auditCount: number;
  } | null>(null);

  useEffect(() => {
    api
      .getProfile()
      .then((res) => {
        setStats(res.stats);
        setName(res.user.name);
      })
      .catch(() => {
        // Ignore transient profile load error
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      notify('Name must be at least 2 characters.', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await api.updateProfile(name.trim());
      updateUserLocal(res.user);
      notify('Profile updated.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Unable to update profile.', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppShell title="User Profile">
      <div className="max-w-3xl space-y-6">
        <form
          onSubmit={handleSave}
          className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5"
        >
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">Account Settings</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">Manage your lab profile and display preferences.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="prof-name" className="block text-sm font-medium mb-1.5">
                Full Name
              </label>
              <input
                id="prof-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="prof-email" className="block text-sm font-medium mb-1.5">
                Email Address
              </label>
              <input
                id="prof-email"
                type="email"
                readOnly
                value={user?.email ?? ''}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <p className="text-sm font-medium mb-1.5">Assigned Role</p>
              <p className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3.5 py-2 text-sm capitalize">
                {user?.role}
              </p>
            </div>

            <div>
              <p className="text-sm font-medium mb-1.5">Interface Theme Preference</p>
              <div className="flex gap-2 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`flex-1 rounded-md py-1.5 text-xs font-semibold ${
                    theme === 'light' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Light Mode
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`flex-1 rounded-md py-1.5 text-xs font-semibold ${
                    theme === 'dark' ? 'bg-slate-900 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Dark Mode
                </button>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Profile'}
          </button>
        </form>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h3 className="font-display text-base font-bold mb-4">Your Contribution Summary</h3>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 text-sm">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Lab Tests</p>
              <p className="font-mono text-xl font-bold tabular-nums">{stats?.testCount ?? 0}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Evaluations</p>
              <p className="font-mono text-xl font-bold tabular-nums">{stats?.evalCount ?? 0}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">SUS Surveys</p>
              <p className="font-mono text-xl font-bold tabular-nums">{stats?.susCount ?? 0}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">A11y Audits</p>
              <p className="font-mono text-xl font-bold tabular-nums">{stats?.auditCount ?? 0}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Feedback</p>
              <p className="font-mono text-xl font-bold tabular-nums">{stats?.feedbackCount ?? 0}</p>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
