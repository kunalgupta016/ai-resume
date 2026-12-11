import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  MessageSquare,
  Trash2,
  Trophy,
  X,
  CheckCircle2,
  AlertTriangle,
  PenLine,
  ChevronRight,
  GitCompareArrows,
  Target,
  AlertCircle,
  Play
} from 'lucide-react';
import LoadingSpinner from '../components/common/LoadingSpinner';
import ErrorMessage from '../components/common/ErrorMessage';
import ProgressTrendChart from '../components/history/ProgressTrendChart';
import ResumeVersionDiff from '../components/history/ResumeVersionDiff';
import {
  getHistorySummary,
  getResumeById,
  getInterviewById,
  deleteResumeHistory,
  deleteInterviewHistory
} from '../services/api';

export default function History() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('resumes');
  const [resumes, setResumes] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailLoading, setDetailLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedResume, setSelectedResume] = useState(null);
  const [selectedInterview, setSelectedInterview] = useState(null);
  const [showVersionDiff, setShowVersionDiff] = useState(false);
  const detailCache = useRef({ resumes: {}, interviews: {} });

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getHistorySummary();
      setResumes(res.data?.resumes || []);
      setInterviews(res.data?.interviews || []);
    } catch {
      setError('Failed to load archive');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenResume = async (summaryItem) => {
    const cached = detailCache.current.resumes[summaryItem._id];
    if (cached) {
      setSelectedResume(cached);
      return;
    }

    setSelectedResume(summaryItem);
    setDetailLoading(true);
    try {
      const res = await getResumeById(summaryItem._id);
      detailCache.current.resumes[summaryItem._id] = res.data;
      setSelectedResume(res.data);
    } catch {
      setError('Failed to load resume details');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleOpenInterview = async (summaryItem) => {
    const cached = detailCache.current.interviews[summaryItem._id];
    if (cached) {
      setSelectedInterview(cached);
      return;
    }

    setSelectedInterview(summaryItem);
    setDetailLoading(true);
    try {
      const res = await getInterviewById(summaryItem._id);
      detailCache.current.interviews[summaryItem._id] = res.data;
      setSelectedInterview(res.data);
    } catch {
      setError('Failed to load interview details');
    } finally {
      setDetailLoading(false);
    }
  };

  const handleDeleteResume = async (e, id) => {
    e.stopPropagation();
    try {
      await deleteResumeHistory(id);
      delete detailCache.current.resumes[id];
      setResumes((prev) => prev.filter((r) => r._id !== id));
      if (selectedResume?._id === id) setSelectedResume(null);
    } catch {
      setError('Failed to delete resume review');
    }
  };

  const handleDeleteInterview = async (e, id) => {
    e.stopPropagation();
    try {
      await deleteInterviewHistory(id);
      delete detailCache.current.interviews[id];
      setInterviews((prev) => prev.filter((i) => i._id !== id));
      if (selectedInterview?._id === id) setSelectedInterview(null);
    } catch {
      setError('Failed to delete interview attempt');
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getScoreColor = (s, max = 100) => {
    const pct = (s / max) * 100;
    if (pct >= 75) return 'text-[#15803D] bg-[#F0FDF4] border-[#BBF7D0] dark:bg-emerald-950/30 dark:border-emerald-800';
    if (pct >= 50) return 'text-[#B45309] bg-[#FFFBEB] border-[#FDE68A] dark:bg-amber-950/30 dark:border-amber-800';
    return 'text-[#B91C1C] bg-[#FEF2F2] border-[#FECACA] dark:bg-red-950/30 dark:border-red-900';
  };

  const avgResumeScore = resumes.length
    ? Math.round(resumes.reduce((sum, r) => sum + (r.score || 0), 0) / resumes.length)
    : 0;

  const avgInterviewScore = interviews.length
    ? Math.round(interviews.reduce((sum, i) => sum + (i.overallScore || 0), 0) / interviews.length)
    : 0;

  return (
    <div className="space-y-8">
      <div className="pb-5 border-b border-[#E5E2DC] dark:border-surface-800 animate-fade-in">
        <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-[#C2410C] font-semibold mb-1.5">
          Records
        </p>
        <h1 className="font-serif text-3xl font-semibold text-[#1C1917] dark:text-white tracking-tight">
          Archive
        </h1>
        <p className="text-sm text-[#57534E] dark:text-surface-400 mt-1">
          Revisit past resume critiques and mock interview transcripts.
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-fade-in">
        <div className="card p-4">
          <p className="text-xs font-medium text-[#57534E] dark:text-surface-400">Resumes Reviewed</p>
          <p className="font-mono text-2xl font-bold text-[#1C1917] dark:text-white mt-1">{resumes.length}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium text-[#57534E] dark:text-surface-400">Avg Resume Score</p>
          <p className="font-mono text-2xl font-bold text-[#C2410C] mt-1">{avgResumeScore}%</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium text-[#57534E] dark:text-surface-400">Mock Interviews</p>
          <p className="font-mono text-2xl font-bold text-[#1C1917] dark:text-white mt-1">{interviews.length}</p>
        </div>
        <div className="card p-4">
          <p className="text-xs font-medium text-[#57534E] dark:text-surface-400">Avg Interview Score</p>
          <p className="font-mono text-2xl font-bold text-[#15803D] mt-1">{avgInterviewScore}%</p>
        </div>
      </div>

      {!loading && <ProgressTrendChart resumes={resumes} interviews={interviews} />}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex gap-1 p-1 rounded-lg bg-white dark:bg-surface-900 border border-[#E5E2DC] dark:border-surface-800">
          <button
            onClick={() => setActiveTab('resumes')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-colors
              ${activeTab === 'resumes'
                ? 'bg-[#FAF9F6] dark:bg-surface-800 text-[#1C1917] dark:text-white border border-[#E5E2DC] dark:border-surface-700'
                : 'text-[#57534E] hover:text-[#1C1917] dark:hover:text-white'
              }`}
          >
            <FileText className="w-3.5 h-3.5" />
            Resumes ({resumes.length})
          </button>
          <button
            onClick={() => setActiveTab('interviews')}
            className={`flex items-center gap-2 px-4 py-2 rounded-md text-xs font-semibold transition-colors
              ${activeTab === 'interviews'
                ? 'bg-[#FAF9F6] dark:bg-surface-800 text-[#1C1917] dark:text-white border border-[#E5E2DC] dark:border-surface-700'
                : 'text-[#57534E] hover:text-[#1C1917] dark:hover:text-white'
              }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Interviews ({interviews.length})
          </button>
        </div>

        {activeTab === 'resumes' && resumes.length >= 2 && (
          <button
            type="button"
            onClick={() => setShowVersionDiff((prev) => !prev)}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold border transition-colors ${
              showVersionDiff
                ? 'bg-[#FFF7ED] dark:bg-[#2A1710] border-[#FED7AA] dark:border-primary-800/60 text-[#C2410C] dark:text-primary-400'
                : 'bg-white dark:bg-surface-900 border-[#E5E2DC] dark:border-surface-800 text-[#1C1917] dark:text-white hover:bg-[#FAF9F6] dark:hover:bg-surface-800'
            }`}
          >
            <GitCompareArrows className="w-3.5 h-3.5 text-[#C2410C]" />
            Compare Versions
          </button>
        )}
      </div>

      {error && <ErrorMessage message={error} onRetry={fetchHistory} />}

      {loading ? (
        <div className="card p-12 flex items-center justify-center">
          <LoadingSpinner text="Loading archive..." />
        </div>
      ) : (
        <div className="space-y-3 animate-fade-in">
          {activeTab === 'resumes' && (
            <>
              {showVersionDiff && resumes.length >= 2 && (
                <ResumeVersionDiff
                  resumes={resumes}
                  detailCache={detailCache}
                  onClose={() => setShowVersionDiff(false)}
                />
              )}
              {resumes.length === 0 ? (
              <div className="card p-12 text-center">
                <FileText className="w-9 h-9 text-[#A8A29E] mx-auto mb-3" />
                <p className="text-sm text-[#57534E]">No resume reviews recorded yet</p>
              </div>
            ) : (
              resumes.map((r) => (
                <div
                  key={r._id}
                  onClick={() => handleOpenResume(r)}
                  className="card p-4 flex items-center gap-4 cursor-pointer group"
                >
                  <div className={`w-11 h-11 rounded-lg border flex items-center justify-center ${getScoreColor(r.score)} shrink-0`}>
                    <span className="font-mono text-base font-bold">{r.score}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-semibold text-[#1C1917] dark:text-white truncate">
                        {r.fileName}
                      </p>
                      {r.targetRole && (
                        <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-[#FFF7ED] dark:bg-[#2A1710] border border-[#FED7AA] dark:border-primary-800/60 text-[#C2410C] dark:text-primary-400 text-[10px] font-semibold">
                          {r.targetRole}
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-[11px] text-[#57534E] dark:text-surface-400 mt-0.5">{formatDate(r.createdAt)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => handleDeleteResume(e, r._id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#57534E] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
                      aria-label="Delete resume review"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <ChevronRight className="w-4 h-4 text-[#A8A29E] group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              ))
            )}
            </>
          )}

          {activeTab === 'interviews' && (
            interviews.length === 0 ? (
              <div className="card p-12 text-center">
                <MessageSquare className="w-9 h-9 text-[#A8A29E] mx-auto mb-3" />
                <p className="text-sm text-[#57534E]">No interview sessions recorded yet</p>
              </div>
            ) : (
              interviews.map((i) => (
                <div
                  key={i._id}
                  onClick={() => handleOpenInterview(i)}
                  className="card p-4 flex items-center gap-4 cursor-pointer group"
                >
                  <div className={`w-11 h-11 rounded-lg border flex items-center justify-center ${getScoreColor(i.overallScore)} shrink-0`}>
                    <Trophy className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#1C1917] dark:text-white truncate">
                      {i.jobRole}
                    </p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="font-mono text-[11px] text-[#57534E] dark:text-surface-400">{formatDate(i.createdAt)}</span>
                      {i.completed && (
                        <span className="px-2 py-0.5 rounded bg-[#F0FDF4] dark:bg-emerald-950/40 border border-[#BBF7D0] dark:border-emerald-800 text-[10px] font-semibold text-[#15803D] dark:text-emerald-400">
                          Completed
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="hidden sm:inline font-mono text-xs font-medium text-[#57534E]">
                      {i.overallScore}% · {i.answerCount ?? i.answers?.length ?? 0}/{i.questionCount ?? i.questions?.length ?? 0}
                    </span>
                    {!i.completed && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          navigate(`/interview?resumeAttempt=${i._id}`);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-[#FFF7ED] dark:bg-[#2A1710] border border-[#FED7AA] dark:border-primary-800/60 text-[#C2410C] dark:text-primary-400 hover:bg-[#FFEDD5] dark:hover:bg-[#3A1E14] transition-colors"
                      >
                        <Play className="w-3 h-3" />
                        Resume
                      </button>
                    )}
                    <button
                      onClick={(e) => handleDeleteInterview(e, i._id)}
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-[#57534E] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors"
                      aria-label="Delete interview attempt"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <ChevronRight className="w-4 h-4 text-[#A8A29E] group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              ))
            )
          )}
        </div>
      )}

      {/* Resume Detail Modal */}
      {selectedResume && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelectedResume(null)}
        >
          <div
            className="card w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 space-y-5 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E2DC] dark:border-surface-800">
              <div>
                <h3 className="font-serif text-xl font-semibold text-[#1C1917] dark:text-white">
                  {selectedResume.fileName}
                </h3>
                <p className="font-mono text-xs text-[#57534E] mt-1">
                  Score: <span className="font-bold text-[#15803D]">{selectedResume.score}/100</span>
                  {selectedResume.targetRole ? ` · ${selectedResume.targetRole}` : ''}
                </p>
              </div>
              <button
                onClick={() => setSelectedResume(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#57534E] hover:text-[#1C1917] dark:hover:text-white hover:bg-[#FAF9F6] dark:hover:bg-surface-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {detailLoading && !selectedResume.strengths ? (
              <LoadingSpinner text="Loading critique details..." />
            ) : (
              <>
                {selectedResume.summary && (
                  <p className="text-sm text-[#1C1917] dark:text-surface-300 p-3.5 rounded-lg bg-[#FAF9F6] dark:bg-surface-800/60 border border-[#E5E2DC] dark:border-surface-800">
                    {selectedResume.summary}
                  </p>
                )}

                <div className="space-y-4">
                  <div>
                    <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#15803D] mb-2">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Strengths
                    </h4>
                    <ul className="space-y-1.5 text-sm text-[#1C1917] dark:text-surface-300">
                      {(selectedResume.strengths || []).map((s, idx) => (
                        <li key={idx} className="p-2.5 rounded-lg bg-[#F0FDF4] dark:bg-emerald-950/20 border border-[#BBF7D0] dark:border-emerald-900/50">• {s}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#B45309] mb-2">
                      <AlertTriangle className="w-3.5 h-3.5" /> Needs Work
                    </h4>
                    <ul className="space-y-1.5 text-sm text-[#1C1917] dark:text-surface-300">
                      {(selectedResume.weaknesses || []).map((w, idx) => (
                        <li key={idx} className="p-2.5 rounded-lg bg-[#FFFBEB] dark:bg-amber-950/20 border border-[#FDE68A] dark:border-amber-900/50">• {w}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C2410C] dark:text-primary-400 mb-2">
                      <PenLine className="w-3.5 h-3.5" /> Rewrites & Suggestions
                    </h4>
                    <ul className="space-y-1.5 text-sm text-[#1C1917] dark:text-surface-100">
                      {(selectedResume.suggestions || []).map((s, idx) => (
                        <li key={idx} className="p-2.5 rounded-lg bg-[#FFF7ED] dark:bg-[#2A1710] border border-[#FED7AA] dark:border-primary-800/60">• {s}</li>
                      ))}
                    </ul>
                  </div>

                  {selectedResume.jdMatch && (
                    <div className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-surface-800/60 border border-[#E5E2DC] dark:border-surface-800 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#C2410C]">
                          <Target className="w-3.5 h-3.5" /> JD Match
                        </h4>
                        {selectedResume.jdMatch.matchScore != null && (
                          <span className={`px-2.5 py-0.5 rounded-md border font-mono text-xs font-bold ${getScoreColor(selectedResume.jdMatch.matchScore)}`}>
                            {Math.round(selectedResume.jdMatch.matchScore)}% Match
                          </span>
                        )}
                      </div>

                      {selectedResume.jdMatch.gapSummary && (
                        <p className="text-xs text-[#57534E] dark:text-surface-300 leading-relaxed">
                          {selectedResume.jdMatch.gapSummary}
                        </p>
                      )}

                      {(selectedResume.jdMatch.matchedKeywords || []).length > 0 && (
                        <div className="space-y-1.5">
                          <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#15803D]">
                            <CheckCircle2 className="w-3 h-3" /> Matched Keywords
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedResume.jdMatch.matchedKeywords.map((kw, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded text-xs font-medium bg-[#F0FDF4] dark:bg-emerald-950/30 border border-[#BBF7D0] dark:border-emerald-800/60 text-[#15803D] dark:text-emerald-300"
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {(selectedResume.jdMatch.missingKeywords || []).length > 0 && (
                        <div className="space-y-1.5">
                          <p className="flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-[#B45309]">
                            <AlertCircle className="w-3 h-3" /> Missing Keywords
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedResume.jdMatch.missingKeywords.map((kw, idx) => (
                              <span
                                key={idx}
                                className="px-2 py-0.5 rounded text-xs font-medium bg-[#FFFBEB] dark:bg-amber-950/30 border border-[#FDE68A] dark:border-amber-800/60 text-[#B45309] dark:text-amber-300"
                              >
                                {kw}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Interview Detail Modal */}
      {selectedInterview && (
        <div
          className="fixed inset-0 z-50 bg-[#1C1917]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setSelectedInterview(null)}
        >
          <div
            className="card w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 space-y-5 animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E2DC] dark:border-surface-800">
              <div>
                <h3 className="font-serif text-xl font-semibold text-[#1C1917] dark:text-white">
                  {selectedInterview.jobRole}
                </h3>
                <p className="font-mono text-xs text-[#57534E] mt-1">
                  Overall Score: <span className="font-bold text-[#15803D]">{selectedInterview.overallScore}%</span> · {selectedInterview.answerCount ?? selectedInterview.answers?.length ?? 0} answers
                </p>
              </div>
              <button
                onClick={() => setSelectedInterview(null)}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[#57534E] hover:text-[#1C1917] dark:hover:text-white hover:bg-[#FAF9F6] dark:hover:bg-surface-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {detailLoading && !selectedInterview.answers ? (
              <LoadingSpinner text="Loading interview transcript..." />
            ) : (!selectedInterview.answers || selectedInterview.answers.length === 0) ? (
              <p className="text-sm text-[#57534E] text-center py-6">No answers submitted in this session yet.</p>
            ) : (
              <div className="space-y-4">
                {selectedInterview.answers.map((a, idx) => (
                  <div key={idx} className="p-4 rounded-xl bg-[#FAF9F6] dark:bg-surface-800/60 border border-[#E5E2DC] dark:border-surface-800 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-[#1C1917] dark:text-white text-sm">
                        Q{idx + 1}. {a.question}
                      </span>
                      <span className="px-2 py-0.5 rounded font-mono font-bold bg-[#FFF7ED] dark:bg-[#2A1710] border border-[#FED7AA] dark:border-primary-800/60 text-[#C2410C] dark:text-primary-400 shrink-0">
                        {a.score}/10
                      </span>
                    </div>
                    <p className="text-[#57534E] dark:text-surface-300">
                      <strong className="text-[#1C1917] dark:text-white">Your answer:</strong> {a.userAnswer}
                    </p>
                    <p className="text-[#57534E] dark:text-surface-300">
                      <strong className="text-[#C2410C]">Feedback:</strong> {a.feedback}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
