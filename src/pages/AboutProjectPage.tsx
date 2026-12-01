import { Link } from 'react-router-dom';
import { AppShell } from '../layouts/AppShell';
import { PublicHeader } from '../layouts/PublicHeader';
import { useAuth } from '../context/AuthContext';

const HCI_IMPLEMENTATION_LIST = [
  {
    principle: '1. Visibility of System Status',
    how: 'Live task timers, toast notifications after every submission, and active Evaluate UXMate progress banners.',
  },
  {
    principle: '2. Match Between System and Real World',
    how: 'Clear everyday HCI terminology (Navigation Test, Learnability, SUS Survey) without developer jargon.',
  },
  {
    principle: '3. User Control and Freedom',
    how: 'Cancel/reset buttons on every lab task, editable profile details, and clear undo/back navigation.',
  },
  {
    principle: '4. Consistency and Standards',
    how: 'Uniform sidebar structure, consistent 1–5 rating scales, and predictable primary action placement.',
  },
  {
    principle: '5. Error Prevention',
    how: 'Inline password strength rules, bounded numeric inputs, and pre-submission validation checks.',
  },
  {
    principle: '6. Recognition Rather Than Recall',
    how: 'Visible scale anchors (1 = Strongly Disagree to 5 = Strongly Agree) and guided task prompts on screen.',
  },
  {
    principle: '7. Flexibility and Efficiency of Use',
    how: 'Quick-action dashboard shortcuts, keyboard focus navigation, and direct CSV/PDF report exports.',
  },
  {
    principle: '8. Aesthetic and Minimalist Design',
    how: '60-30-10 neutral canvas with restrained cobalt accents, generous whitespace, and tabular numerals.',
  },
  {
    principle: '9. Help Users Recognize & Recover from Errors',
    how: 'Specific inline alerts explaining exact validation issues and how to fix them immediately.',
  },
  {
    principle: '10. Help and Documentation',
    how: 'Dedicated HCI Learning Center with 10 interactive concepts plus full project documentation.',
  },
];

export function AboutProjectPage() {
  const { isAuthenticated } = useAuth();

  const content = (
    <div className="space-y-10 max-w-5xl">
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8">
        <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-2">Computer Engineering Mini-Project</p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">
          UXMate – Human Computer Interaction Lab
        </h2>
        <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
          UXMate demonstrates how software interfaces can be systematically designed, tested with real participants,
          evaluated quantitatively, and improved using empirical Human-Computer Interaction (HCI) methods.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t border-slate-200 dark:border-slate-800 text-sm">
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Frontend Layer</h3>
            <p className="text-slate-600 dark:text-slate-400">
              React 19, Vite, TypeScript, Tailwind CSS v4, React Router, Recharts, Lucide Icons, jsPDF.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-1">API & Security Layer</h3>
            <p className="text-slate-600 dark:text-slate-400">
              REST API with scrypt password hashing, signed Bearer tokens, strict input validation, and Admin RBAC
              (live Node/Express server + Python FastAPI deliverable in /backend).
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Persistence Layer</h3>
            <p className="text-slate-600 dark:text-slate-400">
              Relational SQLite database (users, usability_tests, evaluations, sus_responses, accessibility_audits,
              feedback, uxmate_self_eval_sessions).
            </p>
          </div>
        </div>
      </section>

      {/* Workflow Diagram (Clean inline SVG) */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-2">
          Usability Evaluation Workflow Diagram
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
          End-to-end participant and researcher pipeline from task execution to SQLite analytics.
        </p>

        <div className="overflow-x-auto">
          <svg
            viewBox="0 0 920 180"
            role="img"
            aria-label="UXMate usability testing and analytics workflow diagram"
            className="w-full min-w-[680px] h-auto"
          >
            {[
              { x: 10, title: '1. Participant Auth', sub: 'Register / Login (scrypt)' },
              { x: 195, title: '2. Usability Lab', sub: '5 Tasks · Time & Errors' },
              { x: 380, title: '3. Heuristic & SUS', sub: '8-Cat Score + 10-Item SUS' },
              { x: 565, title: '4. A11y & Feedback', sub: '8 DOM Checks + Issues' },
              { x: 750, title: '5. SQLite Analytics', sub: 'Dashboard · CSV · PDF' },
            ].map((node, idx) => (
              <g key={node.title}>
                <rect
                  x={node.x}
                  y="30"
                  width="160"
                  height="90"
                  rx="10"
                  className="fill-slate-50 dark:fill-slate-800 stroke-slate-300 dark:stroke-slate-700"
                  strokeWidth="1.5"
                />
                <text
                  x={node.x + 80}
                  y="68"
                  textAnchor="middle"
                  className="fill-slate-900 dark:fill-white text-[13px] font-semibold"
                >
                  {node.title}
                </text>
                <text
                  x={node.x + 80}
                  y="92"
                  textAnchor="middle"
                  className="fill-slate-500 dark:fill-slate-400 text-[11px]"
                >
                  {node.sub}
                </text>
                {idx < 4 && (
                  <line
                    x1={node.x + 162}
                    y1="75"
                    x2={node.x + 183}
                    y2="75"
                    className="stroke-blue-600 dark:stroke-blue-400"
                    strokeWidth="2"
                  />
                )}
              </g>
            ))}
          </svg>
        </div>
      </section>

      {/* 10 HCI Principles Compliance */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8">
        <h2 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-2">
          How UXMate Follows Nielsen’s 10 HCI Principles
        </h2>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6">
          UXMate serves both as an evaluation toolkit and a reference implementation of usable interface design.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HCI_IMPLEMENTATION_LIST.map((item) => (
            <div
              key={item.principle}
              className="rounded-lg border border-slate-200 dark:border-slate-800 p-4 bg-slate-50/70 dark:bg-slate-950/50"
            >
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-1">{item.principle}</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{item.how}</p>
            </div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            to={isAuthenticated ? '/evaluate-uxmate' : '/register'}
            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-800 transition-colors"
          >
            {isAuthenticated ? 'Launch Evaluate UXMate Protocol' : 'Register to Test UXMate'}
          </Link>
          <Link
            to={isAuthenticated ? '/dashboard' : '/'}
            className="rounded-lg border border-slate-300 dark:border-slate-700 px-4 py-2 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            {isAuthenticated ? 'Back to Dashboard' : 'Back to Home'}
          </Link>
        </div>
      </section>
    </div>
  );

  if (isAuthenticated) {
    return <AppShell title="About Project">{content}</AppShell>;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="mx-auto max-w-7xl px-6 py-12">{content}</main>
    </div>
  );
}
