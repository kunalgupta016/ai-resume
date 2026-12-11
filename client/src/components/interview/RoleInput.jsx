import { useState } from 'react';
import { Briefcase, ArrowRight } from 'lucide-react';

const suggestedRoles = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'Data Scientist',
  'DevOps Engineer',
  'Product Manager',
  'UI/UX Designer',
  'Mobile Developer',
];

export default function RoleInput({ onSubmit, loading }) {
  const [role, setRole] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (role.trim() && !loading) {
      onSubmit(role.trim());
    }
  };

  return (
    <div className="animate-fade-in">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="relative">
          <Briefcase className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#A8A29E]" />
          <input
            type="text"
            value={role}
            onChange={(e) => setRole(e.target.value)}
            placeholder="Enter job role (e.g. Frontend Developer)"
            className="w-full pl-10 pr-4 py-3 rounded-lg bg-[#FAF9F6] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700 text-sm text-[#1C1917] dark:text-white placeholder-[#A8A29E] focus:border-[#C2410C] transition-colors"
          />
        </div>

        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-surface-400 mb-2.5">
            Common Tracks
          </p>
          <div className="flex flex-wrap gap-2">
            {suggestedRoles.map((r) => (
              <button
                type="button"
                key={r}
                onClick={() => setRole(r)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium border transition-colors
                  ${role === r
                    ? 'bg-[#C2410C] border-[#C2410C] text-[#FAF9F6]'
                    : 'bg-[#FAF9F6] dark:bg-surface-800 border-[#E5E2DC] dark:border-surface-700 text-[#57534E] dark:text-surface-300 hover:border-[#C2410C]/60 hover:text-[#1C1917] dark:hover:text-white'
                  }`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={!role.trim() || loading}
          className="w-full py-3 px-5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-[#FAF9F6] font-semibold text-sm transition-colors disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? 'Preparing Questions...' : (
            <>
              Begin Interview Session
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>
    </div>
  );
}
