import { useState, useEffect } from 'react';
import { ArrowLeft } from 'lucide-react';
import RoleInput from '../components/interview/RoleInput';
import ResumeSelector from '../components/interview/ResumeSelector';
import InterviewSession from '../components/interview/InterviewSession';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import { generateQuestions, getResumeHistory } from '../services/api';

export default function InterviewPractice() {
  const [step, setStep] = useState('role');
  const [jobRole, setJobRole] = useState('');
  const [questions, setQuestions] = useState([]);
  const [attemptId, setAttemptId] = useState(null);
  const [savedResumes, setSavedResumes] = useState([]);
  const [selectedResumeId, setSelectedResumeId] = useState(null);
  const [resumeGrounded, setResumeGrounded] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    getResumeHistory()
      .then((res) => setSavedResumes(res.data || []))
      .catch(() => {});
  }, []);

  const handleGenerateQuestions = async (role) => {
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
    setStep('role');
    setQuestions([]);
    setAttemptId(null);
    setJobRole('');
    setResumeGrounded(false);
    setError('');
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
            onRestart={handleRestart}
          />
        </div>
      )}
    </div>
  );
}
