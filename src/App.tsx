import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { SelfEvalProvider } from './context/SelfEvalContext';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { DashboardPage } from './pages/DashboardPage';
import { LearningCenterPage } from './pages/LearningCenterPage';
import { UsabilityLabPage } from './pages/UsabilityLabPage';
import { UsabilityEvaluationPage } from './pages/UsabilityEvaluationPage';
import { SusQuestionnairePage } from './pages/SusQuestionnairePage';
import { AccessibilityCheckerPage } from './pages/AccessibilityCheckerPage';
import { EvaluateUxmatePage } from './pages/EvaluateUxmatePage';
import { FeedbackPage } from './pages/FeedbackPage';
import { ReportsPage } from './pages/ReportsPage';
import { ProfilePage } from './pages/ProfilePage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AboutProjectPage } from './pages/AboutProjectPage';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <SelfEvalProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<LandingPage />} />
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/about" element={<AboutProjectPage />} />

                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <DashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/learn"
                  element={
                    <ProtectedRoute>
                      <LearningCenterPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/lab"
                  element={
                    <ProtectedRoute>
                      <UsabilityLabPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/evaluate"
                  element={
                    <ProtectedRoute>
                      <UsabilityEvaluationPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/sus"
                  element={
                    <ProtectedRoute>
                      <SusQuestionnairePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/accessibility"
                  element={
                    <ProtectedRoute>
                      <AccessibilityCheckerPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/evaluate-uxmate"
                  element={
                    <ProtectedRoute>
                      <EvaluateUxmatePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/feedback"
                  element={
                    <ProtectedRoute>
                      <FeedbackPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/reports"
                  element={
                    <ProtectedRoute>
                      <ReportsPage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/profile"
                  element={
                    <ProtectedRoute>
                      <ProfilePage />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute>
                      <AdminDashboardPage />
                    </ProtectedRoute>
                  }
                />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </SelfEvalProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
  );
}
