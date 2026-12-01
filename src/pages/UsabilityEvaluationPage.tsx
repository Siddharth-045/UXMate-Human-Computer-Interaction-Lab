import React, { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { AlertCircle, CheckCircle2, ClipboardList, Info } from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type { EvaluationRecord } from '../types';

const CATEGORIES = [
  { key: 'learnability', label: 'Learnability', desc: 'How easily a new user can accomplish basic tasks on first encounter.' },
  { key: 'efficiency', label: 'Efficiency', desc: 'How quickly tasks are completed once the interface is learned.' },
  { key: 'memorability', label: 'Memorability', desc: 'How easily proficiency returns after a period of not using the interface.' },
  { key: 'error_prevention', label: 'Error Prevention', desc: 'How well the interface prevents mistakes and helps users recover.' },
  { key: 'satisfaction', label: 'User Satisfaction', desc: 'How pleasant and comfortable the overall interaction feels.' },
  { key: 'navigation', label: 'Navigation', desc: 'Clarity of menus, page structure, and wayfinding cues.' },
  { key: 'consistency', label: 'Visual Consistency', desc: 'Uniformity of typography, controls, spacing, and terminology.' },
  { key: 'accessibility', label: 'Accessibility', desc: 'Readability, contrast, keyboard usability, and descriptive labels.' },
] as const;

type CategoryKey = (typeof CATEGORIES)[number]['key'];

function getClassification(score: number): string {
  if (score >= 90) return 'Excellent';
  if (score >= 75) return 'Very Good';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Needs Improvement';
  return 'Poor';
}

export function UsabilityEvaluationPage() {
  const { notify } = useToast();
  const [targetName, setTargetName] = useState('Sample Interface v1');
  const [ratings, setRatings] = useState<Record<CategoryKey, number>>({
    learnability: 4,
    efficiency: 4,
    memorability: 4,
    error_prevention: 4,
    satisfaction: 4,
    navigation: 4,
    consistency: 4,
    accessibility: 4,
  });
  const [feedback, setFeedback] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [latestResult, setLatestResult] = useState<{ evaluation: EvaluationRecord; classification: string } | null>(null);
  const [history, setHistory] = useState<EvaluationRecord[]>([]);

  const loadHistory = async () => {
    try {
      const rows = await api.getEvaluations();
      setHistory(rows);
    } catch {
      // Ignore initial empty error
    }
  };

  useEffect(() => {
    void loadHistory();
  }, []);

  const currentSum = Object.values(ratings).reduce((a, b) => a + b, 0);
  const liveScore = Math.round((currentSum / 40) * 100 * 10) / 10;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!targetName.trim()) {
      setError('Please enter the name of the interface being evaluated.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.submitEvaluation({
        target_name: targetName.trim(),
        ...ratings,
        feedback: feedback.trim(),
      });
      setLatestResult(res);
      setFeedback('');
      notify(`Evaluation saved: ${res.evaluation.overall_score}% (${res.classification})`, 'success');
      await loadHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save evaluation.');
    } finally {
      setSubmitting(false);
    }
  };

  const improvementSuggestions = latestResult
    ? CATEGORIES.filter((c) => latestResult.evaluation[c.key] <= 3).map(
        (c) => `${c.label} scored ${latestResult.evaluation[c.key]}/5 — review ${c.desc.toLowerCase()}`
      )
    : [];

  return (
    <AppShell title="Usability Evaluation">
      <div className="space-y-8">
        {/* Clarification Notice */}
        <div className="rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/30 p-4 flex items-start gap-3 text-sm text-blue-900 dark:text-blue-100">
          <Info className="w-4 h-4 mt-0.5 shrink-0 text-blue-700 dark:text-blue-400" />
          <div>
            <strong>Scale Notice:</strong> Overall Usability Score = (Sum of 8 category ratings / 40) × 100. This is a{' '}
            <strong>project-defined evaluation scale</strong> for structured rubric scoring, distinct from the
            standardized System Usability Scale (SUS).
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Evaluation Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  8-Category Usability Rubric
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">Rate each dimension from 1 (Poor) to 5 (Excellent).</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500 dark:text-slate-400">Live Score Preview</p>
                <p className="font-mono text-xl font-bold tabular-nums text-blue-700 dark:text-blue-400">
                  {liveScore}% · {getClassification(liveScore)}
                </p>
              </div>
            </div>

            {error && (
              <div role="alert" className="flex items-center gap-2 rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 p-3 text-sm text-rose-800 dark:text-rose-200">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label htmlFor="eval-target" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                Evaluated Interface Name
              </label>
              <input
                id="eval-target"
                type="text"
                required
                value={targetName}
                onChange={(e) => setTargetName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="space-y-4">
              {CATEGORIES.map((cat) => (
                <div
                  key={cat.key}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-slate-200 dark:border-slate-800 p-4"
                >
                  <div className="max-w-md">
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{cat.label}</p>
                    <p className="text-xs text-slate-500 dark:text-slate-400">{cat.desc}</p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0" role="radiogroup" aria-label={cat.label}>
                    {[1, 2, 3, 4, 5].map((score) => (
                      <button
                        key={score}
                        type="button"
                        onClick={() => setRatings((prev) => ({ ...prev, [cat.key]: score }))}
                        aria-pressed={ratings[cat.key] === score}
                        className={`w-9 h-9 rounded-lg font-mono text-xs font-semibold border transition-colors ${
                          ratings[cat.key] === score
                            ? 'bg-blue-700 border-blue-700 text-white'
                            : 'bg-slate-50 dark:bg-slate-950 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {score}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div>
              <label htmlFor="eval-feedback" className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1.5">
                Written Evaluator Observations (Optional)
              </label>
              <textarea
                id="eval-feedback"
                rows={3}
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder="Summarize interface strengths, friction points, or recommended redesigns..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Calculating & Saving...' : 'Submit Evaluation'}
            </button>
          </form>

          {/* Immediate Result Panel */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-4">
                Evaluation Breakdown
              </h3>
              {latestResult ? (
                <div className="space-y-5">
                  <div className="flex items-baseline justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Overall Usability Score</p>
                      <p className="font-mono text-3xl font-bold tabular-nums text-blue-700 dark:text-blue-400">
                        {latestResult.evaluation.overall_score}%
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Classification</p>
                      <p className="text-base font-bold text-slate-900 dark:text-white">{latestResult.classification}</p>
                    </div>
                  </div>

                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={CATEGORIES.map((c) => ({
                          name: c.label.slice(0, 8),
                          score: latestResult.evaluation[c.key],
                        }))}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                        <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-20} textAnchor="end" height={45} />
                        <YAxis domain={[0, 5]} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="score" fill="#1d4ed8" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Improvement Suggestions</h4>
                    {improvementSuggestions.length > 0 ? (
                      <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300 list-disc pl-4">
                        {improvementSuggestions.map((s) => (
                          <li key={s}>{s}</li>
                        ))}
                      </ul>
                    ) : (
                      <p className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>All 8 usability dimensions rated 4/5 or higher.</span>
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Submit the evaluation rubric on the left to inspect category scores, classification, and improvement
                  suggestions.
                </p>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
              <p className="font-semibold text-slate-900 dark:text-white">Scale Classification Key</p>
              <p>90–100: Excellent · 75–89: Very Good · 60–74: Good</p>
              <p>40–59: Needs Improvement · Below 40: Poor</p>
            </div>
          </div>
        </div>

        {/* Saved Evaluations */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center gap-2 mb-4">
            <ClipboardList className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Evaluation History
            </h3>
          </div>
          {history.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Target</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Overall Score</th>
                    <th className="py-2.5 pr-4 font-medium">Classification</th>
                    <th className="py-2.5 font-medium text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {history.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-4 font-medium">{item.target_name}</td>
                      <td className="py-3 pr-4 text-right font-mono font-semibold tabular-nums">{item.overall_score}%</td>
                      <td className="py-3 pr-4">{getClassification(item.overall_score)}</td>
                      <td className="py-3 text-right font-mono text-xs tabular-nums text-slate-500">{item.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">No evaluations saved yet.</p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
