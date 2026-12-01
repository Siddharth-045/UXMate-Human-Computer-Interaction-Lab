import React, { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  BookOpen,
  CheckSquare,
  ClipboardList,
  Eye,
  FlaskConical,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  ShieldCheck,
  Sun,
  User as UserIcon,
  X,
  Info,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useSelfEval } from '../context/SelfEvalContext';

interface NavEntry {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}

const WORKSPACE_NAV: NavEntry[] = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/learn', label: 'HCI Learning Center', icon: BookOpen },
  { to: '/lab', label: 'Usability Testing Lab', icon: FlaskConical },
  { to: '/evaluate', label: 'Usability Evaluation', icon: ClipboardList },
  { to: '/sus', label: 'SUS Questionnaire', icon: CheckSquare },
  { to: '/accessibility', label: 'Accessibility Checker', icon: Eye },
  { to: '/evaluate-uxmate', label: 'Evaluate UXMate', icon: Activity },
  { to: '/feedback', label: 'Feedback', icon: MessageSquare },
  { to: '/reports', label: 'Reports & Analytics', icon: BarChart3 },
  { to: '/profile', label: 'User Profile', icon: UserIcon },
  { to: '/about', label: 'About Project', icon: Info },
];

export function AppShell({ title, children }: { title: string; children: React.ReactNode }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const { isActive, tasks, elapsedTotalSec, markTaskCompleted } = useSelfEval();
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navList =
    user?.role === 'admin'
      ? [...WORKSPACE_NAV, { to: '/admin', label: 'Admin Dashboard', icon: ShieldCheck }]
      : WORKSPACE_NAV;

  const activeSelfEvalTask = tasks.find((t) => !t.completed && location.pathname === t.targetRoute);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="flex h-16 items-center justify-between px-6 border-b border-slate-200 dark:border-slate-800">
          <Link to="/" className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">
            UXMate
          </Link>
        </div>

        <nav aria-label="Workspace Navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {navList.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive: active }) =>
                  `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 dark:border-slate-800 p-4">
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user?.name}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate capitalize">{user?.role}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 flex w-72 max-w-full flex-col bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800">
            <div className="flex h-16 items-center justify-between px-5 border-b border-slate-200 dark:border-slate-800">
              <Link
                to="/"
                onClick={() => setSidebarOpen(false)}
                className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white"
              >
                UXMate
              </Link>
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close sidebar"
                className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav aria-label="Mobile Workspace Navigation" className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
              {navList.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setSidebarOpen(false)}
                    className={({ isActive: active }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
            <div className="border-t border-slate-200 dark:border-slate-800 p-4">
              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm px-4 sm:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation menu"
              className="lg:hidden rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400 truncate">
              <span className="hidden sm:inline">Workspace</span>
              <span className="hidden sm:inline" aria-hidden="true">/</span>
              <h1 className="font-display font-semibold text-slate-900 dark:text-white truncate">{title}</h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              <span className="hidden sm:inline">{theme === 'light' ? 'Dark Mode' : 'Light Mode'}</span>
            </button>

            <Link
              to="/lab"
              className="inline-flex items-center rounded-lg bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              Start Test
            </Link>
          </div>
        </header>

        {/* Active Evaluate UXMate Participant Runner Banner */}
        {isActive && location.pathname !== '/evaluate-uxmate' && (
          <div className="border-b border-blue-200 dark:border-blue-900 bg-blue-50 dark:bg-blue-950/50 px-4 sm:px-8 py-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-xs sm:text-sm text-blue-900 dark:text-blue-100">
                <span className="font-semibold">Evaluate UXMate Session Active</span>
                <span className="mx-2 text-blue-400" aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">{elapsedTotalSec.toFixed(1)}s elapsed</span>
                <span className="mx-2 text-blue-400" aria-hidden="true">·</span>
                <span>
                  {tasks.filter((t) => t.completed).length}/{tasks.length} tasks done
                </span>
              </div>
              <div className="flex items-center gap-2">
                {activeSelfEvalTask && (
                  <button
                    type="button"
                    onClick={() => markTaskCompleted(activeSelfEvalTask.id)}
                    className="rounded-lg bg-blue-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
                  >
                    Mark "{activeSelfEvalTask.title}" Complete
                  </button>
                )}
                <Link
                  to="/evaluate-uxmate"
                  className="rounded-lg border border-blue-300 dark:border-blue-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-blue-800 dark:text-blue-200 hover:bg-blue-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  Return to Protocol
                </Link>
              </div>
            </div>
          </div>
        )}

        <main id="main-content" className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
