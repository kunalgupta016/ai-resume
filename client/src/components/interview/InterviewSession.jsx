import { useState } from 'react';
import { Trophy, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import QuestionCard from './QuestionCard';
import AnswerInput from './AnswerInput';
import FeedbackCard from './FeedbackCard';
import PrintReportButton from '../common/PrintReportButton';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import { evaluateAnswer } from '../../services/api';

export default function InterviewSession({ questions = [], attemptId, jobRole, onRestart }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [phase, setPhase] = useState('answering');
  const [feedback, setFeedback] = useState(null);
  const [results, setResults] = useState([]);
  const [expandedResult, setExpandedResult] = useState(null);
  const [error, setError] = useState('');

  if (!questions || questions.length === 0) {
    return (
      <div className="card p-8 text-center space-y-4">
        <p className="text-sm text-[#57534E] dark:text-surface-400">No questions available for this session.</p>
        <button
          onClick={onRestart}
          className="px-5 py-2.5 rounded-lg bg-[#C2410C] text-[#FAF9F6] text-sm font-semibold"
        >
          Choose Another Role
        </button>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  const handleSubmitAnswer = async (answer) => {
    setPhase('evaluating');
    setError('');

    try {
      const res = await evaluateAnswer({
        attemptId,
        question: currentQuestion.question,
        answer,
        jobRole,
        difficulty: currentQuestion.difficulty,
        questionIndex: currentIndex
      });

      setFeedback(res.data);
      setResults((prev) => [
        ...prev,
        {
          ...res.data,
          question: currentQuestion.question,
          difficulty: currentQuestion.difficulty,
          answer
        }
      ]);
      setPhase('feedback');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to evaluate answer');
      setPhase('answering');
    }
  };

  const handleNext = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setFeedback(null);
      setPhase('answering');
    } else {
      setPhase('complete');
    }
  };

  if (phase === 'complete') {
    const totalScore = results.reduce((sum, r) => sum + (Number(r.score) || 0), 0);
    const avgScore = results.length ? (totalScore / results.length).toFixed(1) : '0.0';
    const percentage = results.length ? Math.round((totalScore / (results.length * 10)) * 100) : 0;

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="card p-8 text-center">
          <div className="w-14 h-14 rounded-xl bg-[#FFF7ED] border border-[#FED7AA] flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-7 h-7 text-[#C2410C]" />
          </div>
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-white mb-1.5">
            Session Complete
          </h2>
          <p className="text-sm text-[#57534E] dark:text-surface-400 mb-6">
            Completed {questions.length} questions for <strong className="text-[#1C1917] dark:text-white">{jobRole}</strong>
          </p>

          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700">
              <p className="font-mono text-2xl font-bold text-[#C2410C]">{avgScore}</p>
              <p className="text-xs text-[#57534E] mt-1">Avg / 10</p>
            </div>
            <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700">
              <p className="font-mono text-2xl font-bold text-[#15803D]">{percentage}%</p>
              <p className="text-xs text-[#57534E] mt-1">Overall</p>
            </div>
            <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700">
              <p className="font-mono text-2xl font-bold text-[#1C1917] dark:text-white">{results.length}</p>
              <p className="text-xs text-[#57534E] mt-1">Answered</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 print:hidden">
            <PrintReportButton title={`Viva Mind — ${jobRole} Interview`} />
            <button
              onClick={onRestart}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-[#FAF9F6] font-semibold text-sm transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Start New Session
            </button>
          </div>
        </div>

        <div className="card p-6">
          <h3 className="font-serif text-lg font-semibold text-[#1C1917] dark:text-white mb-4">
            Question-by-Question Review
          </h3>
          <div className="space-y-2.5">
            {results.map((r, i) => {
              const isOpen = expandedResult === i;
              return (
                <div key={i} className="rounded-xl border border-[#E5E2DC] dark:border-surface-800 overflow-hidden bg-[#FAF9F6]/60 dark:bg-surface-800/40">
                  <button
                    type="button"
                    onClick={() => setExpandedResult(isOpen ? null : i)}
                    className="w-full flex items-center gap-3 p-3.5 text-left hover:bg-[#FAF9F6] dark:hover:bg-surface-800 transition-colors"
                  >
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-bold shrink-0
                      ${r.score >= 8 ? 'bg-[#F0FDF4] text-[#15803D]' : r.score >= 5 ? 'bg-[#FFFBEB] text-[#B45309]' : 'bg-[#FEF2F2] text-[#B91C1C]'}`}>
                      {r.score}
                    </div>
                    <p className="text-sm font-medium text-[#1C1917] dark:text-surface-200 flex-1 truncate">
                      {r.question}
                    </p>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-[#57534E]" /> : <ChevronDown className="w-4 h-4 text-[#57534E]" />}
                  </button>
                  {isOpen && (
                    <div className="px-4 pb-4 pt-3 border-t border-[#E5E2DC] dark:border-surface-800 space-y-3 text-xs">
                      <div>
                        <p className="font-semibold text-[#57534E] uppercase tracking-wider mb-1">Your Answer</p>
                        <p className="text-[#1C1917] dark:text-surface-300 leading-relaxed">{r.answer}</p>
                      </div>
                      <div>
                        <p className="font-semibold text-[#C2410C] uppercase tracking-wider mb-1">Feedback</p>
                        <p className="text-[#1C1917] dark:text-surface-300 leading-relaxed">{r.feedback}</p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center gap-1.5 flex-wrap">
        {questions.map((q, idx) => {
          const isDone = idx < currentIndex || (idx === currentIndex && phase === 'feedback');
          const isCurrent = idx === currentIndex;
          return (
            <div
              key={idx}
              title={`Q${idx + 1} (${q.difficulty})`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                isCurrent
                  ? 'w-7 bg-[#C2410C]'
                  : isDone
                    ? 'w-3 bg-[#15803D]'
                    : 'w-2 bg-[#E5E2DC] dark:bg-surface-700'
              }`}
            />
          );
        })}
      </div>

      <QuestionCard
        question={currentQuestion.question}
        difficulty={currentQuestion.difficulty}
        currentIndex={currentIndex}
        total={questions.length}
      />

      {error && <ErrorMessage message={error} onRetry={() => setError('')} />}

      {phase === 'evaluating' && (
        <div className="card p-10 flex items-center justify-center">
          <LoadingSpinner text="Evaluating your response..." />
        </div>
      )}

      {phase === 'answering' && (
        <AnswerInput onSubmit={handleSubmitAnswer} loading={false} />
      )}

      {phase === 'feedback' && feedback && (
        <FeedbackCard
          score={feedback.score}
          feedback={feedback.feedback}
          betterAnswer={feedback.betterAnswer}
          onNext={handleNext}
          isLast={currentIndex === questions.length - 1}
        />
      )}
    </div>
  );
}
