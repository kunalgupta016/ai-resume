import { useState, useEffect } from 'react';
import {
  Star,
  MessageCircle,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  CornerDownRight,
  Send,
  Loader2,
} from 'lucide-react';
import MarkdownText from '../common/MarkdownText';
import api, { evaluateAnswer } from '../../services/api';

export default function FeedbackCard({
  score,
  feedback,
  betterAnswer,
  question,
  answer,
  jobRole,
  difficulty,
  onNext,
  isLast,
}) {
  const [expanded, setExpanded] = useState(false);
  const [followUpLoading, setFollowUpLoading] = useState(false);
  const [followUpQuestion, setFollowUpQuestion] = useState('');
  const [followUpError, setFollowUpError] = useState('');
  const [followUpAnswer, setFollowUpAnswer] = useState('');
  const [followUpSubmitting, setFollowUpSubmitting] = useState(false);
  const [followUpResult, setFollowUpResult] = useState(null);

  useEffect(() => {
    setExpanded(false);
    setFollowUpLoading(false);
    setFollowUpQuestion('');
    setFollowUpError('');
    setFollowUpAnswer('');
    setFollowUpSubmitting(false);
    setFollowUpResult(null);
  }, [question, feedback]);

  const getScoreStyle = (s) => {
    if (s >= 8) return { text: 'text-[#15803D]', bg: 'bg-[#F0FDF4] border-[#BBF7D0] dark:bg-emerald-950/30 dark:border-emerald-800' };
    if (s >= 5) return { text: 'text-[#B45309]', bg: 'bg-[#FFFBEB] border-[#FDE68A] dark:bg-amber-950/30 dark:border-amber-800' };
    return { text: 'text-[#B91C1C]', bg: 'bg-[#FEF2F2] border-[#FECACA] dark:bg-red-950/30 dark:border-red-900' };
  };

  const style = getScoreStyle(score);

  const handleRequestFollowUp = async () => {
    setFollowUpLoading(true);
    setFollowUpError('');
    try {
      const res = await api.post('/interview/follow-up', {
        question,
        answer,
        feedback,
        jobRole,
      });
      const q = res.data?.followUpQuestion;
      if (!q) {
        throw new Error('No follow-up question returned.');
      }
      setFollowUpQuestion(q);
    } catch (err) {
      setFollowUpError(
        err.response?.data?.error || err.message || 'Could not generate a follow-up question.'
      );
    } finally {
      setFollowUpLoading(false);
    }
  };

  const handleSubmitFollowUp = async (e) => {
    e.preventDefault();
    if (!followUpAnswer.trim() || followUpSubmitting) return;

    setFollowUpSubmitting(true);
    setFollowUpError('');
    try {
      const res = await evaluateAnswer({
        question: followUpQuestion,
        answer: followUpAnswer.trim(),
        jobRole,
        difficulty: difficulty || 'medium',
      });
      setFollowUpResult(res.data);
    } catch (err) {
      setFollowUpError(
        err.response?.data?.error || err.message || 'Failed to evaluate follow-up answer.'
      );
    } finally {
      setFollowUpSubmitting(false);
    }
  };

  return (
    <div className="card p-6 animate-scale-in space-y-5">
      <div className="flex items-center gap-4">
        <div className={`w-14 h-14 rounded-xl border ${style.bg} flex items-center justify-center shrink-0`}>
          <span className={`font-mono text-2xl font-bold ${style.text}`}>{score}</span>
        </div>
        <div>
          <p className="text-sm font-semibold text-[#1C1917] dark:text-white">
            Evaluation Score: <span className="font-mono">{score}/10</span>
          </p>
          <div className="flex gap-0.5 mt-1.5">
            {Array.from({ length: 10 }).map((_, i) => (
              <Star
                key={i}
                className={`w-3.5 h-3.5 ${i < score ? 'text-[#B45309] fill-[#B45309]' : 'text-[#E5E2DC] dark:text-surface-700'}`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-surface-800/60 border border-[#E5E2DC] dark:border-surface-800">
        <div className="flex items-start gap-3">
          <MessageCircle className="w-4 h-4 text-[#C2410C] mt-0.5 shrink-0" />
          <div className="flex-1 min-w-0">
            <MarkdownText content={feedback} />
          </div>
        </div>
      </div>

      {betterAnswer && (
        <div>
          <button
            type="button"
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-2 text-xs font-semibold text-[#C2410C] hover:text-[#9A3412] transition-colors"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            {expanded ? 'Hide' : 'View'} model answer
          </button>
          {expanded && (
            <div className="mt-3 p-4 rounded-xl bg-[#FFF7ED] dark:bg-[#2A1710] border border-[#FED7AA] dark:border-primary-800/60 animate-fade-in">
              <MarkdownText content={betterAnswer} className="dark:text-surface-100" />
            </div>
          )}
        </div>
      )}

      {Number(score) < 7 && (
        <div className="pt-1 border-t border-[#E5E2DC] dark:border-surface-800 space-y-3">
          {!followUpQuestion && (
            <button
              type="button"
              onClick={handleRequestFollowUp}
              disabled={followUpLoading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#FFF7ED] hover:bg-[#FFEDD5] dark:bg-primary-950/30 dark:hover:bg-primary-950/50 border border-[#FED7AA] dark:border-primary-800 text-xs font-semibold text-[#C2410C] dark:text-primary-300 transition-colors disabled:opacity-60"
            >
              {followUpLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <CornerDownRight className="w-3.5 h-3.5" />
              )}
              {followUpLoading ? 'Generating follow-up...' : 'Try a follow-up question'}
            </button>
          )}

          {followUpError && (
            <p className="text-xs text-[#B91C1C] dark:text-red-400">{followUpError}</p>
          )}

          {followUpQuestion && (
            <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-surface-800/60 border border-[#E5E2DC] dark:border-surface-700 space-y-3 animate-fade-in">
              <div className="flex items-start gap-2.5">
                <CornerDownRight className="w-4 h-4 text-[#C2410C] mt-0.5 shrink-0" />
                <div>
                  <p className="text-[11px] font-mono uppercase tracking-wider text-[#C2410C] font-semibold mb-1">
                    Follow-Up Probe
                  </p>
                  <p className="font-serif text-sm font-medium text-[#1C1917] dark:text-white leading-relaxed">
                    {followUpQuestion}
                  </p>
                </div>
              </div>

              {!followUpResult ? (
                <form onSubmit={handleSubmitFollowUp} className="space-y-2.5">
                  <textarea
                    value={followUpAnswer}
                    onChange={(e) => setFollowUpAnswer(e.target.value)}
                    placeholder="Refine your explanation or address the gap..."
                    rows={3}
                    disabled={followUpSubmitting}
                    className="w-full p-3 rounded-lg bg-white dark:bg-surface-900 border border-[#E5E2DC] dark:border-surface-700 text-sm text-[#1C1917] dark:text-white placeholder-[#A8A29E] resize-y focus:border-[#C2410C]"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={!followUpAnswer.trim() || followUpSubmitting}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#1C1917] hover:bg-[#292524] dark:bg-surface-700 dark:hover:bg-surface-600 text-[#FAF9F6] text-xs font-semibold transition-colors disabled:opacity-40"
                    >
                      {followUpSubmitting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}
                      {followUpSubmitting ? 'Grading...' : 'Submit Follow-Up'}
                    </button>
                  </div>
                </form>
              ) : (
                <div className="p-3.5 rounded-lg bg-white dark:bg-surface-900 border border-[#E5E2DC] dark:border-surface-700 space-y-2 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#57534E] dark:text-surface-400">
                      Follow-Up Evaluation
                    </span>
                    <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded border ${getScoreStyle(followUpResult.score).bg} ${getScoreStyle(followUpResult.score).text}`}>
                      {followUpResult.score}/10
                    </span>
                  </div>
                  <MarkdownText content={followUpResult.feedback} />
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={onNext}
        className="w-full py-3 px-5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-[#FAF9F6] font-semibold text-sm transition-colors flex items-center justify-center gap-2"
      >
        {isLast ? 'Finish Interview' : 'Next Question'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
