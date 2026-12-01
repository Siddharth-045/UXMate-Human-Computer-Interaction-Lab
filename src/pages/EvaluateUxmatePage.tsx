import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Activity, CheckCircle2, Play, RotateCcw } from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { useAuth } from '../context/AuthContext';
import { useSelfEval } from '../context/SelfEvalContext';
import { useToast } from '../context/ToastContext';
import { SUS_QUESTIONS } from './SusQuestionnairePage';
import { api } from '../services/api';
import type { SelfEvalSessionRecord } from '../types';

export function EvaluateUxmatePage() {
  const { user } = useAuth();
  const { notify } = useToast();
  const {
    isActive,
    participantLabel,
    tasks,
    elapsedTotalSec,
    totalErrors,
    startSession,
    markTaskCompleted,
    recordError,
    resetSession,
  } = useSelfEval();

  const [labelInput, setLabelInput] = useState(user?.name ?? 'Participant 01');
  const [susAnswers, setSusAnswers] = useState<number[]>(Array(10).fill(4));
  const [feedbackRating, setFeedbackRating] = useState<number>(4);
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [sessions, setSessions] = useState<SelfEvalSessionRecord[]>([]);

  const loadSessions = async () => {
    try {
      const rows = await api.getSelfEvalSessions();
      setSessions(rows);
    } catch {
      // Ignore initial load error
    }
  };

  useEffect(() => {
    void loadSessions();
  }, []);

  const completedTasksCount = tasks.filter((t) => t.completed).length;

  const handleFinishSession = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackMessage.trim() || feedbackMessage.trim().length < 5) {
      notify('Please enter at least 5 characters of qualitative feedback on UXMate.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const susRes = await api.submitSus({
        target_name: `UXMate Self-Eval (${participantLabel || labelInput})`,
        q1: susAnswers[0],
        q2: susAnswers[1],
        q3: susAnswers[2],
        q4: susAnswers[3],
        q5: susAnswers[4],
        q6: susAnswers[5],
        q7: susAnswers[6],
        q8: susAnswers[7],
        q9: susAnswers[8],
        q10: susAnswers[9],
      });

      const fbRes = await api.submitFeedback({
        rating: feedbackRating,
        category: 'UXMate Self-Evaluation',
        message: feedbackMessage.trim(),
      });

      await api.submitSelfEvalSession({
        participant_label: participantLabel || labelInput.trim() || user?.name || 'Participant',
        tasks_completed: completedTasksCount,
        total_time_sec: elapsedTotalSec,
        total_errors: totalErrors,
        sus_score: susRes.response.sus_score,
        feedback_id: fbRes.id,
      });

      notify(`Evaluation session saved! SUS: ${susRes.response.sus_score}/100`, 'success');
      setFeedbackMessage('');
      resetSession();
      await loadSessions();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save self-evaluation session.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AppShell title="Evaluate UXMate">
      <div className="space-y-8">
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-1">
                8-Step Multi-Participant Evaluation Protocol
              </p>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
                Evaluate the UXMate Platform
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-300 mt-2">
                Conduct real usability testing on UXMate itself. Start a timed participant session, complete the
                predefined tasks across UXMate, submit the 10-item SUS questionnaire, and save verified results to
                SQLite for administrator review.
              </p>
            </div>
            {isActive && (
              <button
                type="button"
                onClick={resetSession}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs font-semibold"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Session</span>
              </button>
            )}
          </div>

          {!isActive ? (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 max-w-lg space-y-4">
              <div>
                <label htmlFor="participant-label" className="block text-sm font-medium mb-1.5">
                  Participant Identifier / Label
                </label>
                <input
                  id="participant-label"
                  type="text"
                  value={labelInput}
                  onChange={(e) => setLabelInput(e.target.value)}
                  placeholder="e.g. Participant-01 or Student Name"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3.5 py-2 text-sm"
                />
              </div>
              <button
                type="button"
                onClick={() => startSession(labelInput.trim() || 'Participant')}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
              >
                <Play className="w-4 h-4" />
                <span>Start Participant Session</span>
              </button>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Live Session Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Participant</p>
                  <p className="font-semibold text-sm truncate">{participantLabel}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Tasks Completed</p>
                  <p className="font-mono text-lg font-bold tabular-nums">
                    {completedTasksCount} / {tasks.length}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Total Time</p>
                  <p className="font-mono text-lg font-bold tabular-nums">{elapsedTotalSec.toFixed(1)}s</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Recorded Errors</p>
                  <div className="flex items-center gap-2">
                    <p className="font-mono text-lg font-bold tabular-nums">{totalErrors}</p>
                    <button
                      type="button"
                      onClick={recordError}
                      className="rounded border border-slate-300 dark:border-slate-700 px-2 py-0.5 text-[11px] font-medium hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      + Log Error
                    </button>
                  </div>
                </div>
              </div>

              {/* Predefined Tasks */}
              <div className="space-y-3">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Step 2–4: Predefined Participant Tasks
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {tasks.map((task) => (
                    <div
                      key={task.id}
                      className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-sm font-semibold text-slate-900 dark:text-white">{task.title}</span>
                          {task.completed && <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />}
                        </div>
                        <p className="text-xs text-slate-600 dark:text-slate-400">{task.description}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link
                          to={task.targetRoute}
                          className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
                        >
                          Open Module
                        </Link>
                        {!task.completed && (
                          <button
                            type="button"
                            onClick={() => markTaskCompleted(task.id)}
                            className="rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-1.5 text-xs font-medium"
                          >
                            Mark Done
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Step 5-7: Embedded SUS + Qualitative Feedback */}
              <form onSubmit={handleFinishSession} className="space-y-6 pt-4 border-t border-slate-200 dark:border-slate-800">
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  Step 5–7: SUS Questionnaire & Participant Feedback
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {SUS_QUESTIONS.map((qText, idx) => (
                    <div key={idx} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3.5 space-y-2">
                      <p className="text-xs font-medium text-slate-800 dark:text-slate-200">
                        <span className="font-mono text-blue-700 dark:text-blue-400 mr-1.5">Q{idx + 1}.</span>
                        {qText}
                      </p>
                      <div className="flex gap-1.5">
                        {[1, 2, 3, 4, 5].map((val) => (
                          <button
                            key={val}
                            type="button"
                            onClick={() =>
                              setSusAnswers((prev) => prev.map((v, i) => (i === idx ? val : v)))
                            }
                            className={`flex-1 rounded border py-1 text-xs font-mono font-semibold ${
                              susAnswers[idx] === val
                                ? 'bg-blue-700 border-blue-700 text-white'
                                : 'bg-slate-50 dark:bg-slate-950 border-slate-300 dark:border-slate-700'
                            }`}
                          >
                            {val}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="self-rating" className="block text-sm font-medium mb-1.5">
                      Overall Experience Rating (1–5)
                    </label>
                    <select
                      id="self-rating"
                      value={feedbackRating}
                      onChange={(e) => setFeedbackRating(Number(e.target.value))}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
                    >
                      <option value={5}>5 — Excellent</option>
                      <option value={4}>4 — Good</option>
                      <option value={3}>3 — Neutral</option>
                      <option value={2}>2 — Difficult</option>
                      <option value={1}>1 — Very Poor</option>
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label htmlFor="self-feedback" className="block text-sm font-medium mb-1.5">
                      Qualitative Feedback on UXMate
                    </label>
                    <textarea
                      id="self-feedback"
                      rows={2}
                      required
                      value={feedbackMessage}
                      onChange={(e) => setFeedbackMessage(e.target.value)}
                      placeholder="Describe what worked smoothly and any interface confusion..."
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 transition-colors"
                >
                  {submitting ? 'Submitting Evaluation...' : 'Submit Complete UXMate Evaluation'}
                </button>
              </form>
            </div>
          )}
        </section>

        {/* Recorded Participant Sessions */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Activity className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Recorded Participant Sessions
            </h3>
          </div>
          {sessions.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Participant</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Tasks</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Time (s)</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Errors</th>
                    <th className="py-2.5 pr-4 font-medium text-right">SUS Score</th>
                    <th className="py-2.5 font-medium text-right">Recorded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {sessions.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3 pr-4 font-medium">{s.participant_label}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">{s.tasks_completed}/3</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">{s.total_time_sec}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">{s.total_errors}</td>
                      <td className="py-3 pr-4 text-right font-mono font-semibold tabular-nums">{s.sus_score}</td>
                      <td className="py-3 text-right font-mono text-xs tabular-nums text-slate-500">{s.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No UXMate self-evaluation sessions submitted yet. Start a participant session above to record authentic
              study data.
            </p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
