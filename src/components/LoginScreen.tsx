import { useState } from 'react';
import { ArrowRight, Lock, ShieldCheck, Building2, Users, Activity, Settings2 } from 'lucide-react';
import type { UserRole } from '../types/banking';
import { AltaLogo, AgenticBankMark } from './BrandMarks';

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
    scope: 'Full cross-domain cockpit, confidential RAG & approvals',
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
    <div className="min-h-screen w-full grid lg:grid-cols-12 bg-[#061429]">
      {/* Left Architectural Hero */}
      <div className="relative hidden lg:flex lg:col-span-7 flex-col justify-between p-12 overflow-hidden">
        <img
          src="/src/assets/images/login_campus_visual_1797792768085.jpg"
          alt="Agentic Bank headquarters skyline at dusk"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#061429] via-[#081C38]/75 to-[#061429]/55" />

        <div className="relative z-10 flex items-center justify-between">
          <AltaLogo />
          <span className="text-xs font-medium text-sky-200/80 tracking-wide">
            Enterprise Banking Intelligence
          </span>
        </div>

        <div className="relative z-10 max-w-xl">
          <div className="mb-5">
            <AgenticBankMark light />
          </div>
          <h1 className="text-4xl font-bold tracking-tight text-white leading-tight [text-wrap:balance]">
            Smarter Decisions.
            <br />
            A Stronger Bank.
          </h1>
          <p className="mt-4 text-base text-slate-200/90 leading-relaxed">
            Unified multi-agent banking intelligence across operations, financial performance, enterprise risk, AML network analysis, treasury liquidity, credit underwriting, and governed institutional knowledge.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-6 border-t border-white/15 pt-6">
            <div>
              <div className="text-2xl font-bold text-white tabular-nums">10</div>
              <div className="text-xs text-sky-200/80 mt-0.5">Intelligence Domains</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white tabular-nums">13</div>
              <div className="text-xs text-sky-200/80 mt-0.5">Orchestrated Agents</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-white tabular-nums">100%</div>
              <div className="text-xs text-sky-200/80 mt-0.5">Maker-Checker Audited</div>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-slate-300/75 flex items-center gap-4">
          <span>ALTA Computec PLC</span>
          <span aria-hidden="true">·</span>
          <span>Synthetic Demonstration Environment</span>
          <span aria-hidden="true">·</span>
          <span>RBAC &amp; Audit Enforced</span>
        </div>
      </div>

      {/* Right Sign-In Panel */}
      <div className="lg:col-span-5 flex flex-col justify-center bg-[#F4F7FB] p-6 sm:p-10 lg:p-12">
        <div className="w-full max-w-md mx-auto">
          <div className="lg:hidden mb-8 flex items-center justify-between bg-[#0B203D] p-4 rounded-xl">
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
