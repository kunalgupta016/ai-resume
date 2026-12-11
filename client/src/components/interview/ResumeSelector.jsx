import { motion } from 'framer-motion';
import { FileText, Sparkles, CheckCircle2, Calendar } from 'lucide-react';

function formatResumeDate(value) {
  if (!value) return 'Saved';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getScoreTone(score) {
  if (score >= 75) return 'text-[#15803D] bg-[#15803D]/10 border-[#15803D]/25';
  if (score >= 50) return 'text-[#B45309] bg-[#B45309]/10 border-[#B45309]/25';
  return 'text-[#B91C1C] bg-[#B91C1C]/10 border-[#B91C1C]/25';
}

export default function ResumeSelector({ resumes = [], selectedResumeId, onSelect }) {
  const isGeneralSelected = !selectedResumeId;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-[#C2410C]" />
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-surface-400">
            Ground questions in a saved resume
          </p>
        </div>
        <span className="text-[11px] text-[#A8A29E] font-mono">Optional</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <motion.button
          type="button"
          whileTap={{ scale: 0.99 }}
          onClick={() => onSelect?.(null)}
          className={`text-left p-3 rounded-lg border transition-colors flex items-start justify-between gap-3 ${
            isGeneralSelected
              ? 'bg-[#C2410C]/[0.06] dark:bg-[#C2410C]/10 border-[#C2410C] text-[#1C1917] dark:text-white'
              : 'bg-[#FAF9F6] dark:bg-surface-800 border-[#E5E2DC] dark:border-surface-700 text-[#57534E] dark:text-surface-300 hover:border-[#C2410C]/50'
          }`}
        >
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-[#1C1917] dark:text-white">
                None (General Role)
              </span>
            </div>
            <p className="text-[11px] text-[#57534E] dark:text-surface-400 mt-0.5">
              Standard role-focused questions
            </p>
          </div>
          {isGeneralSelected && (
            <CheckCircle2 className="w-4 h-4 text-[#C2410C] shrink-0 mt-0.5" />
          )}
        </motion.button>

        {resumes.map((resume, idx) => {
          const id = resume._id || resume.id;
          const isSelected = Boolean(id) && selectedResumeId === id;
          const score = typeof resume.score === 'number' ? resume.score : null;
          const dateLabel = formatResumeDate(resume.date || resume.createdAt);

          return (
            <motion.button
              type="button"
              key={id || resume.fileName || idx}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18, delay: Math.min(idx * 0.04, 0.2) }}
              whileTap={{ scale: 0.99 }}
              onClick={() => onSelect?.(id)}
              className={`text-left p-3 rounded-lg border transition-colors flex items-start justify-between gap-2.5 ${
                isSelected
                  ? 'bg-[#C2410C]/[0.06] dark:bg-[#C2410C]/10 border-[#C2410C] text-[#1C1917] dark:text-white'
                  : 'bg-[#FFFFFF] dark:bg-surface-900 border-[#E5E2DC] dark:border-surface-800 text-[#1C1917] dark:text-white hover:border-[#C2410C]/50'
              }`}
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <FileText
                  className={`w-4 h-4 shrink-0 mt-0.5 ${
                    isSelected ? 'text-[#C2410C]' : 'text-[#57534E] dark:text-surface-400'
                  }`}
                />
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate text-[#1C1917] dark:text-white">
                    {resume.fileName || 'Saved Resume'}
                  </p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    {score !== null && (
                      <span
                        className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold border ${getScoreTone(
                          score
                        )}`}
                      >
                        {score}/100
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 text-[11px] font-mono text-[#57534E] dark:text-surface-400">
                      <Calendar className="w-3 h-3" />
                      {dateLabel}
                    </span>
                  </div>
                </div>
              </div>
              {isSelected && (
                <CheckCircle2 className="w-4 h-4 text-[#C2410C] shrink-0 mt-0.5" />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
