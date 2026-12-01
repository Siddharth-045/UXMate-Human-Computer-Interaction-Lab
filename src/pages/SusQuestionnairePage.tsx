import React, { useEffect, useState } from 'react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CheckSquare, Info } from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type { SusRecord } from '../types';

export const SUS_QUESTIONS = [
  'I think that I would like to use this system frequently.',
  'I found the system unnecessarily complex.',
  'I thought the system was easy to use.',
  'I think that I would need the support of a technical person to be able to use this system.',
  'I found the various functions in this system were well integrated.',
  'I thought there was too much inconsistency in this system.',
  'I would imagine that most people would learn to use this system very quickly.',
  'I found the system very cumbersome to use.',
  'I felt very confident using the system.',
  'I needed to learn a lot of things before I could get going with this system.',
];

const LIKERT_LABELS = [
  { val: 1, label: 'Strongly Disagree' },
  { val: 2, label: 'Disagree' },
  { val: 3, label: 'Neutral' },
  { val: 4, label: 'Agree' },
  { val: 5, label: 'Strongly Agree' },
];

export function SusQuestionnairePage() {
  const { notify } = useToast();
  const [targetName, setTargetName] = useState('UXMate Platform');
  const [answers, setAnswers] = useState<number[]>(Array(10).fill(3));
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{
    response: SusRecord;
    adjustedScores: number[];
    interpretation: string;
  } | null>(null);
  const [history, setHistory] = useState<SusRecord[]>([]);

  const loadHistory = async () => {
    try {
      const rows = await api.getSusResults();
      setHistory(rows);
    } catch {
      // Ignore empty fetch error
    }
  };

  useEffect(() => {
    void loadHistory();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        target_name: targetName.trim() || 'UXMate Platform',
        q1: answers[0],
        q2: answers[1],
        q3: answers[2],
        q4: answers[3],
        q5: answers[4],
        q6: answers[5],
        q7: answers[6],
        q8: answers[7],
        q9: answers[8],
        q10: answers[9],
      };
      const res = await api.submitSus(payload);
      setResult(res);
      notify(`SUS score recorded: ${res.response.sus_score} / 100 (${res.interpretation})`, 'success');
      await loadHistory();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to submit SUS survey.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell title="SUS Questionnaire">
      <div className="space-y-8">
        <div className="rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/70 dark:bg-blue-950/30 p-4 flex items-start gap-3 text-sm text-blue-900 dark:text-blue-100">
          <Info className="w-4 h-4 mt-0.5 shrink-0 text-blue-700 dark:text-blue-400" />
          <div>
            <strong>Standard Brooke (1996) SUS Calculation:</strong> Odd questions (1, 3, 5, 7, 9) contribute{' '}
            <code className="font-mono">Score - 1</code>; even questions (2, 4, 6, 8, 10) contribute{' '}
            <code className="font-mono">5 - Score</code>; the sum is multiplied by <code className="font-mono">2.5</code>{' '}
            to yield a 0–100 SUS score. This is separate from the custom 8-category usability rubric.
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5"
          >
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                System Usability Scale (10 Items)
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Select your immediate response to each statement on the 5-point Likert scale.
              </p>
            </div>

            <div>
              <label htmlFor="sus-target" className="block text-sm font-medium mb-1.5">
                System Evaluated
              </label>
              <input
                id="sus-target"
                type="text"
                value={targetName}
                onChange={(e) => setTargetName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm"
              />
            </div>

            <div className="space-y-4">
              {SUS_QUESTIONS.map((qText, idx) => (
                <fieldset
                  key={idx}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-3"
                >
                  <legend className="text-sm font-medium text-slate-900 dark:text-white px-1">
                    <span className="font-mono text-xs text-blue-700 dark:text-blue-400 mr-2">Q{idx + 1}.</span>
                    {qText}
                  </legend>
                  <div className="grid grid-cols-5 gap-2">
                    {LIKERT_LABELS.map((opt) => (
                      <button
                        key={opt.val}
                        type="button"
                        onClick={() =>
                          setAnswers((prev) => prev.map((v, i) => (i === idx ? opt.val : v)))
                        }
                        aria-pressed={answers[idx] === opt.val}
                        className={`rounded-lg border px-2 py-2 text-center transition-colors ${
                          answers[idx] === opt.val
                            ? 'bg-blue-700 border-blue-700 text-white'
                            : 'bg-slate-50 dark:bg-slate-950 border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="block font-mono text-xs font-bold">{opt.val}</span>
                        <span className="hidden sm:block text-[10px] leading-tight mt-0.5 opacity-85">
                          {opt.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 transition-colors"
            >
              {submitting ? 'Computing SUS Score...' : 'Calculate & Save SUS Score'}
            </button>
          </form>

          {/* Result Panel */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-4">
                SUS Result & Item Contributions
              </h3>

              {result ? (
                <div className="space-y-5">
                  <div className="flex items-baseline justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                    <div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Final SUS Score</p>
                      <p className="font-mono text-3xl font-bold tabular-nums text-blue-700 dark:text-blue-400">
                        {result.response.sus_score} <span className="text-sm font-normal text-slate-500">/ 100</span>
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs text-slate-500 dark:text-slate-400">Interpretation</p>
                      <p className="text-base font-bold text-slate-900 dark:text-white">{result.interpretation}</p>
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Adjusted item contribution (0–4 scale per item before × 2.5 multiplier):
                  </p>

                  <div className="h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={result.adjustedScores.map((val, idx) => ({
                          item: `Q${idx + 1}`,
                          adjusted: val,
                        }))}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#94a3b8" opacity={0.2} />
                        <XAxis dataKey="item" tick={{ fontSize: 11 }} />
                        <YAxis domain={[0, 4]} tick={{ fontSize: 11 }} />
                        <Tooltip />
                        <Bar dataKey="adjusted" name="Adjusted Score (0-4)" fill="#2563eb" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Complete all 10 SUS items on the left and submit to view the normalized 0–100 SUS score and item
                  chart.
                </p>
              )}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
              <p className="font-semibold text-slate-900 dark:text-white">Benchmark Reference (Bangor et al.)</p>
              <p>85+: Best Imaginable · 73–84: Excellent · 68: Industry Average</p>
              <p>52–72: Good / OK · Below 52: Poor / Needs Redesign</p>
            </div>
          </div>
        </div>

        {/* Past SUS Records */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center gap-2 mb-4">
            <CheckSquare className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">Saved SUS Submissions</h3>
          </div>
          {history.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">System Evaluated</th>
                    <th className="py-2.5 pr-4 font-medium text-right">SUS Score</th>
                    <th className="py-2.5 font-medium text-right">Submitted</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {history.map((item) => (
                    <tr key={item.id}>
                      <td className="py-3 pr-4 font-medium">{item.target_name}</td>
                      <td className="py-3 pr-4 text-right font-mono font-semibold tabular-nums">
                        {item.sus_score} / 100
                      </td>
                      <td className="py-3 text-right font-mono text-xs tabular-nums text-slate-500">{item.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">No SUS surveys submitted yet.</p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
