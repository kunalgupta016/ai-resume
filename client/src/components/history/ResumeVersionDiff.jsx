import { useEffect, useMemo, useState } from 'react';
// eslint-disable-next-line no-unused-vars
import { motion } from 'framer-motion';
import {
  GitCompareArrows,
  ArrowRight,
  CheckCircle2,
  Sparkles,
  Tag,
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  Minus,
  X
} from 'lucide-react';
import LoadingSpinner from '../common/LoadingSpinner';
import { getResumeById } from '../../services/api';

function formatDelta(delta) {
  if (delta > 0) return `+${delta}`;
  return `${delta}`;
}

function getDeltaStyle(delta) {
  if (delta > 0) {
    return {
      text: 'text-[#15803D] dark:text-emerald-400',
      bg: 'bg-[#F0FDF4] dark:bg-emerald-950/30',
      border: 'border-[#BBF7D0] dark:border-emerald-800/60',
      Icon: TrendingUp
    };
  }
  if (delta < 0) {
    return {
      text: 'text-[#B91C1C] dark:text-red-400',
      bg: 'bg-[#FEF2F2] dark:bg-red-950/30',
      border: 'border-[#FECACA] dark:border-red-900/60',
      Icon: TrendingDown
    };
  }
  return {
    text: 'text-[#57534E] dark:text-surface-400',
    bg: 'bg-[#FAF9F6] dark:bg-surface-800/60',
    border: 'border-[#E5E2DC] dark:border-surface-700',
    Icon: Minus
  };
}

