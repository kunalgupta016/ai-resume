import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { FileText, Sparkles, Copy, Check, Loader2, AlertCircle } from 'lucide-react';
import PrintReportButton from '../common/PrintReportButton';
import { generateCoverLetter } from '../../services/api';

export default function CoverLetterPanel({
  resumeId,
  resumeText = '',
  targetRole = '',
  defaultJobDescription = '',
  fileName = 'Resume'
}) {
  const [role, setRole] = useState(targetRole);
  const [jobDescription, setJobDescription] = useState(defaultJobDescription);
  const [coverLetter, setCoverLetter] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setRole(targetRole || '');
  }, [targetRole]);

  useEffect(() => {
    if (defaultJobDescription) {
      setJobDescription(defaultJobDescription);
    }
  }, [defaultJobDescription]);

  const handleGenerate = async () => {
    if (loading) return;
    if (!resumeId && !resumeText.trim()) {
      setError('Resume content is unavailable for cover letter generation.');
      return;
    }

    setLoading(true);
    setError('');
    setCopied(false);

    try {
      const payload = {
        ...(resumeId ? { resumeId } : {}),
        ...(resumeText.trim() ? { resumeText: resumeText.trim() } : {}),
        jobDescription: jobDescription.trim(),
        targetRole: role.trim()
      };
      const res = await generateCoverLetter(payload);
      const generated = res.data?.coverLetter || '';
      if (!generated) {
        setError('No cover letter was returned. Please try again.');
      }
      setCoverLetter(generated);
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to generate cover letter.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    if (!coverLetter.trim()) return;
    try {
      await navigator.clipboard.writeText(coverLetter);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard unavailable
    }
  };

  const wordCount = coverLetter.trim() ? coverLetter.trim().split(/\s+/).length : 0;

  return (
    <motion.section
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className="card p-5 sm:p-6 space-y-5 bg-[#FFFFFF] border border-[#E5E2DC] dark:bg-[#1C1917] dark:border-[#292524]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[#E5E2DC] dark:border-[#292524] print:hidden">
        <div>
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#C2410C]" />
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C2410C] font-semibold">
              Application Companion
            </span>
          </div>
          <h3 className="font-serif text-lg sm:text-xl font-semibold text-[#1C1917] dark:text-white mt-0.5">
            Tailored Cover Letter
          </h3>
          <p className="text-xs sm:text-sm text-[#57534E] dark:text-surface-400 mt-0.5">
            Draft a cohesive, role-specific cover letter grounded in your analyzed resume and job description.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerate}
          disabled={loading}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] disabled:opacity-60 text-white text-xs font-semibold transition-colors cursor-pointer shrink-0"
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Drafting...
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5" />
              {coverLetter ? 'Regenerate Cover Letter' : 'Generate Cover Letter'}
            </>
          )}
        </button>
      </div>

      {/* Inputs */}
      <div className="grid sm:grid-cols-2 gap-4 print:hidden">
        <div>
          <label
            htmlFor="cover-letter-role"
            className="block text-xs font-medium text-[#57534E] dark:text-surface-400 mb-1.5"
          >
            Target Role
          </label>
          <input
            id="cover-letter-role"
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="e.g., Senior Frontend Engineer"
            className="w-full rounded-xl border border-[#E5E2DC] dark:border-surface-800 bg-[#FAF9F6] dark:bg-surface-950 px-3.5 py-2 text-sm text-[#1C1917] dark:text-white placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/30 focus:border-[#C2410C] transition-colors"
          />
        </div>

        <div>
          <label
            htmlFor="cover-letter-jd"
            className="block text-xs font-medium text-[#57534E] dark:text-surface-400 mb-1.5"
          >
            Job Description <span className="text-[#A8A29E]">(optional, improves tailoring)</span>
          </label>
          <textarea
            id="cover-letter-jd"
            rows={2}
            value={jobDescription}
            onChange={(e) => setJobDescription(e.target.value)}
            placeholder="Paste key responsibilities or requirements..."
            className="w-full rounded-xl border border-[#E5E2DC] dark:border-surface-800 bg-[#FAF9F6] dark:bg-surface-950 px-3.5 py-2 text-sm text-[#1C1917] dark:text-white placeholder:text-[#A8A29E] focus:outline-none focus:ring-2 focus:ring-[#C2410C]/30 focus:border-[#C2410C] transition-colors resize-y"
          />
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#FEF2F2] dark:bg-red-950/30 border border-[#FECACA] dark:border-red-900/50 text-xs text-[#B91C1C] dark:text-red-300 print:hidden">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Editable Output */}
      {coverLetter && (
        <div className="space-y-3 pt-1">
          <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#57534E] dark:text-surface-400">
              Editable Draft &middot; {wordCount} words
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E2DC] dark:border-surface-700 bg-[#FAF9F6] dark:bg-surface-900 hover:border-[#C2410C]/50 text-xs font-semibold text-[#1C1917] dark:text-white transition-colors cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#15803D]" />
                    <span className="text-[#15803D]">Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy Text</span>
                  </>
                )}
              </button>
              <PrintReportButton
                label="Print Letter"
                title={`Cover Letter — ${role || fileName}`}
              />
            </div>
          </div>

          <textarea
            aria-label="Generated cover letter"
            rows={12}
            value={coverLetter}
            onChange={(e) => setCoverLetter(e.target.value)}
            className="print:hidden w-full rounded-xl border border-[#E5E2DC] dark:border-surface-800 bg-[#FAF9F6] dark:bg-surface-950 p-4 font-serif text-[15px] leading-relaxed text-[#1C1917] dark:text-surface-100 focus:outline-none focus:ring-2 focus:ring-[#C2410C]/30 focus:border-[#C2410C] transition-colors resize-y"
          />

          {/* Clean print-only view */}
          <div className="hidden print:block whitespace-pre-wrap font-serif text-sm leading-relaxed text-[#1C1917]">
            {coverLetter}
          </div>
        </div>
      )}
    </motion.section>
  );
}
