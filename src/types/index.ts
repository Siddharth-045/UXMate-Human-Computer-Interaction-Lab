export type UserRole = 'participant' | 'researcher' | 'admin';

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  created_at: string;
}

export interface UsabilityTestRecord {
  id: number;
  user_id: number;
  user_name?: string;
  user_email?: string;
  test_name: string;
  task_status: 'completed' | 'partial' | 'abandoned';
  completion_time: number;
  error_count: number;
  difficulty_rating: number;
  notes: string;
  session_type: 'lab' | 'evaluate_uxmate';
  created_at: string;
}

export interface EvaluationRecord {
  id: number;
  user_id: number;
  user_name?: string;
  user_email?: string;
  target_name: string;
  learnability: number;
  efficiency: number;
  memorability: number;
  error_prevention: number;
  satisfaction: number;
  navigation: number;
  consistency: number;
  accessibility: number;
  overall_score: number;
  feedback: string;
  created_at: string;
}

export interface SusRecord {
  id: number;
  user_id: number;
  user_name?: string;
  user_email?: string;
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
  sus_score: number;
  created_at: string;
}

export interface FeedbackRecord {
  id: number;
  user_id: number;
  user_name?: string;
  user_email?: string;
  rating: number;
  category: string;
  message: string;
  status: 'open' | 'in_review' | 'resolved';
  created_at: string;
}

export interface AccessibilityCheckItem {
  id: string;
  label: string;
  passed: boolean;
  details: string;
  suggestion: string;
}

export interface AccessibilityAuditRecord {
  id: number;
  user_id: number;
  user_name?: string;
  target_name: string;
  passed_count: number;
  failed_count: number;
  score: number;
  details_json: string;
  created_at: string;
}

export interface SelfEvalSessionRecord {
  id: number;
  user_id: number;
  user_name?: string;
  participant_label: string;
  tasks_completed: number;
  total_time_sec: number;
  total_errors: number;
  sus_score: number;
  feedback_id: number | null;
  created_at: string;
}

export interface DashboardAnalytics {
  scope: 'lab' | 'personal';
  kpis: {
    totalTests: number;
    completedEvaluations: number;
    avgUsabilityScore: number | null;
    avgAccessibilityScore: number | null;
    avgSatisfactionScore: number | null;
    avgSusScore: number | null;
    susCount: number;
    auditCount: number;
  };
  categoryAverages: Array<{ category: string; score: number }>;
  satisfactionDistribution: Array<{ rating: number; count: number }>;
  weeklyActivity: Array<{ day: string; tests: number }>;
  accessibilityHistory: Array<{
    target_name: string;
    passed_count: number;
    failed_count: number;
    score: number;
    day: string;
  }>;
  recentActivities: Array<{
    type: string;
    title: string;
    detail: string;
    created_at: string;
  }>;
}

export interface ReportsAnalytics {
  scope: 'lab' | 'personal';
  summary: {
    totalParticipants: number;
    totalTests: number;
    completedTests: number;
    avgSusScore: number | null;
    susCount: number;
    overallUsabilityScore: number | null;
    evaluationCount: number;
    avgAccessibilityScore: number | null;
    auditCount: number;
    avgUserSatisfaction: number | null;
    feedbackCount: number;
  };
  categoryComparison: Array<{ category: string; score: number }>;
  commonProblems: Array<{ category: string; count: number; avg_rating: number }>;
  testBreakdown: Array<{
    test_name: string;
    runs: number;
    avg_time: number;
    avg_errors: number;
    avg_difficulty: number;
  }>;
  susTrend: Array<{ id: number; target_name: string; sus_score: number; day: string }>;
  satisfactionPie: Array<{ rating: number; count: number }>;
}
