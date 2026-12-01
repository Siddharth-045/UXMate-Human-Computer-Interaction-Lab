import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, Info, Play, XCircle } from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { useToast } from '../context/ToastContext';
import { useSelfEval } from '../context/SelfEvalContext';
import { api } from '../services/api';
import type { AccessibilityAuditRecord, AccessibilityCheckItem } from '../types';

const SAMPLE_FLAWED_HTML = `<div class="page">
  <img src="/banner.jpg">
  <h3>Welcome</h3>
  <input type="text" placeholder="Email">
  <button></button>
  <div onclick="submit()">Click here</div>
</div>`;

const SAMPLE_CLEAN_HTML = `<header><nav aria-label="Main"><a href="#home">Home</a></nav></header>
<main>
  <h1>Accessible Portal</h1>
  <h2>Account Setup</h2>
  <img src="/logo.png" alt="UXMate Laboratory emblem">
  <label for="user-email">Email Address</label>
  <input id="user-email" type="email">
  <button type="submit">Save Preferences</button>
</main>
<footer><p>UXMate Accessibility Lab</p></footer>`;

function hexToRgb(hex: string): [number, number, number] | null {
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return [
    parseInt(clean.slice(0, 2), 16),
    parseInt(clean.slice(2, 4), 16),
    parseInt(clean.slice(4, 6), 16),
  ];
}

