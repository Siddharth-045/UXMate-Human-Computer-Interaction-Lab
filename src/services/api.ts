import type {
  AccessibilityAuditRecord,
  AccessibilityCheckItem,
  DashboardAnalytics,
  EvaluationRecord,
  FeedbackRecord,
  ReportsAnalytics,
  SelfEvalSessionRecord,
  SusRecord,
  UsabilityTestRecord,
  User,
} from '../types';

let inMemoryToken: string | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

async function apiRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> | undefined),
  };

  if (inMemoryToken) {
    headers.Authorization = `Bearer ${inMemoryToken}`;
  }

  const response = await fetch(path, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(typeof data?.error === 'string' ? data.error : `Request failed (${response.status})`);
  }
  return data as T;
}

export const api = {
  getAdminStatus: () => apiRequest<{ hasAdmin: boolean; envPasscodeConfigured: boolean }>('/api/admin/status'),

  register: (payload: { name: string; email: string; password: string; role: 'participant' | 'researcher' }) =>
    apiRequest<{ token: string; user: User }>('/api/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<{ token: string; user: User }>('/api/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  claimAdmin: (payload: { name: string; email: string; password: string; passcode?: string }) =>
    apiRequest<{ token: string; user: User }>('/api/admin/claim', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getProfile: () =>
    apiRequest<{
      user: User;
      stats: { testCount: number; evalCount: number; susCount: number; feedbackCount: number; auditCount: number };
    }>('/api/profile'),

  updateProfile: (name: string) =>
    apiRequest<{ user: User }>('/api/profile', {
      method: 'PATCH',
      body: JSON.stringify({ name }),
    }),

  submitTest: (payload: {
    test_name: string;
    task_status: 'completed' | 'partial' | 'abandoned';
    completion_time: number;
    error_count: number;
    difficulty_rating: number;
    notes?: string;
    session_type?: 'lab' | 'evaluate_uxmate';
  }) =>
    apiRequest<UsabilityTestRecord>('/api/tests', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getTests: (scope?: 'all') =>
    apiRequest<UsabilityTestRecord[]>(scope === 'all' ? '/api/tests?scope=all' : '/api/tests'),

  submitEvaluation: (payload: {
    target_name: string;
    learnability: number;
    efficiency: number;
    memorability: number;
    error_prevention: number;
    satisfaction: number;
    navigation: number;
    consistency: number;
    accessibility: number;
    feedback?: string;
  }) =>
    apiRequest<{ evaluation: EvaluationRecord; classification: string }>('/api/evaluations', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getEvaluations: (scope?: 'all') =>
    apiRequest<EvaluationRecord[]>(scope === 'all' ? '/api/evaluations?scope=all' : '/api/evaluations'),

  submitSus: (payload: {
    target_name: string;
    q1: number;
    q2: number;
    q3: number;
    q4: number;
    q5: number;
    q6: number;
    q7: number;
    q8: number;
    q9: number;
    q10: number;
  }) =>
    apiRequest<{ response: SusRecord; adjustedScores: number[]; interpretation: string }>('/api/sus', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getSusResults: (scope?: 'all') =>
    apiRequest<SusRecord[]>(scope === 'all' ? '/api/sus/results?scope=all' : '/api/sus/results'),

  submitAccessibilityAudit: (payload: {
    target_name: string;
    passed_count: number;
    failed_count: number;
    score: number;
    details: AccessibilityCheckItem[];
  }) =>
    apiRequest<AccessibilityAuditRecord>('/api/accessibility', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getAccessibilityAudits: (scope?: 'all') =>
    apiRequest<AccessibilityAuditRecord[]>(scope === 'all' ? '/api/accessibility?scope=all' : '/api/accessibility'),

  submitFeedback: (payload: { rating: number; category: string; message: string }) =>
    apiRequest<FeedbackRecord>('/api/feedback', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getFeedback: () => apiRequest<FeedbackRecord[]>('/api/feedback'),

  updateFeedbackStatus: (id: number, status: 'open' | 'in_review' | 'resolved') =>
    apiRequest<FeedbackRecord>(`/api/feedback/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  deleteFeedback: (id: number) =>
    apiRequest<{ deleted: boolean; id: number }>(`/api/feedback/${id}`, {
      method: 'DELETE',
    }),

  submitSelfEvalSession: (payload: {
    participant_label: string;
    tasks_completed: number;
    total_time_sec: number;
    total_errors: number;
    sus_score: number;
    feedback_id?: number;
  }) =>
    apiRequest<SelfEvalSessionRecord>('/api/evaluate-uxmate', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getSelfEvalSessions: () => apiRequest<SelfEvalSessionRecord[]>('/api/evaluate-uxmate'),

  getDashboardAnalytics: () => apiRequest<DashboardAnalytics>('/api/analytics/dashboard'),

  getReportsAnalytics: () => apiRequest<ReportsAnalytics>('/api/analytics/reports'),

  getAdminUsers: () =>
    apiRequest<Array<User & { test_count: number; eval_count: number; sus_count: number }>>('/api/admin/users'),

  getAdminOverview: () =>
    apiRequest<{
      usersCount: number;
      testsCount: number;
      evalsCount: number;
      susCount: number;
      openFeedbackCount: number;
      selfEvalCount: number;
    }>('/api/admin/overview'),
};
