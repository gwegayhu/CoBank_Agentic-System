import { useState } from 'react';
import { Bot, ChevronDown, ChevronUp, Lock, ShieldCheck } from 'lucide-react';
import { StatusBadge } from '../ui/DesignSystem';
import type { AgentSpecRecord } from '../../types/infra';

interface Props {
  agents: AgentSpecRecord[];
  title: string;
  subtitle?: string;
}

export function AgentSpecsCatalogPanel({ agents, title, subtitle }: Props) {
  const [expandedCode, setExpandedCode] = useState<string | null>(agents[0]?.code ?? null);
  const [query, setQuery] = useState('');

  const filtered = agents.filter((a) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      a.code.toLowerCase().includes(q) ||
      a.name.toLowerCase().includes(q) ||
      a.mission.toLowerCase().includes(q) ||
      a.policy_tags.some((p) => p.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-3">
      <div className="cbe-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-[#6D3FD1]" />
            <h3 className="text-sm font-bold text-[#1E153B]">{title}</h3>
            <StatusBadge tone="measured" label={`${filtered.length} agent spec(s)`} showIcon={false} />
          </div>
          {subtitle && <p className="text-[11.5px] text-[#5B5F7A] mt-0.5">{subtitle}</p>}
        </div>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by code, name, or policy..."
          className="px-3 py-1.5 rounded-lg border border-[#E5E7EB] text-xs text-[#1E153B] w-64 focus:outline-none focus:ring-2 focus:ring-[#6D3FD1]/30"
        />
      </div>

      <div className="space-y-2">
        {filtered.map((a) => {
          const open = expandedCode === a.code;
          return (
            <div key={a.code} className="cbe-card overflow-hidden">
              <button
                type="button"
                onClick={() => setExpandedCode(open ? null : a.code)}
                className="w-full px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-left hover:bg-[#F8F9FC] cursor-pointer"
              >
                <div className="flex flex-wrap items-center gap-2 min-w-0">
                  <span className="font-mono text-xs font-bold text-[#6D3FD1]">{a.code}</span>
                  <span className="text-sm font-bold text-[#1E153B]">{a.name}</span>
                  {a.pilot && <StatusBadge tone="recommendation" label="Pilot" showIcon={false} />}
                  {a.classification === 'restricted' && (
                    <StatusBadge tone="critical" label="RESTRICTED · P-SEC-01" showIcon={false} />
                  )}
                  <StatusBadge tone="measured" label={a.autonomy} showIcon={false} />
                </div>
                {open ? (
                  <ChevronUp className="w-4 h-4 text-[#5B5F7A] shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-[#5B5F7A] shrink-0" />
                )}
              </button>

              {open && (
                <div className="px-4 pb-4 pt-2 border-t border-[#EAECF0] bg-[#FAFBFD] space-y-3 text-xs">
                  <p className="text-[#1E153B] leading-relaxed">
                    <strong>Mission:</strong> {a.mission}
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    <div className="rounded-lg border border-[#E5E7EB] bg-white p-2.5 space-y-1">
                      <div className="text-[10.5px] font-bold uppercase text-[#6D3FD1]">Triggers & Inputs</div>
                      <div className="text-[11px] text-[#334155]">
                        <strong>Triggers:</strong> {a.triggers.join(' · ')}
                      </div>
                      <div className="text-[11px] text-[#5B5F7A]">
                        <strong>Inputs:</strong> {a.inputs.join(' · ')}
                      </div>
                    </div>
                    <div className="rounded-lg border border-[#E5E7EB] bg-white p-2.5 space-y-1">
                      <div className="text-[10.5px] font-bold uppercase text-[#6D3FD1]">Algorithms & Directives</div>
                      <div className="text-[11px] text-[#334155]">
                        <strong>Methods:</strong> {a.algorithms.join(' · ')}
                      </div>
                      <div className="text-[11px] text-[#5B5F7A]">
                        <strong>Directives:</strong> {a.directives.join(' · ')}
                      </div>
                    </div>
                    <div className="rounded-lg border border-[#E5E7EB] bg-white p-2.5 space-y-1">
                      <div className="text-[10.5px] font-bold uppercase text-[#6D3FD1]">Escalation, Risks & KPIs</div>
                      <div className="text-[11px] text-[#334155]">
                        <strong>Escalation:</strong> {a.escalation}
                      </div>
                      <div className="text-[11px] text-amber-800">
                        <strong>Failure modes:</strong> {a.failure_modes.join(' · ')}
                      </div>
                      <div className="text-[11px] text-emerald-800">
                        <strong>Metrics:</strong> {a.metrics.join(' · ')}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {a.recommend_only ? (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-rose-700">
                        <Lock className="w-3 h-3" /> Recommend-Only
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#6D3FD1]">
                        <ShieldCheck className="w-3 h-3" /> Policy-Gated
                      </span>
                    )}
                    {a.policy_tags.map((tag) => (
                      <span key={tag} className="font-mono text-[10.5px] px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-700">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
