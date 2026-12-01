import { useEffect, useState } from 'react';
import {
  Bar,
  BarChart,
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
import { jsPDF } from 'jspdf';
import { Download, FileSpreadsheet } from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type { ReportsAnalytics } from '../types';

const PIE_COLORS = ['#dc2626', '#ea580c', '#d97706', '#2563eb', '#16a34a'];

export function ReportsPage() {
  const { notify } = useToast();
  const [data, setData] = useState<ReportsAnalytics | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getReportsAnalytics()
      .then((res) => setData(res))
      .catch((err) => notify(err instanceof Error ? err.message : 'Failed to load reports.', 'error'))
      .finally(() => setLoading(false));
  }, [notify]);

  const exportCsv = () => {
    if (!data) return;
    const rows: string[][] = [
      ['Metric', 'Value'],
      ['Scope', data.scope],
      ['Total Participants', String(data.summary.totalParticipants)],
      ['Total Usability Tests', String(data.summary.totalTests)],
      ['Completed Tests', String(data.summary.completedTests)],
      ['Average SUS Score', data.summary.avgSusScore !== null ? String(data.summary.avgSusScore) : 'N/A'],
      ['Overall Usability Score (%)', data.summary.overallUsabilityScore !== null ? String(data.summary.overallUsabilityScore) : 'N/A'],
      ['Average Accessibility Score (%)', data.summary.avgAccessibilityScore !== null ? String(data.summary.avgAccessibilityScore) : 'N/A'],
      ['Average User Satisfaction (1-5)', data.summary.avgUserSatisfaction !== null ? String(data.summary.avgUserSatisfaction) : 'N/A'],
      [],
      ['Category Comparison (1-5)', 'Score'],
      ...data.categoryComparison.map((c) => [c.category, String(c.score)]),
      [],
      ['Test Breakdown', 'Runs', 'Avg Time (s)', 'Avg Errors', 'Avg Difficulty'],
      ...data.testBreakdown.map((t) => [
        t.test_name,
        String(t.runs),
        String(t.avg_time),
        String(t.avg_errors),
        String(t.avg_difficulty),
      ]),
    ];

    const csvContent = rows.map((r) => r.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `uxmate-hci-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify('CSV usability report downloaded.', 'success');
  };

  const exportPdf = () => {
    if (!data) return;
    const doc = new jsPDF();
    doc.setFontSize(18);
    doc.text('UXMate - HCI Usability Evaluation Report', 14, 20);
    doc.setFontSize(10);
    doc.text(`Generated: ${new Date().toLocaleString()} | Scope: ${data.scope.toUpperCase()}`, 14, 28);

    let y = 40;
    const summaryLines = [
      `Total Participants: ${data.summary.totalParticipants}`,
      `Completed Usability Tests: ${data.summary.completedTests} / ${data.summary.totalTests}`,
      `Average SUS Score: ${data.summary.avgSusScore ?? 'N/A'} / 100 (${data.summary.susCount} responses)`,
      `Overall Usability Score: ${data.summary.overallUsabilityScore ?? 'N/A'}% (${data.summary.evaluationCount} evaluations)`,
      `Average Accessibility Score: ${data.summary.avgAccessibilityScore ?? 'N/A'}% (${data.summary.auditCount} audits)`,
      `Average User Satisfaction: ${data.summary.avgUserSatisfaction ?? 'N/A'} / 5 (${data.summary.feedbackCount} entries)`,
    ];

    doc.setFontSize(13);
    doc.text('Executive Summary', 14, y);
    y += 8;
    doc.setFontSize(10);
    summaryLines.forEach((line) => {
      doc.text(line, 14, y);
      y += 6;
    });

    y += 6;
    doc.setFontSize(13);
    doc.text('8-Category Usability Averages (1-5 Scale)', 14, y);
    y += 8;
    doc.setFontSize(10);
    data.categoryComparison.forEach((c) => {
      doc.text(`${c.category}: ${c.score}`, 14, y);
      y += 6;
    });

    if (data.testBreakdown.length > 0) {
      y += 6;
      doc.setFontSize(13);
      doc.text('Usability Test Performance Breakdown', 14, y);
      y += 8;
      doc.setFontSize(10);
      data.testBreakdown.forEach((t) => {
        doc.text(
          `${t.test_name}: ${t.runs} runs | Avg ${t.avg_time}s | Avg Errors ${t.avg_errors} | Difficulty ${t.avg_difficulty}/5`,
          14,
          y
        );
        y += 6;
      });
    }

    doc.save(`uxmate-hci-report-${new Date().toISOString().slice(0, 10)}.pdf`);
    notify('PDF usability report downloaded.', 'success');
  };

  return (
    <AppShell title="Reports & Analytics">
      <div className="space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              HCI Evaluation Reports & Exports
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live aggregated metrics computed directly from SQLite tables.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={exportCsv}
              disabled={!data}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50"
            >
              <FileSpreadsheet className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
            <button
              type="button"
              onClick={exportPdf}
              disabled={!data}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-50"
            >
              <Download className="w-4 h-4" />
              <span>Export PDF</span>
            </button>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
          {loading ? (
            Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-24 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 animate-pulse" />
            ))
          ) : (
            <>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Participants</p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums">{data?.summary.totalParticipants ?? 0}</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Completed Tests</p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums">{data?.summary.completedTests ?? 0}</p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Average SUS</p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
                  {data?.summary.avgSusScore !== null && data?.summary.avgSusScore !== undefined
                    ? data.summary.avgSusScore
                    : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Usability Score</p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
                  {data?.summary.overallUsabilityScore !== null && data?.summary.overallUsabilityScore !== undefined
                    ? `${data.summary.overallUsabilityScore}%`
                    : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Accessibility Avg</p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
                  {data?.summary.avgAccessibilityScore !== null && data?.summary.avgAccessibilityScore !== undefined
                    ? `${data.summary.avgAccessibilityScore}%`
                    : '—'}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                <p className="text-xs text-slate-500 dark:text-slate-400">Satisfaction</p>
                <p className="mt-1 font-mono text-2xl font-bold tabular-nums">
                  {data?.summary.avgUserSatisfaction !== null && data?.summary.avgUserSatisfaction !== undefined
                    ? `${data.summary.avgUserSatisfaction}/5`
                    : '—'}
                </p>
              </div>
            </>
          )}
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h3 className="font-display text-base font-bold mb-4">Category Comparison (Bar Chart)</h3>
            {data && data.summary.evaluationCount > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.categoryComparison}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                    <XAxis dataKey="category" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={55} />
                    <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="score" fill="#1d4ed8" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="h-64 flex items-center justify-center text-sm text-slate-500">No evaluation records yet.</p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h3 className="font-display text-base font-bold mb-4">SUS Score Trend (Line Chart)</h3>
            {data && data.susTrend.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={data.susTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                    <XAxis dataKey="id" tick={{ fontSize: 11 }} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="sus_score" name="SUS Score" stroke="#2563eb" strokeWidth={2.5} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="h-64 flex items-center justify-center text-sm text-slate-500">No SUS submissions yet.</p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h3 className="font-display text-base font-bold mb-4">User Satisfaction (Pie Chart)</h3>
            {data && data.satisfactionPie.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.satisfactionPie.map((s) => ({ name: `${s.rating} Star`, value: s.count, rating: s.rating }))}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      label
                    >
                      {data.satisfactionPie.map((entry, idx) => (
                        <Cell key={entry.rating} fill={PIE_COLORS[(entry.rating - 1) % PIE_COLORS.length] || PIE_COLORS[idx % PIE_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="h-64 flex items-center justify-center text-sm text-slate-500">No feedback ratings yet.</p>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
            <h3 className="font-display text-base font-bold mb-4">Most Common Usability Problems</h3>
            {data && data.commonProblems.length > 0 ? (
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.commonProblems}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                    <XAxis dataKey="category" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" name="Reports" fill="#d97706" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <p className="h-64 flex items-center justify-center text-sm text-slate-500">No usability issues reported yet.</p>
            )}
          </div>
        </div>

        {/* Test Performance Breakdown Table */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <h3 className="font-display text-base font-bold mb-4">Usability Test Performance Breakdown</h3>
          {data && data.testBreakdown.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Test Name</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Runs</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Avg Time (s)</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Avg Errors</th>
                    <th className="py-2.5 font-medium text-right">Avg Difficulty</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {data.testBreakdown.map((t) => (
                    <tr key={t.test_name}>
                      <td className="py-3 pr-4 font-medium">{t.test_name}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">{t.runs}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">{t.avg_time}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">{t.avg_errors}</td>
                      <td className="py-3 text-right font-mono tabular-nums">{t.avg_difficulty}/5</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">No usability test runs recorded yet.</p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
