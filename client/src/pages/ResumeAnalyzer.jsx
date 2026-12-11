import { useState } from 'react';
import { FileText, RotateCcw, Briefcase } from 'lucide-react';
import ResumeUpload from '../components/resume/ResumeUpload';
import ScoreCard from '../components/resume/ScoreCard';
import AnalysisResults from '../components/resume/AnalysisResults';
import JdMatchPanel from '../components/resume/JdMatchPanel';
import BulletRewriter from '../components/resume/BulletRewriter';
import PrintReportButton from '../components/common/PrintReportButton';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { uploadResume, analyzeResume, rewriteBullet } from '../services/api';

export default function ResumeAnalyzer() {
  const [step, setStep] = useState('upload');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleUpload = async (file, targetRole, jobDescription) => {
    setLoading(true);
    setError('');

    try {
      const uploadRes = await uploadResume(file);
      const { text, fileName } = uploadRes.data;

      setStep('analyzing');
      const analyzeRes = await analyzeResume(text, fileName, targetRole, jobDescription);
      setAnalysis(analyzeRes.data);
      setStep('results');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze resume. Please try again.');
      setStep('upload');
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyzeText = async (text, targetRole, jobDescription) => {
    setLoading(true);
    setError('');
    setStep('analyzing');

    try {
      const analyzeRes = await analyzeResume(text, 'Pasted Resume', targetRole, jobDescription);
      setAnalysis(analyzeRes.data);
      setStep('results');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to analyze resume. Please try again.');
      setStep('upload');
    } finally {
      setLoading(false);
    }
  };

  const handleRewrite = async (bullet, targetRole) => {
    const res = await rewriteBullet(bullet, targetRole);
    return res.data;
  };

  const handleReset = () => {
    setStep('upload');
    setAnalysis(null);
    setError('');
  };

  return (
    <div className="space-y-8">
      {/* Editorial Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#E5E2DC] dark:border-surface-800 animate-fade-in">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#C2410C] font-semibold mb-1.5">
            Document Critique
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#1C1917] dark:text-white tracking-tight">
            Resume Review
          </h1>
          <p className="text-sm text-[#57534E] dark:text-surface-400 mt-1">
            Audit formatting, quantified impact, ATS readiness, and JD keyword alignment.
          </p>
        </div>

        {step === 'results' && (
          <div className="flex items-center gap-2.5 print:hidden">
            <PrintReportButton title={`Viva Mind — ${analysis?.fileName || 'Resume Review'}`} />
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white dark:bg-surface-900 border border-[#E5E2DC] dark:border-surface-800 hover:border-[#C2410C] text-xs font-semibold text-[#1C1917] dark:text-surface-200 transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Review Another
            </button>
          </div>
        )}
      </div>

      {error && <ErrorMessage message={error} onRetry={handleReset} />}

      {step === 'upload' && (
        <div className="max-w-2xl">
          <ResumeUpload
            onUpload={handleUpload}
            onAnalyzeText={handleAnalyzeText}
            loading={loading}
          />
        </div>
      )}

      {step === 'analyzing' && (
        <div className="card p-14 flex items-center justify-center">
          <LoadingSpinner text="Running ATS diagnostics, impact review, and keyword analysis..." />
        </div>
      )}

      {step === 'results' && analysis && (
        <div className="space-y-6 animate-fade-in">
          <div className="flex flex-wrap items-center gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-white dark:bg-surface-900 border border-[#E5E2DC] dark:border-surface-800 font-medium text-[#1C1917] dark:text-surface-200">
              <FileText className="w-3.5 h-3.5 text-[#57534E]" />
              {analysis.fileName || 'Resume'}
            </span>
            {analysis.targetRole && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#FFF7ED] dark:bg-primary-950/30 border border-[#FED7AA] dark:border-primary-800 font-semibold text-[#C2410C] dark:text-primary-400">
                <Briefcase className="w-3 h-3" />
                {analysis.targetRole}
              </span>
            )}
          </div>

          <div className="grid md:grid-cols-[280px_1fr] gap-6 items-start">
            <ScoreCard
              score={analysis.score}
              atsScore={analysis.atsScore}
              atsBreakdown={analysis.atsBreakdown}
              summary={analysis.summary}
            />
            <div className="space-y-6">
              <AnalysisResults
                strengths={analysis.strengths}
                weaknesses={analysis.weaknesses}
                suggestions={analysis.suggestions}
              />
              {analysis.jdMatch && (
                <JdMatchPanel matchResult={analysis.jdMatch} />
              )}
            </div>
          </div>

          <div className="print:hidden">
            <BulletRewriter
              targetRole={analysis.targetRole || ''}
              onRewrite={handleRewrite}
            />
          </div>
        </div>
      )}
    </div>
  );
}
