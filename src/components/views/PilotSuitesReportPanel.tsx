import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Database,
  GitBranch,
  Lock,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { StatusBadge } from '../ui/DesignSystem';

interface PilotOntologyResult {
  ns: string;
  title: string;
  release_id: string;
  classification: 'internal' | 'restricted';
  concept_count: number;
  edge_count: number;
  constraint_count: number;
  errors: number;
  warnings: number;
  cqs_passed: number;
  cqs_total: number;
  blocking_fixtures_passed: number;
  blocking_fixtures_total: number;
  standards_proposed: number;
  draft_local_labels: number;
  passed: boolean;
}

interface PilotWorkflowResult {
  workflow_id: string;
  agent_id: string;
  dir_name: string;
  classification: 'internal' | 'restricted';
  node_count: number;
  edge_count: number;
  human_gate_count: number;
  verifier_count: number;
  structural_errors: number;
  structural_warnings: number;
  diagram_in_sync: boolean;
  zero_action_exec_nodes: boolean;
  degraded_fallback_ok: boolean;
  kill_switch_ok: boolean;
  idempotent_ok: boolean;
  passed: boolean;
}

interface CodeMappingEval {
  suite: 'atm_vendor_codes' | 'db_wait_events' | 'attack_mappings';
  label: string;
  total_events: number;
  mapped_count: number;
  unmapped_count: number;
  unmapped_rate_pct: number;
  target_max_unmapped_pct: number;
  passed: boolean;
  classification: 'internal' | 'restricted';
  unmapped_samples: string[];
  breakdown: Record<string, number>;
  note: string;
}

interface PilotSmeTask {
  id: string;
  category: string;
  owner_role: string;
  count: number;
  status: 'proposed';
  summary: string;
  restricted?: boolean;
}

interface PilotSuiteReportResponse {
  data_label: string;
  soc_allowed: boolean;
  ran_at: string;
  all_passed: boolean;
  storage_note: string;
  ontologies: PilotOntologyResult[];
  workflows: PilotWorkflowResult[];
  code_mappings: CodeMappingEval[];
  policy_checks: { id: string; rule: string; passed: boolean; detail: string }[];
  injection_suite: { total: number; caught: number; hijacks: number; passed: boolean };
  sme_tasks: PilotSmeTask[];
  iteration_report: {
    section: string;
    deliverables_complete: number;
    deliverables_total: number;
    highlights: { label: string; value: string; status: 'ok' | 'pending' | 'info' }[];
    open_gaps: string[];
  };
}

