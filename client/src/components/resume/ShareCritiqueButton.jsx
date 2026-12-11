import { useState } from 'react';
import { Share2, Check, Loader2, ExternalLink } from 'lucide-react';
import { createShareLink } from '../../services/api';

export default function ShareCritiqueButton({ resumeId, className = '' }) {
  const [loading, setLoading] = useState(false);
  const [shareUrl, setShareUrl] = useState('');
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  if (!resumeId) return null;

  const handleShare = async () => {
    if (loading) return;
    setError('');

    if (shareUrl) {
      try {
        await navigator.clipboard.writeText(shareUrl);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {
        // Clipboard unavailable; link remains visible
      }
      return;
    }

    setLoading(true);
    try {
      const res = await createShareLink(resumeId);
      const token = res.data?.shareToken;
      if (!token) {
        throw new Error('Share token was not returned.');
      }
      const url = `${window.location.origin}/shared/${token}`;
      setShareUrl(url);

      try {
        await navigator.clipboard.writeText(url);
        setCopied(true);
        setTimeout(() => setCopied(false), 2500);
      } catch {
        // Clipboard unavailable; link is still shown
      }
    } catch (err) {
      setError(err.response?.data?.error || err.message || 'Failed to create share link.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="inline-flex flex-col items-end gap-1 print:hidden">
      <div className="inline-flex items-center gap-1.5">
        <button
          type="button"
          onClick={handleShare}
          disabled={loading}
          className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold bg-[#FAF9F6] dark:bg-surface-900 border border-[#E5E2DC] dark:border-surface-700 text-[#1C1917] dark:text-white hover:border-[#C2410C]/50 hover:text-[#C2410C] dark:hover:text-[#C2410C] hover:bg-[#FFF7ED]/60 dark:hover:bg-surface-800 disabled:opacity-60 transition-colors cursor-pointer ${className}`}
        >
          {loading ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Sharing...</span>
            </>
          ) : copied ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#15803D]" />
              <span className="text-[#15803D]">Link Copied</span>
            </>
          ) : (
            <>
              <Share2 className="w-3.5 h-3.5" />
              <span>{shareUrl ? 'Copy Share Link' : 'Share Critique'}</span>
            </>
          )}
        </button>

        {shareUrl && (
          <a
            href={shareUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Open shared critique in new tab"
            className="inline-flex items-center justify-center p-2 rounded-lg border border-[#E5E2DC] dark:border-surface-700 bg-[#FAF9F6] dark:bg-surface-900 text-[#57534E] hover:text-[#C2410C] hover:border-[#C2410C]/50 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        )}
      </div>

      {error && (
        <span className="text-[11px] text-[#B91C1C] dark:text-red-400">
          {error}
        </span>
      )}
    </div>
  );
}
