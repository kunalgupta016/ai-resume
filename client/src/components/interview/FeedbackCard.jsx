import { useState } from 'react';
import { Star, MessageCircle, ChevronDown, ChevronUp, ArrowRight } from 'lucide-react';

export default function FeedbackCard({ score, feedback, betterAnswer, onNext, isLast }) {
  const [expanded, setExpanded] = useState(false);

  const getScoreStyle = (s) => {
    if (s >= 8) return { text: 'text-[#15803D]', bg: 'bg-[#F0FDF4] border-[#BBF7D0] dark:bg-emerald-950/30 dark:border-emerald-800' };
    if (s >= 5) return { text: 'text-[#B45309]', bg: 'bg-[#FFFBEB] border-[#FDE68A] dark:bg-amber-950/30 dark:border-amber-800' };
    return { text: 'text-[#B91C1C]', bg: 'bg-[#FEF2F2] border-[#FECACA] dark:bg-red-950/30 dark:border-red-900' };
  };

  const style = getScoreStyle(score);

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
          <p className="text-sm text-[#1C1917] dark:text-surface-200 leading-relaxed">
            {feedback}
          </p>
        </div>
      </div>

      {betterAnswer && (
        <div>
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-2 text-xs font-semibold text-[#C2410C] hover:text-[#9A3412] transition-colors"
          >
            {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            {expanded ? 'Hide' : 'View'} model answer
          </button>
          {expanded && (
            <div className="mt-3 p-4 rounded-xl bg-[#FFF7ED] dark:bg-[#2A1710] border border-[#FED7AA] dark:border-primary-800/60 animate-fade-in">
              <p className="text-sm text-[#1C1917] dark:text-surface-100 leading-relaxed whitespace-pre-line">
                {betterAnswer}
              </p>
            </div>
          )}
        </div>
      )}

      <button
        onClick={onNext}
        className="w-full py-3 px-5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-[#FAF9F6] font-semibold text-sm transition-colors flex items-center justify-center gap-2"
      >
        {isLast ? 'Finish Interview' : 'Next Question'}
        <ArrowRight className="w-4 h-4" />
      </button>
    </div>
  );
}
