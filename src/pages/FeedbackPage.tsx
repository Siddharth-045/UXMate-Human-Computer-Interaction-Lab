import React, { useEffect, useState } from 'react';
import { MessageSquare, Trash2 } from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { api } from '../services/api';
import type { FeedbackRecord } from '../types';

const FEEDBACK_CATEGORIES = [
  'Navigation',
  'Visual Design',
  'Forms & Validation',
  'Accessibility',
  'Performance',
  'UXMate Self-Evaluation',
  'Other',
];

export function FeedbackPage() {
  const { user } = useAuth();
  const { notify } = useToast();

  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState('Navigation');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [items, setItems] = useState<FeedbackRecord[]>([]);
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');

  const loadFeedback = async () => {
    try {
      const rows = await api.getFeedback();
      setItems(rows);
    } catch {
      // Ignore initial empty error
    }
  };

  useEffect(() => {
    void loadFeedback();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 5) {
      notify('Please enter at least 5 characters describing your feedback or issue.', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await api.submitFeedback({
        rating,
        category,
        message: message.trim(),
      });
      setMessage('');
      notify('Feedback submitted to SQLite.', 'success');
      await loadFeedback();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to submit feedback.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (id: number, status: 'open' | 'in_review' | 'resolved') => {
    try {
      await api.updateFeedbackStatus(id, status);
      notify(`Feedback #${id} marked as ${status.replace('_', ' ')}.`, 'success');
      await loadFeedback();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to update status.', 'error');
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteFeedback(id);
      notify(`Feedback #${id} deleted.`, 'info');
      await loadFeedback();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to delete feedback.', 'error');
    }
  };

  const filtered = items.filter((item) => {
    const catOk = filterCategory === 'all' || item.category === filterCategory;
    const statusOk = filterStatus === 'all' || item.status === filterStatus;
    return catOk && statusOk;
  });

  // Frequency summary
  const categoryCounts = items.reduce<Record<string, number>>((acc, item) => {
    acc[item.category] = (acc[item.category] ?? 0) + 1;
    return acc;
  }, {});

  return (
    <AppShell title="Feedback">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Submit Feedback Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5"
        >
          <div>
            <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
              Submit Usability Feedback
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Report interface issues, rate your experience, or suggest HCI improvements.
            </p>
          </div>

          <div>
            <span className="block text-sm font-medium mb-2">Experience Rating (1 = Poor, 5 = Excellent)</span>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setRating(val)}
                  className={`w-10 h-10 rounded-lg font-mono text-sm font-semibold border transition-colors ${
                    rating === val
                      ? 'bg-blue-700 border-blue-700 text-white'
                      : 'bg-slate-50 dark:bg-slate-950 border-slate-300 dark:border-slate-700'
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="fb-category" className="block text-sm font-medium mb-1.5">
              Issue / Suggestion Category
            </label>
            <select
              id="fb-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
            >
              {FEEDBACK_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="fb-msg" className="block text-sm font-medium mb-1.5">
              Detailed Feedback
            </label>
            <textarea
              id="fb-msg"
              rows={4}
              required
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Describe the usability issue or suggested enhancement..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 p-3 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 transition-colors"
          >
            {submitting ? 'Submitting...' : 'Submit Feedback'}
          </button>
        </form>

        {/* Feedback Log & Filtering */}
        <div className="lg:col-span-7 space-y-6">
          {Object.keys(categoryCounts).length > 0 && (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5">
              <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                Reported Issues by Category
              </h3>
              <div className="flex flex-wrap gap-4 text-sm">
                {Object.entries(categoryCounts).map(([cat, count]) => (
                  <div key={cat}>
                    <span className="font-medium text-slate-900 dark:text-white">{cat}:</span>{' '}
                    <span className="font-mono tabular-nums text-blue-700 dark:text-blue-400">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-blue-700 dark:text-blue-400" />
                <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
                  {user?.role === 'admin' || user?.role === 'researcher' ? 'All Participant Feedback' : 'Your Feedback'}
                </h3>
              </div>

              <div className="flex flex-wrap gap-2">
                <select
                  aria-label="Filter by category"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                >
                  <option value="all">All Categories</option>
                  {FEEDBACK_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Filter by status"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2.5 py-1.5 text-xs"
                >
                  <option value="all">All Statuses</option>
                  <option value="open">Open</option>
                  <option value="in_review">In Review</option>
                  <option value="resolved">Resolved</option>
                </select>
              </div>
            </div>

            {filtered.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtered.map((item) => (
                  <div key={item.id} className="py-4 space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <div>
                        <span className="font-semibold text-slate-900 dark:text-white">{item.category}</span>
                        <span className="mx-1.5" aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">Rating {item.rating}/5</span>
                        {item.user_name && (
                          <>
                            <span className="mx-1.5" aria-hidden="true">·</span>
                            <span>{item.user_name}</span>
                          </>
                        )}
                      </div>
                      <span className="font-mono tabular-nums capitalize">Status: {item.status.replace('_', ' ')}</span>
                    </div>

                    <p className="text-sm text-slate-700 dark:text-slate-200">{item.message}</p>

                    {user?.role === 'admin' && (
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <select
                          aria-label={`Update status for feedback ${item.id}`}
                          value={item.status}
                          onChange={(e) =>
                            handleStatusChange(item.id, e.target.value as 'open' | 'in_review' | 'resolved')
                          }
                          className="rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs"
                        >
                          <option value="open">Open</option>
                          <option value="in_review">In Review</option>
                          <option value="resolved">Resolved</option>
                        </select>
                        <button
                          type="button"
                          onClick={() => handleDelete(item.id)}
                          className="inline-flex items-center gap-1 rounded border border-rose-200 dark:border-rose-900 px-2 py-1 text-xs text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-slate-400 py-4">
                No feedback entries match the current filter.
              </p>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
