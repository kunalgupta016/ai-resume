import { useState } from 'react';
import { Send } from 'lucide-react';
import VoiceTimerBar from './VoiceTimerBar';
import { transcribeAudio } from '../../services/api';

export default function AnswerInput({ onSubmit, loading }) {
  const [answer, setAnswer] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (answer.trim() && !loading) {
      onSubmit(answer.trim());
      setAnswer('');
    }
  };

  const handleTranscript = (text) => {
    if (!text) return;
    setAnswer((prev) => (prev.trim() ? `${prev.trim()} ${text}` : text));
  };

  const handleTranscribeAudio = async (audioBlob) => {
    const res = await transcribeAudio(audioBlob);
    return res.data;
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 animate-fade-in">
      <VoiceTimerBar
        onTranscript={handleTranscript}
        onTranscribeAudio={handleTranscribeAudio}
        disabled={loading}
      />

      <div className="card overflow-hidden">
        <textarea
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          placeholder="Write or dictate your response. For behavioral or design prompts, cover context, trade-offs, and outcome..."
          rows={5}
          className="w-full p-5 bg-transparent border-0 text-sm text-[#1C1917] dark:text-white placeholder-[#A8A29E] resize-y focus:ring-0 focus:outline-none leading-relaxed"
        />
        <div className="flex items-center justify-between px-5 py-3 border-t border-[#E5E2DC] dark:border-surface-800 bg-[#FAF9F6] dark:bg-surface-900/60">
          <span className="font-mono text-[11px] text-[#57534E] dark:text-surface-400">
            {answer.length} chars
          </span>
          <button
            type="submit"
            disabled={!answer.trim() || loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-[#FAF9F6] text-xs font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Send className="w-3.5 h-3.5" />
            Submit Answer
          </button>
        </div>
      </div>
    </form>
  );
}
