import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart,
  Bar,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowRight, BarChart3, ClipboardList, Eye, FlaskConical } from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { api } from '../services/api';
import type { DashboardAnalytics } from '../types';

const PIE_COLORS = ['#dc2626', '#ea580c', '#d97706', '#2563eb', '#16a34a'];

export function DashboardPage() {
  const [data, setData] = useState<DashboardAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getDashboardAnalytics()
      .then((res) => {
        if (active) {
          setData(res);
          setError(null);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : 'Failed to load dashboard data.');
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const kpis = data?.kpis;
  const hasEvalData = (kpis?.completedEvaluations ?? 0) > 0;
  const hasSatisfactionData = (data?.satisfactionDistribution.length ?? 0) > 0;
  const hasActivityData = (data?.weeklyActivity.length ?? 0) > 0;
  const hasAccessibilityData = (data?.accessibilityHistory.length ?? 0) > 0;

  return (
    <AppShell title="Dashboard">
      <div className="space-y-8">
        {/* Quick Action Strip */}
        <section aria-label="Quick Actions" className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {data?.scope === 'lab' ? 'Lab-wide live SQLite metrics' : 'Your personal usability lab metrics'}
            </p>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              HCI Evaluation Overview
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/lab"
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
            >
              <FlaskConical className="w-3.5 h-3.5" />
              <span>Start New Test</span>
            </Link>
            <Link
              to="/evaluate"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <ClipboardList className="w-3.5 h-3.5" />
              <span>Evaluate Interface</span>
            </Link>
            <Link
              to="/accessibility"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>Accessibility Checker</span>
            </Link>
            <Link
              to="/reports"
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <BarChart3 className="w-3.5 h-3.5" />
              <span>View Reports</span>
            </Link>
          </div>
        </section>

        {error && (
          <div role="alert" className="rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/50 p-4 text-sm text-rose-800 dark:text-rose-200">
            {error}
          </div>
        )}

        {/* KPI Cards */}
        <section aria-label="Key Metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-28 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 animate-pulse"
              />
            ))
          ) : (
            <>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Usability Tests</p>
                <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {kpis?.totalTests ?? 0}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Recorded lab tasks</p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Completed Evaluations</p>
                <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {kpis?.completedEvaluations ?? 0}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">8-category rubrics</p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Avg. Usability Score</p>
                <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {kpis?.avgUsabilityScore !== null && kpis?.avgUsabilityScore !== undefined
                    ? `${kpis.avgUsabilityScore}%`
                    : '—'}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  SUS Avg: {kpis?.avgSusScore !== null && kpis?.avgSusScore !== undefined ? `${kpis.avgSusScore}/100` : '—'}
                </p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Accessibility Score</p>
                <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {kpis?.avgAccessibilityScore !== null && kpis?.avgAccessibilityScore !== undefined
                    ? `${kpis.avgAccessibilityScore}%`
                    : '—'}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{kpis?.auditCount ?? 0} audits saved</p>
              </div>

              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">User Satisfaction</p>
                <p className="mt-2 font-mono text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                  {kpis?.avgSatisfactionScore !== null && kpis?.avgSatisfactionScore !== undefined
                    ? `${kpis.avgSatisfactionScore} / 5`
                    : '—'}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Mean 1–5 rating</p>
              </div>
            </>
          )}
        </section>

        {/* Charts Grid */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Chart 1: Usability Score Overview */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Usability Score Overview (1–5 Scale)
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Average score across the 8 project-defined evaluation categories
            </p>
            {hasEvalData ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.categoryAverages}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                    <XAxis dataKey="category" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={55} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="score" fill="#1d4ed8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center px-4">
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                  No usability evaluations recorded yet.
                </p>
                <Link
                  to="/evaluate"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <span>Submit First Evaluation</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* Chart 2: User Satisfaction Distribution */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              User Satisfaction Distribution
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Breakdown of 1–5 star ratings from participant feedback
            </p>
            {hasSatisfactionData ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data?.satisfactionDistribution.map((d) => ({
                        name: `${d.rating} Star`,
                        value: d.count,
                        rating: d.rating,
                      }))}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={82}
                      label
                    >
                      {data?.satisfactionDistribution.map((entry, idx) => (
                        <Cell key={entry.rating} fill={PIE_COLORS[(entry.rating - 1) % PIE_COLORS.length] || PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center px-4">
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                  No participant satisfaction ratings logged yet.
                </p>
                <Link
                  to="/feedback"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <span>Submit Feedback</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* Chart 3: Weekly Test Activity */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Test Activity Over Time
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Daily completed usability testing lab runs stored in SQLite
            </p>
            {hasActivityData ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data?.weeklyActivity}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                    <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="tests" stroke="#2563eb" strokeWidth={2.5} dot={{ r: 4 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center px-4">
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                  No usability tests recorded yet.
                </p>
                <Link
                  to="/lab"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <span>Run First Lab Test</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>

          {/* Chart 4: Accessibility Evaluation Results */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Accessibility Evaluation Results
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
              Passed vs. failed checks across recent audits
            </p>
            {hasAccessibilityData ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data?.accessibilityHistory}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                    <XAxis dataKey="target_name" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="passed_count" name="Passed" fill="#16a34a" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="failed_count" name="Failed" fill="#dc2626" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-center px-4">
                <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                  No accessibility audits recorded yet.
                </p>
                <Link
                  to="/accessibility"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                >
                  <span>Run Accessibility Check</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Recent Activities */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h3 className="font-display text-base font-bold text-slate-900 dark:text-white mb-4">Recent Activities</h3>
          {data?.recentActivities && data.recentActivities.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Module</th>
                    <th className="py-2.5 pr-4 font-medium">Activity</th>
                    <th className="py-2.5 pr-4 font-medium">Result</th>
                    <th className="py-2.5 font-medium text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.recentActivities.map((act, idx) => (
                    <tr key={`${act.type}-${idx}`} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">{act.type}</td>
                      <td className="py-3 pr-4 text-slate-700 dark:text-slate-300">{act.title}</td>
                      <td className="py-3 pr-4 font-mono text-xs tabular-nums text-blue-700 dark:text-blue-400">
                        {act.detail}
                      </td>
                      <td className="py-3 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {act.created_at}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No recent activity yet. Complete a test in the Usability Lab, submit a SUS survey, or run an
              Accessibility audit to populate your activity log.
            </p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
