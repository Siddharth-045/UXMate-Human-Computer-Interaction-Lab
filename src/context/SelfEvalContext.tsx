import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface SelfEvalTask {
  id: string;
  title: string;
  targetRoute: string;
  description: string;
  completed: boolean;
  timeSec: number;
  errors: number;
}

const INITIAL_TASKS: SelfEvalTask[] = [
  {
    id: 'task_learn',
    title: 'Explore HCI Learning Center',
    targetRoute: '/learn',
    description: 'Open the HCI Learning Center and test an interactive principle demo (such as Fitts’s Law or Hick’s Law).',
    completed: false,
    timeSec: 0,
    errors: 0,
  },
  {
    id: 'task_lab',
    title: 'Complete a Usability Lab Task',
    targetRoute: '/lab',
    description: 'Open the Usability Testing Lab and complete at least one interactive usability test.',
    completed: false,
    timeSec: 0,
    errors: 0,
  },
  {
    id: 'task_a11y',
    title: 'Run Accessibility Checker',
    targetRoute: '/accessibility',
    description: 'Open the Accessibility Checker and run a live page or markup audit.',
    completed: false,
    timeSec: 0,
    errors: 0,
  },
];

interface SelfEvalContextValue {
  isActive: boolean;
  participantLabel: string;
  setParticipantLabel: (label: string) => void;
  tasks: SelfEvalTask[];
  elapsedTotalSec: number;
  totalErrors: number;
  startSession: (label: string) => void;
  markTaskCompleted: (taskId: string) => void;
  recordError: () => void;
  resetSession: () => void;
}

const SelfEvalContext = createContext<SelfEvalContextValue | null>(null);

export function SelfEvalProvider({ children }: { children: React.ReactNode }) {
  const [isActive, setIsActive] = useState(false);
  const [participantLabel, setParticipantLabel] = useState('');
  const [tasks, setTasks] = useState<SelfEvalTask[]>(INITIAL_TASKS);
  const [startedAtMs, setStartedAtMs] = useState<number | null>(null);
  const [elapsedTotalSec, setElapsedTotalSec] = useState(0);
  const [totalErrors, setTotalErrors] = useState(0);

  useEffect(() => {
    if (!isActive || startedAtMs === null) return;
    const timer = window.setInterval(() => {
      setElapsedTotalSec(Math.round((Date.now() - startedAtMs) / 100) / 10);
    }, 500);
    return () => window.clearInterval(timer);
  }, [isActive, startedAtMs]);

  const startSession = useCallback((label: string) => {
    setParticipantLabel(label);
    setTasks(INITIAL_TASKS.map((t) => ({ ...t, completed: false, timeSec: 0, errors: 0 })));
    setStartedAtMs(Date.now());
    setElapsedTotalSec(0);
    setTotalErrors(0);
    setIsActive(true);
  }, []);

  const markTaskCompleted = useCallback(
    (taskId: string) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId && !t.completed
            ? {
                ...t,
                completed: true,
                timeSec: startedAtMs ? Math.round((Date.now() - startedAtMs) / 100) / 10 : 0,
              }
            : t
        )
      );
    },
    [startedAtMs]
  );

  const recordError = useCallback(() => {
    setTotalErrors((e) => e + 1);
  }, []);

  const resetSession = useCallback(() => {
    setIsActive(false);
    setStartedAtMs(null);
    setElapsedTotalSec(0);
    setTotalErrors(0);
    setTasks(INITIAL_TASKS.map((t) => ({ ...t })));
  }, []);

  return (
    <SelfEvalContext.Provider
      value={{
        isActive,
        participantLabel,
        setParticipantLabel,
        tasks,
        elapsedTotalSec,
        totalErrors,
        startSession,
        markTaskCompleted,
        recordError,
        resetSession,
      }}
    >
      {children}
    </SelfEvalContext.Provider>
  );
}

export function useSelfEval(): SelfEvalContextValue {
  const ctx = useContext(SelfEvalContext);
  if (!ctx) {
    throw new Error('useSelfEval must be used inside SelfEvalProvider');
  }
  return ctx;
}
