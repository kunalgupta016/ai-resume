import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { FileText, Briefcase, Calendar, ArrowRight, AlertCircle, Sparkles } from 'lucide-react';
import ScoreCard from '../components/resume/ScoreCard';
import AnalysisResults from '../components/resume/AnalysisResults';
import JdMatchPanel from '../components/resume/JdMatchPanel';
import PrintReportButton from '../components/common/PrintReportButton';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getSharedCritique } from '../services/api';

export default function SharedCritiquePage() {
  const { token } = useParams();
  const [critique, setCritique] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    const loadCritique = async () => {
      setLoading(true);
      setError('');
      try {
        const res = await getSharedCritique(token);
        if (active) {
          setCritique(res.data);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.error ||
              'This shared critique link is invalid or is no longer available.'
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    if (token) {
      loadCritique();
    } else {
      setError('Missing share token.');
      setLoading(false);
    }

    return () => {
      active = false;
    };
  }, [token]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] dark:bg-surface-950">
        <LoadingSpinner text="Loading shared resume critique..." />
      </div>
    );
  }

  if (error || !critique) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF9F6] dark:bg-surface-950 px-4">
        <div className="max-w-md w-full card p-8 text-center space-y-4">
          <div className="w-11 h-11 rounded-full bg-[#FEF2F2] dark:bg-red-950/40 border border-[#FECACA] dark:border-red-900/60 flex items-center justify-center mx-auto">
            <AlertCircle className="w-5 h-5 text-[#B91C1C] dark:text-red-400" />
          </div>
          <h1 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-white">
            Critique Unavailable
          </h1>
          <p className="text-sm text-[#57534E] dark:text-surface-400">
            {error || 'We could not find this shared resume critique.'}
          </p>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold transition-colors"
          >
            Go to Viva Mind
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>
    );
  }

  const formattedDate = critique.createdAt
    ? new Date(critique.createdAt).toLocaleDateString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
      })
    : '';

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-surface-950 text-[#1C1917] dark:text-surface-100">
      {/* Top Bar */}
      <header className="border-b border-[#E5E2DC] dark:border-surface-800 bg-white/80 dark:bg-surface-900/80 backdrop-blur-sm print:hidden">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 font-serif text-lg font-semibold text-[#1C1917] dark:text-white">
            <Sparkles className="w-4 h-4 text-[#C2410C]" />
            <span>Viva Mind</span>
          </Link>

          <div className="flex items-center gap-2.5">
            <PrintReportButton title={`Viva Mind — ${critique.fileName || 'Shared Critique'}`} />
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-white text-xs font-semibold transition-colors"
            >
              Analyze Your Resume
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-10 space-y-8">
        <div className="pb-5 border-b border-[#E5E2DC] dark:border-surface-800 space-y-3">
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#C2410C] font-semibold">
            Shared Read-Only Scorecard
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#1C1917] dark:text-white tracking-tight">
            Resume Critique Report
          </h1>

          <div className="flex flex-wrap items-center gap-2.5 text-xs pt-1">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white dark:bg-surface-900 border border-[#E5E2DC] dark:border-surface-800 font-medium text-[#1C1917] dark:text-surface-200">
              <FileText className="w-3.5 h-3.5 text-[#57534E]" />
              {critique.fileName || 'Resume'}
            </span>
            {critique.targetRole && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#FFF7ED] dark:bg-primary-950/30 border border-[#FED7AA] dark:border-primary-800 font-semibold text-[#C2410C] dark:text-primary-400">
                <Briefcase className="w-3 h-3" />
                {critique.targetRole}
              </span>
            )}
            {formattedDate && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white dark:bg-surface-900 border border-[#E5E2DC] dark:border-surface-800 text-[#57534E] dark:text-surface-400 font-mono">
                <Calendar className="w-3 h-3" />
                {formattedDate}
              </span>
            )}
          </div>
        </div>

        <div className="grid md:grid-cols-[280px_1fr] gap-6 items-start">
          <ScoreCard
            score={critique.score}
            atsScore={critique.atsScore}
            atsBreakdown={critique.atsBreakdown}
            summary={critique.summary}
          />
          <div className="space-y-6">
            <AnalysisResults
              strengths={critique.strengths}
              weaknesses={critique.weaknesses}
              suggestions={critique.suggestions}
            />
            {critique.jdMatch && (
              <JdMatchPanel matchResult={critique.jdMatch} />
            )}
          </div>
        </div>

        <footer className="pt-4 border-t border-[#E5E2DC] dark:border-surface-800 text-center text-xs text-[#57534E] dark:text-surface-400">
          Read-only critique generated with Viva Mind.
        </footer>
      </main>
    </div>
  );
}
