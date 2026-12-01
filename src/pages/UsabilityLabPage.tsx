import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, FlaskConical, Play, RotateCcw, Search, Undo2 } from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { useToast } from '../context/ToastContext';
import { useSelfEval } from '../context/SelfEvalContext';
import { api } from '../services/api';
import type { UsabilityTestRecord } from '../types';

type LabTestKey = 'navigation' | 'button' | 'form' | 'search' | 'feedback';

interface LabTestDef {
  key: LabTestKey;
  name: string;
  goal: string;
  instructions: string;
}

const LAB_TESTS: LabTestDef[] = [
  {
    key: 'navigation',
    name: 'Navigation Test',
    goal: 'Locate "Export Audit Logs" inside the simulated workspace menu.',
    instructions:
      'Click the navigation categories below to find the "Export Audit Logs" item. Clicking wrong destinations increments the error counter.',
  },
  {
    key: 'button',
    name: 'Button Usability Test',
    goal: 'Safely select "Archive Draft" without triggering destructive actions.',
    instructions:
      'Evaluate button labels, visual hierarchy, and placement. Click "Archive Draft" to complete the task; clicking wrong or destructive buttons logs an error.',
  },
  {
    key: 'form',
    name: 'Form Usability Test',
    goal: 'Complete the sample account form without validation errors.',
    instructions:
      'Fill out Name (min 2 chars), valid Email, and Password (min 8 chars + number). Submit when ready—validation errors are counted automatically.',
  },
  {
    key: 'search',
    name: 'Search Usability Test',
    goal: 'Search the catalog and select "ErgoTrack Wireless Mouse".',
    instructions:
      'Type a search query, filter results clearly, and select the target item costing under $50.',
  },
  {
    key: 'feedback',
    name: 'Feedback Test',
    goal: 'Save preferences, test an Undo feedback loop, and confirm system state.',
    instructions:
      'Trigger the Save action, wait for the visual confirmation, then test the Delete + Undo recovery control.',
  },
];

const SAMPLE_PRODUCTS = [
  { id: 1, name: 'ProDesk Mechanical Keyboard', category: 'Input', price: 89 },
  { id: 2, name: 'ErgoTrack Wireless Mouse', category: 'Input', price: 42 },
  { id: 3, name: 'FocusView 27" Monitor Stand', category: 'Ergonomics', price: 65 },
  { id: 4, name: 'QuietType Wrist Rest', category: 'Ergonomics', price: 24 },
];

