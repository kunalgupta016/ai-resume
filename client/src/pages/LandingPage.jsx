import { Link } from 'react-router-dom';
import { motion as Motion } from 'framer-motion';
import {
  Feather,
  ArrowRight,
  Target,
  FileSearch,
  PenLine,
  MessageSquare,
  Mic,
  TrendingUp,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import DarkModeToggle from '../components/common/DarkModeToggle';

const features = [
  {
    icon: Target,
    title: 'ATS Score Engine',
    description:
      'Measure structure, readability, and impact clarity on a 100-point editorial scale before you apply.',
  },
  {
    icon: FileSearch,
    title: 'JD Keyword Match',
    description:
      'Compare your resume against any job description to surface missing competencies and phrasing gaps.',
  },
  {
    icon: PenLine,
    title: 'Bullet Rewriter',
    description:
      'Turn passive task descriptions into sharp, quantified achievement statements with editorial precision.',
  },
  {
    icon: MessageSquare,
    title: 'Resume-Aware Interviews',
    description:
      'Practice with tailored technical and behavioral questions grounded directly in your experience.',
  },
  {
    icon: Mic,
    title: 'Voice & Timed Practice',
    description:
      'Rehearse spoken or written responses under realistic pacing with structured rubric feedback.',
  },
  {
    icon: TrendingUp,
    title: 'Archive & Trends',
    description:
      'Keep every resume critique and mock transcript organized so you can track improvement over time.',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 14 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
  },
};

export default function LandingPage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] dark:bg-surface-950 text-[#1C1917] dark:text-white">
      {/* Top Editorial Navbar */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/90 dark:bg-surface-950/90 backdrop-blur-md border-b border-[#E5E2DC] dark:border-surface-800">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-lg bg-[#C2410C] flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
              <Feather className="w-4 h-4 text-[#FAF9F6]" />
            </div>
            <span className="font-serif text-lg font-bold tracking-tight text-[#1C1917] dark:text-white">
              Viva Mind
            </span>
          </Link>

          <nav className="flex items-center gap-3 sm:gap-5">
            <DarkModeToggle />
            <Link
              to="/login"
              className="text-sm font-medium text-[#57534E] dark:text-surface-400 hover:text-[#1C1917] dark:hover:text-white transition-colors px-2 py-1.5"
            >
              Sign In
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-[#FAF9F6] text-sm font-semibold transition-colors"
            >
              Get Started
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-14 pb-20 lg:pt-20 lg:pb-24">
          <div className="grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            {/* Left Copy */}
            <Motion.div
              className="lg:col-span-6 space-y-6"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              <Motion.div variants={itemVariants}>
                <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white dark:bg-surface-900 border border-[#E5E2DC] dark:border-surface-800 text-[11px] font-mono uppercase tracking-[0.12em] text-[#C2410C] font-semibold">
                  <Sparkles className="w-3 h-3" />
                  Editorial Career Studio
                </span>
              </Motion.div>

              <Motion.h1
                variants={itemVariants}
                className="font-serif text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight leading-[1.08] text-[#1C1917] dark:text-white"
              >
                Sharpen your resume.{' '}
                <span className="text-[#C2410C]">Master</span> every interview.
              </Motion.h1>

              <Motion.p
                variants={itemVariants}
                className="text-base sm:text-lg text-[#57534E] dark:text-surface-400 leading-relaxed max-w-xl"
              >
                Upload your resume for ATS scoring, job-description keyword alignment, and
                line-by-line bullet rewrites—then rehearse with mock interviews tailored to your
                actual background.
              </Motion.p>

              <Motion.div
                variants={itemVariants}
                className="flex flex-wrap items-center gap-4 pt-1"
              >
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-[#FAF9F6] text-sm font-semibold transition-colors shadow-sm"
                >
                  Start Reviewing Free
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/login"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-white dark:bg-surface-900 border border-[#E5E2DC] dark:border-surface-800 hover:border-[#C2410C]/40 text-sm font-semibold text-[#1C1917] dark:text-white transition-colors"
                >
                  Sign In
                </Link>
              </Motion.div>

              <Motion.div
                variants={itemVariants}
                className="pt-4 border-t border-[#E5E2DC] dark:border-surface-800 flex flex-wrap gap-x-6 gap-y-2 text-xs text-[#57534E] dark:text-surface-400"
              >
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                  ATS &amp; JD Alignment
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                  Voice &amp; Timed Mock Sessions
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#15803D]" />
                  Full Critique Archive
                </span>
              </Motion.div>
            </Motion.div>

            {/* Right Paper Resume-Critique Preview Card */}
            <Motion.div
              className="lg:col-span-6"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, delay: 0.18, ease: [0.16, 1, 0.3, 1] }}
            >
              <div className="card p-6 sm:p-7 space-y-5">
                {/* Preview Header */}
                <div className="flex items-start justify-between gap-4 pb-4 border-b border-[#E5E2DC] dark:border-surface-800">
                  <div>
                    <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#57534E] dark:text-surface-400">
                      Editorial Critique Preview
                    </p>
                    <h2 className="font-serif text-xl font-semibold text-[#1C1917] dark:text-white mt-1">
                      senior_engineer_resume.pdf
                    </h2>
                    <span className="inline-block mt-1.5 px-2.5 py-0.5 rounded bg-[#FFF7ED] dark:bg-orange-950/30 border border-[#FED7AA] dark:border-orange-900 text-[#C2410C] text-[11px] font-semibold">
                      Target: Staff Frontend Engineer
                    </span>
                  </div>

                  <div className="text-right shrink-0">
                    <div className="inline-flex items-baseline gap-1 px-3 py-1.5 rounded-lg bg-[#F0FDF4] dark:bg-emerald-950/30 border border-[#BBF7D0] dark:border-emerald-800">
                      <span className="font-mono text-2xl font-bold text-[#15803D]">88</span>
                      <span className="font-mono text-xs text-[#15803D]/80">/100</span>
                    </div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-[#57534E] dark:text-surface-400 mt-1">
                      ATS Score
                    </p>
                  </div>
                </div>

                {/* JD Keyword Match Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#57534E] dark:text-surface-400">
                      JD Keyword Match
                    </span>
                    <span className="font-mono font-semibold text-[#15803D]">92% aligned</span>
                  </div>
                  <div className="h-2 rounded-full bg-[#F5F3EE] dark:bg-surface-800 overflow-hidden">
                    <div className="h-full w-[92%] rounded-full bg-[#15803D]" />
                  </div>
                </div>

                {/* Before / After Bullet Rewrite */}
                <div className="space-y-3 pt-1">
                  <p className="font-mono text-[11px] uppercase tracking-[0.1em] text-[#57534E] dark:text-surface-400">
                    Suggested Bullet Rewrite
                  </p>

                  <div className="p-3.5 rounded-lg bg-[#FAF9F6] dark:bg-surface-950 border border-[#E5E2DC] dark:border-surface-800">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#57534E] dark:text-surface-400">
                      Original
                    </span>
                    <p className="text-xs text-[#57534E] dark:text-surface-400 line-through mt-1 leading-relaxed">
                      Built dashboard components for internal analytics tool and worked on performance.
                    </p>
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#F0FDF4]/70 dark:bg-emerald-950/20 border border-[#BBF7D0] dark:border-emerald-900">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[#15803D]">
                        Editorial Rewrite
                      </span>
                      <span className="font-mono text-[10px] text-[#15803D]">+Impact &amp; Metric</span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#1C1917] dark:text-white font-medium mt-1 leading-relaxed">
                      Architected modular React analytics views, reducing report render latency by{' '}
                      <span className="font-mono font-semibold text-[#15803D]">42%</span> across 18k
                      weekly active users.
                    </p>
                  </div>
                </div>
              </div>
            </Motion.div>
          </div>
        </section>

        {/* Feature Grid */}
        <section className="border-t border-[#E5E2DC] dark:border-surface-800 bg-white/50 dark:bg-surface-900/20 py-16 lg:py-20">
          <div className="max-w-6xl mx-auto px-5 sm:px-8">
            <div className="max-w-2xl mb-12">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#C2410C] font-semibold mb-2">
                Capabilities
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-[#1C1917] dark:text-white">
                Built for thoughtful career preparation.
              </h2>
              <p className="text-sm sm:text-base text-[#57534E] dark:text-surface-400 mt-2.5 leading-relaxed">
                Every tool in Viva Mind is designed to give you clear, actionable feedback without
                the noise.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {features.map((feature, idx) => {
                const Icon = feature.icon;
                return (
                  <Motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{
                      duration: 0.4,
                      delay: idx * 0.05,
                      ease: [0.16, 1, 0.3, 1],
                    }}
                    className="card p-6 flex flex-col gap-3.5"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#FAF9F6] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700 flex items-center justify-center text-[#C2410C]">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-[#1C1917] dark:text-white">
                        {feature.title}
                      </h3>
                      <p className="text-sm text-[#57534E] dark:text-surface-400 mt-1.5 leading-relaxed">
                        {feature.description}
                      </p>
                    </div>
                  </Motion.div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      {/* Clean Editorial Footer */}
      <footer className="border-t border-[#E5E2DC] dark:border-surface-800 py-8">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#57534E] dark:text-surface-400">
          <div className="flex items-center gap-2">
            <Feather className="w-3.5 h-3.5 text-[#C2410C]" />
            <span className="font-serif font-semibold text-[#1C1917] dark:text-white">
              Viva Mind — Editorial Career Studio
            </span>
          </div>
          <p className="font-mono text-[11px]">
            Resume Critique &middot; Mock Interviews &middot; Archive
          </p>
        </div>
      </footer>
    </div>
  );
}
