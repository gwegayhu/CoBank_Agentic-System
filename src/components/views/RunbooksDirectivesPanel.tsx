import { useState } from 'react';
import {
  CheckCircle2,
  Lock,
  PauseCircle,
  Play,
  ShieldAlert,
  ShieldCheck,
  Snowflake,
  TestTube2,
} from 'lucide-react';
import { apiFetch, getApiToken } from '../../lib/api';
import { StatusBadge } from '../ui/DesignSystem';
import type { InfraExecutionState } from '../../types/infra';

interface Props {
  execution: InfraExecutionState;
  filterCategories?: string[];
  onExecutionUpdate: (next: InfraExecutionState) => void;
  onAuditRefresh: () => void;
  onToast: (message: string, tone?: 'info' | 'success' | 'danger') => void;
}

export function RunbooksDirectivesPanel({
  execution,
  filterCategories,
  onExecutionUpdate,
  onAuditRefresh,
  onToast,
}: Props) {
  const [busyId, setBusyId] = useState<string | null>(null);

  const directives = filterCategories?.length
    ? execution.directives.filter((d) => filterCategories.includes(d.category))
    : execution.directives;
  const runbooks = filterCategories?.length
    ? execution.runbooks.filter((r) => filterCategories.includes(r.category))
    : execution.runbooks;

  async function runDirective(id: string, opts?: { dryRun?: boolean; overrideMode?: 'automated_preapproved' }) {
    setBusyId(id);
    try {
      const token = getApiToken();
      const res = await fetch(`/api/execution/directives/${id}/execute`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(opts ?? {}),
      });
      const data = await res.json();
      if (data.execution) onExecutionUpdate(data.execution);
      onAuditRefresh();
      if (!res.ok) {
        onToast(data.message || data.error || 'Blocked by policy.', 'danger');
      } else {
        onToast(data.message || 'Directive processed.', 'success');
      }
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Execution request failed.', 'danger');
    } finally {
      setBusyId(null);
    }
  }

  async function approveDirective(id: string) {
    setBusyId(id);
    try {
      const data = await apiFetch<{ execution: InfraExecutionState }>(`/api/execution/directives/${id}/approve`, {
        method: 'POST',
      });
      onExecutionUpdate(data.execution);
      onAuditRefresh();
      onToast(`Maker-checker approval recorded for ${id}.`, 'success');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Approval failed.', 'danger');
    } finally {
      setBusyId(null);
    }
  }

  async function toggleFreeze() {
    try {
      const data = await apiFetch<{ execution: InfraExecutionState }>('/api/execution/change-freeze', {
        method: 'POST',
        body: JSON.stringify({ active: !execution.change_freeze_active }),
      });
      onExecutionUpdate(data.execution);
      onAuditRefresh();
      onToast(
        data.execution.change_freeze_active
          ? 'Change freeze ENABLED — automated R1 runs blocked (P-RB-03).'
          : 'Change freeze lifted.',
        data.execution.change_freeze_active ? 'danger' : 'success'
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Failed to toggle change freeze.', 'danger');
    }
  }

  async function toggleGlobalKill() {
    try {
      const data = await apiFetch<{ execution: InfraExecutionState }>('/api/execution/kill-switch', {
        method: 'POST',
        body: JSON.stringify({ scope: 'global', halted: !execution.execution_kill_switch_global }),
      });
      onExecutionUpdate(data.execution);
      onAuditRefresh();
      onToast(
        data.execution.execution_kill_switch_global
          ? 'Execution Service GLOBAL kill switch engaged.'
          : 'Execution Service resumed.',
        data.execution.execution_kill_switch_global ? 'danger' : 'success'
      );
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Kill-switch toggle failed.', 'danger');
    }
  }

  async function toggleGrant(grantId: string, currentlyRevoked: boolean) {
    try {
      const data = await apiFetch<{ execution: InfraExecutionState }>(`/api/execution/grants/${grantId}/revoke`, {
        method: 'POST',
        body: JSON.stringify({ revoked: !currentlyRevoked }),
      });
      onExecutionUpdate(data.execution);
      onToast(`Grant ${grantId} ${!currentlyRevoked ? 'revoked' : 'restored'}.`, 'info');
    } catch (err) {
      onToast(err instanceof Error ? err.message : 'Grant update failed.', 'danger');
    }
  }

  return (
    <div className="space-y-4">
      {/* Execution Service Controls Bar */}
      <div className="cbe-card p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#6D3FD1]" />
            <h3 className="text-sm font-bold text-[#1E153B]">Execution Service Controls (Separate Scoped Runtime)</h3>
            <StatusBadge tone="measured" label="MOCK ADAPTERS" showIcon={false} />
          </div>
          <p className="text-xs text-[#5B5F7A]">
            Only signed, approved R0/R1 runbooks execute automatically under grants. Security containment is permanently manual (P-SEC-01).
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleFreeze}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
              execution.change_freeze_active
                ? 'bg-sky-50 border-sky-300 text-sky-800'
                : 'bg-white border-[#E5E7EB] text-[#1E153B] hover:bg-slate-50'
            }`}
          >
            <Snowflake className="w-3.5 h-3.5" />
            {execution.change_freeze_active ? 'Change Freeze: ON' : 'Change Freeze: OFF'}
          </button>
          <button
            type="button"
            onClick={toggleGlobalKill}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
              execution.execution_kill_switch_global
                ? 'bg-rose-600 border-rose-700 text-white'
                : 'bg-white border-rose-200 text-rose-700 hover:bg-rose-50'
            }`}
          >
            <PauseCircle className="w-3.5 h-3.5" />
            {execution.execution_kill_switch_global ? 'Kill Switch: HALTED' : 'Kill Switch: Armed'}
          </button>
        </div>
      </div>

      {/* Directive Queue */}
      <div className="cbe-card overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between">
          <span className="text-sm font-bold text-[#1E153B]">Action Directive Queue</span>
          <span className="text-[11px] text-[#5B5F7A]">{directives.length} directive(s)</span>
        </div>
        <div className="divide-y divide-[#E5E7EB]">
          {directives.map((d) => (
            <div key={d.directive_id} className="p-4 space-y-2.5">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-[#1E153B]">{d.directive_id}</span>
                    <StatusBadge
                      tone={d.category === 'security' ? 'critical' : d.risk_class === 'R0' ? 'success' : d.risk_class === 'R1' ? 'info' : 'warning'}
                      label={`${d.category.toUpperCase()} · ${d.risk_class}`}
                      showIcon={false}
                    />
                    <StatusBadge
                      tone={d.execution_mode === 'manual' ? 'measured' : 'recommendation'}
                      label={d.execution_mode}
                      showIcon={false}
                    />
                    <StatusBadge
                      tone={
                        d.status === 'verified' ? 'success' :
                        d.status === 'denied' ? 'critical' :
                        d.status === 'approved' ? 'info' : 'neutral'
                      }
                      label={d.status}
                    />
                  </div>
                  <p className="text-xs text-[#1E153B] mt-1 font-medium">{d.expected_effect}</p>
                  <p className="text-[11px] text-[#5B5F7A] mt-0.5">
                    Runbook: <span className="font-mono">{d.runbook_id} v{d.runbook_version}</span> · Targets: {d.target_assets.join(', ')} · Owner: {d.owner_role} · SLA: {d.sla_min}m
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    disabled={busyId === d.directive_id}
                    onClick={() => runDirective(d.directive_id, { dryRun: true })}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-slate-50 text-[11px] font-semibold text-[#1E153B] cursor-pointer disabled:opacity-50"
                  >
                    <TestTube2 className="w-3 h-3" /> Dry-Run
                  </button>
                  {d.risk_class === 'R2' && !d.has_maker_checker && (
                    <button
                      type="button"
                      disabled={busyId === d.directive_id}
                      onClick={() => approveDirective(d.directive_id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-indigo-200 bg-indigo-50 hover:bg-indigo-100 text-[11px] font-semibold text-indigo-800 cursor-pointer disabled:opacity-50"
                    >
                      <CheckCircle2 className="w-3 h-3" /> Maker-Checker Approve
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={busyId === d.directive_id}
                    onClick={() => runDirective(d.directive_id)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#6D3FD1] hover:bg-[#5B32B0] text-[11px] font-semibold text-white cursor-pointer disabled:opacity-50"
                  >
                    <Play className="w-3 h-3" /> {d.execution_mode === 'manual' ? 'Prepare Checklist' : 'Execute'}
                  </button>
                  {d.category === 'security' && (
                    <button
                      type="button"
                      disabled={busyId === d.directive_id}
                      onClick={() => runDirective(d.directive_id, { overrideMode: 'automated_preapproved' })}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-[11px] font-semibold text-rose-700 cursor-pointer disabled:opacity-50"
                      title="Verify P-SEC-01 blocks automated security containment"
                    >
                      <ShieldAlert className="w-3 h-3" /> Test P-SEC-01 Deny
                    </button>
                  )}
                </div>
              </div>
              {d.last_result && (
                <div className={`text-[11.5px] rounded-lg border px-3 py-2 font-mono ${
                  d.status === 'denied' ? 'bg-rose-50 border-rose-200 text-rose-800' :
                  d.status === 'verified' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
                  'bg-slate-50 border-slate-200 text-slate-700'
                }`}>
                  {d.last_result}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Runbook Library & Automation Grants */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="cbe-card overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between">
            <span className="text-sm font-bold text-[#1E153B]">Signed Runbook-as-Code Library</span>
            <span className="text-[11px] text-[#5B5F7A]">HMAC-SHA256 verified</span>
          </div>
          <div className="divide-y divide-[#E5E7EB] max-h-[340px] overflow-y-auto">
            {runbooks.map((rb) => (
              <div key={`${rb.runbook_id}-${rb.version}`} className="px-4 py-3 text-xs space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-[#1E153B]">{rb.runbook_id} v{rb.version}</span>
                  <div className="flex items-center gap-1.5">
                    {rb.signed && !rb.past_review ? (
                      <StatusBadge tone="success" label="Signed" />
                    ) : (
                      <StatusBadge tone="critical" label={rb.signed ? 'Past Review' : 'Unsigned'} />
                    )}
                    <StatusBadge tone="measured" label={rb.risk_class} showIcon={false} />
                  </div>
                </div>
                <div className="text-[#5B5F7A]">{rb.title}</div>
                <div className="text-[11px] text-[#5B5F7A] flex flex-wrap items-center gap-3">
                  <span>Owner: {rb.owner}</span>
                  <span>Review due: {rb.review_due}</span>
                  <span className="font-mono inline-flex items-center gap-1"><Lock className="w-3 h-3" /> {rb.signature.slice(0, 12)}…</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="cbe-card overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between">
            <span className="text-sm font-bold text-[#1E153B]">Automation Grants (Max R1)</span>
            <span className="text-[11px] text-[#5B5F7A]">Maker-checker gated</span>
          </div>
          <div className="divide-y divide-[#E5E7EB] max-h-[340px] overflow-y-auto">
            {execution.grants.map((g) => (
              <div key={g.grant_id} className="px-4 py-3 text-xs space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-[#1E153B]">{g.grant_id}</span>
                  <div className="flex items-center gap-2">
                    <StatusBadge tone={g.revoked ? 'critical' : 'success'} label={g.revoked ? 'Revoked' : `Active (${g.max_risk_class})`} />
                    <button
                      type="button"
                      onClick={() => toggleGrant(g.grant_id, g.revoked)}
                      className="text-[11px] font-semibold text-[#6D3FD1] hover:underline cursor-pointer"
                    >
                      {g.revoked ? 'Restore' : 'Revoke'}
                    </button>
                  </div>
                </div>
                <div className="text-[#5B5F7A] font-mono text-[11px]">{g.runbook_id} ({g.version_range})</div>
                <div className="text-[11px] text-[#5B5F7A]">
                  Blast cap: {g.conditions.max_blast_radius} · Runs/hr: {g.runs_this_hour}/{g.conditions.max_runs_per_hour} · Canary: {g.conditions.canary_one_at_a_time ? 'Yes' : 'No'} · Freeze-aware: {g.conditions.respect_change_freeze ? 'Yes' : 'No'}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