function luminance([r, g, b]: [number, number, number]): number {
  const toLinear = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function computeContrastRatio(fgHex: string, bgHex: string): number | null {
  const fg = hexToRgb(fgHex);
  const bg = hexToRgb(bgHex);
  if (!fg || !bg) return null;
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return Math.round(((lighter + 0.05) / (darker + 0.05)) * 100) / 100;
}

function runDomAccessibilityChecks(root: ParentNode, fgHex: string, bgHex: string, isLivePage: boolean): AccessibilityCheckItem[] {
  const imgs = Array.from(root.querySelectorAll('img'));
  const missingAlt = imgs.filter((img) => !img.hasAttribute('alt') || img.getAttribute('alt')!.trim() === '');

  const inputs = Array.from(root.querySelectorAll('input, select, textarea')).filter(
    (el) => (el as HTMLInputElement).type !== 'hidden'
  );
  const unlabeledInputs = inputs.filter((input) => {
    const id = input.getAttribute('id');
    const hasForLabel = id ? Boolean(root.querySelector(`label[for="${id}"]`)) : false;
    const hasWrappingLabel = Boolean(input.closest('label'));
    const hasAria = Boolean(input.getAttribute('aria-label') || input.getAttribute('aria-labelledby'));
    return !hasForLabel && !hasWrappingLabel && !hasAria;
  });

  const buttons = Array.from(root.querySelectorAll('button'));
  const unlabeledButtons = buttons.filter((btn) => {
    const text = btn.textContent?.trim() ?? '';
    const aria = btn.getAttribute('aria-label')?.trim() ?? '';
    return text.length === 0 && aria.length === 0;
  });

  const headings = Array.from(root.querySelectorAll('h1, h2, h3, h4, h5, h6'));
  let hierarchyOk = headings.length > 0;
  let hierarchyDetail = `${headings.length} headings found`;
  if (headings.length === 0) {
    hierarchyDetail = 'No headings found.';
  } else {
    const firstLevel = Number(headings[0].tagName[1]);
    if (firstLevel !== 1) {
      hierarchyOk = false;
      hierarchyDetail = `First heading is <${headings[0].tagName.toLowerCase()}> instead of <h1>.`;
    } else {
      for (let i = 1; i < headings.length; i++) {
        const prev = Number(headings[i - 1].tagName[1]);
        const curr = Number(headings[i].tagName[1]);
        if (curr - prev > 1) {
          hierarchyOk = false;
          hierarchyDetail = `Skipped heading level from <h${prev}> to <h${curr}>.`;
          break;
        }
      }
    }
  }

  const contrastRatio = computeContrastRatio(fgHex, bgHex) ?? 1;
  const contrastOk = contrastRatio >= 4.5;

  const clickableDivs = Array.from(root.querySelectorAll('div[onclick], span[onclick]')).filter(
    (el) => !el.hasAttribute('tabindex') && !el.hasAttribute('role')
  );
  const positiveTabIndex = Array.from(root.querySelectorAll('[tabindex]')).filter(
    (el) => Number(el.getAttribute('tabindex')) > 0
  );
  const keyboardOk = clickableDivs.length === 0 && positiveTabIndex.length === 0;

  let focusRuleFound = isLivePage;
  if (isLivePage) {
    try {
      focusRuleFound = Array.from(document.styleSheets).some((sheet) => {
        try {
          return Array.from(sheet.cssRules).some((rule) => rule.cssText.includes('focus-visible'));
        } catch {
          return false;
        }
      });
    } catch {
      focusRuleFound = true;
    }
  } else {
    focusRuleFound = true;
  }

  const hasMain = Boolean(root.querySelector('main'));
  const hasNavOrHeader = Boolean(root.querySelector('nav, header'));
  const semanticOk = isLivePage ? hasMain : hasMain && hasNavOrHeader;

  return [
    {
      id: 'alt_text',
      label: 'Image Alternative Text',
      passed: missingAlt.length === 0,
      details: imgs.length === 0 ? 'No images found in target scope.' : `${imgs.length - missingAlt.length}/${imgs.length} images have descriptive alt attributes.`,
      suggestion: 'Add concise alt="..." text to informative images and alt="" to purely decorative graphics.',
    },
    {
      id: 'form_labels',
      label: 'Form Labels',
      passed: unlabeledInputs.length === 0,
      details: inputs.length === 0 ? 'No form inputs found in target scope.' : `${inputs.length - unlabeledInputs.length}/${inputs.length} form controls are properly labeled.`,
      suggestion: 'Associate every <input>, <select>, and <textarea> with a <label for="..."> or aria-label.',
    },
    {
      id: 'button_labels',
      label: 'Button Labels',
      passed: unlabeledButtons.length === 0,
      details: buttons.length === 0 ? 'No buttons found in target scope.' : `${buttons.length - unlabeledButtons.length}/${buttons.length} buttons expose accessible text.`,
      suggestion: 'Ensure every <button> contains visible text or an explicit aria-label.',
    },
    {
      id: 'heading_hierarchy',
      label: 'Heading Hierarchy',
      passed: hierarchyOk,
      details: hierarchyDetail,
      suggestion: 'Start pages with one <h1> and step sequentially (h1 -> h2 -> h3) without skipping levels.',
    },
    {
      id: 'color_contrast',
      label: 'Color Contrast (WCAG AA 4.5:1)',
      passed: contrastOk,
      details: `Measured ratio for ${fgHex} on ${bgHex} is ${contrastRatio}:1.`,
      suggestion: 'Ensure body text maintains at least a 4.5:1 contrast ratio against its background.',
    },
    {
      id: 'keyboard_nav',
      label: 'Keyboard Navigation',
      passed: keyboardOk,
      details: keyboardOk
        ? 'No non-keyboard clickable <div>/<span> traps or positive tabindex overrides detected.'
        : `${clickableDivs.length} non-keyboard clickables and ${positiveTabIndex.length} positive tabindex attributes found.`,
      suggestion: 'Use native <button> or <a> elements instead of clickable <div>s, and avoid tabindex > 0.',
    },
    {
      id: 'focus_visibility',
      label: 'Focus Visibility',
      passed: focusRuleFound,
      details: focusRuleFound ? 'Explicit :focus-visible outline styles are active.' : 'No :focus-visible indicator rule detected.',
      suggestion: 'Keep visible 2px focus-visible outlines on all interactive links, buttons, and inputs.',
    },
    {
      id: 'semantic_html',
      label: 'Basic Semantic HTML',
      passed: semanticOk,
      details: semanticOk ? 'Semantic landmarks (<main>, <header>/<nav>) are present.' : 'Missing semantic <main>, <header>, or <nav> landmarks.',
      suggestion: 'Wrap primary content in <main>, navigation in <nav>, and site headers/footers in <header>/<footer>.',
    },
  ];
}

export function AccessibilityCheckerPage() {
  const { notify } = useToast();
  const { isActive, markTaskCompleted } = useSelfEval();

  const [mode, setMode] = useState<'live' | 'custom'>('live');
  const [targetName, setTargetName] = useState('UXMate Current Workspace');
  const [customHtml, setCustomHtml] = useState(SAMPLE_FLAWED_HTML);
  const [fgHex, setFgHex] = useState('#0F172A');
  const [bgHex, setBgHex] = useState('#FFFFFF');
  const [results, setResults] = useState<AccessibilityCheckItem[] | null>(null);
  const [saving, setSaving] = useState(false);
  const [history, setHistory] = useState<AccessibilityAuditRecord[]>([]);

  const loadHistory = async () => {
    try {
      const rows = await api.getAccessibilityAudits();
      setHistory(rows);
    } catch {
      // Ignore empty error
    }
  };

  useEffect(() => {
    void loadHistory();
  }, []);

  const runCheck = async () => {
    let checks: AccessibilityCheckItem[];
    if (mode === 'live') {
      checks = runDomAccessibilityChecks(document, fgHex, bgHex, true);
    } else {
      const parser = new DOMParser();
      const doc = parser.parseFromString(customHtml, 'text/html');
      checks = runDomAccessibilityChecks(doc.body, fgHex, bgHex, false);
    }

    setResults(checks);
    const passed = checks.filter((c) => c.passed).length;
    const failed = checks.length - passed;
    const score = Math.round((passed / checks.length) * 100 * 10) / 10;

    setSaving(true);
    try {
      await api.submitAccessibilityAudit({
        target_name: mode === 'live' ? 'UXMate Workspace DOM' : targetName.trim() || 'Custom HTML Snippet',
        passed_count: passed,
        failed_count: failed,
        score,
        details: checks,
      });
      notify(`Accessibility audit saved: ${score}% (${passed}/${checks.length} passed)`, 'success');
      if (isActive) {
        markTaskCompleted('task_a11y');
      }
      await loadHistory();
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Failed to store audit.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const passedCount = results ? results.filter((r) => r.passed).length : 0;
  const scorePct = results ? Math.round((passedCount / results.length) * 100) : 0;

  return (
    <AppShell title="Accessibility Checker">
      <div className="space-y-8">
        {/* Educational Disclaimer */}
        <div className="rounded-xl border border-amber-200 dark:border-amber-900 bg-amber-50/70 dark:bg-amber-950/30 p-4 flex items-start gap-3 text-sm text-amber-900 dark:text-amber-100">
          <Info className="w-4 h-4 mt-0.5 shrink-0 text-amber-700 dark:text-amber-400" />
          <div>
            <strong>Educational Disclaimer:</strong> This is a basic educational accessibility checker demonstrating 8
            fundamental DOM and contrast rules. It is <strong>not</strong> a complete WCAG 2.1/2.2 compliance
            certification.
          </div>
        </div>

        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                8-Point Accessibility Evaluation
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Inspect the live UXMate workspace DOM or paste custom HTML markup to detect issues.
              </p>
            </div>

            <div className="flex gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => {
                  setMode('live');
                  setTargetName('UXMate Current Workspace');
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                  mode === 'live' ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Live Page Audit
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('custom');
                  setTargetName('Custom HTML Snippet');
                }}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold ${
                  mode === 'custom' ? 'bg-white dark:bg-slate-900 shadow-sm' : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Custom HTML Snippet
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="a11y-target" className="block text-xs font-medium mb-1">
                Audit Label
              </label>
              <input
                id="a11y-target"
                type="text"
                value={targetName}
                onChange={(e) => setTargetName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label htmlFor="a11y-fg" className="block text-xs font-medium mb-1">
                Foreground Text Color (Hex)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="a11y-fg"
                  type="color"
                  value={fgHex}
                  onChange={(e) => setFgHex(e.target.value)}
                  className="h-9 w-12 rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
                />
                <input
                  type="text"
                  aria-label="Foreground Hex Code"
                  value={fgHex}
                  onChange={(e) => setFgHex(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>

            <div>
              <label htmlFor="a11y-bg" className="block text-xs font-medium mb-1">
                Background Color (Hex)
              </label>
              <div className="flex items-center gap-2">
                <input
                  id="a11y-bg"
                  type="color"
                  value={bgHex}
                  onChange={(e) => setBgHex(e.target.value)}
                  className="h-9 w-12 rounded border border-slate-300 dark:border-slate-700 cursor-pointer"
                />
                <input
                  type="text"
                  aria-label="Background Hex Code"
                  value={bgHex}
                  onChange={(e) => setBgHex(e.target.value)}
                  className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 font-mono text-xs"
                />
              </div>
            </div>
          </div>

          {mode === 'custom' && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="a11y-html" className="text-xs font-medium">
                  HTML Markup to Analyze
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setCustomHtml(SAMPLE_FLAWED_HTML)}
                    className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
                  >
                    Load Flawed Example
                  </button>
                  <button
                    type="button"
                    onClick={() => setCustomHtml(SAMPLE_CLEAN_HTML)}
                    className="text-xs font-medium text-blue-700 dark:text-blue-400 hover:underline"
                  >
                    Load Clean Example
                  </button>
                </div>
              </div>
              <textarea
                id="a11y-html"
                rows={7}
                value={customHtml}
                onChange={(e) => setCustomHtml(e.target.value)}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 p-3 font-mono text-xs"
              />
            </div>
          )}

          <button
            type="button"
            onClick={runCheck}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 disabled:opacity-60 transition-colors"
          >
            <Play className="w-4 h-4" />
            <span>{saving ? 'Running Audit...' : 'Run Accessibility Check'}</span>
          </button>
        </section>

        {/* Results */}
        {results && (
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Audit Results</h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {passedCount} Passed · {results.length - passedCount} Failed
                </p>
              </div>
              <p className="font-mono text-3xl font-bold tabular-nums text-blue-700 dark:text-blue-400">
                {scorePct}%
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {results.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-slate-900 dark:text-white">{item.label}</span>
                    {item.passed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Passed</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-400">
                        <XCircle className="w-4 h-4" />
                        <span>Failed</span>
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{item.details}</p>
                  {!item.passed && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                      <strong>Fix:</strong> {item.suggestion}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Saved Audits */}
        <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Eye className="w-4 h-4 text-blue-700 dark:text-blue-400" />
            <h3 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Recorded Accessibility Audits
            </h3>
          </div>
          {history.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Target</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Passed</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Failed</th>
                    <th className="py-2.5 pr-4 font-medium text-right">Score</th>
                    <th className="py-2.5 font-medium text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                  {history.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3 pr-4 font-medium">{a.target_name}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums text-emerald-700 dark:text-emerald-400">
                        {a.passed_count}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums text-rose-700 dark:text-rose-400">
                        {a.failed_count}
                      </td>
                      <td className="py-3 pr-4 text-right font-mono font-semibold tabular-nums">{a.score}%</td>
                      <td className="py-3 text-right font-mono text-xs tabular-nums text-slate-500">{a.created_at}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-slate-500 dark:text-slate-400">No accessibility audits saved yet.</p>
          )}
        </section>
      </div>
    </AppShell>
  );
}
