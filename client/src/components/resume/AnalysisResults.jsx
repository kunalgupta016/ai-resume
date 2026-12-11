import { useState } from 'react';
import { CheckCircle2, AlertTriangle, PenLine, Copy, Check } from 'lucide-react';

const tabs = [
  { id: 'strengths', label: 'Strengths', icon: CheckCircle2, color: 'text-[#15803D]', bg: 'bg-[#F0FDF4] dark:bg-emerald-950/20', border: 'border-[#BBF7D0] dark:border-emerald-900/50' },
  { id: 'weaknesses', label: 'Needs Work', icon: AlertTriangle, color: 'text-[#B45309]', bg: 'bg-[#FFFBEB] dark:bg-amber-950/20', border: 'border-[#FDE68A] dark:border-amber-900/50' },
  { id: 'suggestions', label: 'Rewrites & Tips', icon: PenLine, color: 'text-[#C2410C] dark:text-primary-400', bg: 'bg-[#FFF7ED] dark:bg-[#2A1710]', border: 'border-[#FED7AA] dark:border-primary-800/60' },
];

export default function AnalysisResults({ strengths = [], weaknesses = [], suggestions = [] }) {
  const [activeTab, setActiveTab] = useState('strengths');
  const [copied, setCopied] = useState(false);

  const data = { strengths, weaknesses, suggestions };
  const currentTab = tabs.find((t) => t.id === activeTab);
  const items = data[activeTab] || [];

  const handleCopy = async () => {
    const text = [
      'STRENGTHS:',
      ...strengths.map((s, i) => `${i + 1}. ${s}`),
      '\nNEEDS WORK:',
      ...weaknesses.map((w, i) => `${i + 1}. ${w}`),
      '\nREWRITES & SUGGESTIONS:',
      ...suggestions.map((s, i) => `${i + 1}. ${s}`)
    ].join('\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard not available
    }
  };

  return (
    <div className="card overflow-hidden animate-fade-in">
      <div className="flex items-center justify-between border-b border-[#E5E2DC] dark:border-surface-800 pr-3">
        <div className="flex flex-1">
          {tabs.map((tab) => {
            const count = (data[tab.id] || []).length;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-3.5 px-2 text-xs sm:text-sm font-semibold transition-colors relative
                  ${isActive
                    ? tab.color
                    : 'text-[#57534E] hover:text-[#1C1917] dark:hover:text-white'
                  }`}
              >
                <tab.icon className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">{tab.label}</span>
                <span className="font-mono text-[11px] opacity-75">({count})</span>
                {isActive && (
                  <div className="absolute bottom-0 left-3 right-3 h-0.5 bg-current" />
                )}
              </button>
            );
          })}
        </div>

        <button
          onClick={handleCopy}
          className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#57534E] hover:text-[#1C1917] dark:hover:text-white hover:bg-[#FAF9F6] dark:hover:bg-surface-800 transition-colors"
          title="Copy full review"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5" />}
          {copied ? 'Copied' : 'Copy'}
        </button>
      </div>

      <div className="p-5 sm:p-6 stagger-children">
        {items.length === 0 ? (
          <p className="text-sm text-[#57534E] text-center py-6">No items to display</p>
        ) : (
          <div className="space-y-3">
            {items.map((item, index) => (
              <div
                key={`${activeTab}-${index}`}
                className={`flex items-start gap-3.5 p-4 rounded-xl ${currentTab.bg} border ${currentTab.border}`}
              >
                <span className={`font-mono text-xs font-bold mt-0.5 shrink-0 ${currentTab.color}`}>
                  {String(index + 1).padStart(2, '0')}
                </span>
                <p className="text-sm text-[#1C1917] dark:text-surface-200 leading-relaxed">
                  {item}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
