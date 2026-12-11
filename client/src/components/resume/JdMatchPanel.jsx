import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Target,
  CheckCircle2,
  AlertCircle,
  Sparkles,
  Copy,
  Check
} from 'lucide-react';

function getScoreBadgeStyles(score) {
  if (score >= 75) {
    return {
      text: 'text-[#15803D] dark:text-emerald-400',
      bg: 'bg-[#15803D]/10 dark:bg-emerald-950/50',
      border: 'border-[#15803D]/25 dark:border-emerald-800/60',
      label: 'Strong Match'
    };
  }
  if (score >= 50) {
    return {
      text: 'text-[#B45309] dark:text-amber-400',
      bg: 'bg-[#B45309]/10 dark:bg-amber-950/50',
      border: 'border-[#B45309]/25 dark:border-amber-800/60',
      label: 'Moderate Match'
    };
  }
  return {
    text: 'text-[#B91C1C] dark:text-red-400',
    bg: 'bg-[#B91C1C]/10 dark:bg-red-950/50',
    border: 'border-[#B91C1C]/25 dark:border-red-800/60',
    label: 'Needs Tailoring'
  };
}

export default function JdMatchPanel({ matchResult }) {
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [copiedAll, setCopiedAll] = useState(false);

  if (!matchResult) return null;

  const {
    matchScore = 0,
    matchedKeywords = [],
    missingKeywords = [],
    tailoredBullets = [],
    gapSummary = ''
  } = matchResult;

  const score = Math.min(100, Math.max(0, Math.round(Number(matchScore) || 0)));
  const badge = getScoreBadgeStyles(score);

  const handleCopyBullet = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => {
        setCopiedIndex((prev) => (prev === index ? null : prev));
      }, 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const handleCopyAll = async () => {
    if (!tailoredBullets.length) return;
    try {
      const formatted = tailoredBullets.map((b) => `• ${b}`).join('\n');
      await navigator.clipboard.writeText(formatted);
      setCopiedAll(true);
      setTimeout(() => setCopiedAll(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
      className="card p-6 space-y-6 bg-[#FFFFFF] border border-[#E5E2DC] dark:bg-[#1C1917] dark:border-[#292524]"
    >
      {/* Header & Match % Badge */}
      <div className="flex flex-wrap items-start justify-between gap-4 pb-4 border-b border-[#E5E2DC] dark:border-[#292524]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Target className="w-4 h-4 text-[#C2410C]" />
            <span className="text-xs font-medium uppercase tracking-wider text-[#C2410C]">
              Job Description Alignment
            </span>
          </div>
          <h3 className="font-serif text-xl font-semibold text-[#1C1917] dark:text-white">
            JD Match &amp; Keyword Gap
          </h3>
        </div>

        <div
          className={`flex items-center gap-2.5 px-3.5 py-2 rounded-xl border ${badge.bg} ${badge.border}`}
        >
          <span className={`font-mono text-2xl font-bold leading-none ${badge.text}`}>
            {score}%
          </span>
          <div className="flex flex-col">
            <span className={`text-xs font-semibold leading-tight ${badge.text}`}>
              {badge.label}
            </span>
            <span className="text-[11px] text-[#57534E] dark:text-stone-400 leading-tight">
              Match Score
            </span>
          </div>
        </div>
      </div>

      {/* Gap Summary */}
      {gapSummary && (
        <div className="rounded-xl bg-[#FAF9F6] dark:bg-[#141210] border border-[#E5E2DC] dark:border-[#292524] p-4">
          <p className="text-sm leading-relaxed text-[#1C1917] dark:text-stone-200 font-sans">
            {gapSummary}
          </p>
        </div>
      )}

      {/* Keyword Chips Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Matched Keywords */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#15803D] dark:text-emerald-400">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Matched Keywords
            </h4>
            <span className="font-mono text-xs text-[#57534E] dark:text-stone-400">
              {matchedKeywords.length}
            </span>
          </div>

          {matchedKeywords.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {matchedKeywords.map((kw, idx) => (
                <span
                  key={`${kw}-${idx}`}
                  className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-[#15803D]/10 text-[#15803D] border border-[#15803D]/25 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/60"
                >
                  {kw}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#57534E] dark:text-stone-400 italic">
              No direct keyword matches detected.
            </p>
          )}
        </div>

        {/* Missing Keywords */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#B91C1C] dark:text-red-400">
              <AlertCircle className="w-3.5 h-3.5" />
              Missing Keywords
            </h4>
            <span className="font-mono text-xs text-[#57534E] dark:text-stone-400">
              {missingKeywords.length}
            </span>
          </div>

          {missingKeywords.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {missingKeywords.map((kw, idx) => (
                <span
                  key={`${kw}-${idx}`}
                  className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-[#B91C1C]/10 text-[#B91C1C] border border-[#B91C1C]/25 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800/60"
                >
                  {kw}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[#57534E] dark:text-stone-400 italic">
              No major keyword gaps found.
            </p>
          )}
        </div>
      </div>

      {/* Tailored Bullets */}
      {tailoredBullets.length > 0 && (
        <div className="space-y-3 pt-2 border-t border-[#E5E2DC] dark:border-[#292524]">
          <div className="flex items-center justify-between gap-2">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#C2410C]">
              <Sparkles className="w-3.5 h-3.5" />
              Tailored Resume Bullets
            </h4>
            <button
              type="button"
              onClick={handleCopyAll}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium text-[#57534E] hover:text-[#1C1917] bg-[#FAF9F6] hover:bg-[#F2EFE9] border border-[#E5E2DC] dark:bg-[#141210] dark:text-stone-300 dark:hover:text-white dark:border-[#292524] transition-colors"
            >
              {copiedAll ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>Copied all</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy all</span>
                </>
              )}
            </button>
          </div>

          <ul className="space-y-2.5">
            {tailoredBullets.map((bullet, idx) => {
              const isCopied = copiedIndex === idx;
              return (
                <li
                  key={idx}
                  className="group flex items-start justify-between gap-3 p-3.5 rounded-xl bg-[#FAF9F6] dark:bg-[#141210] border border-[#E5E2DC] dark:border-[#292524] hover:border-[#C2410C]/40 transition-colors"
                >
                  <p className="text-sm leading-relaxed text-[#1C1917] dark:text-stone-200 font-sans">
                    {bullet}
                  </p>
                  <button
                    type="button"
                    onClick={() => handleCopyBullet(bullet, idx)}
                    aria-label="Copy bullet point"
                    className="shrink-0 inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium text-[#57534E] hover:text-[#C2410C] hover:bg-[#FFFFFF] dark:text-stone-400 dark:hover:text-[#C2410C] dark:hover:bg-[#1C1917] border border-transparent hover:border-[#E5E2DC] dark:hover:border-[#292524] transition-colors"
                  >
                    {isCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-[#15803D]" />
                        <span className="text-[#15803D]">Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </motion.section>
  );
}
