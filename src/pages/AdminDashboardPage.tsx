import { useEffect, useState } from 'react';
import { ShieldAlert, Trash2 } from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type {
  EvaluationRecord,
  FeedbackRecord,
  SelfEvalSessionRecord,
  SusRecord,
  UsabilityTestRecord,
  User,
} from '../types';

type AdminTab = 'users' | 'tests' | 'evaluations' | 'sus' | 'feedback';

export function AdminDashboardPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [tab, setTab] = useState<AdminTab>('users');
  const [overview, setOverview] = useState<{
    usersCount: number;
    testsCount: number;
    evalsCount: number;
    susCount: number;
    openFeedbackCount: number;
    selfEvalCount: number;
  } | null>(null);
  const [users, setUsers] = useState<Array<User & { test_count: number; eval_count: number; sus_count: number }>>([]);
  const [tests, setTests] = useState<UsabilityTestRecord[]>([]);
  const [evaluations, setEvaluations] = useState<EvaluationRecord[]>([]);
  const [susList, setSusList] = useState<SusRecord[]>([]);
  const [selfEvalList, setSelfEvalList] = useState<SelfEvalSessionRecord[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackRecord[]>([]);

  const loadAll = async () => {
    if (user?.role !== 'admin') return;
    try {
      const [ov, usr, tst, evl, sus, sev, fb] = await Promise.all([
        api.getAdminOverview(),
        api.getAdminUsers(),
        api.getTests('all'),
        api.getEvaluations('all'),
        api.getSusResults('all'),
        api.getSelfEvalSessions(),
        api.getFeedback(),
      ]);
      setOverview(ov);
      setUsers(usr);
      setTests(tst);
      setEvaluations(evl);
      setSusList(sus);
      setSelfEvalList(sev);
      setFeedbackList(fb);
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to load admin records.', 'error');
    }
  };

  useEffect(() => {
    void loadAll();
  }, [user]);

  if (user?.role !== 'admin') {
    return (
      <AppShell title="Admin Dashboard">
        <div className="max-w-lg rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/30 p-6 flex items-start gap-3">
          <ShieldAlert className="w-5 h-5 text-rose-700 dark:text-rose-400 shrink-0 mt-0.5" />
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">Administrator Access Required</h2>
            <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
              Your current role is <strong className="capitalize">{user?.role}</strong>. Only administrator accounts can
              view system-wide user rosters and moderate feedback.
            </p>
          </div>
        </div>
      </AppShell>
    );
  }

  const updateStatus = async (id: number, status: 'open' | 'in_review' | 'resolved') => {
    try {
      await api.updateFeedbackStatus(id, status);
      notify(`Feedback #${id} updated to ${status}.`, 'success');
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Update failed.', 'error');
    }
  };

  const removeFeedback = async (id: number) => {
    try {
      await api.deleteFeedback(id);
      notify(`Feedback #${id} deleted.`, 'info');
      await loadAll();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Delete failed.', 'error');
    }
  };

  return (
    <AppShell title="Admin Dashboard">
      <div className="space-y-8">
        {/* Admin KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <p className="text-xs text-slate-500">Registered Users</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums">{overview?.usersCount ?? 0}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <p className="text-xs text-slate-500">Lab Tests</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums">{overview?.testsCount ?? 0}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <p className="text-xs text-slate-500">Evaluations</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums">{overview?.evalsCount ?? 0}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <p className="text-xs text-slate-500">SUS Surveys</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums">{overview?.susCount ?? 0}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <p className="text-xs text-slate-500">UXMate Self-Evals</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums">{overview?.selfEvalCount ?? 0}</p>
          </div>
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
            <p className="text-xs text-slate-500">Open Feedback</p>
            <p className="mt-1 font-mono text-2xl font-bold tabular-nums">{overview?.openFeedbackCount ?? 0}</p>
          </div>
        </div>

        {/* Segmented Admin Tabs */}
        <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-200/70 dark:bg-slate-800 w-fit">
          {(
            [
              ['users', 'Registered Users'],
              ['tests', 'Usability Tests'],
              ['evaluations', 'Evaluations'],
              ['sus', 'SUS & Self-Eval'],
              ['feedback', 'Feedback Moderation'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`px-3.5 py-2 rounded-md text-xs font-semibold transition-colors ${
                tab === key
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Tab Panels */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          {tab === 'users' && (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                    <th className="py-2.5 pr-4 font-medium">Name</th>
                    <th className="py-2.5 pr-4 font-medium">Email</th>
                    <th className="py-2.5 pr-4 font-medium">Role</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Tests</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Evals</th>
                    <th className="py-2.5 font-medium text-right">SUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-4 font-medium">{u.name}</td>
                      <td className="py-3 pr-4 text-slate-600 dark:text-slate-400">{u.email}</td>
                      <td className="py-3 pr-4 capitalize">{u.role}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">{u.test_count}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">{u.eval_count}</td>
                      <td className="py-3 text-right font-mono tabular-nums">{u.sus_count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'tests' && (
            <div className="overflow-x-auto">
              {tests.length > 0 ? (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                      <th className="py-2.5 pr-4 font-medium">Participant</th>
                      <th className="py-2.5 pr-4 font-medium">Test</th>
                      <th className="py-2.5 pr-4 font-medium">Status</th>
                      <th className="py-2.5 pr-4 font-medium text-right">Time (s)</th>
                      <th className="py-2.5 font-medium text-right">Errors</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {tests.map((t) => (
                      <tr key={t.id}>
                        <td className="py-3 pr-4 font-medium">{t.user_name}</td>
                        <td className="py-3 pr-4">{t.test_name}</td>
                        <td className="py-3 pr-4 capitalize">{t.task_status}</td>
                        <td className="py-3 pr-4 text-right font-mono tabular-nums">{t.completion_time}</td>
                        <td className="py-3 text-right font-mono tabular-nums">{t.error_count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-sm text-slate-500">No usability test runs recorded yet.</p>
              )}
            </div>
          )}

          {tab === 'evaluations' && (
            <div className="overflow-x-auto">
              {evaluations.length > 0 ? (
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                      <th className="py-2.5 pr-4 font-medium">Evaluator</th>
                      <th className="py-2.5 pr-4 font-medium">Target</th>
                      <th className="py-2.5 pr-4 font-medium text-right">Overall</th>
                      <th className="py-2.5 font-medium">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {evaluations.map((ev) => (
                      <tr key={ev.id}>
                        <td className="py-3 pr-4 font-medium">{ev.user_name}</td>
                        <td className="py-3 pr-4">{ev.target_name}</td>
                        <td className="py-3 pr-4 text-right font-mono font-semibold tabular-nums">{ev.overall_score}%</td>
                        <td className="py-3 text-slate-600 dark:text-slate-400 truncate max-w-xs">{ev.feedback || '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <p className="text-sm text-slate-500">No usability evaluations recorded yet.</p>
              )}
            </div>
          )}

          {tab === 'sus' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-display text-sm font-bold mb-3">UXMate Self-Evaluation Sessions</h3>
                {selfEvalList.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                          <th className="py-2 pr-4">Participant</th>
                          <th className="py-2 pr-4 text-right">Tasks</th>
                          <th className="py-2 pr-4 text-right">Time (s)</th>
                          <th className="py-2 pr-4 text-right">Errors</th>
                          <th className="py-2 text-right">SUS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {selfEvalList.map((s) => (
                          <tr key={s.id}>
                            <td className="py-2.5 pr-4 font-medium">{s.participant_label}</td>
                            <td className="py-2.5 pr-4 text-right font-mono tabular-nums">{s.tasks_completed}/3</td>
                            <td className="py-2.5 pr-4 text-right font-mono tabular-nums">{s.total_time_sec}</td>
                            <td className="py-2.5 pr-4 text-right font-mono tabular-nums">{s.total_errors}</td>
                            <td className="py-2.5 text-right font-mono font-semibold tabular-nums">{s.sus_score}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No UXMate self-evaluation sessions yet.</p>
                )}
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className="font-display text-sm font-bold mb-3">All SUS Responses</h3>
                {susList.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500">
                          <th className="py-2 pr-4">Participant</th>
                          <th className="py-2 pr-4">Target</th>
                          <th className="py-2 text-right">SUS Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                        {susList.map((s) => (
                          <tr key={s.id}>
                            <td className="py-2.5 pr-4 font-medium">{s.user_name}</td>
                            <td className="py-2.5 pr-4">{s.target_name}</td>
                            <td className="py-2.5 text-right font-mono font-semibold tabular-nums">{s.sus_score}/100</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <p className="text-sm text-slate-500">No SUS responses recorded yet.</p>
                )}
              </div>
            </div>
          )}

          {tab === 'feedback' && (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {feedbackList.length > 0 ? (
                feedbackList.map((fb) => (
                  <div key={fb.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <p className="text-xs text-slate-500">
                        <strong className="text-slate-900 dark:text-white">{fb.category}</strong> · Rating {fb.rating}/5 ·{' '}
                        {fb.user_name}
                      </p>
                      <p className="text-sm text-slate-800 dark:text-slate-200">{fb.message}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        aria-label={`Status for feedback ${fb.id}`}
                        value={fb.status}
                        onChange={(e) =>
                          updateStatus(fb.id, e.target.value as 'open' | 'in_review' | 'resolved')
                        }
                        className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                      >
                        <option value="open">Open</option>
                        <option value="in_review">In Review</option>
                        <option value="resolved">Resolved</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => removeFeedback(fb.id)}
                        className="inline-flex items-center gap-1 rounded border border-rose-200 dark:border-rose-900 px-2.5 py-1.5 text-xs text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-sm text-slate-500">No feedback items to moderate.</p>
              )}
            </div>
          )}
        </section>
      </div>
    </AppShell>
  );
}