export function UsabilityLabPage() {
  const { notify } = useToast();
  const { isActive, markTaskCompleted } = useSelfEval();

  const [selectedTest, setSelectedTest] = useState<LabTestKey>('navigation');
  const [phase, setPhase] = useState<'ready' | 'running' | 'rate' | 'result'>('ready');
  const [startMs, setStartMs] = useState<number>(0);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [errorCount, setErrorCount] = useState<number>(0);
  const [taskStatus, setTaskStatus] = useState<'completed' | 'partial' | 'abandoned'>('completed');
  const [difficulty, setDifficulty] = useState<number>(2);
  const [notes, setNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<UsabilityTestRecord | null>(null);
  const [history, setHistory] = useState<UsabilityTestRecord[]>([]);

  // Sub-task states
  const [navSection, setNavSection] = useState<'Overview' | 'Participants' | 'Compliance'>('Overview');
  const [formName, setFormName] = useState('');
  const [formEmail, setFormEmail] = useState('');
  const [formPass, setFormPass] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [feedbackStep, setFeedbackStep] = useState<number>(0);
  const [deletedItem, setDeletedItem] = useState(false);

  const loadHistory = async () => {
    try {
      const rows = await api.getTests();
      setHistory(rows);
    } catch {
      // Ignore load error on initial empty fetch
    }
  };

  useEffect(() => {
    void loadHistory();
  }, []);

  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => {
      setElapsedSec(Math.round(((performance.now() - startMs) / 1000) * 10) / 10);
    }, 100);
    return () => window.clearInterval(id);
  }, [phase, startMs]);

  const currentDef = LAB_TESTS.find((t) => t.key === selectedTest) ?? LAB_TESTS[0];

  const beginTask = () => {
    setErrorCount(0);
    setElapsedSec(0);
    setTaskStatus('completed');
    setDifficulty(2);
    setNotes('');
    setFormName('');
    setFormEmail('');
    setFormPass('');
    setFormError(null);
    setSearchQuery('');
    setNavSection('Overview');
    setFeedbackStep(0);
    setDeletedItem(false);
    setStartMs(performance.now());
    setPhase('running');
  };

  const completeInteractiveStep = (status: 'completed' | 'partial' | 'abandoned' = 'completed') => {
    const finalElapsed = Math.max(0.2, Math.round(((performance.now() - startMs) / 1000) * 10) / 10);
    setElapsedSec(finalElapsed);
    setTaskStatus(status);
    setPhase('rate');
  };

  const handleSaveRecord = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const record = await api.submitTest({
        test_name: currentDef.name,
        task_status: taskStatus,
        completion_time: elapsedSec,
        error_count: errorCount,
        difficulty_rating: difficulty,
        notes,
        session_type: isActive ? 'evaluate_uxmate' : 'lab',
      });
      setLastSaved(record);
      setPhase('result');
      notify(`${currentDef.name} saved to SQLite.`, 'success');
      if (isActive) {
        markTaskCompleted('task_lab');
      }
      await loadHistory();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to save test record.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleFormTaskSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (formName.trim().length < 2) {
      setErrorCount((c) => c + 1);
      setFormError('Name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail.trim())) {
      setErrorCount((c) => c + 1);
      setFormError('Enter a valid email address.');
      return;
    }
    if (formPass.length < 8 || !/[0-9]/.test(formPass)) {
      setErrorCount((c) => c + 1);
      setFormError('Password must be 8+ characters and include a number.');
      return;
    }
    setFormError(null);
    completeInteractiveStep('completed');
  };

  const filteredProducts = SAMPLE_PRODUCTS.filter(
    (p) =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <AppShell title="Usability Testing Lab">
      <div className="space-y-8">
        {/* Segmented Test Selector */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Interactive Usability Tasks
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Select one of the five standardized tasks below to run a timed usability experiment.
              </p>
            </div>
            {phase === 'running' && (
              <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-blue-700 dark:text-blue-400 font-semibold">
                  <Clock className="w-4 h-4" />
                  {elapsedSec.toFixed(1)}s
                </span>
                <span className="text-rose-700 dark:text-rose-400 font-semibold">Errors: {errorCount}</span>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 mb-6">
            {LAB_TESTS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  setSelectedTest(t.key);
                  setPhase('ready');
                }}
                className={`px-3 py-2 rounded-md text-xs font-semibold transition-colors whitespace-nowrap ${
                  selectedTest === t.key
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                {t.name}
              </button>
            ))}
          </div>

          {/* Ready State */}
          {phase === 'ready' && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 space-y-4">
              <div>
                <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-1">Task Objective</p>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{currentDef.goal}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 mt-2">{currentDef.instructions}</p>
              </div>
              <button
                type="button"
                onClick={beginTask}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
              >
                <Play className="w-4 h-4" />
                <span>Start Timed Task</span>
              </button>
            </div>
          )}

          {/* Running Interactive Sandboxes */}
          {phase === 'running' && (
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-200 dark:border-slate-800">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{currentDef.goal}</p>
                <button
                  type="button"
                  onClick={() => completeInteractiveStep('abandoned')}
                  className="text-xs font-medium text-slate-500 hover:text-rose-600 dark:hover:text-rose-400"
                >
                  Abandon Task
                </button>
              </div>

              {/* A. Navigation Test */}
              {selectedTest === 'navigation' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
                    {(['Overview', 'Participants', 'Compliance'] as const).map((tab) => (
                      <button
                        key={tab}
                        type="button"
                        onClick={() => setNavSection(tab)}
                        className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                          navSection === tab
                            ? 'bg-blue-700 text-white'
                            : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {navSection === 'Overview' &&
                      ['Project Summary', 'Recent Sessions', 'Quick Shortcuts'].map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setErrorCount((c) => c + 1)}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-left text-xs font-medium hover:border-blue-500"
                        >
                          {item}
                        </button>
                      ))}
                    {navSection === 'Participants' &&
                      ['Participant Roster', 'Consent Forms', 'Session Invites'].map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setErrorCount((c) => c + 1)}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-left text-xs font-medium hover:border-blue-500"
                        >
                          {item}
                        </button>
                      ))}
                    {navSection === 'Compliance' &&
                      ['Privacy Policy', 'Data Retention', 'Export Audit Logs'].map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => {
                            if (item === 'Export Audit Logs') {
                              completeInteractiveStep('completed');
                            } else {
                              setErrorCount((c) => c + 1);
                            }
                          }}
                          className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-left text-xs font-medium hover:border-blue-500"
                        >
                          {item}
                        </button>
                      ))}
                  </div>
                </div>
              )}

              {/* B. Button Usability Test */}
              {selectedTest === 'button' && (
                <div className="space-y-4">
                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    Inspect the action bar below and click only <strong>Archive Draft</strong>:
                  </p>
                  <div className="flex flex-wrap items-center gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
                    <button
                      type="button"
                      onClick={() => setErrorCount((c) => c + 1)}
                      className="rounded-lg bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-700"
                    >
                      Delete Workspace
                    </button>
                    <button
                      type="button"
                      onClick={() => setErrorCount((c) => c + 1)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium"
                    >
                      Action 2
                    </button>
                    <button
                      type="button"
                      onClick={() => completeInteractiveStep('completed')}
                      className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      Archive Draft
                    </button>
                    <button
                      type="button"
                      onClick={() => setErrorCount((c) => c + 1)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-medium"
                    >
                      Publish Live
                    </button>
                  </div>
                </div>
              )}

              {/* C. Form Usability Test */}
              {selectedTest === 'form' && (
                <form onSubmit={handleFormTaskSubmit} className="max-w-md space-y-3" noValidate>
                  {formError && (
                    <div role="alert" className="rounded-lg bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900 p-2.5 text-xs text-rose-800 dark:text-rose-200">
                      {formError}
                    </div>
                  )}
                  <div>
                    <label htmlFor="lab-form-name" className="block text-xs font-medium mb-1">
                      Participant Name
                    </label>
                    <input
                      id="lab-form-name"
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="e.g. Priya Nair"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="lab-form-email" className="block text-xs font-medium mb-1">
                      Email Address
                    </label>
                    <input
                      id="lab-form-email"
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="priya@example.edu"
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label htmlFor="lab-form-pass" className="block text-xs font-medium mb-1">
                      Sample Password (8+ chars, include a number)
                    </label>
                    <input
                      id="lab-form-pass"
                      type="password"
                      value={formPass}
                      onChange={(e) => setFormPass(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                    />
                  </div>
                  <button
                    type="submit"
                    className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    Validate & Submit Form
                  </button>
                </form>
              )}

              {/* D. Search Usability Test */}
              {selectedTest === 'search' && (
                <div className="space-y-4">
                  <div className="relative max-w-md">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="search"
                      aria-label="Search sample products"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search products (e.g. Mouse)..."
                      className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 pl-9 pr-3 py-2 text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {filteredProducts.map((product) => (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => {
                          if (product.name === 'ErgoTrack Wireless Mouse') {
                            completeInteractiveStep('completed');
                          } else {
                            setErrorCount((c) => c + 1);
                          }
                        }}
                        className="flex items-center justify-between rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3.5 text-left hover:border-blue-500"
                      >
                        <div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{product.name}</p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">{product.category}</p>
                        </div>
                        <span className="font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white">
                          ${product.price}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* E. Feedback Test */}
              {selectedTest === 'feedback' && (
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => setFeedbackStep(1)}
                      className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                    >
                      1. Save Workspace Preferences
                    </button>
                    <button
                      type="button"
                      disabled={feedbackStep < 1}
                      onClick={() => {
                        setDeletedItem(true);
                        setFeedbackStep(2);
                      }}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold disabled:opacity-50"
                    >
                      2. Remove Sample Note
                    </button>
                  </div>

                  {feedbackStep >= 1 && (
                    <div className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50 dark:bg-emerald-950/40 p-3 text-xs text-emerald-800 dark:text-emerald-200 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>Preferences saved successfully.</span>
                    </div>
                  )}

                  {deletedItem && (
                    <div className="rounded-lg border border-amber-200 dark:border-amber-900 bg-amber-50 dark:bg-amber-950/40 p-3 text-xs text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3">
                      <span>Sample note removed. Want to reverse this?</span>
                      <button
                        type="button"
                        onClick={() => completeInteractiveStep('completed')}
                        className="inline-flex items-center gap-1 rounded bg-amber-700 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-800"
                      >
                        <Undo2 className="w-3.5 h-3.5" />
                        <span>3. Undo Removal & Finish</span>
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Post-Task Difficulty Rating Form */}
          {phase === 'rate' && (
            <form
              onSubmit={handleSaveRecord}
              className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-6 space-y-4"
            >
              <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                Task Complete — Record Usability Metrics
              </h3>
              <div className="flex flex-wrap gap-6 text-sm font-mono tabular-nums">
                <span>
                  Status: <strong className="capitalize">{taskStatus}</strong>
                </span>
                <span>
                  Time: <strong>{elapsedSec}s</strong>
                </span>
                <span>
                  Errors: <strong>{errorCount}</strong>
                </span>
              </div>

              <div>
                <span className="block text-sm font-medium mb-2">Perceived Task Difficulty (1 = Very Easy, 5 = Very Hard)</span>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map((val) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setDifficulty(val)}
                      className={`w-10 h-10 rounded-lg text-sm font-mono font-semibold border transition-colors ${
                        difficulty === val
                          ? 'bg-blue-700 border-blue-700 text-white'
                          : 'bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700'
                      }`}
                    >
                      {val}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="lab-notes" className="block text-sm font-medium mb-1">
                  Optional Observation / Feedback
                </label>
                <textarea
                  id="lab-notes"
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Note any friction points or confusing labels..."
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-sm"
                />
              </div>

              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60"
                >
                  {saving ? 'Saving to SQLite...' : 'Save Usability Result'}
                </button>
                <button
                  type="button"
                  onClick={() => setPhase('ready')}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2.5 text-sm font-medium"
                >
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Immediate Result Summary */}
          {phase === 'result' && lastSaved && (
            <div className="rounded-lg border border-emerald-200 dark:border-emerald-900 bg-emerald-50/70 dark:bg-emerald-950/30 p-6 space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
                  Result Recorded: {lastSaved.test_name}
                </h3>
                <button
                  type="button"
                  onClick={() => setPhase('ready')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-semibold"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Run Another Test</span>
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Status</p>
                  <p className="font-semibold capitalize">{lastSaved.task_status}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Completion Time</p>
                  <p className="font-mono font-semibold tabular-nums">{lastSaved.completion_time}s</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Error Count</p>
                  <p className="font-mono font-semibold tabular-nums">{lastSaved.error_count}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Difficulty Rating</p>
                  <p className="font-mono font-semibold tabular-nums">{lastSaved.difficulty_rating} / 5</p>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Recorded Lab Runs Table */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center gap-2 mb-4">
            <FlaskConical className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Your Recorded Usability Tests
            </h3>
          </div>
          {history.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Test Name</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Time (s)</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Errors</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Difficulty</th>
                    <th className="py-2.5 font-medium text-right">Recorded</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {history.map((row) => (
                    <tr key={row.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                      <td className="py-3 pr-4 font-medium text-slate-900 dark:text-white">{row.test_name}</td>
                      <td className="py-3 pr-4 capitalize">{row.task_status}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">{row.completion_time}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">{row.error_count}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">{row.difficulty_rating}/5</td>
                      <td className="py-3 text-right font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                        {row.created_at}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">
              No usability test sessions recorded yet. Start one of the 5 tasks above to log real participant metrics.
            </p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