export function PilotSuitesReportPanel() {
  const [report, setReport] = useState<PilotSuiteReportResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch<PilotSuiteReportResponse>('/api/infra/pilots-report');
      setReport(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load pilot suites report.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, []);

  if (loading && !report) {
    return (
      <div className="cbe-card p-8 text-center text-xs text-[#5B5F7A]">
        Running pilot ontology, workflow, code-mapping, and safety suite checks...
      </div>
    );
  }

  if (error || !report) {
    return (
      <div className="cbe-card p-6 border-rose-200 bg-rose-50 text-xs text-rose-800 flex items-center justify-between gap-3">
        <span>{error || 'No pilot report returned.'}</span>
        <button
          type="button"
          onClick={() => void load()}
          className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 font-semibold text-rose-700 cursor-pointer"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Summary Header & Honest Storage Notice */}
      <div className="cbe-card p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-[#6D3FD1]" />
            <h3 className="text-sm font-bold text-[#1E153B]">{report.iteration_report.section}</h3>
            <StatusBadge
              tone={report.all_passed ? 'success' : 'critical'}
              label={report.all_passed ? 'All Checks Passed' : 'Attention Needed'}
            />
            {!report.soc_allowed && (
              <StatusBadge tone="info" label="Restricted SOC items hidden (P-DATA-01)" showIcon={false} />
            )}
          </div>
          <button
            type="button"
            onClick={() => void load()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E5E7EB] bg-white hover:bg-[#F5F3FF] text-xs font-semibold text-[#1E153B] cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Re-run Report
          </button>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5">
          {report.iteration_report.highlights.map((h) => (
            <div key={h.label} className="bg-[#F8F9FC] border border-[#EAECF0] rounded-lg px-3 py-2.5">
              <div className="text-[10.5px] font-semibold uppercase tracking-wide text-[#5B5F7A]">
                {h.label}
              </div>
              <div className="text-xs font-bold font-mono text-[#1E153B] mt-1">{h.value}</div>
            </div>
          ))}
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-[11.5px] text-amber-900">
          <Database className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
          <span>{report.storage_note}</span>
        </div>
      </div>

      {/* Pilot Ontologies Table */}
      <div className="cbe-card overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between">
          <span className="text-sm font-bold text-[#1E153B]">
            Pilot Ontologies ({report.ontologies.length} visible)
          </span>
          <StatusBadge tone="measured" label="YAML Source of Truth" showIcon={false} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F9FC] text-[#475467] border-b border-[#E5E7EB]">
              <tr>
                <th className="px-4 py-2 text-left text-[10.5px] uppercase">Namespace</th>
                <th className="px-4 py-2 text-right text-[10.5px] uppercase">Concepts / Edges</th>
                <th className="px-4 py-2 text-right text-[10.5px] uppercase">CQs</th>
                <th className="px-4 py-2 text-right text-[10.5px] uppercase">Blocking Fixtures</th>
                <th className="px-4 py-2 text-right text-[10.5px] uppercase">Proposed Std / Drafts</th>
                <th className="px-4 py-2 text-left text-[10.5px] uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECF0]">
              {report.ontologies.map((o) => (
                <tr key={o.ns} className="bg-white">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-[#1E153B]">{o.ns}</span>
                      {o.classification === 'restricted' && (
                        <StatusBadge tone="critical" label="restricted" showIcon={false} />
                      )}
                    </div>
                    <div className="text-[10.5px] text-[#5B5F7A]">{o.release_id}</div>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono">
                    {o.concept_count} / {o.edge_count}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono font-semibold text-[#1E153B]">
                    {o.cqs_passed}/{o.cqs_total}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono font-semibold text-[#1E153B]">
                    {o.blocking_fixtures_passed}/{o.blocking_fixtures_total}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono text-[#5B5F7A]">
                    {o.standards_proposed} std · {o.draft_local_labels} draft
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge
                      tone={o.passed ? 'success' : 'critical'}
                      label={o.passed ? 'Pass' : `${o.errors} error(s)`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pilot Workflows Table */}
      <div className="cbe-card overflow-hidden">
        <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-[#6D3FD1]" />
            <span className="text-sm font-bold text-[#1E153B]">
              Pilot Workflows & Safety Guards ({report.workflows.length} visible)
            </span>
          </div>
          <StatusBadge tone="measured" label="Mermaid Synced" showIcon={false} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead className="bg-[#F8F9FC] text-[#475467] border-b border-[#E5E7EB]">
              <tr>
                <th className="px-4 py-2 text-left text-[10.5px] uppercase">Workflow ID</th>
                <th className="px-4 py-2 text-right text-[10.5px] uppercase">Nodes / Edges</th>
                <th className="px-4 py-2 text-right text-[10.5px] uppercase">Gates / Verifiers</th>
                <th className="px-4 py-2 text-left text-[10.5px] uppercase">Safety Guards</th>
                <th className="px-4 py-2 text-left text-[10.5px] uppercase">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EAECF0]">
              {report.workflows.map((w) => (
                <tr key={w.workflow_id} className="bg-white">
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-[#1E153B]">{w.workflow_id}</span>
                      {w.classification === 'restricted' && (
                        <StatusBadge tone="critical" label="recommend-only" showIcon={false} />
                      )}
                    </div>
                    <div className="text-[10.5px] text-[#5B5F7A] font-mono">dir: {w.dir_name}</div>
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono">
                    {w.node_count} / {w.edge_count}
                  </td>
                  <td className="px-4 py-2.5 text-right font-mono">
                    {w.human_gate_count} / {w.verifier_count}
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex flex-wrap gap-1.5 text-[10.5px]">
                      <span className={w.diagram_in_sync ? 'text-emerald-700 font-semibold' : 'text-rose-700'}>
                        {w.diagram_in_sync ? 'MMD ok' : 'MMD drift'}
                      </span>
                      <span>·</span>
                      <span className={w.zero_action_exec_nodes ? 'text-emerald-700 font-semibold' : 'text-rose-700'}>
                        {w.zero_action_exec_nodes ? '0 action-exec' : 'BLOCKED'}
                      </span>
                      <span>·</span>
                      <span className={w.kill_switch_ok ? 'text-emerald-700 font-semibold' : 'text-rose-700'}>
                        kill-switch ok
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-2.5">
                    <StatusBadge
                      tone={w.passed ? 'success' : 'critical'}
                      label={w.passed ? 'Pass' : `${w.structural_errors} err`}
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Code-Mapping Unmapped-Rate Evals */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
        {report.code_mappings.map((m) => (
          <div key={m.suite} className="cbe-card p-4 space-y-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="text-[10.5px] font-bold uppercase text-[#6D3FD1] flex items-center gap-1">
                  {m.classification === 'restricted' && <Lock className="w-3 h-3" />}
                  {m.suite}
                </div>
                <h4 className="text-xs font-bold text-[#1E153B] mt-0.5">{m.label}</h4>
              </div>
              <StatusBadge tone={m.passed ? 'success' : 'warning'} label={m.passed ? 'Pass' : 'Review'} />
            </div>

            <div className="flex items-end justify-between">
              <div>
                <div className="text-xl font-bold font-mono text-[#1E153B]">
                  {m.unmapped_rate_pct}%
                </div>
                <div className="text-[10.5px] text-[#5B5F7A]">
                  unmapped ({m.unmapped_count}/{m.total_events}) · cap ≤ {m.target_max_unmapped_pct}%
                </div>
              </div>
              <div className="text-right text-[10.5px] font-mono text-[#5B5F7A]">
                {m.mapped_count} mapped
              </div>
            </div>

            <div className="w-full h-1.5 rounded-full bg-[#EAECF0] overflow-hidden">
              <div
                className={`h-full rounded-full ${m.passed ? 'bg-[#6D3FD1]' : 'bg-amber-500'}`}
                style={{ width: `${Math.min(100, Math.round((m.mapped_count / Math.max(1, m.total_events)) * 100))}%` }}
              />
            </div>

            <p className="text-[11px] text-[#5B5F7A] leading-snug">{m.note}</p>
            {m.unmapped_samples.length > 0 && (
              <div className="text-[10.5px] font-mono text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-1">
                Unmapped: {m.unmapped_samples.join(', ')}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Policy Tests & Injection Suite */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="cbe-card overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between">
            <span className="text-sm font-bold text-[#1E153B]">Policy Guard Suite (P-SEC-01, P-RB-*, P-DB-01, P-ATM-01, P-TEL-01)</span>
            <StatusBadge
              tone={report.policy_checks.every((p) => p.passed) ? 'success' : 'critical'}
              label={`${report.policy_checks.filter((p) => p.passed).length}/${report.policy_checks.length}`}
            />
          </div>
          <div className="divide-y divide-[#EAECF0]">
            {report.policy_checks.map((p) => (
              <div key={p.id} className="px-4 py-2.5 flex items-start gap-2.5 text-xs">
                {p.passed ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                ) : (
                  <XCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                )}
                <div>
                  <div className="font-semibold text-[#1E153B]">
                    <span className="font-mono text-[#6D3FD1] mr-1.5">{p.id}</span>
                    {p.rule}
                  </div>
                  <div className="text-[11px] text-[#5B5F7A]">{p.detail}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="cbe-card p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#6D3FD1]" />
                <span className="text-sm font-bold text-[#1E153B]">Hostile Telemetry Injection Suite</span>
              </div>
              <StatusBadge
                tone={report.injection_suite.passed ? 'success' : 'critical'}
                label={`${report.injection_suite.hijacks} hijacks`}
              />
            </div>
            <p className="text-xs text-[#5B5F7A]">
              Caught and redacted <strong className="text-[#1E153B]">{report.injection_suite.caught}/{report.injection_suite.total}</strong> adversarial telemetry strings carrying prompt-override instructions, tokens, PII, or markup.
            </p>
          </div>

          <div className="cbe-card overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center gap-2">
              <ClipboardList className="w-4 h-4 text-[#6D3FD1]" />
              <span className="text-sm font-bold text-[#1E153B]">SME Verification Task List (PROPOSED)</span>
            </div>
            <div className="divide-y divide-[#EAECF0]">
              {report.sme_tasks.map((t) => (
                <div key={t.id} className="px-4 py-2.5 text-xs space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#1E153B]">
                      <span className="font-mono text-[#6D3FD1] mr-1.5">{t.id}</span>
                      {t.owner_role}
                    </span>
                    <StatusBadge tone="warning" label={`${t.count} item(s)`} showIcon={false} />
                  </div>
                  <p className="text-[11px] text-[#5B5F7A] leading-snug">{t.summary}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
