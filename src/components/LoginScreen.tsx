import { useState } from 'react';
import { ArrowRight, Lock, ShieldCheck, Building2, Users, Activity, Settings2 } from 'lucide-react';
import type { UserRole } from '../types/banking';
import { AgenticBankMark } from './BrandMarks';

interface LoginScreenProps {
  onLogin: (role: UserRole) => Promise<void>;
  loading: boolean;
  error: string | null;
}

const ROLES: {
  role: UserRole;
  person: string;
  title: string;
  scope: string;
  icon: typeof Building2;
}[] = [
  {
    role: 'Executive (CEO Office)',
    person: 'Sara Alemu',
    title: 'Chief Executive Officer',
    scope: 'Full executive cockpit, confidential RAG & approvals',
    icon: Building2,
  },
  {
    role: 'Operations Officer',
    person: 'Dawit Bekele',
    title: 'Head of Reconciliation',
    scope: 'T24 / EthSwitch recon engine, exception queue & reports',
    icon: Activity,
  },
  {
    role: 'Risk & Compliance Officer',
    person: 'Selamawit Girma',
    title: 'Chief Risk Officer',
    scope: 'ERM heatmap, AML link graph, credit & NBE directives',
    icon: ShieldCheck,
  },
  {
    role: 'Platform Administrator',
    person: 'Yohannes Tesfaye',
    title: 'Platform Architect',
    scope: 'Multi-agent tree, connectors, licensing & audit logs',
    icon: Settings2,
  },
];

export function LoginScreen({ onLogin, loading, error }: LoginScreenProps) {
  const [selectedRole, setSelectedRole] = useState<UserRole>('Executive (CEO Office)');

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
              <div className="text-2xl font-bold text-[#F5D06B] tabular-nums">10</div>
              <div className="text-xs text-purple-100/85 mt-0.5">Intelligence Areas</div>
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

          <div className="flex items-center gap-2 text-xs font-medium text-[#1769AA] mb-2">
            <Lock className="w-3.5 h-3.5" />
            <span>Authorized Workspace Access</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-[#102F50]">
            Sign in to Agentic Bank
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Select a demonstration persona role to launch the unified banking console with server-enforced RBAC permissions.
          </p>

          <div className="mt-6 space-y-2.5">
            {ROLES.map((item) => {
              const Icon = item.icon;
              const active = selectedRole === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  onClick={() => setSelectedRole(item.role)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all duration-150 flex items-start gap-3 ${
                    active
                      ? 'bg-white border-[#1769AA] shadow-sm ring-2 ring-[#1769AA]/15'
                      : 'bg-white/80 border-slate-200 hover:border-slate-300 hover:bg-white'
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 mt-0.5 ${
                      active ? 'bg-[#1769AA] text-white' : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#182536] truncate">
                        {item.role}
                      </span>
                      <span className="text-xs text-slate-500 shrink-0">{item.person}</span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5 leading-snug">{item.scope}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {error && (
            <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700">
              {error}
            </div>
          )}

          <button
            type="button"
            disabled={loading}
            onClick={() => onLogin(selectedRole)}
            className="mt-6 w-full py-3 px-5 rounded-xl bg-[#102F50] hover:bg-[#1769AA] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
          >
            <span>{loading ? 'Authenticating session...' : 'Enter Workspace'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <div className="mt-5 pt-4 border-t border-slate-200 flex items-center gap-2 text-xs text-slate-500">
            <Users className="w-3.5 h-3.5 shrink-0" />
            <span>
              All figures and banking connectors operate on synthetic demonstration data. No production bank systems are accessed.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
