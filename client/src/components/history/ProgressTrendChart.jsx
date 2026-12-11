import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';

const CHART_WIDTH = 640;
const CHART_HEIGHT = 240;
const PAD = { top: 20, right: 20, bottom: 34, left: 40 };
const PLOT_W = CHART_WIDTH - PAD.left - PAD.right;
const PLOT_H = CHART_HEIGHT - PAD.top - PAD.bottom;

const RESUME_COLOR = '#C2410C';
const INTERVIEW_COLOR = '#15803D';
const Y_TICKS = [0, 25, 50, 75, 100];
const MAX_POINTS_PER_SERIES = 15;

function clampScore(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return 0;
  return Math.max(0, Math.min(100, Math.round(num)));
}

function formatShortDate(date) {
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });
}

function buildLinePath(points) {
  if (points.length < 2) return '';
  return points
    .map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');
}

/**
 * ProgressTrendChart
 * Warm Editorial & Paper responsive SVG line chart comparing chronological
 * Resume Scores (#C2410C) and Interview Scores (#15803D).
 */
export default function ProgressTrendChart({ resumes = [], interviews = [] }) {
  const [hovered, setHovered] = useState(null);

  const { resumePoints, interviewPoints, xLabels, totalPoints } = useMemo(() => {
    const normalize = (items, type) =>
      items
        .map((item, idx) => {
          const rawDate = item.createdAt || item.date;
          const date = rawDate ? new Date(rawDate) : null;
          if (!date || Number.isNaN(date.getTime())) return null;

          const rawScore = type === 'resume' ? item.score : (item.overallScore ?? item.score);
          const label =
            type === 'resume'
              ? item.targetRole || item.fileName || 'Resume Review'
              : item.jobRole || item.targetRole || item.role || 'Mock Interview';

          return {
            key: `${type}-${item._id || idx}`,
            type,
            score: clampScore(rawScore),
            date,
            time: date.getTime(),
            label
          };
        })
        .filter(Boolean)
        .sort((a, b) => a.time - b.time)
        .slice(-MAX_POINTS_PER_SERIES);

    const rSeries = normalize(resumes, 'resume');
    const iSeries = normalize(interviews, 'interview');
    const combined = [...rSeries, ...iSeries].sort((a, b) => a.time - b.time);

    if (combined.length < 2) {
      return {
        resumePoints: rSeries,
        interviewPoints: iSeries,
        xLabels: [],
        totalPoints: combined.length
      };
    }

    const minTime = combined[0].time;
    const maxTime = combined[combined.length - 1].time;
    const sameTimestamp = minTime === maxTime;

    const mapPoint = (pt, index, total) => {
      const xRatio = sameTimestamp
        ? total > 1
          ? index / (total - 1)
          : 0.5
        : (pt.time - minTime) / (maxTime - minTime);

      const x = PAD.left + xRatio * PLOT_W;
      const y = PAD.top + ((100 - pt.score) / 100) * PLOT_H;
      return { ...pt, x, y };
    };

    const mappedResumes = rSeries.map((pt, idx) => mapPoint(pt, idx, rSeries.length));
    const mappedInterviews = iSeries.map((pt, idx) => mapPoint(pt, idx, iSeries.length));

    const labels = [];
    if (sameTimestamp) {
      labels.push({ x: PAD.left + PLOT_W / 2, text: formatShortDate(combined[0].date), anchor: 'middle' });
    } else {
      labels.push({ x: PAD.left, text: formatShortDate(combined[0].date), anchor: 'start' });
      if (combined.length >= 3) {
        const midTime = minTime + (maxTime - minTime) / 2;
        labels.push({
          x: PAD.left + PLOT_W / 2,
          text: formatShortDate(new Date(midTime)),
          anchor: 'middle'
        });
      }
      labels.push({
        x: PAD.left + PLOT_W,
        text: formatShortDate(combined[combined.length - 1].date),
        anchor: 'end'
      });
    }

    return {
      resumePoints: mappedResumes,
      interviewPoints: mappedInterviews,
      xLabels: labels,
      totalPoints: combined.length
    };
  }, [resumes, interviews]);

  const resumePath = useMemo(() => buildLinePath(resumePoints), [resumePoints]);
  const interviewPath = useMemo(() => buildLinePath(interviewPoints), [interviewPoints]);

  return (
    <section className="card p-5 sm:p-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-[#FFF7ED] dark:bg-orange-950/40 border border-[#FED7AA] dark:border-orange-900/60 flex items-center justify-center text-[#C2410C] shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <h2 className="font-serif text-lg font-semibold text-[#1C1917] dark:text-white leading-tight">
              Progress Trend
            </h2>
            <p className="text-xs text-[#57534E] dark:text-surface-400">
              Chronological score trajectory across reviews &amp; mock interviews
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-medium text-[#57534E] dark:text-surface-300">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#C2410C]" />
            Resume Scores
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#15803D]" />
            Interview Scores
          </span>
        </div>
      </div>

      {totalPoints < 2 ? (
        <div className="rounded-xl border border-dashed border-[#E5E2DC] dark:border-surface-800 bg-[#FAF9F6] dark:bg-surface-950/60 px-6 py-10 text-center">
          <TrendingUp className="w-7 h-7 text-[#A8A29E] mx-auto mb-2.5" />
          <p className="text-sm font-medium text-[#1C1917] dark:text-white">
            Not enough data to plot a trend yet
          </p>
          <p className="text-xs text-[#57534E] dark:text-surface-400 mt-1 max-w-md mx-auto">
            Complete at least two resume reviews or mock interviews to visualize how your scores evolve over time.
          </p>
        </div>
      ) : (
        <div className="relative w-full">
          <svg
            viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
            className="w-full h-auto overflow-visible select-none"
            role="img"
            aria-label="Progress trend line chart of resume and interview scores"
          >
            {/* Horizontal grid lines & Y-axis labels */}
            {Y_TICKS.map((tick) => {
              const y = PAD.top + ((100 - tick) / 100) * PLOT_H;
              return (
                <g key={tick}>
                  <line
                    x1={PAD.left}
                    y1={y}
                    x2={PAD.left + PLOT_W}
                    y2={y}
                    stroke="currentColor"
                    strokeDasharray={tick === 0 ? undefined : '3 4'}
                    className="text-[#E5E2DC] dark:text-surface-800"
                    strokeWidth={1}
                  />
                  <text
                    x={PAD.left - 8}
                    y={y + 3.5}
                    textAnchor="end"
                    className="fill-[#57534E] dark:fill-surface-400 font-mono text-[10px]"
                  >
                    {tick}
                  </text>
                </g>
              );
            })}

            {/* X-axis date labels */}
            {xLabels.map((lbl, idx) => (
              <text
                key={`${lbl.text}-${idx}`}
                x={lbl.x}
                y={CHART_HEIGHT - 8}
                textAnchor={lbl.anchor}
                className="fill-[#57534E] dark:fill-surface-400 font-mono text-[10px]"
              >
                {lbl.text}
              </text>
            ))}

            {/* Resume Score Line */}
            {resumePath && (
              <motion.path
                d={resumePath}
                fill="none"
                stroke={RESUME_COLOR}
                strokeWidth={2.25}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.75, ease: 'easeOut' }}
              />
            )}

            {/* Interview Score Line */}
            {interviewPath && (
              <motion.path
                d={interviewPath}
                fill="none"
                stroke={INTERVIEW_COLOR}
                strokeWidth={2.25}
                strokeLinecap="round"
                strokeLinejoin="round"
                initial={{ pathLength: 0, opacity: 0 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.75, ease: 'easeOut', delay: 0.1 }}
              />
            )}

            {/* Resume Data Points */}
            {resumePoints.map((pt, idx) => {
              const isActive = hovered?.key === pt.key;
              return (
                <g
                  key={pt.key}
                  className="cursor-pointer"
                  onMouseEnter={() => setHovered(pt)}
                  onMouseLeave={() => setHovered((curr) => (curr?.key === pt.key ? null : curr))}
                >
                  <circle cx={pt.x} cy={pt.y} r={12} fill="transparent" />
                  <motion.circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isActive ? 6 : 4}
                    fill={RESUME_COLOR}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.25, delay: 0.15 + idx * 0.04 }}
                  />
                </g>
              );
            })}

            {/* Interview Data Points */}
            {interviewPoints.map((pt, idx) => {
              const isActive = hovered?.key === pt.key;
              return (
                <g
                  key={pt.key}
                  className="cursor-pointer"
                  onMouseEnter={() => setHovered(pt)}
                  onMouseLeave={() => setHovered((curr) => (curr?.key === pt.key ? null : curr))}
                >
                  <circle cx={pt.x} cy={pt.y} r={12} fill="transparent" />
                  <motion.circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isActive ? 6 : 4}
                    fill={INTERVIEW_COLOR}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ duration: 0.25, delay: 0.2 + idx * 0.04 }}
                  />
                </g>
              );
            })}
          </svg>

          {/* Hover Tooltip */}
          {hovered && (
            <div
              style={{
                left: `${(hovered.x / CHART_WIDTH) * 100}%`,
                top: `${(hovered.y / CHART_HEIGHT) * 100}%`
              }}
              className={`pointer-events-none absolute z-10 -translate-x-1/2 ${
                hovered.y < 70 ? 'translate-y-3' : '-translate-y-full -mt-3'
              } px-3 py-2 rounded-lg bg-[#FFFFFF] dark:bg-surface-900 border border-[#E5E2DC] dark:border-surface-700 shadow-md min-w-[140px] max-w-[210px]`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#1C1917] dark:text-white">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{
                      backgroundColor: hovered.type === 'resume' ? RESUME_COLOR : INTERVIEW_COLOR
                    }}
                  />
                  {hovered.type === 'resume' ? 'Resume' : 'Interview'}
                </span>
                <span
                  className="font-mono text-xs font-bold"
                  style={{
                    color: hovered.type === 'resume' ? RESUME_COLOR : INTERVIEW_COLOR
                  }}
                >
                  {hovered.score}%
                </span>
              </div>
              <p className="text-[11px] text-[#1C1917] dark:text-surface-200 truncate mt-1">
                {hovered.label}
              </p>
              <p className="font-mono text-[10px] text-[#57534E] dark:text-surface-400 mt-0.5">
                {formatShortDate(hovered.date)}
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
