import { useState } from 'react';
import { CheckCircle2, RotateCcw } from 'lucide-react';
import { AppShell } from '../layouts/AppShell';
import { useSelfEval } from '../context/SelfEvalContext';

interface HciConcept {
  id: string;
  number: string;
  title: string;
  definition: string;
  explanation: string;
  realWorldExample: string;
  practicalDemoSummary: string;
  advantages: string[];
  webApplication: string;
}

const HCI_CONCEPTS: HciConcept[] = [
  {
    id: 'intro',
    number: '01',
    title: 'Human-Computer Interaction (HCI) Introduction',
    definition:
      'Human-Computer Interaction is the multidisciplinary study of how people design, perceive, learn, and interact with computer systems.',
    explanation:
      'HCI combines computer science, cognitive psychology, ergonomics, and visual design to ensure software matches human capabilities and limitations rather than forcing users to adapt to machine logic.',
    realWorldExample:
      'ATM touchscreens pairing physical keypad alignment with clear on-screen prompts so first-time users can withdraw cash without instructions.',
    practicalDemoSummary: 'Compare clear action labels against ambiguous system codes.',
    advantages: [
      'Reduces user training time and support costs',
      'Lowers human error rates in critical workflows',
      'Increases task completion speed and confidence',
    ],
    webApplication:
      'Structure web apps around user mental models: clear navigation headings, plain-language action buttons, and predictable layout regions.',
  },
  {
    id: 'importance',
    number: '02',
    title: 'Importance of HCI',
    definition:
      'Good HCI determines whether software is adopted, trusted, and used safely—or abandoned due to frustration and errors.',
    explanation:
      'Even functionally powerful software fails if users cannot discover features, recover from mistakes, or read critical feedback. In healthcare, aviation, and finance, poor HCI directly causes operational failures.',
    realWorldExample:
      'E-commerce checkouts eliminating hidden shipping costs and multi-page resets saw double-digit drops in cart abandonment.',
    practicalDemoSummary: 'Inspect measurable impact of usability flaws on completion time.',
    advantages: [
      'Higher user retention and task success',
      'Fewer destructive accidental clicks',
      'Lower development rework through early testing',
    ],
    webApplication:
      'Validate every critical flow (login, checkout, form submission) with timed participant usability tests before release.',
  },
  {
    id: 'ucd',
    number: '03',
    title: 'User-Centered Design (UCD)',
    definition:
      'User-Centered Design is an iterative design process in which researchers and engineers prioritize user needs, goals, and context at every stage.',
    explanation:
      'UCD cycles through four repeatable phases: Understand context of use, Specify user requirements, Design solutions, and Evaluate against real users.',
    realWorldExample:
      'Hospital electronic charting systems shadowed nurses during shifts before redesigning medication confirmation screens.',
    practicalDemoSummary: 'Explore the 4-stage iterative UCD loop.',
    advantages: [
      'Prevents building features nobody needs',
      'Uncovers edge cases early with low-cost prototypes',
      'Creates measurable evidence via SUS and task metrics',
    ],
    webApplication:
      'Involve real participants early using UXMate’s Usability Lab and SUS Questionnaire after every major sprint.',
  },
  {
    id: 'heuristics',
    number: '04',
    title: "Nielsen's 10 Usability Heuristics",
    definition:
      'Ten broad rules of thumb formulated by Jakob Nielsen for evaluating interface usability without needing a full lab study first.',
    explanation:
      'Heuristics serve as an inspection checklist covering system status, real-world match, user control, consistency, error prevention, recognition, flexibility, minimalism, error recovery, and help.',
    realWorldExample:
      'Gmail’s "Undo Send" toast embodies User Control and Freedom by letting users reverse an unintended email immediately.',
    practicalDemoSummary: 'Interactive heuristic inspection checklist below.',
    advantages: [
      'Fast and inexpensive expert evaluation',
      'Catches common usability defects before participant testing',
      'Provides shared vocabulary across engineering and design',
    ],
    webApplication:
      'Audit every page against the 10 heuristics using UXMate’s Evaluation Rubric and Heuristic Checklist.',
  },
  {
    id: 'fitts',
    number: '05',
    title: "Fitts's Law",
    definition:
      'The time required to rapidly move to a target area is a logarithmic function of the distance to the target divided by its width.',
    explanation:
      'Mathematically expressed as MT = a + b · log2(D / W + 1). Larger targets placed closer to the user’s cursor or thumb are faster and less error-prone to click.',
    realWorldExample:
      'Mobile thumb-zone bottom navigation bars and wide full-width "Submit" buttons reduce missed taps on smartphones.',
    practicalDemoSummary: 'Run the live Fitts’s Law target click-speed simulator below.',
    advantages: [
      'Improves pointer accuracy and motor speed',
      'Reduces accidental adjacent button clicks',
      'Guides accessible minimum touch target sizing (44x44px)',
    ],
    webApplication:
      'Keep primary action buttons generously sized (>= 40px height), place related actions close together, and keep destructive buttons separated.',
  },
  {
    id: 'hicks',
    number: '06',
    title: "Hick's Law",
    definition:
      'Decision time increases logarithmically with the number and complexity of choices presented to the user.',
    explanation:
      'When interfaces dump 20 ungrouped actions on screen at once, users experience decision paralysis. Grouping options or using progressive disclosure speeds up choice selection.',
    realWorldExample:
      'Modern TV remotes with 6 core navigation keys compared to legacy 50-button remotes.',
    practicalDemoSummary: 'Run the live Hick’s Law 2-choice vs 8-choice reaction test below.',
    advantages: [
      'Faster onboarding and task selection',
      'Lower visual clutter and hesitation',
      'Clearer primary pathways',
    ],
    webApplication:
      'Limit top navigation bars to 4–6 concise links and use categorized menus or progressive steps for complex settings.',
  },
  {
    id: 'gestalt',
    number: '07',
    title: 'Gestalt Principles',
    definition:
      'Psychological laws explaining how human vision automatically groups elements by proximity, similarity, continuity, closure, and figure-ground.',
    explanation:
      'Users perceive nearby or similarly styled controls as functionally related even before reading labels. Whitespace and alignment act as invisible structural containers.',
    realWorldExample:
      'Form labels placed closer to their own input field (6px) than to the previous field (24px) eliminate field-association confusion.',
    practicalDemoSummary: 'Toggle Proximity spacing in the live Gestalt interactive demo below.',
    advantages: [
      'Creates hierarchy without heavy boxes or borders',
      'Accelerates visual scanning of dashboards',
      'Improves form comprehension effortlessly',
    ],
    webApplication:
      'Use consistent spacing ratios (tight inner gap, wider outer group gap) instead of nesting bordered cards inside cards.',
  },
  {
    id: 'cognitive',
    number: '08',
    title: 'Cognitive Load',
    definition:
      'The total amount of working memory mental effort required to process information and complete a task in an interface.',
    explanation:
      'Human working memory holds roughly 4±1 chunks at once. Extraneous clutter, unremembered rules, or multi-step mental math overload users and cause errors.',
    realWorldExample:
      'Showing password rules live next to the field instead of waiting until after submission to reveal an error.',
    practicalDemoSummary: 'Compare high-load recall vs low-load recognition patterns.',
    advantages: [
      'Reduces abandonment on multi-step forms',
      'Supports users under time pressure or distraction',
      'Minimizes working-memory strain',
    ],
    webApplication:
      'Pre-fill sensible defaults, break long workflows into clear steps, and keep supporting instructions visible.',
  },
  {
    id: 'accessibility',
    number: '09',
    title: 'Accessibility (Inclusive Design)',
    definition:
      'Designing interfaces so people with visual, auditory, motor, or cognitive disabilities can perceive, navigate, and interact effectively.',
    explanation:
      'Following WCAG principles (Perceivable, Operable, Understandable, Robust) benefits screen-reader users, keyboard-only users, and everyone in bright sunlight or noisy rooms.',
    realWorldExample:
      'Visible keyboard focus rings, semantic <label> tags, and 4.5:1 text contrast enabling full keyboard and assistive use.',
    practicalDemoSummary: 'Test live semantic & contrast rules using UXMate’s Accessibility Checker.',
    advantages: [
      'Expands reach to all users regardless of ability',
      'Improves keyboard efficiency for power users',
      'Ensures legal and institutional compliance readiness',
    ],
    webApplication:
      'Use native <button> and <label> elements, meaningful alt attributes, hierarchical headings, and accessible color contrast.',
  },
  {
    id: 'feedback',
    number: '10',
    title: 'Feedback and Affordance',
    definition:
      'Affordance signals what actions an element supports; feedback communicates the immediate outcome of every user action.',
    explanation:
      'Without clear affordance (hover states, button depth, cursor cues), users hesitate to click. Without feedback (loading states, saved confirmation), users double-click or think the system froze.',
    realWorldExample:
      'A "Save Changes" button transitioning to "Saving..." and showing a green confirmation message.',
    practicalDemoSummary: 'Test interactive button states and feedback confirmation below.',
    advantages: [
      'Builds immediate user trust in system reliability',
      'Prevents duplicate form submissions',
      'Makes interactive controls self-explanatory',
    ],
    webApplication:
      'Disable submit buttons while requests are in flight, show clear loading labels, and confirm every mutation via toast or inline status.',
  },
];

