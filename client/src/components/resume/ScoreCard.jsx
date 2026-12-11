import { useEffect, useState } from 'react';
import { ShieldCheck } from 'lucide-react';

export default function ScoreCard({ score = 0, atsScore, atsBreakdown, summary }) {
  const [animatedScore, setAnimatedScore] = useState(0);
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const progress = circumference - (animatedScore / 100) * circumference;

  useEffect(() => {
    const end = Number(score) || 0;
    const duration = 900;
    const startTime = Date.now();

    let rafId;
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - pct, 3);
      setAnimatedScore(Math.round(end * eased));
      if (pct < 1) rafId = requestAnimationFrame(animate);
    };

    rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafId);
  }, [score]);

  const getColor = (s) => {
    if (s >= 75) return { stroke: '#15803D', bg: 'bg-[#F0FDF4] border-[#BBF7D0] dark:bg-emerald-950/30 dark:border-emerald-800', text: 'text-[#15803D] dark:text-emerald-400', label: 'Strong' };
    if (s >= 50) return { stroke: '#B45309', bg: 'bg-[#FFFBEB] border-[#FDE68A] dark:bg-amber-950/30 dark:border-amber-800', text: 'text-[#B45309] dark:text-amber-400', label: 'Needs Work' };
    return { stroke: '#B91C1C', bg: 'bg-[#FEF2F2] border-[#FECACA] dark:bg-red-950/30 dark:border-red-900', text: 'text-[#B91C1C] dark:text-red-400', label: 'Missing Key Elements' };
  };

  const colors = getColor(score);
  const effectiveAts = atsScore ?? score;

  const breakdownRows = atsBreakdown
    ? [
        { label: 'Sections', val: atsBreakdown.sections?.score ?? 0, max: 25 },
        { label: 'Quantified Metrics', val: atsBreakdown.metrics?.score ?? 0, max: 25 },
        { label: 'Action Verbs', val: atsBreakdown.actionVerbs?.score ?? 0, max: 20 },
        { label: 'Formatting', val: atsBreakdown.formatting?.score ?? 0, max: 15 },
        { label: 'Keywords', val: atsBreakdown.keywords?.score ?? 0, max: 15 },
      ]
    : [];

  return (
    <div className="card p-6 animate-scale-in flex flex-col items-center text-center space-y-5">
      <div className="relative w-36 h-36">
        <svg className="w-36 h-36 -rotate-90" viewBox="0 0 120 120">
          <circle
            cx="60" cy="60" r={radius}
            fill="none"
            strokeWidth="7"
            className="stroke-[#E5E2DC] dark:stroke-surface-800"
          />
          <circle
            cx="60" cy="60" r={radius}
            fill="none"
            strokeWidth="7"
            strokeLinecap="round"
            stroke={colors.stroke}
            strokeDasharray={circumference}
            strokeDashoffset={progress}
            className="score-ring"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className={`font-mono text-3xl font-bold ${colors.text}`}>
            {animatedScore}
          </span>
          <span className="text-[11px] text-[#57534E] dark:text-surface-400 font-mono">
            / 100
          </span>
        </div>
      </div>

      <div className={`inline-flex items-center px-3 py-1 rounded-md border ${colors.bg}`}>
        <span className={`text-xs font-semibold ${colors.text}`}>
          {colors.label}
        </span>
      </div>

      {/* ATS Compatibility bar */}
      <div className="w-full pt-4 border-t border-[#E5E2DC] dark:border-surface-800 space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-[#57534E] dark:text-surface-400">
            <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
            ATS Compatibility
          </span>
          <span className="font-mono font-semibold text-[#1C1917] dark:text-white">
            {effectiveAts}%
          </span>
        </div>
        <div className="w-full h-1.5 rounded-full bg-[#E5E2DC] dark:bg-surface-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#15803D] transition-all duration-1000"
            style={{ width: `${Math.min(100, Math.max(0, effectiveAts))}%` }}
          />
        </div>

        {breakdownRows.length > 0 && (
          <div className="pt-2 space-y-1.5 text-left">
            {breakdownRows.map((row) => (
              <div key={row.label} className="flex items-center justify-between text-[11px]">
                <span className="text-[#57534E] dark:text-surface-400">{row.label}</span>
                <span className="font-mono font-semibold text-[#1C1917] dark:text-surface-200">
                  {row.val}/{row.max}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      {summary && (
        <p className="text-xs text-[#57534E] dark:text-surface-300 leading-relaxed text-left pt-3 border-t border-[#E5E2DC] dark:border-surface-800 w-full">
          {summary}
        </p>
      )}
    </div>
  );
}
