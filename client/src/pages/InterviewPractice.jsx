import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowLeft, Play, Trash2, Clock } from 'lucide-react';
import RoleInput from '../components/interview/RoleInput';
import ResumeSelector from '../components/interview/ResumeSelector';
import InterviewSession from '../components/interview/InterviewSession';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { generateQuestions, getResumeHistory, getInterviewById } from '../services/api';

const ACTIVE_INTERVIEW_KEY = 'viva_active_interview';

export default function InterviewPractice() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [step, setStep] = useState('role');
  const [jobRole, setJobRole] = useState('');
  const [questions, setQuestions] = useState([]);
  const [attemptId, setAttemptId] = useState(null);
  const [initialIndex, setInitialIndex] = useState(0);
  const [initialResults, setInitialResults] = useState([]);
  const [savedResumes, setSavedResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState(null);
  const [resumeGrounded, setResumeGrounded] = useState(false);
  const [pendingResume, setPendingResume] = useState(null);
  const [loadingResume, setLoadingResume] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getResumeHistory()
      .then((res) => setSavedResumes(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const resumeAttemptId = searchParams.get('resumeAttempt');

    if (resumeAttemptId) {
      setLoadingResume(true);
      getInterviewById(resumeAttemptId)
        .then((res) => {
          const attempt = res.data;
          if (
            attempt &&
            !attempt.completed &&
            Array.isArray(attempt.questions) &&
            attempt.questions.length > 0
          ) {
            const mappedResults = (attempt.answers || []).map((a) => ({
              score: a.score,
              feedback: a.feedback,
              betterAnswer: a.betterAnswer,
              question: a.question,
              difficulty: a.difficulty,
              answer: a.userAnswer,
            }));
            const nextIndex = Math.min(mappedResults.length, attempt.questions.length - 1);
            setPendingResume({
              attemptId: attempt._id,
              jobRole: attempt.jobRole,
              questions: attempt.questions,
              currentIndex: nextIndex,
              results: mappedResults,
              resumeGrounded: false,
            });
          }
        })
        .catch(() => {
          setError('Could not load the requested interview session.');
        })
        .finally(() => {
          setLoadingResume(false);
        });
      return;
    }

    try {
      const raw = localStorage.getItem(ACTIVE_INTERVIEW_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (
        saved &&
        Array.isArray(saved.questions) &&
        saved.questions.length > 0 &&
        (saved.results?.length || 0) < saved.questions.length
      ) {
        setPendingResume(saved);
      } else {
        localStorage.removeItem(ACTIVE_INTERVIEW_KEY);
      }
    } catch {
      localStorage.removeItem(ACTIVE_INTERVIEW_KEY);
    }
  }, [searchParams]);

  const clearResumeParam = () => {
    if (searchParams.has('resumeAttempt')) {
      const next = new URLSearchParams(searchParams);
      next.delete('resumeAttempt');
      setSearchParams(next, { replace: true });
    }
  };

  const handleResumeSession = () => {
    if (!pendingResume) return;
    setJobRole(pendingResume.jobRole || '');
    setQuestions(pendingResume.questions || []);
    setAttemptId(pendingResume.attemptId || null);
    setInitialIndex(pendingResume.currentIndex || 0);
    setInitialResults(Array.isArray(pendingResume.results) ? pendingResume.results : []);
    setResumeGrounded(Boolean(pendingResume.resumeGrounded));
    setPendingResume(null);
    setError('');
    clearResumeParam();
    setStep('interview');
  };

  const handleDiscardResume = () => {
    localStorage.removeItem(ACTIVE_INTERVIEW_KEY);
    setPendingResume(null);
    clearResumeParam();
  };

  const handleGenerateQuestions = async (role) => {
    localStorage.removeItem(ACTIVE_INTERVIEW_KEY);
    setPendingResume(null);
    setInitialIndex(0);
    setInitialResults([]);
    setJobRole(role);
    setStep('generating');
    setError('');

    try {
      const res = await generateQuestions(role, selectedResumeId);
      const list = Array.isArray(res.data?.questions) ? res.data.questions : [];
      if (list.length === 0) {
        throw new Error('No questions were generated. Please try again.');
      }
      setQuestions(list);
      setAttemptId(res.data.attemptId);
      setResumeGrounded(Boolean(res.data.resumeGrounded));
      setStep('interview');
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to generate questions. Please try again.');
      setStep('role');
    }
  };

  const handleRestart = () => {
    localStorage.removeItem(ACTIVE_INTERVIEW_KEY);
    setStep('role');
    setQuestions([]);
    setAttemptId(null);
    setInitialIndex(0);
    setInitialResults([]);
    setJobRole('');
    setResumeGrounded(false);
    setPendingResume(null);
    setError('');
    clearResumeParam();
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#E5E2DC] dark:border-surface-800 animate-fade-in">
        <div>
          <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#C2410C] font-semibold mb-1.5">
            Mock Session
          </p>
          <h1 className="font-serif text-3xl font-semibold text-[#1C1917] dark:text-white tracking-tight">
            Interview Practice
          </h1>
          <p className="text-sm text-[#57534E] dark:text-surface-400 mt-1">
            Rehearse 15 structured questions across Easy, Medium, and Hard tiers—by text or voice.
          </p>
        </div>

        {step === 'interview' && (
          <button
            onClick={handleRestart}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-white dark:bg-surface-900 border border-[#E5E2DC] dark:border-surface-800 hover:border-[#C2410C] text-xs font-semibold text-[#1C1917] dark:text-surface-200 transition-colors print:hidden"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Change Role
          </button>
        )}
      </div>

      {error && <ErrorMessage message={error} onRetry={handleRestart} />}

      {step === 'role' && (
        <div className="max-w-2xl space-y-5">
          {loadingResume && (
            <div className="card p-6 flex items-center justify-center">
              <LoadingSpinner text="Loading saved interview session..." />
            </div>
          )}

          {!loadingResume && pendingResume && (
            <div className="card p-5 border-[#FED7AA] dark:border-primary-800/70 bg-[#FFF7ED]/70 dark:bg-[#2A1710]/60 animate-fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-white dark:bg-surface-900 border border-[#FED7AA] dark:border-primary-800 flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="w-4 h-4 text-[#C2410C]" />
                  </div>
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#C2410C] font-semibold">
                      Unfinished Session Found
                    </p>
                    <p className="font-serif text-base font-semibold text-[#1C1917] dark:text-white mt-0.5">
                      {pendingResume.jobRole}
                    </p>
                    <p className="text-xs text-[#57534E] dark:text-surface-400 mt-0.5">
                      {pendingResume.results?.length || 0} of {pendingResume.questions.length} questions answered
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={handleDiscardResume}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white dark:bg-surface-900 border border-[#E5E2DC] dark:border-surface-700 hover:border-[#B91C1C] text-xs font-semibold text-[#57534E] hover:text-[#B91C1C] dark:text-surface-300 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Discard
                  </button>
                  <button
                    type="button"
                    onClick={handleResumeSession}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-[#FAF9F6] text-xs font-semibold transition-colors"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Resume Session
                  </button>
                </div>
              </div>
            </div>
          )}

          {savedResumes.length > 0 && (
            <div className="card p-6 sm:p-7">
              <ResumeSelector
                resumes={savedResumes}
                selectedResumeId={selectedResumeId}
                onSelect={setSelectedResumeId}
              />
            </div>
          )}

          <div className="card p-6 sm:p-8">
            <h2 className="font-serif text-xl font-semibold text-[#1C1917] dark:text-white mb-1">
              Choose a Target Role
            </h2>
            <p className="text-xs text-[#57534E] dark:text-surface-400 mb-5">
              Select a track below or type a custom role to generate tailored interview questions.
            </p>
            <RoleInput onSubmit={handleGenerateQuestions} loading={false} />
          </div>
        </div>
      )}

      {step === 'generating' && (
        <div className="card p-14 flex items-center justify-center">
          <LoadingSpinner text={`Preparing 15 interview questions for "${jobRole}"...`} />
        </div>
      )}

      {step === 'interview' && (
        <div className="max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-block px-3 py-1 rounded-md bg-[#FFF7ED] dark:bg-primary-950/30 border border-[#FED7AA] dark:border-primary-800 text-xs font-semibold text-[#C2410C] dark:text-primary-400">
              {jobRole}
            </span>
            {resumeGrounded && (
              <span className="inline-block px-3 py-1 rounded-md bg-[#F0FDF4] dark:bg-emerald-950/30 border border-[#BBF7D0] dark:border-emerald-800 text-xs font-semibold text-[#15803D] dark:text-emerald-400">
                Resume-Grounded
              </span>
            )}
          </div>
          <InterviewSession
            questions={questions}
            attemptId={attemptId}
            jobRole={jobRole}
            resumeGrounded={resumeGrounded}
            initialIndex={initialIndex}
            initialResults={initialResults}
            onRestart={handleRestart}
          />
        </div>
      )}
    </div>
  );
}
