import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Compass, Layers, Moon, Sun } from 'lucide-react';
import { PublicHeader } from '../layouts/PublicHeader';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-6 pt-14 pb-20 lg:pt-20 lg:pb-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-medium text-blue-700 dark:text-blue-400 mb-4">
              UXMate · Design Better. Interact Smarter.
            </p>
            <h1
              className="font-display font-bold tracking-tight text-slate-900 dark:text-white leading-[1.1] mb-6"
              style={{ fontSize: 'clamp(2.25rem, 4vw, 3.75rem)', textWrap: 'balance' }}
            >
              Create Interfaces People Love.
            </h1>
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl mb-8">
              UXMate helps you understand users, evaluate usability, identify interface problems, and improve digital
              experiences through practical HCI principles.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <Link
                to={isAuthenticated ? '/lab' : '/register'}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
              >
                <span>Start Usability Test</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <span>Explore Features</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6 flex">
            <div className="relative w-full overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 aspect-video lg:aspect-auto lg:h-full min-h-[280px]">
              <img
                src="/src/assets/images/hero_hci_lab_1796138575611.jpg"
                alt="UXMate Human-Computer Interaction research workstation showing wireframe layouts and usability telemetry"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* HCI Introduction */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-6 py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4">
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
                Why Human-Computer Interaction Matters
              </h2>
            </div>
            <div className="lg:col-span-8 space-y-4 text-slate-600 dark:text-slate-300 leading-relaxed max-w-3xl">
              <p>
                Human-Computer Interaction (HCI) studies how people perceive, learn, and operate digital systems.
                Interfaces built without empirical usability testing force users into avoidable errors, slow task
                completion, and high cognitive load.
              </p>
              <p>
                UXMate brings academic HCI methods—task-based usability testing, structured heuristic evaluation, the
                standard System Usability Scale (SUS), and accessibility auditing—into one unified engineering
                laboratory backed by persistent SQLite storage.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Features Overview (Asymmetric Bento Grid) */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-20">
        <div className="mb-12 max-w-2xl">
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-3">
            Core Laboratory Modules
          </h2>
          <p className="text-slate-600 dark:text-slate-300">
            Every module captures real participant data, computes standardized usability metrics, and surfaces clear
            action items.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-2">01. Interactive Testing</p>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-3">
                Usability Testing Lab
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6 max-w-xl">
                Observe how participants complete five realistic interface tasks—Navigation, Button Affordance, Form
                Validation, Product Search, and System Feedback—while recording exact completion times, error counts,
                and perceived difficulty.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-100 dark:border-slate-800">
              <span>Live task timer</span>
              <span aria-hidden="true">·</span>
              <span>Automated error counter</span>
              <span aria-hidden="true">·</span>
              <span>Immediate post-task breakdown</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-2">02. Standardized Scoring</p>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-3">
                System Usability Scale
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                Administer the 10-item Brooke (1996) SUS questionnaire on a 5-point Likert scale with exact odd/even
                scoring adjustments and adjective benchmarks.
              </p>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-100 dark:border-slate-800">
              0–100 normalized scale
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-2">03. Inclusive Design</p>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-3">
                Accessibility Checker
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6">
                Inspect live pages or custom HTML for image alt text, form labels, heading hierarchy, contrast ratios,
                keyboard tab order, focus visibility, and semantic landmarks.
              </p>
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-100 dark:border-slate-800">
              8 educational checks
            </div>
          </div>

          <div className="md:col-span-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 flex flex-col justify-between">
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-400 mb-2">04. Guided Curriculum & Analytics</p>
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white mb-3">
                HCI Learning Center & Live Reporting
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed mb-6 max-w-xl">
                Study 10 core HCI laws and principles—including interactive Fitts’s Law and Hick’s Law simulators—then
                generate exportable CSV and PDF usability reports from real participant sessions.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400 pt-4 border-t border-slate-100 dark:border-slate-800">
              <span>10 interactive HCI lessons</span>
              <span aria-hidden="true">·</span>
              <span>8-category usability rubric</span>
              <span aria-hidden="true">·</span>
              <span>PDF & CSV export</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="border-y border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="mb-12 max-w-2xl">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mb-3">
              How UXMate Works
            </h2>
            <p className="text-slate-600 dark:text-slate-300">
              From task execution to statistical reporting in four structured steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                step: '01. Run Tasks',
                title: 'Execute Lab Scenarios',
                desc: 'Participants perform navigation, button, form, search, and feedback tasks under live timing.',
              },
              {
                step: '02. Rate Usability',
                title: 'Score 8 Dimensions',
                desc: 'Evaluators rate learnability, efficiency, memorability, error prevention, and consistency.',
              },
              {
                step: '03. Measure SUS',
                title: 'Complete 10-Item Survey',
                desc: 'Standardized Likert responses compute an unbiased 0–100 System Usability Scale score.',
              },
              {
                step: '04. Export Insights',
                title: 'Review & Export Reports',
                desc: 'Inspect live SQLite charts, resolve reported issues, and download PDF or CSV summaries.',
              },
            ].map((item) => (
              <div key={item.step} className="space-y-2">
                <p className="text-xs font-mono font-medium text-blue-700 dark:text-blue-400">{item.step}</p>
                <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{item.title}</h3>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits & Project Info */}
      <section className="mx-auto max-w-7xl px-6 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 aspect-[4/3]">
              <img
                src="/src/assets/images/about_usability_study_1796138575650.jpg"
                alt="Researchers reviewing an interface usability evaluation session together"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="lg:col-span-6 space-y-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white">
              Built for Computer Engineering HCI Research
            </h2>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              UXMate is engineered to demonstrate practical Human-Computer Interaction principles both as a testing
              workbench and as a living subject—participants can test UXMate itself through the dedicated Evaluate
              UXMate protocol.
            </p>
            <ul className="space-y-3 text-sm text-slate-700 dark:text-slate-200">
              <li className="flex items-start gap-3">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                <span>Real SQLite persistence with zero fabricated analytics or placeholder scores</span>
              </li>
              <li className="flex items-start gap-3">
                <Layers className="w-4 h-4 text-blue-700 dark:text-blue-400 mt-0.5 shrink-0" />
                <span>Role-based access for participants, HCI researchers, and lab administrators</span>
              </li>
              <li className="flex items-start gap-3">
                <Compass className="w-4 h-4 text-blue-700 dark:text-blue-400 mt-0.5 shrink-0" />
                <span>Keyboard-accessible controls, visible focus states, and light/dark optical balance</span>
              </li>
            </ul>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <Link
                to={isAuthenticated ? '/evaluate-uxmate' : '/register'}
                className="inline-flex items-center gap-2 rounded-lg bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
              >
                <span>{isAuthenticated ? 'Evaluate UXMate' : 'Create Participant Account'}</span>
              </Link>
              <Link
                to="/about"
                className="inline-flex items-center gap-2 rounded-lg border border-slate-300 dark:border-slate-700 px-5 py-2.5 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
              >
                <span>Project Documentation</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Quiet Footer */}
      <footer className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="mx-auto max-w-7xl px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <p className="font-display font-bold text-slate-900 dark:text-white">UXMate</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Human Computer Interaction Lab · Design Better. Interact Smarter.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-slate-300">
            <Link to="/about" className="hover:text-slate-900 dark:hover:text-white">
              About Project
            </Link>
            <Link to="/login" className="hover:text-slate-900 dark:hover:text-white">
              Login
            </Link>
            <Link to="/register" className="hover:text-slate-900 dark:hover:text-white">
              Register
            </Link>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
            >
              {theme === 'light' ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
              <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
