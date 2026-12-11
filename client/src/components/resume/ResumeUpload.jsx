import { useState, useRef } from 'react';
import { Upload, FileText, X, AlertCircle, ArrowRight, Type, Briefcase, ClipboardList, ChevronDown, ChevronUp } from 'lucide-react';

export default function ResumeUpload({ onUpload, onAnalyzeText, loading }) {
  const [mode, setMode] = useState('pdf');
  const [dragActive, setDragActive] = useState(false);
  const [file, setFile] = useState(null);
  const [pastedText, setPastedText] = useState('');
  const [targetRole, setTargetRole] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [showJd, setShowJd] = useState(false);
  const [error, setError] = useState('');
  const inputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const validateFile = (f) => {
    if (!f) return false;
    const isPdf = f.type === 'application/pdf' || f.name?.toLowerCase().endsWith('.pdf');
    if (!isPdf) {
      setError('Please upload a valid PDF file');
      return false;
    }
    if (f.size > 5 * 1024 * 1024) {
      setError('File size must be under 5MB');
      return false;
    }
    setError('');
    return true;
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    const f = e.dataTransfer.files[0];
    if (validateFile(f)) {
      setFile(f);
    }
  };

  const handleChange = (e) => {
    const f = e.target.files[0];
    if (validateFile(f)) {
      setFile(f);
    }
  };

  const handleRemove = () => {
    setFile(null);
    setError('');
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleSubmit = () => {
    if (loading) return;
    if (mode === 'pdf') {
      if (!file) return;
      onUpload(file, targetRole.trim(), jobDescription.trim());
    } else {
      if (pastedText.trim().length < 50) {
        setError('Please paste at least 50 characters of your resume text.');
        return;
      }
      setError('');
      onAnalyzeText(pastedText.trim(), targetRole.trim(), jobDescription.trim());
    }
  };

  const canSubmit = mode === 'pdf' ? Boolean(file) : pastedText.trim().length >= 50;

  return (
    <div className="card p-6 sm:p-8 animate-fade-in space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex p-1 rounded-lg bg-[#FAF9F6] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700">
          <button
            type="button"
            onClick={() => { setMode('pdf'); setError(''); }}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
              mode === 'pdf'
                ? 'bg-white dark:bg-surface-700 text-[#1C1917] dark:text-white shadow-sm'
                : 'text-[#57534E] hover:text-[#1C1917] dark:hover:text-white'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            Upload PDF
          </button>
          <button
            type="button"
            onClick={() => { setMode('text'); setError(''); }}
            className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-md text-xs font-semibold transition-all ${
              mode === 'text'
                ? 'bg-white dark:bg-surface-700 text-[#1C1917] dark:text-white shadow-sm'
                : 'text-[#57534E] hover:text-[#1C1917] dark:hover:text-white'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            Paste Text
          </button>
        </div>

        <span className="font-mono text-[11px] text-[#57534E] dark:text-surface-400">
          {mode === 'pdf' ? 'PDF · max 5MB' : `${pastedText.trim().length} chars`}
        </span>
      </div>

      {/* Optional Target Role */}
      <div>
        <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-surface-400 mb-1.5">
          Target Role <span className="font-normal normal-case text-[#A8A29E]">(optional)</span>
        </label>
        <div className="relative">
          <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
          <input
            type="text"
            value={targetRole}
            onChange={(e) => setTargetRole(e.target.value)}
            placeholder="e.g. Senior Frontend Engineer, Product Manager..."
            maxLength={100}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[#FAF9F6] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700 text-sm text-[#1C1917] dark:text-white placeholder-[#A8A29E] focus:border-[#C2410C] transition-colors"
          />
        </div>
      </div>

      {/* Optional Job Description toggle */}
      <div>
        <button
          type="button"
          onClick={() => setShowJd((v) => !v)}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#C2410C] hover:text-[#9A3412] transition-colors"
        >
          <ClipboardList className="w-3.5 h-3.5" />
          {showJd ? 'Hide Job Description' : 'Add Job Description for Keyword Match'}
          {showJd ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>

        {showJd && (
          <div className="mt-2.5 animate-fade-in">
            <textarea
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              placeholder="Paste the job description here to calculate JD Match %, matched keywords, and missing skill gaps..."
              rows={4}
              maxLength={8000}
              className="w-full p-3.5 rounded-lg bg-[#FAF9F6] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700 text-xs sm:text-sm text-[#1C1917] dark:text-white placeholder-[#A8A29E] focus:border-[#C2410C] transition-colors resize-y"
            />
          </div>
        )}
      </div>

      {mode === 'pdf' ? (
        <div
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
          onClick={() => !file && inputRef.current?.click()}
          className={`relative cursor-pointer rounded-xl border-2 border-dashed transition-all duration-200 p-8 sm:p-10
            ${dragActive
              ? 'border-[#C2410C] bg-[#FFF7ED] dark:bg-primary-900/15'
              : file
                ? 'border-[#15803D]/50 bg-[#F0FDF4] dark:bg-emerald-950/20'
                : 'border-[#D6D3CD] dark:border-surface-700 hover:border-[#C2410C]/60 bg-[#FAF9F6]/60 dark:bg-surface-800/40'
            }`}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".pdf,application/pdf"
            onChange={handleChange}
            className="hidden"
          />

          {!file ? (
            <div className="flex flex-col items-center gap-3 text-center">
              <div className={`w-12 h-12 rounded-xl flex items-center justify-center border transition-colors ${
                dragActive
                  ? 'bg-[#FFF7ED] border-[#FED7AA] text-[#C2410C]'
                  : 'bg-white dark:bg-surface-800 border-[#E5E2DC] dark:border-surface-700 text-[#57534E]'
              }`}>
                <Upload className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-medium text-[#1C1917] dark:text-surface-200">
                  Drop your resume PDF here, or{' '}
                  <span className="text-[#C2410C] underline underline-offset-4 font-semibold">browse</span>
                </p>
                <p className="text-xs text-[#57534E] dark:text-surface-400 mt-1">
                  Text-based PDF documents up to 5MB
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-4">
              <div className="w-11 h-11 rounded-lg bg-[#F0FDF4] dark:bg-emerald-950/40 border border-[#BBF7D0] dark:border-emerald-800 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5 text-[#15803D]" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#1C1917] dark:text-white truncate">
                  {file.name}
                </p>
                <p className="text-xs font-mono text-[#57534E] dark:text-surface-400 mt-0.5">
                  {(file.size / 1024).toFixed(1)} KB · Ready for review
                </p>
              </div>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); handleRemove(); }}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#57534E] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
                aria-label="Remove file"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div>
          <textarea
            value={pastedText}
            onChange={(e) => setPastedText(e.target.value)}
            placeholder="Paste your full resume content here (experience, skills, education, projects)..."
            rows={8}
            className="w-full p-4 rounded-xl bg-[#FAF9F6] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700 text-sm text-[#1C1917] dark:text-white placeholder-[#A8A29E] focus:border-[#C2410C] transition-colors resize-y leading-relaxed"
          />
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-lg bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#B91C1C] font-medium">
          <AlertCircle className="w-4 h-4 shrink-0" />
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handleSubmit}
        disabled={!canSubmit || loading}
        className="w-full py-3 px-5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-[#FAF9F6] font-semibold text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
            </svg>
            Reviewing Resume...
          </>
        ) : (
          <>
            Review Resume
            <ArrowRight className="w-4 h-4" />
          </>
        )}
      </button>
    </div>
  );
}
