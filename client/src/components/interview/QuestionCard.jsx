import { Zap, BarChart3, Flame } from 'lucide-react';

const difficultyConfig = {
  easy: { icon: Zap, color: 'text-[#15803D]', bg: 'bg-[#F0FDF4] border-[#BBF7D0] dark:bg-emerald-950/30 dark:border-emerald-800', label: 'Easy' },
  medium: { icon: BarChart3, color: 'text-[#B45309]', bg: 'bg-[#FFFBEB] border-[#FDE68A] dark:bg-amber-950/30 dark:border-amber-800', label: 'Medium' },
  hard: { icon: Flame, color: 'text-[#B91C1C]', bg: 'bg-[#FEF2F2] border-[#FECACA] dark:bg-red-950/30 dark:border-red-900', label: 'Hard' },
};

export default function QuestionCard({ question, difficulty, currentIndex, total }) {
  const config = difficultyConfig[difficulty] || difficultyConfig.easy;
  const Icon = config.icon;

  return (
    <div className="card p-6 animate-scale-in">
      <div className="flex items-center justify-between mb-4">
        <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border ${config.bg}`}>
          <Icon className={`w-3.5 h-3.5 ${config.color}`} />
          <span className={`text-xs font-semibold ${config.color}`}>{config.label}</span>
        </div>
        <span className="font-mono text-xs font-medium text-[#57534E] dark:text-surface-400">
          Question {currentIndex + 1} / {total}
        </span>
      </div>

      <div className="w-full h-1 bg-[#E5E2DC] dark:bg-surface-800 rounded-full mb-5 overflow-hidden">
        <div
          className="h-full bg-[#C2410C] rounded-full transition-all duration-500 ease-out"
          style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
        />
      </div>

      <p className="font-serif text-lg sm:text-xl font-medium text-[#1C1917] dark:text-white leading-relaxed">
        {question}
      </p>
    </div>
  );
}
