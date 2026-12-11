import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion as Motion } from 'framer-motion';
import {
  FileText,
  MessageSquare,
  Clock,
  ArrowRight,
  ChevronRight,
  Trophy,
  Sparkles,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getHistorySummary } from '../services/api';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';

function getTimeOfDayGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

function getFirstName(fullName) {
  if (!fullName) return '';
  return fullName.trim().split(/\s+/)[0];
}

function formatDate(date) {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getScoreBadgeClasses(score) {
  if (score >= 75) {
    return 'text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0] dark:bg-emerald-950/30 dark:border-emerald-800';
  }
  if (score >= 50) {
    return 'text-[#B45309] bg-[#FFFBEB] border-[#FDE68A] dark:bg-amber-950/30 dark:border-amber-800';
  }
  return 'text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA] dark:bg-red-950/30 dark:border-red-900';
}

const quickActions = [
  {
    to: '/resume',
    icon: FileText,
    title: 'Resume Review',
    description: 'Run an ATS check, match a job description, and sharpen your bullet points.',
    cta: 'Analyze Resume',
    accent: 'text-[#C2410C]',
  },
  {
    to: '/interview',
    icon: MessageSquare,
    title: 'Interview Practice',
    description: 'Rehearse role-specific questions with voice or timed written responses.',
    cta: 'Start Session',
    accent: 'text-[#15803D]',
  },
  {
    to: '/history',
    icon: Clock,
    title: 'Archive',
    description: 'Revisit past resume critiques, mock interview transcripts, and score trends.',
    cta: 'Open Archive',
    accent: 'text-[#1C1917] dark:text-white',
  },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchSummary = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getHistorySummary();
      setResumes(res.data?.resumes || []);
      setInterviews(res.data?.interviews || []);
    } catch {
      setError('Failed to load your dashboard summary.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const firstName = getFirstName(user?.name);
  const greeting = getTimeOfDayGreeting();

  const avgResumeScore = resumes.length
    ? Math.round(resumes.reduce((sum, r) => sum + (r.score || 0), 0) / resumes.length)
    : 0;

  const avgInterviewScore = interviews.length
    ? Math.round(interviews.reduce((sum, i) => sum + (i.overallScore || 0), 0) / interviews.length)
    : 0;

  const recentActivities = [
    ...resumes.map((r) => ({
      id: `resume-${r._id}`,
      type: 'resume',
      title: r.fileName || 'Resume Review',
      subtitle: r.targetRole || 'General ATS Critique',
      score: r.score ?? 0,
      date: r.createdAt,
    })),
    ...interviews.map((i) => ({
      id: `interview-${i._id}`,
      type: 'interview',
      title: i.jobRole || 'Mock Interview',
      subtitle: 'Interview Practice',
      score: i.overallScore ?? 0,
      date: i.createdAt,
    })),
  ]
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 3);

  return (
    <div className="space-y-8">
      {/* Editorial Greeting Header */}
      <Motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="pb-5 border-b border-[#E5E2DC] dark:border-surface-800 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4"
      >
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#C2410C] font-semibold mb-1.5 inline-flex items-center gap-1.5">
            <Sparkles className="w-3 h-3" />
            {user?.name ? `Welcome back, ${user.name}` : 'Welcome back'}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-[#1C1917] dark:text-white tracking-tight">
            {firstName ? `${greeting}, ${firstName}` : greeting}
          </h1>
          <p className="text-sm text-[#57534E] dark:text-surface-400 mt-1">
            Your editorial studio for resume refinement and interview preparation.
          </p>
        </div>

        <Link
          to="/resume"
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-[#FAF9F6] text-xs font-semibold transition-colors self-start sm:self-auto"
        >
          New Resume Review
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </Motion.div>

      {/* Personal Stats */}
      <Motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
        className="grid grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="card p-4 sm:p-5">
          <p className="text-xs font-medium text-[#57534E] dark:text-surface-400">
            Resumes Reviewed
          </p>
          <p className="font-mono text-2xl font-bold text-[#1C1917] dark:text-white mt-1.5">
            {loading ? '—' : resumes.length}
          </p>
        </div>

        <div className="card p-4 sm:p-5">
          <p className="text-xs font-medium text-[#57534E] dark:text-surface-400">
            Avg Resume Score
          </p>
          <p className="font-mono text-2xl font-bold text-[#C2410C] mt-1.5">
            {loading ? '—' : `${avgResumeScore}%`}
          </p>
        </div>

        <div className="card p-4 sm:p-5">
          <p className="text-xs font-medium text-[#57534E] dark:text-surface-400">
            Interviews Completed
          </p>
          <p className="font-mono text-2xl font-bold text-[#1C1917] dark:text-white mt-1.5">
            {loading ? '—' : interviews.length}
          </p>
        </div>

        <div className="card p-4 sm:p-5">
          <p className="text-xs font-medium text-[#57534E] dark:text-surface-400">
            Avg Interview Score
          </p>
          <p className="font-mono text-2xl font-bold text-[#15803D] mt-1.5">
            {loading ? '—' : `${avgInterviewScore}%`}
          </p>
        </div>
      </Motion.div>

      {/* Quick Action Cards */}
      <Motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-3"
      >
        <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#57534E] dark:text-surface-400 font-semibold">
          Quick Actions
        </h2>
        <div className="grid md:grid-cols-3 gap-4">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.to}
                to={action.to}
                className="card p-5 flex flex-col justify-between gap-4 group hover:border-[#C2410C]/40 dark:hover:border-[#C2410C]/40"
              >
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-lg bg-[#FAF9F6] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700 flex items-center justify-center">
                    <Icon className={`w-5 h-5 ${action.accent}`} />
                  </div>
                  <div>
                    <h3 className="font-serif text-lg font-semibold text-[#1C1917] dark:text-white">
                      {action.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#57534E] dark:text-surface-400 mt-1 leading-relaxed">
                      {action.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs font-semibold text-[#C2410C]">
                  <span>{action.cta}</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </Motion.div>

      {/* Recent 3 Activities */}
      <Motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
        className="space-y-3"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#57534E] dark:text-surface-400 font-semibold">
            Recent Activity
          </h2>
          <Link
            to="/history"
            className="text-xs font-semibold text-[#C2410C] hover:text-[#9A3412] transition-colors inline-flex items-center gap-1"
          >
            View all
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {error && <ErrorMessage message={error} onRetry={fetchSummary} />}

        {loading ? (
          <div className="card p-10 flex items-center justify-center">
            <LoadingSpinner text="Loading recent activity..." />
          </div>
        ) : recentActivities.length === 0 ? (
          <div className="card p-10 text-center space-y-3">
            <FileText className="w-8 h-8 text-[#A8A29E] mx-auto" />
            <div>
              <p className="font-serif text-lg font-semibold text-[#1C1917] dark:text-white">
                No activity recorded yet
              </p>
              <p className="text-xs sm:text-sm text-[#57534E] dark:text-surface-400 mt-1">
                Start with a resume review or a mock interview to see your progress here.
              </p>
            </div>
            <div className="pt-1 flex items-center justify-center gap-3">
              <Link
                to="/resume"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-[#FAF9F6] text-xs font-semibold transition-colors"
              >
                Review a Resume
              </Link>
              <Link
                to="/interview"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white dark:bg-surface-900 border border-[#E5E2DC] dark:border-surface-800 text-xs font-semibold text-[#1C1917] dark:text-white transition-colors"
              >
                Practice Interview
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-3">
            {recentActivities.map((item) => (
              <Link
                key={item.id}
                to="/history"
                className="card p-4 flex items-center gap-4 group"
              >
                <div
                  className={`w-11 h-11 rounded-lg border flex items-center justify-center shrink-0 ${getScoreBadgeClasses(
                    item.score
                  )}`}
                >
                  {item.type === 'resume' ? (
                    <span className="font-mono text-sm font-bold">{item.score}</span>
                  ) : (
                    <Trophy className="w-4 h-4" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-semibold text-[#1C1917] dark:text-white truncate">
                      {item.title}
                    </p>
                    <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-[#FAF9F6] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700 text-[#57534E] dark:text-surface-400 text-[10px] font-medium">
                      {item.subtitle}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-[#57534E] dark:text-surface-400 mt-0.5">
                    {formatDate(item.date)}
                    {item.type === 'interview' && ` · Score: ${item.score}%`}
                  </p>
                </div>

                <ChevronRight className="w-4 h-4 text-[#A8A29E] group-hover:translate-x-0.5 transition-transform shrink-0" />
              </Link>
            ))}
          </div>
        )}
      </Motion.div>
    </div>
  );
}
