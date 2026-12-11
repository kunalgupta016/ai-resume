import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Feather, Eye, EyeOff, ArrowRight, Check } from 'lucide-react';
import DarkModeToggle from '../components/common/DarkModeToggle';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await login(email.trim(), password);
      } else {
        if (name.trim().length < 2) {
          setError('Name must be at least 2 characters');
          setLoading(false);
          return;
        }
        await signup(name.trim(), email.trim(), password);
      }
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.error || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-surface-950 flex items-center justify-center p-4 sm:p-8">
      <div className="fixed top-5 right-5 z-20">
        <DarkModeToggle />
      </div>

      <div className="w-full max-w-4xl grid lg:grid-cols-12 gap-10 items-center">
        {/* Left Editorial Column */}
        <div className="hidden lg:flex lg:col-span-6 flex-col justify-between space-y-8 pr-4">
          <div>
            <div className="inline-flex items-center gap-2.5 mb-6">
              <div className="w-8 h-8 rounded-lg bg-[#C2410C] flex items-center justify-center">
                <Feather className="w-4 h-4 text-[#FAF9F6]" />
              </div>
              <span className="font-serif text-xl font-bold text-[#1C1917] dark:text-white tracking-tight">
                Viva Mind
              </span>
            </div>

            <h2 className="font-serif text-4xl font-semibold text-[#1C1917] dark:text-white leading-[1.15] tracking-tight">
              Sharp resumes. <br />
              <span className="italic text-[#C2410C]">Composed</span> interviews.
            </h2>

            <p className="mt-4 text-sm text-[#57534E] dark:text-surface-400 leading-relaxed max-w-md">
              A calm, distraction-free workspace to audit your resume against real hiring standards and rehearse technical interviews one question at a time.
            </p>
          </div>

          {/* Sample Paper Dossier Card */}
          <div className="card p-5 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E2DC] dark:border-surface-800 pb-3">
              <div>
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#57534E] dark:text-surface-400">
                  Sample Evaluation
                </p>
                <p className="text-sm font-semibold text-[#1C1917] dark:text-white mt-0.5">
                  Staff Frontend Engineer
                </p>
              </div>
              <span className="px-2.5 py-1 rounded-md bg-[#F0FDF4] dark:bg-emerald-950/50 border border-[#BBF7D0] dark:border-emerald-800 font-mono text-xs font-semibold text-[#15803D] dark:text-emerald-400">
                88 / 100
              </span>
            </div>

            <div className="space-y-2 text-xs text-[#57534E] dark:text-surface-300">
              <div className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#15803D] mt-0.5 shrink-0" />
                <span>Clear impact metrics on latency and bundle reductions</span>
              </div>
              <div className="flex items-start gap-2">
                <Check className="w-3.5 h-3.5 text-[#15803D] mt-0.5 shrink-0" />
                <span>15 tailored Easy, Medium, and Hard interview prompts</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Auth Card */}
        <div className="lg:col-span-6 w-full max-w-md mx-auto animate-fade-in">
          <div className="text-center lg:hidden mb-6">
            <div className="inline-flex items-center gap-2.5 mb-2">
              <div className="w-8 h-8 rounded-lg bg-[#C2410C] flex items-center justify-center">
                <Feather className="w-4 h-4 text-[#FAF9F6]" />
              </div>
              <span className="font-serif text-xl font-bold text-[#1C1917] dark:text-white">
                Viva Mind
              </span>
            </div>
          </div>

          <div className="card p-7 sm:p-8">
            <div className="mb-6">
              <h1 className="font-serif text-2xl font-semibold text-[#1C1917] dark:text-white tracking-tight">
                {isLogin ? 'Sign in to your desk' : 'Create your account'}
              </h1>
              <p className="text-xs text-[#57534E] dark:text-surface-400 mt-1">
                {isLogin
                  ? 'Continue reviewing resumes and practicing interviews.'
                  : 'Set up your personal Viva Mind workspace.'}
              </p>
            </div>

            {/* Mode Switcher */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#FAF9F6] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700 mb-6">
              <button
                type="button"
                onClick={() => { setIsLogin(true); setError(''); }}
                className={`py-2 rounded-md text-xs font-semibold transition-all ${
                  isLogin
                    ? 'bg-white dark:bg-surface-700 text-[#1C1917] dark:text-white shadow-sm'
                    : 'text-[#57534E] hover:text-[#1C1917] dark:hover:text-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => { setIsLogin(false); setError(''); }}
                className={`py-2 rounded-md text-xs font-semibold transition-all ${
                  !isLogin
                    ? 'bg-white dark:bg-surface-700 text-[#1C1917] dark:text-white shadow-sm'
                    : 'text-[#57534E] hover:text-[#1C1917] dark:hover:text-white'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="mb-5 p-3 rounded-lg bg-[#FEF2F2] dark:bg-red-950/30 border border-[#FECACA] dark:border-red-900/60 text-xs text-[#B91C1C] dark:text-red-400 font-medium">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              {!isLogin && (
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-surface-400 mb-1.5">
                    Full Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Alex Morgan"
                    required={!isLogin}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700 text-sm text-[#1C1917] dark:text-white placeholder-[#A8A29E] focus:border-[#C2410C] transition-colors"
                  />
                </div>
              )}

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-surface-400 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  className="w-full px-3.5 py-2.5 rounded-lg bg-[#FAF9F6] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700 text-sm text-[#1C1917] dark:text-white placeholder-[#A8A29E] focus:border-[#C2410C] transition-colors"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#57534E] dark:text-surface-400 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    required
                    minLength={6}
                    className="w-full px-3.5 py-2.5 pr-10 rounded-lg bg-[#FAF9F6] dark:bg-surface-800 border border-[#E5E2DC] dark:border-surface-700 text-sm text-[#1C1917] dark:text-white placeholder-[#A8A29E] focus:border-[#C2410C] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#A8A29E] hover:text-[#1C1917] dark:hover:text-white"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 px-5 rounded-lg bg-[#C2410C] hover:bg-[#9A3412] text-[#FAF9F6] font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                    </svg>
                    {isLogin ? 'Signing in...' : 'Creating account...'}
                  </>
                ) : (
                  <>
                    {isLogin ? 'Sign In' : 'Create Account'}
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
