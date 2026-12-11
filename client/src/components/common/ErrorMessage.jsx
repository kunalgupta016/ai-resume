import { AlertCircle, RotateCcw } from 'lucide-react';

export default function ErrorMessage({ message, onRetry }) {
  return (
    <div className="p-4 rounded-xl bg-[#FEF2F2] dark:bg-red-950/30 border border-[#FECACA] dark:border-red-900/60 flex items-center justify-between gap-4 animate-fade-in">
      <div className="flex items-center gap-3">
        <AlertCircle className="w-4 h-4 text-[#B91C1C] dark:text-red-400 shrink-0" />
        <p className="text-sm text-[#B91C1C] dark:text-red-300 font-medium">{message}</p>
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white dark:bg-surface-900 border border-[#FECACA] dark:border-red-900/60 text-xs font-semibold text-[#B91C1C] dark:text-red-300 hover:bg-[#FEE2E2] transition-colors shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Retry
        </button>
      )}
    </div>
  );
}
