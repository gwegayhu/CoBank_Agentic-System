import { useEffect, useState, type FormEvent } from 'react';
import { Eye, EyeOff, KeyRound, Lock, ShieldCheck, User, Users } from 'lucide-react';
import { apiFetch } from '../lib/api';
import { AgenticBankMark } from './BrandMarks';

interface LoginScreenProps {
  onLogin: (username: string, password: string) => Promise<void>;
  loading: boolean;
  error: string | null;
}

interface BootstrapStatus {
  needsSetup: boolean;
  departmentCount: number;
  accountCount: number;
}

export function LoginScreen({ onLogin, loading, error }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const [bootstrap, setBootstrap] = useState<BootstrapStatus | null>(null);
  const [setupPassword, setSetupPassword] = useState('');
  const [setupConfirm, setSetupConfirm] = useState('');
  const [setupSubmitting, setSetupSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<BootstrapStatus>('/api/auth/bootstrap-status')
      .then((res) => {
        if (active) setBootstrap(res);
      })
      .catch(() => {
        if (active) setBootstrap({ needsSetup: false, departmentCount: 15, accountCount: 15 });
      });
    return () => {
      active = false;
    };
  }, []);

  async function handleSignIn(e: FormEvent) {
    e.preventDefault();
    setLocalError(null);
    setNotice(null);
    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setLocalError('Please enter both your username and password.');
      return;
    }
    await onLogin(trimmedUser, password);
  }

  async function handleInitialSetup(e: FormEvent) {
    e.preventDefault();
    setLocalError(null);
    setNotice(null);
    if (setupPassword.length < 8) {
      setLocalError('Initial password must be at least 8 characters long.');
      return;
    }
    if (setupPassword !== setupConfirm) {
      setLocalError('Passwords do not match.');
      return;
    }
    setSetupSubmitting(true);
    try {
      const res = await apiFetch<{ ok: boolean; updatedCount: number }>('/api/auth/setup', {
        method: 'POST',
        body: JSON.stringify({ password: setupPassword }),
      });
      setBootstrap((prev) =>
        prev ? { ...prev, needsSetup: false } : { needsSetup: false, departmentCount: 15, accountCount: res.updatedCount }
      );
      setSetupPassword('');
      setSetupConfirm('');
      setNotice(
        `Initial password saved for ${res.updatedCount} department accounts. Sign in with your username and password below.`
      );
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : 'Unable to complete initial password setup.');
    } finally {
      setSetupSubmitting(false);
    }
  }

  const displayedError = localError || error;
  const needsSetup = Boolean(bootstrap?.needsSetup);

  return (
    <div className="min-h-screen w-full grid lg:grid-cols-12 bg-[#210A33]">
      {/* Left Architectural Hero */}
      <div className="relative hidden lg:flex lg:col-span-7 flex-col justify-between p-12 overflow-hidden">
        <img
          src="/assets/aistudio/image_5750920d.png"
          alt="Commercial Bank of Ethiopia headquarters tower at dusk"
          className="absolute inset-0 w-full h-full object-cover object-center brightness-95 contrast-105"
        />
        {/* CBE Branding Color Overlay: Royal Purple & Warm Gold */}
        <div className="absolute inset-0 bg-[#5C247D]/65 mix-blend-color" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#210A33]/92 via-[#3B1356]/60 to-[#1E0830]/45" />
        <div className="absolute inset-0 bg-gradient-to-tr from-[#6F2C91]/40 via-transparent to-[#D4AF37]/25" />

        <div className="relative z-10 flex items-center justify-end">
          <span className="text-xs font-medium text-[#F5D06B] tracking-wide">
            Enterprise Banking Intelligence
          </span>
        </div>

        <div className="relative z-10 max-w-xl">
          <div className="mb-5">
            <img
              src="/assets/aistudio/image_51096244.png"
              alt="Commercial Bank of Ethiopia logo"
              className="w-20 h-20 object-contain drop-shadow-[0_6px_20px_rgba(242,183,5,0.4)]"
            />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white leading-tight [text-wrap:balance]">
            CBE Agentic Bank
          </h1>
          <p className="mt-2.5 text-lg font-semibold tracking-wide text-[#F5D06B]">
            Trust. Act. Grow.
          </p>
          <p className="mt-4 text-base text-purple-100/90 leading-relaxed">
            Multi-agent intelligence across every core banking domain.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-6 border-t border-[#D4AF37]/35 pt-6">
            <div>
              <div className="text-2xl font-bold text-[#F5D06B] tabular-nums">
                {bootstrap?.departmentCount ?? 15}
              </div>
              <div className="text-xs text-purple-100/85 mt-0.5">Departments Connected</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-[#F5D06B] tabular-nums">13</div>
              <div className="text-xs text-purple-100/85 mt-0.5">Orchestrated Agents</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-[#F5D06B] tabular-nums">100%</div>
              <div className="text-xs text-purple-100/85 mt-0.5">Maker-Checker Audited</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-purple-100/80 flex items-center gap-4">
          <span>ALTA Computec | ALTA AI</span>
          <span aria-hidden="true" className="text-[#D4AF37]">·</span>
          <span>Synthetic Demonstration Environment</span>
          <span aria-hidden="true" className="text-[#D4AF37]">·</span>
          <span>RBAC &amp; Audit Enforced</span>
        </div>
      </div>

      {/* Right Sign-In Panel */}
      <div className="lg:col-span-5 flex flex-col justify-center bg-[#F4F7FB] p-6 sm:p-10 lg:p-12">
        <div className="w-full max-w-md mx-auto">
          <div className="lg:hidden mb-8 flex items-center justify-between bg-gradient-to-r from-[#2D0E45] to-[#5C247D] p-4 rounded-xl border border-[#D4AF37]/30">
            <AgenticBankMark light />
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-7 sm:p-8">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#5B32B0] mb-2">
              {needsSetup ? <KeyRound className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
              <span>{needsSetup ? 'First-Time Account Setup' : 'Authorized Account Access'}</span>
            </div>

            <h2 className="text-2xl font-bold tracking-tight text-[#1E153B]">
              {needsSetup ? 'Set Initial Password' : 'Sign in'}
            </h2>
            <p className="text-sm text-slate-600 mt-1.5">
              {needsSetup
                ? `Initialize sign-in access for all ${bootstrap?.accountCount ?? 15} department accounts. Individual passwords can be updated later under Platform Administration.`
                : 'Enter your department username and password to access the banking console.'}
            </p>

            {notice && (
              <div className="mt-4 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 text-emerald-600" />
                <span>{notice}</span>
              </div>
            )}

            {displayedError && (
              <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
                {displayedError}
              </div>
            )}

            {needsSetup ? (
              <form onSubmit={handleInitialSetup} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="setup-password"
                    className="block text-xs font-semibold text-[#1E153B] mb-1.5"
                  >
                    Initial Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="setup-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={setupPassword}
                      onChange={(e) => setSetupPassword(e.target.value)}
                      placeholder="At least 8 characters"
                      required
                      minLength={8}
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#1E153B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#5B32B0]/25 focus:border-[#5B32B0]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="setup-confirm"
                    className="block text-xs font-semibold text-[#1E153B] mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="setup-confirm"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      value={setupConfirm}
                      onChange={(e) => setSetupConfirm(e.target.value)}
                      placeholder="Re-enter password"
                      required
                      minLength={8}
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#1E153B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#5B32B0]/25 focus:border-[#5B32B0]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={setupSubmitting}
                  className="w-full py-2.5 px-5 rounded-xl bg-[#2D0E45] hover:bg-[#5B32B0] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {setupSubmitting ? 'Securing accounts...' : 'Activate Department Accounts'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleSignIn} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="login-username"
                    className="block text-xs font-semibold text-[#1E153B] mb-1.5"
                  >
                    Username
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-username"
                      type="text"
                      autoComplete="username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      placeholder="Enter your username"
                      required
                      className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#1E153B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#5B32B0]/25 focus:border-[#5B32B0]"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="login-password"
                    className="block text-xs font-semibold text-[#1E153B] mb-1.5"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      required
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 bg-white text-sm text-[#1E153B] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#5B32B0]/25 focus:border-[#5B32B0]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-2.5 px-5 rounded-xl bg-[#2D0E45] hover:bg-[#5B32B0] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer"
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>
            )}

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center gap-2 text-xs text-slate-500">
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>
                Need an account or password reset? Contact your Platform Administrator.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
