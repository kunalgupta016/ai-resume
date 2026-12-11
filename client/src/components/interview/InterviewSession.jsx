import { useState, useEffect } from 'react';
import { Trophy, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import QuestionCard from './QuestionCard';
import AnswerInput from './AnswerInput';
import FeedbackCard from './FeedbackCard';
import PrintReportButton from '../common/PrintReportButton';
import LoadingSpinner from '../common/LoadingSpinner';
import ErrorMessage from '../common/ErrorMessage';
import MarkdownText from '../common/MarkdownText';
import { evaluateAnswer } from '../../services/api';

const ACTIVE_INTERVIEW_KEY = 'viva_active_interview';

function getApiBaseUrl() {
  const apiUrl = import.meta.env.VITE_API_URL || '';
  return apiUrl.endsWith('/api') ? apiUrl : `${apiUrl}/api`;
}

async function tryStreamEvaluate(payload, onChunk) {
  const token = localStorage.getItem('token');
  const response = await fetch(`${getApiBaseUrl()}/interview/evaluate-stream`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok || !response.body) {
    throw new Error(`Stream unavailable (${response.status})`);
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let accumulatedText = '';
  let finalResult = null;

  const processLine = (rawLine) => {
    const line = rawLine.trim();
    if (!line || !line.startsWith('data:')) return;
    const dataStr = line.slice(5).trim();
    if (!dataStr || dataStr === '[DONE]') return;

    try {
      const parsed = JSON.parse(dataStr);
      if (parsed.error) {
        throw new Error(parsed.error);
      }
      if (parsed.result && typeof parsed.result.score !== 'undefined') {
        finalResult = parsed.result;
        return;
      }
      if (parsed.evaluation && typeof parsed.evaluation.score !== 'undefined') {
        finalResult = parsed.evaluation;
        return;
      }
      if (typeof parsed.score !== 'undefined' && typeof parsed.feedback === 'string') {
        finalResult = parsed;
        return;
      }
      const tokenText = parsed.token ?? parsed.chunk ?? parsed.text ?? parsed.delta ?? '';
      if (typeof tokenText === 'string' && tokenText) {
        accumulatedText += tokenText;
        onChunk(accumulatedText);
      }
    } catch (parseErr) {
      if (parseErr instanceof SyntaxError) {
        accumulatedText += dataStr;
        onChunk(accumulatedText);
      } else {
        throw parseErr;
      }
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';
    for (const line of lines) {
      processLine(line);
    }
  }

  if (buffer.trim()) {
    processLine(buffer);
  }

  if (!finalResult && accumulatedText.trim()) {
    try {
      const jsonMatch = accumulatedText.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (typeof parsed.score !== 'undefined' && typeof parsed.feedback === 'string') {
          finalResult = parsed;
        }
      }
    } catch {
      // Fall back to standard evaluateAnswer if streamed text isn't structured JSON
    }
  }

  if (!finalResult) {
    throw new Error('Incomplete stream result');
  }

  return finalResult;
}

export default function InterviewSession({
  questions = [],
  attemptId,
  jobRole,
  resumeGrounded = false,
  initialIndex = 0,
  initialResults = [],
  onRestart,
}) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [phase, setPhase] = useState('answering');
  const [feedback, setFeedback] = useState(null);
  const [lastAnswer, setLastAnswer] = useState('');
  const [results, setResults] = useState(initialResults);
  const [expandedResult, setExpandedResult] = useState(null);
  const [streamingText, setStreamingText] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!questions || questions.length === 0) return;

    if (phase === 'complete') {
      localStorage.removeItem(ACTIVE_INTERVIEW_KEY);
      return;
    }

    try {
      localStorage.setItem(
        ACTIVE_INTERVIEW_KEY,
        JSON.stringify({
          attemptId,
          jobRole,
          questions,
          currentIndex,
          results,
          resumeGrounded,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [attemptId, jobRole, questions, currentIndex, results, resumeGrounded, phase]);

  if (!questions || questions.length === 0) {
    return (
      <div className="card p-8 text-center space-y-4">
        <p className="text-sm text-[#57534E] dark:text-surface-400">No questions available for this session.</p>
        <button
          onClick={() => {
            localStorage.removeItem(ACTIVE_INTERVIEW_KEY);
            onRestart();
          }}
          className="px-5 py-2.5 rounded-lg bg-[#C2410C] text-[#FAF9F6] text-sm font-semibold"
        >
          Choose Another Role
        </button>
      </div>
    );
  }

  const safeIndex = Math.min(currentIndex, questions.length - 1);
  const currentQuestion = questions[safeIndex];

  const handleSubmitAnswer = async (answer) => {
    setPhase('evaluating');
    setError('');
    setStreamingText('');
    setLastAnswer(answer);

    const payload = {
      attemptId,
      question: currentQuestion.question,
      answer,
      jobRole,
      difficulty: currentQuestion.difficulty,
      questionIndex: safeIndex,
    };

    try {
      let evalData = null;
      try {
        evalData = await tryStreamEvaluate(payload, (text) => setStreamingText(text));
      } catch {
        const res = await evaluateAnswer(payload);
        evalData = res.data;
      }

      setFeedback(evalData);
      setResults((prev) => [
        ...prev,
        {
          ...evalData,
          question: currentQuestion.question,
          difficulty: currentQuestion.difficulty,
          answer,
        },
      ]);
      setPhase('feedback');
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to evaluate answer');
      setPhase('answering');
    }
  };

  const handleNext = () => {
    if (safeIndex < questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
      setFeedback(null);
      setLastAnswer('');
      setStreamingText('');
      setPhase('answering');
    } else {
      localStorage.removeItem(ACTIVE_INTERVIEW_KEY);
      setPhase('complete');
    }
  };

  const handleRestartClick = () => {
    localStorage.removeItem(ACTIVE_INTERVIEW_KEY);
    onRestart();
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
              onClick={handleRestartClick}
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
                        <MarkdownText content={r.feedback} className="text-xs dark:text-surface-300" />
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
          const isDone = idx < safeIndex || (idx === safeIndex && phase === 'feedback');
          const isCurrent = idx === safeIndex;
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
        currentIndex={safeIndex}
        total={questions.length}
      />

      {error && <ErrorMessage message={error} onRetry={() => setError('')} />}

      {phase === 'evaluating' && (
        <div className="card p-8 space-y-4">
          {streamingText ? (
            <div className="space-y-3 animate-fade-in">
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-[#C2410C] animate-pulse" />
                <span className="text-xs font-mono uppercase tracking-wider text-[#C2410C] font-semibold">
                  Grading response in real time...
                </span>
              </div>
              <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-surface-800/60 border border-[#E5E2DC] dark:border-surface-700 text-xs font-mono text-[#57534E] dark:text-surface-300 whitespace-pre-wrap max-h-48 overflow-y-auto leading-relaxed">
                {streamingText}
              </div>
            </div>
          ) : (
            <div className="py-2 flex items-center justify-center">
              <LoadingSpinner text="Evaluating your response..." />
            </div>
          )}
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
          question={currentQuestion.question}
          answer={lastAnswer}
          jobRole={jobRole}
          difficulty={currentQuestion.difficulty}
          onNext={handleNext}
          isLast={safeIndex === questions.length - 1}
        />
      )}
    </div>
  );
}