const NIELSEN_10 = [
  '1. Visibility of system status',
  '2. Match between system and the real world',
  '3. User control and freedom',
  '4. Consistency and standards',
  '5. Error prevention',
  '6. Recognition rather than recall',
  '7. Flexibility and efficiency of use',
  '8. Aesthetic and minimalist design',
  '9. Help users recognize, diagnose, and recover from errors',
  '10. Help and documentation',
];

export function LearningCenterPage() {
  const { isActive, markTaskCompleted } = useSelfEval();
  const [selectedId, setSelectedId] = useState<string>('fitts');
  const concept = HCI_CONCEPTS.find((c) => c.id === selectedId) ?? HCI_CONCEPTS[0];

  // Fitts's Law interactive lab state
  const [fittsTargetSize, setFittsTargetSize] = useState<'small' | 'large'>('small');
  const [fittsStartMs, setFittsStartMs] = useState<number | null>(null);
  const [fittsResultMs, setFittsResultMs] = useState<number | null>(null);

  // Hick's Law interactive lab state
  const [hickMode, setHickMode] = useState<2 | 8>(2);
  const [hickTarget, setHickTarget] = useState<string>('Export PDF');
  const [hickStartMs, setHickStartMs] = useState<number | null>(null);
  const [hickResultMs, setHickResultMs] = useState<number | null>(null);

  // Gestalt interactive toggle
  const [gestaltGrouped, setGestaltGrouped] = useState(true);

  // Nielsen checklist state
  const [checkedHeuristics, setCheckedHeuristics] = useState<Record<string, boolean>>({});

  // Feedback demo state
  const [feedbackDemoState, setFeedbackDemoState] = useState<'idle' | 'saving' | 'saved'>('idle');

  const markSelfEvalIfActive = () => {
    if (isActive) markTaskCompleted('task_learn');
  };

  const startFittsTrial = (size: 'small' | 'large') => {
    setFittsTargetSize(size);
    setFittsResultMs(null);
    setFittsStartMs(performance.now());
  };

  const hitFittsTarget = () => {
    if (fittsStartMs !== null) {
      setFittsResultMs(Math.round(performance.now() - fittsStartMs));
      setFittsStartMs(null);
      markSelfEvalIfActive();
    }
  };

  const hickOptions2 = ['Export PDF', 'Cancel'];
  const hickOptions8 = [
    'Archive',
    'Duplicate',
    'Export CSV',
    'Export PDF',
    'Share Link',
    'Print View',
    'Settings',
    'Cancel',
  ];

  const startHickTrial = (count: 2 | 8) => {
    setHickMode(count);
    setHickTarget('Export PDF');
    setHickResultMs(null);
    setHickStartMs(performance.now());
  };

  const pickHickOption = (opt: string) => {
    if (hickStartMs !== null && opt === hickTarget) {
      setHickResultMs(Math.round(performance.now() - hickStartMs));
      setHickStartMs(null);
      markSelfEvalIfActive();
    }
  };

  const triggerFeedbackDemo = () => {
    setFeedbackDemoState('saving');
    window.setTimeout(() => {
      setFeedbackDemoState('saved');
      markSelfEvalIfActive();
    }, 650);
  };

  return (
    <AppShell title="HCI Learning Center">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Concept Directory */}
        <aside className="lg:col-span-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4">
          <h2 className="font-display text-sm font-bold text-slate-900 dark:text-white px-2 pb-3 border-b border-slate-100 dark:border-slate-800">
            10 Core HCI Concepts
          </h2>
          <div className="mt-2 space-y-1">
            {HCI_CONCEPTS.map((item) => {
              const active = item.id === selectedId;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm transition-colors ${
                    active
                      ? 'bg-blue-50 text-blue-700 font-semibold dark:bg-blue-950/60 dark:text-blue-300'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <span className="font-mono text-xs tabular-nums opacity-70">{item.number}</span>
                  <span className="truncate">{item.title}</span>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Selected Concept Content + Interactive Lab */}
        <div className="lg:col-span-8 space-y-6">
          <article className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8 space-y-6">
            <div>
              <p className="text-xs font-mono font-medium text-blue-700 dark:text-blue-400 mb-1">
                Concept {concept.number} of 10
              </p>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white">{concept.title}</h2>
            </div>

            <div className="space-y-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Definition</h3>
                <p>{concept.definition}</p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Explanation</h3>
                <p>{concept.explanation}</p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Real-World Example</h3>
                <p>{concept.realWorldExample}</p>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Advantages</h3>
                <ul className="list-disc pl-5 space-y-1">
                  {concept.advantages.map((adv) => (
                    <li key={adv}>{adv}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white mb-1">Application in Website Design</h3>
                <p>{concept.webApplication}</p>
              </div>
            </div>
          </article>

          {/* Interactive Demonstration Box */}
          <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:p-8">
            <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white mb-1">
              Interactive Demonstration
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-5">{concept.practicalDemoSummary}</p>

            {concept.id === 'fitts' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => startFittsTrial('small')}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Start Trial: Small Far Target (24px)
                  </button>
                  <button
                    type="button"
                    onClick={() => startFittsTrial('large')}
                    className="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    Start Trial: Large Close Target (56px)
                  </button>
                  {fittsResultMs !== null && (
                    <span className="font-mono text-sm font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                      Acquisition time: {fittsResultMs} ms
                    </span>
                  )}
                </div>

                <div className="relative h-44 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 p-4 flex items-center justify-between">
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {fittsStartMs !== null ? 'Move cursor to the blue target and click!' : 'Select a trial mode above.'}
                  </span>
                  {fittsStartMs !== null && (
                    <button
                      type="button"
                      onClick={hitFittsTarget}
                      style={{
                        width: fittsTargetSize === 'small' ? 24 : 112,
                        height: fittsTargetSize === 'small' ? 24 : 56,
                      }}
                      className="rounded-lg bg-blue-700 text-white text-xs font-semibold hover:bg-blue-800 transition-transform"
                      aria-label="Fitts Law Target"
                    >
                      {fittsTargetSize === 'large' ? 'Click Target' : ''}
                    </button>
                  )}
                </div>
              </div>
            )}

            {concept.id === 'hicks' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => startHickTrial(2)}
                    className="rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800"
                  >
                    Test 2 Choices
                  </button>
                  <button
                    type="button"
                    onClick={() => startHickTrial(8)}
                    className="rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    Test 8 Choices
                  </button>
                  {hickResultMs !== null && (
                    <span className="font-mono text-sm font-semibold tabular-nums text-emerald-700 dark:text-emerald-400">
                      Reaction time ({hickMode} choices): {hickResultMs} ms
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Target action to find: <strong className="text-slate-900 dark:text-white">{hickTarget}</strong>
                </p>
                <div className="flex flex-wrap gap-2">
                  {(hickMode === 2 ? hickOptions2 : hickOptions8).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => pickHickOption(opt)}
                      className="rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-xs font-medium hover:bg-blue-50 dark:hover:bg-blue-950"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {concept.id === 'gestalt' && (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    setGestaltGrouped((v) => !v);
                    markSelfEvalIfActive();
                  }}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  Toggle Proximity Grouping ({gestaltGrouped ? 'Grouped' : 'Ungrouped'})
                </button>
                <div
                  className={`rounded-lg border border-slate-200 dark:border-slate-800 p-5 bg-slate-50 dark:bg-slate-950 ${
                    gestaltGrouped ? 'space-y-6' : 'space-y-2'
                  }`}
                >
                  <div className={gestaltGrouped ? 'space-y-1' : 'space-y-2'}>
                    <label className="block text-xs font-medium">Account Email</label>
                    <input
                      type="text"
                      readOnly
                      value="participant@uxmate.edu"
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs"
                    />
                  </div>
                  <div className={gestaltGrouped ? 'space-y-1' : 'space-y-2'}>
                    <label className="block text-xs font-medium">Department</label>
                    <input
                      type="text"
                      readOnly
                      value="Computer Engineering"
                      className="w-full rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs"
                    />
                  </div>
                </div>
              </div>
            )}

            {concept.id === 'heuristics' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {NIELSEN_10.map((h) => (
                  <label
                    key={h}
                    className="flex items-center gap-2.5 rounded-lg border border-slate-200 dark:border-slate-800 p-2.5 text-xs cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/50"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(checkedHeuristics[h])}
                      onChange={(e) => {
                        setCheckedHeuristics((prev) => ({ ...prev, [h]: e.target.checked }));
                        markSelfEvalIfActive();
                      }}
                      className="rounded border-slate-300"
                    />
                    <span>{h}</span>
                  </label>
                ))}
              </div>
            )}

            {!['fitts', 'hicks', 'gestalt', 'heuristics'].includes(concept.id) && (
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={triggerFeedbackDemo}
                  disabled={feedbackDemoState === 'saving'}
                  className="rounded-lg bg-blue-700 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 disabled:opacity-60 transition-colors"
                >
                  {feedbackDemoState === 'saving'
                    ? 'Applying Principle...'
                    : feedbackDemoState === 'saved'
                    ? 'Principle Verified'
                    : 'Test Interactive Feedback State'}
                </button>
                {feedbackDemoState === 'saved' && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Clear status confirmation displayed!</span>
                  </span>
                )}
                {feedbackDemoState !== 'idle' && (
                  <button
                    type="button"
                    onClick={() => setFeedbackDemoState('idle')}
                    className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-900 dark:hover:text-white"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
}
