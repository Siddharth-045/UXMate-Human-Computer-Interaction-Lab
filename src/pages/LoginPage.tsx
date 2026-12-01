import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Lock, ShieldCheck } from 'lucide-react';
import { PublicHeader } from '../layouts/PublicHeader';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export function LoginPage() {
  const { login, claimAdmin, adminStatus } = useAuth();
  const { notify } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  // First-Run Admin Claim state (auto-expanded when no admin exists yet)
  const [showAdminClaim, setShowAdminClaim] = useState(false);
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [claimLoading, setClaimLoading] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);

  useEffect(() => {
    if (adminStatus && !adminStatus.hasAdmin) {
      setShowAdminClaim(true);
    }
  }, [adminStatus]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!email.trim() || !password) {
      setError('Please enter both your email address and password.');
      return;
    }
    setLoading(true);
    try {
      const user = await login(email.trim(), password);
      notify(`Welcome back, ${user.name}.`, 'success');
      navigate(user.role === 'admin' ? '/admin' : '/dashboard');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setClaimError(null);
    if (!adminEmail.trim() || !adminPassword) {
      setClaimError('Email and password are required.');
      return;
    }
    setClaimLoading(true);
    try {
      const user = await claimAdmin({
        name: adminName.trim() || 'Lab Administrator',
        email: adminEmail.trim(),
        password: adminPassword,
        passcode: adminPasscode || undefined,
      });
      notify(`Administrator access enabled for ${user.name}.`, 'success');
      navigate('/admin');
    } catch (err) {
      setClaimError(err instanceof Error ? err.message : 'Unable to claim administrator access.');
    } finally {
      setClaimLoading(false);
    }
  };

  const canClaimAdmin = !adminStatus?.hasAdmin || adminStatus?.envPasscodeConfigured;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <PublicHeader />

      <main className="flex-1 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md space-y-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8">
            <div className="mb-6">
              <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Sign in to UXMate</h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                Access your usability lab tests, SUS surveys, and evaluation reports.
              </p>
            </div>

            {error && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/50 p-3 text-sm text-rose-800 dark:text-rose-200"
              >
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label htmlFor="login-email" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                  Email address
                </label>
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="researcher@university.edu"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="login-password" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                  Password
                </label>
                <input
                  id="login-password"
                  type="password"
                  autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-blue-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 transition-colors"
              >
                <Lock className="w-4 h-4" />
                <span>{loading ? 'Signing in...' : 'Sign In'}</span>
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">
              New participant?{' '}
              <Link to="/register" className="font-semibold text-blue-700 dark:text-blue-400 hover:underline">
                Create an account
              </Link>
            </p>
          </div>

          {canClaimAdmin && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <button
                type="button"
                onClick={() => setShowAdminClaim((v) => !v)}
                className="flex w-full items-center justify-between text-left"
              >
                <div className="flex items-center gap-2.5">
                  <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                  <span className="text-sm font-semibold text-slate-900 dark:text-white">
                    {adminStatus?.hasAdmin ? 'Administrator Elevation' : 'First-Run Admin Setup'}
                  </span>
                </div>
                <span className="text-xs font-medium text-blue-700 dark:text-blue-400">
                  {showAdminClaim ? 'Hide' : 'Configure'}
                </span>
              </button>

              {showAdminClaim && (
                <form onSubmit={handleAdminClaim} className="mt-4 pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {adminStatus?.envPasscodeConfigured
                      ? 'Enter your account credentials and the server ADMIN_PASSCODE to grant administrator access.'
                      : 'No administrator account exists yet. Create the initial lab administrator account once; this setup locks automatically afterward.'}
                  </p>

                  {claimError && (
                    <div role="alert" className="rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 p-2.5 text-xs text-rose-800 dark:text-rose-200">
                      {claimError}
                    </div>
                  )}

                  {!adminStatus?.hasAdmin && (
                    <div>
                      <label htmlFor="admin-name" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Administrator Name
                      </label>
                      <input
                        id="admin-name"
                        type="text"
                        required
                        value={adminName}
                        onChange={(e) => setAdminName(e.target.value)}
                        placeholder="Dr. A. Researcher"
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                      />
                    </div>
                  )}

                  <div>
                    <label htmlFor="admin-email" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Administrator Email
                    </label>
                    <input
                      id="admin-email"
                      type="email"
                      required
                      value={adminEmail}
                      onChange={(e) => setAdminEmail(e.target.value)}
                      placeholder="admin@uxmate.edu"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>

                  <div>
                    <label htmlFor="admin-password" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                      Password (min. 8 chars, letters + numbers)
                    </label>
                    <input
                      id="admin-password"
                      type="password"
                      required
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    />
                  </div>

                  {adminStatus?.envPasscodeConfigured && (
                    <div>
                      <label htmlFor="admin-passcode" className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                        Server Admin Passcode
                      </label>
                      <input
                        id="admin-passcode"
                        type="password"
                        required
                        value={adminPasscode}
                        onChange={(e) => setAdminPasscode(e.target.value)}
                        className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                      />
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={claimLoading}
                    className="w-full rounded-lg bg-slate-900 dark:bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800 dark:hover:bg-blue-800 disabled:opacity-60 transition-colors"
                  >
                    {claimLoading ? 'Configuring...' : 'Claim Administrator Role'}
                  </button>
                </form>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
