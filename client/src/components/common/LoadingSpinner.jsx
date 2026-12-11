export default function LoadingSpinner({ text = 'Loading...' }) {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-6">
      <div className="flex items-center gap-1.5">
        <span className="w-2.5 h-2.5 rounded-full bg-[#C2410C] loading-dot" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#C2410C] loading-dot" />
        <span className="w-2.5 h-2.5 rounded-full bg-[#C2410C] loading-dot" />
      </div>
      <p className="text-sm text-[#57534E] dark:text-surface-400 font-medium text-center max-w-sm">
        {text}
      </p>
    </div>
  );
}