function formatOptionLabel(resume) {
  const dateStr = resume.createdAt
    ? new Date(resume.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : '';
  const rolePart = resume.targetRole ? ` · ${resume.targetRole}` : '';
  return `${resume.fileName}${rolePart} (${resume.score}/100${dateStr ? ` · ${dateStr}` : ''})`;
}

function normalizeText(str) {
  return String(str || '').trim().toLowerCase();
}

export default function ResumeVersionDiff({ resumes = [], detailCache, onClose }) {
  const [v1Id, setV1Id] = useState(() => resumes[1]?._id || resumes[0]?._id || '');
  const [v2Id, setV2Id] = useState(() => resumes[0]?._id || '');
  const [detailsById, setDetailsById] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Keep selections valid if resumes list changes
  useEffect(() => {
    if (resumes.length < 2) return;
    const ids = new Set(resumes.map((r) => r._id));
    if (!ids.has(v1Id)) setV1Id(resumes[1]._id);
    if (!ids.has(v2Id)) setV2Id(resumes[0]._id);
  }, [resumes, v1Id, v2Id]);

  useEffect(() => {
    let cancelled = false;
    const neededIds = [v1Id, v2Id].filter(Boolean);
    if (neededIds.length === 0) return;

    const getCached = (id) =>
      detailCache?.current?.resumes?.[id] || detailsById[id] || null;

    const missingIds = [...new Set(neededIds)].filter((id) => {
      const cached = getCached(id);
      return !cached || !Array.isArray(cached.strengths);
    });

    if (missingIds.length === 0) {
      setError('');
      return;
    }

    const fetchMissing = async () => {
      setLoading(true);
      setError('');
      try {
        const results = await Promise.all(
          missingIds.map(async (id) => {
            const res = await getResumeById(id);
            return [id, res.data];
          })
        );
        if (cancelled) return;
        const updates = {};
        for (const [id, data] of results) {
          updates[id] = data;
          if (detailCache?.current?.resumes) {
            detailCache.current.resumes[id] = data;
          }
        }
        setDetailsById((prev) => ({ ...prev, ...updates }));
      } catch {
        if (!cancelled) {
          setError('Failed to load full resume details for comparison.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchMissing();
    return () => {
      cancelled = true;
    };
  }, [v1Id, v2Id, detailCache, detailsById]);

  const v1 = useMemo(() => {
    return (
      detailCache?.current?.resumes?.[v1Id] ||
      detailsById[v1Id] ||
      resumes.find((r) => r._id === v1Id) ||
      null
    );
  }, [v1Id, detailCache, detailsById, resumes]);

  const v2 = useMemo(() => {
    return (
      detailCache?.current?.resumes?.[v2Id] ||
      detailsById[v2Id] ||
      resumes.find((r) => r._id === v2Id) ||
      null
    );
  }, [v2Id, detailCache, detailsById, resumes]);

  const diff = useMemo(() => {
    if (!v1 || !v2) return null;

    const score1 = Number(v1.score) || 0;
    const score2 = Number(v2.score) || 0;
    const scoreDelta = score2 - score1;

    const ats1 = Number(v1.atsScore ?? v1.score ?? 0);
    const ats2 = Number(v2.atsScore ?? v2.score ?? 0);
    const atsDelta = ats2 - ats1;

    const v2WeaknessSet = new Set((v2.weaknesses || []).map(normalizeText));
    const resolvedWeaknesses = (v1.weaknesses || []).filter(
      (w) => w && !v2WeaknessSet.has(normalizeText(w))
    );

    const v1StrengthSet = new Set((v1.strengths || []).map(normalizeText));
    const newStrengths = (v2.strengths || []).filter(
      (s) => s && !v1StrengthSet.has(normalizeText(s))
    );

    const hasJdMatch = Boolean(v2.jdMatch || v1.jdMatch);
    const v1MatchedSet = new Set(
      (v1.jdMatch?.matchedKeywords || []).map(normalizeText)
    );
    const newlyMatchedKeywords = (v2.jdMatch?.matchedKeywords || []).filter(
      (kw) => kw && !v1MatchedSet.has(normalizeText(kw))
    );
    const jdMatchDelta =
      v1.jdMatch?.matchScore != null && v2.jdMatch?.matchScore != null
        ? Math.round(Number(v2.jdMatch.matchScore) - Number(v1.jdMatch.matchScore))
        : null;

    return {
      score1,
      score2,
      scoreDelta,
      ats1,
      ats2,
      atsDelta,
      resolvedWeaknesses,
      newStrengths,
      hasJdMatch,
      newlyMatchedKeywords,
      jdMatchDelta
    };
  }, [v1, v2]);

  if (resumes.length < 2) return null;

  const overallStyle = diff ? getDeltaStyle(diff.scoreDelta) : getDeltaStyle(0);
  const atsStyle = diff ? getDeltaStyle(diff.atsDelta) : getDeltaStyle(0);

  return (
    <motion.section
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
      className="card p-5 sm:p-6 space-y-5 bg-[#FFFFFF] border border-[#E5E2DC] dark:bg-[#1C1917] dark:border-[#292524]"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E2DC] dark:border-surface-800">
        <div>
          <div className="flex items-center gap-2">
            <GitCompareArrows className="w-4 h-4 text-[#C2410C]" />
            <span className="text-[11px] font-mono uppercase tracking-[0.12em] text-[#C2410C] font-semibold">
              Version Diff
            </span>
          </div>
          <h3 className="font-serif text-xl font-semibold text-[#1C1917] dark:text-white mt-0.5">
            Compare Resume Reviews
          </h3>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg flex items-center justify-center text-[#57534E] hover:text-[#1C1917] dark:hover:text-white hover:bg-[#FAF9F6] dark:hover:bg-surface-800 transition-colors"
            aria-label="Close version comparison"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Version Selectors */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-3 items-end">
        <div className="space-y-1.5">
          <label
            htmlFor="diff-baseline-v1"
            className="block text-[11px] font-mono uppercase tracking-wider text-[#57534E] dark:text-surface-400 font-semibold"
          >
            Baseline (v1)
          </label>
          <select
            id="diff-baseline-v1"
            value={v1Id}
            onChange={(e) => setV1Id(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg text-xs sm:text-sm bg-[#FAF9F6] dark:bg-surface-800/80 border border-[#E5E2DC] dark:border-surface-700 text-[#1C1917] dark:text-white focus:border-[#C2410C] transition-colors"
          >
            {resumes.map((r) => (
              <option key={r._id} value={r._id}>
                {formatOptionLabel(r)}
              </option>
            ))}
          </select>
        </div>

        <div className="hidden md:flex items-center justify-center pb-2.5 text-[#A8A29E]">
          <ArrowRight className="w-4 h-4" />
        </div>

        <div className="space-y-1.5">
          <label
            htmlFor="diff-comparison-v2"
            className="block text-[11px] font-mono uppercase tracking-wider text-[#57534E] dark:text-surface-400 font-semibold"
          >
            Comparison (v2)
          </label>
          <select
            id="diff-comparison-v2"
            value={v2Id}
            onChange={(e) => setV2Id(e.target.value)}
            className="w-full px-3 py-2.5 rounded-lg text-xs sm:text-sm bg-[#FAF9F6] dark:bg-surface-800/80 border border-[#E5E2DC] dark:border-surface-700 text-[#1C1917] dark:text-white focus:border-[#C2410C] transition-colors"
          >
            {resumes.map((r) => (
              <option key={r._id} value={r._id}>
                {formatOptionLabel(r)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {v1Id === v2Id && (
        <p className="text-xs text-[#B45309] bg-[#FFFBEB] dark:bg-amber-950/30 border border-[#FDE68A] dark:border-amber-800/60 rounded-lg px-3 py-2">
          Select two different resume reviews to see changes between versions.
        </p>
      )}

      {error && (
        <p className="text-xs text-[#B91C1C] bg-[#FEF2F2] dark:bg-red-950/30 border border-[#FECACA] dark:border-red-900/60 rounded-lg px-3 py-2">
          {error}
        </p>
      )}

      {loading ? (
        <div className="py-6 flex justify-center">
          <LoadingSpinner text="Loading version details..." />
        </div>
      ) : diff ? (
        <div className="space-y-5">
          {/* Score Delta Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className={`p-4 rounded-xl border ${overallStyle.bg} ${overallStyle.border} flex items-center justify-between`}>
              <div>
                <p className="text-xs font-medium text-[#57534E] dark:text-surface-400">
                  Overall Score Delta
                </p>
                <p className="font-mono text-xs text-[#57534E] dark:text-surface-400 mt-1">
                  {diff.score1} <span className="mx-1">→</span> {diff.score2}
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <overallStyle.Icon className={`w-4 h-4 ${overallStyle.text}`} />
                <span className={`font-mono text-2xl font-bold ${overallStyle.text}`}>
                  {formatDelta(diff.scoreDelta)}
                </span>
              </div>
            </div>

            <div className={`p-4 rounded-xl border ${atsStyle.bg} ${atsStyle.border} flex items-center justify-between`}>
              <div>
                <p className="flex items-center gap-1.5 text-xs font-medium text-[#57534E] dark:text-surface-400">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#15803D]" />
                  ATS Score Delta
                </p>
                <p className="font-mono text-xs text-[#57534E] dark:text-surface-400 mt-1">
                  {diff.ats1}% <span className="mx-1">→</span> {diff.ats2}%
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <atsStyle.Icon className={`w-4 h-4 ${atsStyle.text}`} />
                <span className={`font-mono text-2xl font-bold ${atsStyle.text}`}>
                  {formatDelta(diff.atsDelta)}
                </span>
              </div>
            </div>
          </div>

          {/* Resolved Weaknesses & New Strengths */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-surface-800/50 border border-[#E5E2DC] dark:border-surface-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#15803D]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Resolved Weaknesses
                </h4>
                <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F0FDF4] dark:bg-emerald-950/40 border border-[#BBF7D0] dark:border-emerald-800 text-[#15803D] dark:text-emerald-400">
                  {diff.resolvedWeaknesses.length}
                </span>
              </div>
              {diff.resolvedWeaknesses.length === 0 ? (
                <p className="text-xs text-[#57534E] dark:text-surface-400 py-2">
                  No weaknesses from v1 were resolved in v2.
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs text-[#1C1917] dark:text-surface-200">
                  {diff.resolvedWeaknesses.map((item, idx) => (
                    <li
                      key={idx}
                      className="p-2.5 rounded-lg bg-[#F0FDF4] dark:bg-emerald-950/20 border border-[#BBF7D0] dark:border-emerald-900/50 leading-relaxed"
                    >
                      • {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-surface-800/50 border border-[#E5E2DC] dark:border-surface-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C2410C] dark:text-primary-400">
                  <Sparkles className="w-3.5 h-3.5" />
                  New Strengths
                </h4>
                <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#FFF7ED] dark:bg-[#2A1710] border border-[#FED7AA] dark:border-primary-800/60 text-[#C2410C] dark:text-primary-400">
                  {diff.newStrengths.length}
                </span>
              </div>
              {diff.newStrengths.length === 0 ? (
                <p className="text-xs text-[#57534E] dark:text-surface-400 py-2">
                  No new strengths added in v2 compared to v1.
                </p>
              ) : (
                <ul className="space-y-1.5 text-xs text-[#1C1917] dark:text-surface-200">
                  {diff.newStrengths.map((item, idx) => (
                    <li
                      key={idx}
                      className="p-2.5 rounded-lg bg-[#FFF7ED] dark:bg-[#2A1710] border border-[#FED7AA] dark:border-primary-800/60 leading-relaxed"
                    >
                      • {item}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          {/* Newly Matched JD Keywords */}
          {diff.hasJdMatch && (
            <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-surface-800/50 border border-[#E5E2DC] dark:border-surface-800 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#15803D]">
                  <Tag className="w-3.5 h-3.5" />
                  Newly Matched JD Keywords
                </h4>
                <div className="flex items-center gap-2">
                  {diff.jdMatchDelta !== null && (
                    <span
                      className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded border ${getDeltaStyle(diff.jdMatchDelta).bg} ${getDeltaStyle(diff.jdMatchDelta).border} ${getDeltaStyle(diff.jdMatchDelta).text}`}
                    >
                      JD Match {formatDelta(diff.jdMatchDelta)}%
                    </span>
                  )}
                  <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F0FDF4] dark:bg-emerald-950/40 border border-[#BBF7D0] dark:border-emerald-800 text-[#15803D] dark:text-emerald-400">
                    +{diff.newlyMatchedKeywords.length}
                  </span>
                </div>
              </div>

              {diff.newlyMatchedKeywords.length === 0 ? (
                <p className="text-xs text-[#57534E] dark:text-surface-400">
                  No newly matched job description keywords in v2.
                </p>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {diff.newlyMatchedKeywords.map((kw, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#F0FDF4] dark:bg-emerald-950/30 border border-[#BBF7D0] dark:border-emerald-800/60 text-[#15803D] dark:text-emerald-300"
                    >
                      + {kw}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      ) : null}
    </motion.section>
  );
}
