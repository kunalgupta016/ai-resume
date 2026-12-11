import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Copy, Check, Loader2, PenLine, AlertCircle } from 'lucide-react';

const QUICK_EXAMPLES = [
  'Worked on backend APIs and improved performance.',
  'Helped the team build a new dashboard for customers.',
  'Responsible for fixing bugs and writing unit tests.'
];

const STYLE_BADGES = {
  'Impact-First': 'bg-[#FFF7ED] text-[#C2410C] border-[#FED7AA] dark:bg-orange-950/30 dark:text-orange-300 dark:border-orange-900/50',
  'Metrics-Driven': 'bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0] dark:bg-emerald-950/30 dark:text-emerald-300 dark:border-emerald-900/50',
  'Leadership': 'bg-[#FFFBEB] text-[#B45309] border-[#FDE68A] dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-900/50'
};

export default function BulletRewriter({ targetRole = '', onRewrite }) {
  const [bullet, setBullet] = useState('');
  const [rewrites, setRewrites] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedIndex, setCopiedIndex] = useState(null);

  const handleSubmit = async (e) => {
    e?.preventDefault();
    const trimmed = bullet.trim();
    if (!trimmed || !onRewrite || loading) return;

    setLoading(true);
    setError('');
    setCopiedIndex(null);

    try {
      const result = await onRewrite(trimmed, targetRole);
      const list = Array.isArray(result?.rewrites) ? result.rewrites : [];
      if (list.length === 0) {
        setError('No rewrites were returned. Please try refining your bullet point.');
      }
      setRewrites(list);
    } catch (err) {
      setError(err?.response?.data?.error || err?.message || 'Failed to rewrite bullet point.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async (text, index) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => {
        setCopiedIndex((prev) => (prev === index ? null : prev));
      }, 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="card p-5 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <PenLine className="w-4 h-4 text-[#C2410C]" />
            <h3 className="font-serif text-lg font-semibold text-[#1C1917] dark:text-white">
              Inline Bullet-Point Rewriter
            </h3>
          </div>
          <p className="text-xs sm:text-sm text-[#57534E] dark:text-surface-400 mt-1">
            Transform weak resume bullets into quantified STAR / XYZ statements
            {targetRole ? ` tailored for ${targetRole}` : ''}.
          </p>
        </div>
        <span className="font-mono text-[11px] uppercase tracking-wider px-2 py-0.5 rounded-full border border-[#E5E2DC] dark:border-surface-800 text-[#57534E] dark:text-surface-400">
          3 Variations
        </span>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label
            htmlFor="bullet-rewriter-input"
            className="block text-xs font-medium text-[#57534E] dark:text-surface-400 mb-1.5"
          >
            Original bullet point
          </label>
          <textarea
            id="bullet-rewriter-input"
            rows={3}
            value={bullet}
            onChange={(e) => setBullet(e.target.value)}
            onKeyDown={(e) => {
              if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
                handleSubmit(e);
              }
            }}
            placeholder="e.g., Worked on backend APIs and improved performance for the main app."
            className="w-full rounded-xl border border-[#E5E2DC] dark:border-surface-800 bg-[#FAF9F6] dark:bg-surface-950 px-3.5 py-2.5 text-sm text-[#1C1917] dark:text-white placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/30 focus:border-[#C2410C] transition-colors resize-none"
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-[#57534E] dark:text-surface-400 mr-1">
              Examples:
            </span>
            {QUICK_EXAMPLES.map((example, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setBullet(example)}
                className="text-[11px] px-2.5 py-1 rounded-full border border-[#E5E2DC] dark:border-surface-800 bg-[#FAF9F6] dark:bg-surface-900 text-[#57534E] dark:text-surface-300 hover:border-[#C2410C]/50 hover:text-[#1C1917] dark:hover:text-white transition-colors truncate max-w-[220px]"
                title={example}
              >
                {example}
              </button>
            ))}
          </div>

          <button
            type="submit"
            disabled={!bullet.trim() || loading || !onRewrite}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-50 disabled:cursor-not-allowed text-white text-sm font-medium transition-colors shrink-0"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Rewriting...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Rewrite Bullet</span>
              </>
            )}
          </button>
        </div>
      </form>

      {error && (
        <div className="flex items-start gap-2 rounded-xl border border-[#FECACA] dark:border-red-900/50 bg-[#FEF2F2] dark:bg-red-950/20 px-3.5 py-2.5 text-xs sm:text-sm text-[#B91C1C] dark:text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <AnimatePresence mode="wait">
        {rewrites.length > 0 && (
          <motion.div
            key="rewrites-list"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.22 }}
            className="space-y-3 pt-1"
          >
            {rewrites.map((item, idx) => {
              const badgeClass =
                STYLE_BADGES[item.style] ||
                'bg-[#FAF9F6] text-[#57534E] border-[#E5E2DC] dark:bg-surface-900 dark:text-surface-300 dark:border-surface-800';
              const isCopied = copiedIndex === idx;

              return (
                <motion.div
                  key={`${item.style}-${idx}`}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.05 }}
                  className="rounded-xl border border-[#E5E2DC] dark:border-surface-800 bg-[#FAF9F6] dark:bg-surface-950/60 p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-start justify-between gap-3"
                >
                  <div className="space-y-1.5 flex-1">
                    <span
                      className={`inline-block font-mono text-[11px] font-medium px-2 py-0.5 rounded-md border ${badgeClass}`}
                    >
                      {item.style}
                    </span>
                    <p className="text-sm leading-relaxed text-[#1C1917] dark:text-surface-100">
                      {item.text}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopy(item.text, idx)}
                    className="inline-flex items-center gap-1.5 self-end sm:self-start px-2.5 py-1.5 rounded-lg border border-[#E5E2DC] dark:border-surface-800 bg-white dark:bg-surface-900 text-xs font-medium text-[#57534E] dark:text-surface-300 hover:text-[#1C1917] dark:hover:text-white hover:border-[#C2410C]/40 transition-colors shrink-0"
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
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
