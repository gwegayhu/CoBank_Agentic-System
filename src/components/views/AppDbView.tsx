import { useCallback, useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Clock,
  Database,
  GitCommit,
  RefreshCw,
  Route,
  Snowflake,
  Wrench,
  Bot,
  Layers,
  ShieldAlert,
  Lock,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { apiFetch } from '../../lib/api';
import { DynamicIfrrPanel } from '../DynamicIfrrPanel';
import { PageHeader, StatusBadge } from '../ui/DesignSystem';
import { RunbooksDirectivesPanel } from './RunbooksDirectivesPanel';
import { AgentSpecsCatalogPanel } from './AgentSpecsCatalogPanel';
import type { AgentsAndDomainsResponse, InfraExecutionState, InfraOverviewResponse } from '../../types/infra';

type AppDbTab = 'apps' | 'journeys' | 'batch' | 'databases' | 'integrations' | 'changes' | 'db_security' | 'runbooks' | 'agent_specs';

interface Props {
  onAuditRefresh: () => void;
  onToast: (message: string, tone?: 'info' | 'success' | 'danger') => void;
}

export function AppDbView({ onAuditRefresh, onToast }: Props) {
  const [data, setData] = useState<InfraOverviewResponse | null>(null);
  const [ext, setExt] = useState<AgentsAndDomainsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<AppDbTab>('apps');
  const [selectedAppId, setSelectedAppId] = useState<string>('');
  const [selectedDbId, setSelectedDbId] = useState<string>('');

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [res, extRes] = await Promise.all([
        apiFetch<InfraOverviewResponse>('/api/infra/overview'),
        apiFetch<AgentsAndDomainsResponse>('/api/infra/agents-and-domains'),
      ]);
      setData(res);
      setExt(extRes);
      if (res.appdb.applications.length > 0) {
        setSelectedAppId((prev) => prev || res.appdb.applications[0].service_id);
      }
      if (res.appdb.databases.length > 0) {
        setSelectedDbId((prev) => prev || res.appdb.databases[0].db_id);
      }
      if (!res.soc_allowed && tab === 'db_security') {
        setTab('apps');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Application & Database telemetry.');
    } finally {
      setLoading(false);
    }
  }, [tab]);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleExecutionUpdate = (next: InfraExecutionState) => {
    setData((prev) => (prev ? { ...prev, execution: next } : prev));
  };

  if (loading && !data) {
    return (
      <div className="space-y-4">
        <PageHeader
          variant="hero"
          eyebrow="SLO Burn, EOD Batch & Read-Only DB Telemetry"
          title="App & Database Intelligence"
          subtitle="Loading application SLOs, synthetic journeys, batch schedules, database wait events, and change correlations..."
        />
        <div className="cbe-card p-8 text-center text-xs text-[#5B5F7A]">Loading application & database snapshot...</div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="space-y-4">
        <PageHeader variant="hero" eyebrow="SLO Burn & DB Telemetry" title="App & Database Intelligence" />
        <div className="cbe-card p-6 border-rose-200 bg-rose-50 text-xs text-rose-800 flex items-center justify-between gap-3">
          <span>{error || 'No application/database telemetry available.'}</span>
          <button
            type="button"
            onClick={() => void loadOverview()}
            className="px-3 py-1.5 rounded-lg bg-white border border-rose-200 font-semibold text-rose-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  const tabs: { id: AppDbTab; label: string; icon: typeof Activity }[] = [
    { id: 'apps', label: 'Applications & SLOs', icon: Activity },
    { id: 'journeys', label: 'Customer Journeys', icon: Route },
    { id: 'batch', label: 'EOD / COB Batch', icon: Clock },
    { id: 'databases', label: 'Databases (Read-Only)', icon: Database },
    { id: 'integrations', label: 'Interfaces, Integrity & KPIs', icon: Layers },
    { id: 'changes', label: 'Changes & Releases', icon: GitCommit },
    ...(data.soc_allowed
      ? [{ id: 'db_security' as const, label: 'DB/App Security (13.8)', icon: ShieldAlert }]
      : []),
    { id: 'runbooks', label: 'Runbooks & Directives', icon: Wrench },
    { id: 'agent_specs', label: 'Agent Specs', icon: Bot },
  ];

  const activeApp = data.appdb.applications.find((a) => a.service_id === selectedAppId) ?? data.appdb.applications[0];
  const activeDb = data.appdb.databases.find((d) => d.db_id === selectedDbId) ?? data.appdb.databases[0];
  const maxBatchWindow = Math.max(...data.appdb.batch_jobs.map((j) => Math.max(j.sla_cutoff_min, j.start_min + j.duration_min)), 180);

  return (
    <div className="space-y-4">
      <PageHeader
        variant="hero"
        eyebrow="OTel Service Telemetry · Read-Only DB Stats (P-DB-01)"
        title="App & Database Intelligence"
        subtitle="Real-time SLO burn tracking, synthetic customer journeys, EOD/COB batch SLA monitoring, database wait-event diagnostics, and change-risk correlation."
        actions={
          <>
            <StatusBadge tone="measured" label="SYNTHETIC / MOCK" showIcon={false} />
            {data.execution.change_freeze_active && (
              <StatusBadge tone="info" label="Change Freeze ON" />
            )}
            <button
              type="button"
              onClick={() => void loadOverview()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/15 hover:bg-white/25 border border-white/25 text-xs font-semibold text-white cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
          </>
        }
      />

      <DynamicIfrrPanel
        domain="appdb"
        onProposalCreated={onAuditRefresh}
        onToast={onToast}
      />

      <div className="cbe-card p-1.5 flex flex-wrap items-center gap-1">
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                active
                  ? 'bg-[#6D3FD1] text-white shadow-xs'
                  : 'text-[#5B5F7A] hover:bg-[#F5F3FF] hover:text-[#1E153B]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Applications & SLOs */}
      {tab === 'apps' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {data.appdb.applications.map((app) => {
              const selected = activeApp?.service_id === app.service_id;
              return (
                <button
                  key={app.service_id}
                  type="button"
                  onClick={() => setSelectedAppId(app.service_id)}
                  className={`cbe-card p-4 text-left space-y-2 cursor-pointer transition-all ${
                    selected ? 'ring-2 ring-[#6D3FD1] border-[#6D3FD1]' : 'hover:border-[#C7D2FE]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-[10.5px] font-semibold text-[#6D3FD1]">{app.version}</div>
                      <div className="text-sm font-bold text-[#1E153B]">{app.name}</div>
                    </div>
                    <StatusBadge
                      tone={app.status === 'critical' ? 'critical' : app.status === 'degraded' || app.status === 'warning' ? 'warning' : 'success'}
                      label={app.status}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-[#EAECF0]">
                    <div>
                      <div className="text-[#5B5F7A]">Availability / SLO</div>
                      <div className="font-mono font-bold text-[#1E153B]">
                        {app.availability_pct}% / {app.slo_target_pct}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[#5B5F7A]">Error Rate</div>
                      <div className={`font-mono font-bold ${app.error_rate_pct > 1 ? 'text-rose-700' : 'text-[#1E153B]'}`}>
                        {app.error_rate_pct}%
                      </div>
                    </div>
                    <div>
                      <div className="text-[#5B5F7A]">p95 / p99</div>
                      <div className="font-mono font-bold text-[#1E153B]">
                        {app.p95_latency_ms} / {app.p99_latency_ms}ms
                      </div>
                    </div>
                    <div>
                      <div className="text-[#5B5F7A]">Budget Left</div>
                      <div className={`font-mono font-bold ${app.budget_remaining_pct < 30 ? 'text-rose-700' : 'text-emerald-700'}`}>
                        {app.budget_remaining_pct}%
                      </div>
                    </div>
                  </div>
                  {app.linked_change && (
                    <div className="text-[10.5px] font-mono text-amber-800 bg-amber-50 border border-amber-200 rounded px-2 py-0.5">
                      Linked change: {app.linked_change}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {activeApp && (
            <div className="cbe-card p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[#1E153B]">{activeApp.name} — SLO Burn Rate & Latency</h3>
                  <p className="text-[11px] text-[#5B5F7A]">
                    1h burn: <strong className="font-mono text-[#1E153B]">{activeApp.burn_rate_1h}×</strong> · 6h burn:{' '}
                    <strong className="font-mono text-[#1E153B]">{activeApp.burn_rate_6h}×</strong> · Owner: {activeApp.owner}
                  </p>
                </div>
              </div>
              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={activeApp.burn_series} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="hour" tick={{ fontSize: 11, fill: '#5B5F7A' }} />
                    <YAxis yAxisId="left" tick={{ fontSize: 11, fill: '#5B5F7A' }} />
                    <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11, fill: '#5B5F7A' }} unit="ms" />
                    <Tooltip />
                    <Legend wrapperStyle={{ fontSize: 11 }} />
                    <Line yAxisId="left" type="monotone" dataKey="burn" name="Burn Rate (×)" stroke="#DC2626" strokeWidth={2.5} />
                    <Line yAxisId="left" type="monotone" dataKey="errorPct" name="Error Rate (%)" stroke="#F59E0B" strokeWidth={2} />
                    <Line yAxisId="right" type="monotone" dataKey="p95" name="p95 Latency (ms)" stroke="#6D3FD1" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Synthetic Customer Journeys */}
      {tab === 'journeys' && (
        <div className="space-y-4">
          {ext && (
            <div className="cbe-card overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between">
                <span className="text-sm font-bold text-[#1E153B]">Multi-Vantage Synthetic Probes (13.2)</span>
                <StatusBadge tone="success" label="Zero-Value · Fraud-Ignore Tagged" showIcon={false} />
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-xs">
                  <thead className="bg-[#F8F9FC] text-[#475467] border-b border-[#E5E7EB]">
                    <tr>
                      <th className="px-4 py-2 text-left text-[10.5px] uppercase">Probe / Journey</th>
                      <th className="px-4 py-2 text-left text-[10.5px] uppercase">Vantage / Identity</th>
                      <th className="px-4 py-2 text-left text-[10.5px] uppercase">Status</th>
                      <th className="px-4 py-2 text-right text-[10.5px] uppercase">Latency</th>
                      <th className="px-4 py-2 text-right text-[10.5px] uppercase">Lead vs RUM</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EAECF0]">
                    {ext.appdb_extended.synthetic_probes.map((p) => (
                      <tr key={p.probe_id} className="bg-white">
                        <td className="px-4 py-2.5">
                          <div className="font-mono font-bold text-[#1E153B]">{p.probe_id}</div>
                          <div className="text-[10.5px] text-[#5B5F7A]">{p.journey}</div>
                        </td>
                        <td className="px-4 py-2.5 text-[11px]">{p.vantage} · <span className="font-mono text-[#5B5F7A]">{p.test_identity}</span></td>
                        <td className="px-4 py-2.5"><StatusBadge tone={p.status === 'pass' ? 'success' : p.status === 'degraded' ? 'warning' : 'critical'} label={p.failing_step ? `${p.status} @ ${p.failing_step}` : p.status} /></td>
                        <td className="px-4 py-2.5 text-right font-mono">{p.latency_ms}ms</td>
                        <td className="px-4 py-2.5 text-right font-mono">{p.lead_time_vs_rum_min > 0 ? `+${p.lead_time_vs_rum_min}m early` : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {data.appdb.journeys.map((j) => (
              <div key={j.journey_id} className="cbe-card p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[10.5px] font-mono text-[#6D3FD1] font-semibold">
                      {j.journey_id} · {j.channel}
                    </div>
                    <h3 className="text-sm font-bold text-[#1E153B]">{j.name}</h3>
                  </div>
                  <StatusBadge
                    tone={j.status === 'critical' ? 'critical' : j.status === 'degraded' || j.status === 'warning' ? 'warning' : 'success'}
                    label={`${j.success_rate_pct}%`}
                  />
                </div>
                <div className="text-[11px] text-[#5B5F7A]">
                  p95: <strong className="font-mono text-[#1E153B]">{j.p95_ms}ms</strong> · Checked: {j.last_synthetic_check}
                </div>
                <div className="space-y-2 pt-2 border-t border-[#EAECF0]">
                  {j.step_failures.map((sf) => (
                    <div key={sf.step} className="text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-[#1E153B]">{sf.step}</span>
                        <span className={`font-mono text-[11px] font-semibold ${sf.drop_pct > 2 ? 'text-rose-700' : 'text-[#5B5F7A]'}`}>
                          -{sf.drop_pct}%
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className={`h-full rounded-full ${sf.drop_pct > 2 ? 'bg-rose-500' : 'bg-[#6D3FD1]'}`}
                          style={{ width: `${Math.min(100, sf.drop_pct * 10)}%` }}
                        />
                      </div>
                      <div className="text-[10.5px] text-[#5B5F7A] font-mono">dep: {sf.dependency}</div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: EOD / COB Batch Jobs */}
      {tab === 'batch' && (
        <div className="cbe-card overflow-hidden">
          <div className="px-4 py-3 border-b border-[#E5E7EB] flex items-center justify-between">
            <span className="text-sm font-bold text-[#1E153B]">EOD / COB Batch Schedule & SLA Cutoff</span>
            <span className="text-[11px] text-[#5B5F7A]">Idempotency verified before any assisted restart</span>
          </div>
          <div className="divide-y divide-[#EAECF0]">
            {data.appdb.batch_jobs.map((job) => {
              const startPct = (job.start_min / maxBatchWindow) * 100;
              const durPct = Math.max(2, (job.duration_min / maxBatchWindow) * 100);
              const slaPct = (job.sla_cutoff_min / maxBatchWindow) * 100;
              const breaches = job.start_min + job.duration_min > job.sla_cutoff_min;
              return (
                <div key={job.job_id} className="p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-xs font-bold text-[#1E153B]">{job.job_id}</span>
                      <span className="text-sm font-semibold text-[#1E153B]">{job.name}</span>
                      <StatusBadge tone="measured" label={job.stream} showIcon={false} />
                      <StatusBadge
                        tone={job.status === 'at_risk' || job.status === 'delayed' ? 'critical' : job.status === 'running' ? 'info' : 'success'}
                        label={job.status}
                      />
                      <StatusBadge
                        tone={job.idempotent ? 'success' : 'warning'}
                        label={job.idempotent ? 'Idempotent' : 'Non-idempotent'}
                        showIcon={false}
                      />
                    </div>
                    <div className="text-[11px] font-mono text-[#5B5F7A]">
                      {job.duration_min}m (base {job.baseline_duration_min}m) · SLA @{job.sla_cutoff_min}m
                    </div>
                  </div>
                  <div className="relative h-5 bg-slate-100 rounded-md overflow-hidden">
                    <div
                      className={`absolute top-0.5 bottom-0.5 rounded ${breaches ? 'bg-rose-500' : 'bg-[#6D3FD1]'}`}
                      style={{ left: `${startPct}%`, width: `${Math.min(100 - startPct, durPct)}%` }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-0.5 bg-amber-600"
                      style={{ left: `${Math.min(99, slaPct)}%` }}
                      title={`SLA cutoff ${job.sla_cutoff_min}m`}
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5B5F7A]">
                    <span>
                      Downstream impact: <strong className="text-[#1E153B]">{job.downstream_impact}</strong>
                    </span>
                    {job.blocker && (
                      <span className="text-rose-700 font-medium inline-flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" /> Blocker: {job.blocker}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: Databases (Read-Only Telemetry) */}
      {tab === 'databases' && (
        <div className="space-y-4">
          <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs text-indigo-900">
            <strong>P-DB-01 Guardrail:</strong> Read-only system statistics only. No DDL, ad-hoc DML, privilege grants, or parameter changes may run autonomously; approved R0 safe actions are limited to read-only capture and index-advisor proposals.
          </div>

          <div className="flex flex-wrap gap-2">
            {data.appdb.databases.map((db) => (
              <button
                key={db.db_id}
                type="button"
                onClick={() => setSelectedDbId(db.db_id)}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border cursor-pointer ${
                  activeDb?.db_id === db.db_id
                    ? 'bg-[#6D3FD1] text-white border-[#6D3FD1]'
                    : 'bg-white text-[#1E153B] border-[#E5E7EB] hover:bg-slate-50'
                }`}
              >
                {db.name} ({db.status})
              </button>
            ))}
          </div>

          {activeDb && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
                <div className="cbe-card p-3.5">
                  <div className="text-[10.5px] uppercase text-[#5B5F7A]">Engine / Role</div>
                  <div className="text-xs font-bold text-[#1E153B] mt-1">{activeDb.engine_label}</div>
                  <div className="text-[10.5px] text-[#5B5F7A]">{activeDb.role}</div>
                </div>
                <div className="cbe-card p-3.5">
                  <div className="text-[10.5px] uppercase text-[#5B5F7A]">CPU / Sessions</div>
                  <div className="text-lg font-bold font-mono text-[#1E153B] mt-1">{activeDb.cpu_pct}%</div>
                  <div className="text-[10.5px] text-[#5B5F7A]">{activeDb.active_sessions} active</div>
                </div>
                <div className="cbe-card p-3.5">
                  <div className="text-[10.5px] uppercase text-[#5B5F7A]">Lock Waiters</div>
                  <div className={`text-lg font-bold font-mono mt-1 ${activeDb.lock_waiters > 5 ? 'text-rose-700' : 'text-[#1E153B]'}`}>
                    {activeDb.lock_waiters}
                  </div>
                </div>
                <div className="cbe-card p-3.5">
                  <div className="text-[10.5px] uppercase text-[#5B5F7A]">Repl. Lag</div>
                  <div className={`text-lg font-bold font-mono mt-1 ${activeDb.replication_lag_s > 30 ? 'text-amber-700' : 'text-emerald-700'}`}>
                    {activeDb.replication_lag_s}s
                  </div>
                </div>
                <div className="cbe-card p-3.5">
                  <div className="text-[10.5px] uppercase text-[#5B5F7A]">Tablespace</div>
                  <div className="text-lg font-bold font-mono text-[#1E153B] mt-1">{activeDb.tablespace_pct}%</div>
                  <div className="text-[10.5px] text-[#5B5F7A]">{activeDb.days_to_full}d to full</div>
                </div>
                <div className="cbe-card p-3.5">
                  <div className="text-[10.5px] uppercase text-[#5B5F7A]">Backup / RPO</div>
                  <div className="text-lg font-bold font-mono text-[#1E153B] mt-1">{activeDb.backup_last_ok_hrs}h</div>
                  <div className="text-[10.5px] text-[#5B5F7A]">{activeDb.rpo_status}</div>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="cbe-card p-4 space-y-2">
                  <h3 className="text-sm font-bold text-[#1E153B]">Wait-Event Distribution (%)</h3>
                  <div className="h-[220px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={activeDb.wait_events} layout="vertical" margin={{ left: 20, right: 16 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                        <XAxis type="number" tick={{ fontSize: 11, fill: '#5B5F7A' }} unit="%" />
                        <YAxis type="category" dataKey="event" width={130} tick={{ fontSize: 11, fill: '#1E153B' }} />
                        <Tooltip />
                        <Bar dataKey="wait_pct" name="Wait %" fill="#6D3FD1" radius={[0, 4, 4, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="cbe-card overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#E5E7EB]">
                    <span className="text-sm font-bold text-[#1E153B]">Active Lock Chain</span>
                  </div>
                  <div className="divide-y divide-[#EAECF0]">
                    {activeDb.lock_chain.length === 0 ? (
                      <div className="p-6 text-center text-xs text-[#5B5F7A]">No blocking locks detected.</div>
                    ) : (
                      activeDb.lock_chain.map((lc, i) => (
                        <div key={i} className="px-4 py-3 text-xs space-y-1">
                          <div className="flex items-center justify-between font-mono">
                            <span className="text-rose-700 font-bold">
                              PID {lc.blocker_pid} blocks PID {lc.blocking_pid}
                            </span>
                            <span className="font-bold text-[#1E153B]">{lc.wait_s}s wait</span>
                          </div>
                          <div className="text-[#5B5F7A]">
                            Object: <span className="font-mono text-[#1E153B]">{lc.object}</span> · Module: {lc.app_module}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              <div className="cbe-card overflow-hidden">
                <div className="px-4 py-3 border-b border-[#E5E7EB]">
                  <span className="text-sm font-bold text-[#1E153B]">Slow Query Digests (Normalised SQL — No Raw Customer Values)</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-xs">
                    <thead className="bg-[#F8F9FC] text-[#475467] border-b border-[#E5E7EB]">
                      <tr>
                        <th className="px-4 py-2 text-left text-[10.5px] uppercase">Digest</th>
                        <th className="px-4 py-2 text-left text-[10.5px] uppercase">Normalised Statement</th>
                        <th className="px-4 py-2 text-right text-[10.5px] uppercase">Avg / Base ms</th>
                        <th className="px-4 py-2 text-right text-[10.5px] uppercase">Calls/m</th>
                        <th className="px-4 py-2 text-left text-[10.5px] uppercase">Change Ref</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EAECF0]">
                      {activeDb.slow_queries.map((q) => (
                        <tr key={q.digest_id} className="bg-white">
                          <td className="px-4 py-2.5 font-mono font-semibold text-[#1E153B]">{q.digest_id}</td>
                          <td className="px-4 py-2.5 font-mono text-[11px] text-[#334155] max-w-md truncate">{q.normalized_sql}</td>
                          <td className="px-4 py-2.5 text-right font-mono">
                            <span className={q.avg_ms > q.baseline_ms * 2 ? 'text-rose-700 font-bold' : 'text-[#1E153B]'}>
                              {q.avg_ms}
                            </span>{' '}
                            / {q.baseline_ms}
                          </td>
                          <td className="px-4 py-2.5 text-right font-mono">{q.calls_min}</td>
                          <td className="px-4 py-2.5 font-mono text-[#6D3FD1]">{q.change_ref || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: Changes & Releases */}
      {tab === 'changes' && (
        <div className="space-y-3">
          {data.execution.change_freeze_active && (
            <div className="rounded-xl border border-sky-300 bg-sky-50 px-4 py-2.5 text-xs text-sky-900 flex items-center gap-2">
              <Snowflake className="w-4 h-4 shrink-0" />
              <strong>Change Freeze ACTIVE:</strong> Automated R1 runbooks are blocked per P-RB-03.
            </div>
          )}
          <div className="cbe-card overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E5E7EB]">
              <span className="text-sm font-bold text-[#1E153B]">Recent Changes & Releases (Regression Correlation)</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#F8F9FC] text-[#475467] border-b border-[#E5E7EB]">
                  <tr>
                    <th className="px-4 py-2.5 text-left text-[10.5px] uppercase">Change / CAB</th>
                    <th className="px-4 py-2.5 text-left text-[10.5px] uppercase">Service & Title</th>
                    <th className="px-4 py-2.5 text-right text-[10.5px] uppercase">Risk</th>
                    <th className="px-4 py-2.5 text-left text-[10.5px] uppercase">Post-Change Delta</th>
                    <th className="px-4 py-2.5 text-left text-[10.5px] uppercase">Rollback</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECF0]">
                  {data.appdb.changes.map((ch) => (
                    <tr key={ch.change_id} className={ch.regression_detected ? 'bg-rose-50/40' : 'bg-white'}>
                      <td className="px-4 py-3">
                        <div className="font-mono font-bold text-[#1E153B]">{ch.change_id}</div>
                        <div className="text-[10.5px] text-[#5B5F7A]">{ch.cab_ref}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-[#1E153B]">{ch.title}</div>
                        <div className="text-[10.5px] text-[#5B5F7A]">
                          {ch.service} · {ch.owner} · {ch.deployed_at}
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold">{ch.risk_score}</td>
                      <td className="px-4 py-3">
                        <div className="flex flex-col gap-1">
                          <StatusBadge
                            tone={ch.regression_detected ? 'critical' : 'success'}
                            label={ch.regression_detected ? 'Regression' : ch.status}
                          />
                          <span className="text-[11px] text-[#5B5F7A]">{ch.post_change_delta}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <StatusBadge
                          tone={ch.rollback_ready ? 'success' : 'warning'}
                          label={ch.rollback_ready ? 'Ready' : 'Manual'}
                          showIcon={false}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* TAB: Interfaces, Data Integrity & Reliability KPIs (13.3, 13.6, 13.10) */}
      {tab === 'integrations' && ext && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-3">
            <div className="cbe-card p-3.5">
              <div className="text-[10.5px] uppercase text-[#5B5F7A]">30d Availability</div>
              <div className="text-xl font-bold font-mono text-[#1E153B] mt-1">{ext.appdb_extended.reliability_metrics.availability_pct}%</div>
            </div>
            <div className="cbe-card p-3.5">
              <div className="text-[10.5px] uppercase text-[#5B5F7A]">SLO Attainment</div>
              <div className="text-xl font-bold font-mono text-[#1E153B] mt-1">{ext.appdb_extended.reliability_metrics.slo_attainment_pct}%</div>
            </div>
            <div className="cbe-card p-3.5">
              <div className="text-[10.5px] uppercase text-[#5B5F7A]">MTTD</div>
              <div className="text-xl font-bold font-mono text-[#1E153B] mt-1">{ext.appdb_extended.reliability_metrics.mttd_min}m</div>
            </div>
            <div className="cbe-card p-3.5">
              <div className="text-[10.5px] uppercase text-[#5B5F7A]">MTTA</div>
              <div className="text-xl font-bold font-mono text-[#1E153B] mt-1">{ext.appdb_extended.reliability_metrics.mtta_min}m</div>
            </div>
            <div className="cbe-card p-3.5">
              <div className="text-[10.5px] uppercase text-[#5B5F7A]">MTTR</div>
              <div className="text-xl font-bold font-mono text-[#1E153B] mt-1">{ext.appdb_extended.reliability_metrics.mttr_min}m</div>
            </div>
            <div className="cbe-card p-3.5">
              <div className="text-[10.5px] uppercase text-[#5B5F7A]">CFR Trend</div>
              <div className="text-xl font-bold font-mono text-emerald-700 mt-1">
                {ext.appdb_extended.reliability_metrics.cfr_pct}% ({ext.appdb_extended.reliability_metrics.cfr_delta_pp} pp)
              </div>
            </div>
          </div>

          <div className="cbe-card overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E5E7EB]">
              <span className="text-sm font-bold text-[#1E153B]">Integration, MQ & Switch Interfaces (13.3)</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead className="bg-[#F8F9FC] text-[#475467] border-b border-[#E5E7EB]">
                  <tr>
                    <th className="px-4 py-2 text-left text-[10.5px] uppercase">Interface</th>
                    <th className="px-4 py-2 text-left text-[10.5px] uppercase">Status / Class</th>
                    <th className="px-4 py-2 text-right text-[10.5px] uppercase">Queue / DLQ</th>
                    <th className="px-4 py-2 text-right text-[10.5px] uppercase">Drain / Cert</th>
                    <th className="px-4 py-2 text-left text-[10.5px] uppercase">Safety Flags</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EAECF0]">
                  {ext.appdb_extended.interfaces.map((iface) => (
                    <tr key={iface.interface_id} className="bg-white">
                      <td className="px-4 py-2.5">
                        <div className="font-mono font-bold text-[#1E153B]">{iface.interface_id}</div>
                        <div className="text-[10.5px] text-[#5B5F7A]">{iface.name} ({iface.type})</div>
                      </td>
                      <td className="px-4 py-2.5">
                        <StatusBadge tone={iface.status === 'critical' ? 'critical' : iface.status === 'warning' ? 'warning' : 'success'} label={`${iface.status} · ${iface.error_class}`} />
                      </td>
                      <td className="px-4 py-2.5 text-right font-mono">{iface.queue_depth.toLocaleString()} / {iface.dlq_count}</td>
                      <td className="px-4 py-2.5 text-right font-mono">{iface.est_drain_min}m / {iface.cert_expires_days}d</td>
                      <td className="px-4 py-2.5 flex flex-wrap gap-1">
                        <StatusBadge tone={iface.idempotent_reprocess ? 'success' : 'warning'} label={iface.idempotent_reprocess ? 'Idempotent' : 'Non-idempotent'} showIcon={false} />
                        {iface.schema_drift && <StatusBadge tone="critical" label="Schema Drift" showIcon={false} />}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="cbe-card overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E5E7EB]">
              <span className="text-sm font-bold text-[#1E153B]">Data Integrity & Freshness Scorecards (13.6 — Read-Only)</span>
            </div>
            <div className="divide-y divide-[#EAECF0]">
              {ext.appdb_extended.data_integrity.map((chk) => (
                <div key={chk.check_id} className="px-4 py-3 text-xs space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#1E153B]">{chk.check_id} · {chk.table_or_flow}</span>
                    <StatusBadge tone={chk.status === 'pass' ? 'success' : chk.status === 'divergence' ? 'critical' : 'warning'} label={chk.status} />
                  </div>
                  <div className="text-[#5B5F7A]">
                    Delta: <strong className="font-mono text-[#1E153B]">ETB {chk.control_delta_etb.toLocaleString()}</strong> · Orphans: {chk.orphan_rows} · Freshness: {chk.freshness_min}m / {chk.sla_freshness_min}m SLA
                    {chk.linked_recon && <span className="ml-2 text-[#6D3FD1] font-semibold">· Linked to Reconciliation</span>}
                  </div>
                  <div className="text-[11px] text-[#334155]">{chk.downstream_impact}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="cbe-card overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E5E7EB]">
                <span className="text-sm font-bold text-[#1E153B]">Recurring Problem Clusters (13.10)</span>
              </div>
              <div className="divide-y divide-[#EAECF0]">
                {ext.appdb_extended.reliability_metrics.recurring_problems.map((p) => (
                  <div key={p.problem_id} className="px-4 py-3 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-[#1E153B]">{p.problem_id} ({p.count_30d}× / 30d)</span>
                      <StatusBadge tone={p.pir_status.includes('overdue') ? 'critical' : 'info'} label={p.pir_status} showIcon={false} />
                    </div>
                    <div className="text-[#1E153B]">{p.title}</div>
                    <div className="text-[11px] text-[#5B5F7A]">Owner: {p.owner} · Target: {p.fix_target}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="cbe-card overflow-hidden">
              <div className="px-4 py-3 border-b border-[#E5E7EB]">
                <span className="text-sm font-bold text-[#1E153B]">Vendor & ISP Scorecards (13.10)</span>
              </div>
              <div className="divide-y divide-[#EAECF0]">
                {ext.appdb_extended.reliability_metrics.vendor_scorecards.map((v) => (
                  <div key={v.vendor} className="px-4 py-3 text-xs flex items-center justify-between gap-2">
                    <div>
                      <div className="font-bold text-[#1E153B]">{v.vendor}</div>
                      <div className="text-[11px] text-[#5B5F7A]">{v.category} · MTTR {v.mttr_min}m</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono font-bold text-[#1E153B]">{v.sla_pct}% / {v.target_pct}%</div>
                      {v.credit_due && <StatusBadge tone="warning" label="Credit Due" showIcon={false} />}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB: DB Activity & Application Security (13.8 — RESTRICTED SOC ONLY) */}
      {tab === 'db_security' && data.soc_allowed && ext?.cyber_extended && (
        <div className="space-y-4">
          <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 flex items-start gap-3 text-xs text-rose-900">
            <Lock className="w-4 h-4 shrink-0 mt-0.5 text-rose-700" />
            <div>
              <strong>P-SEC-01 & P-DATA-01 (13.8):</strong> Masked metadata only — raw row contents are never copied into prompts. Analyst verification only; no automatic blocking.
            </div>
          </div>
          {ext.cyber_extended.db_activity_security.map((ev) => (
            <div key={ev.event_id} className="cbe-card p-4 space-y-1.5 border-l-4 border-l-rose-600 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono font-bold text-[#1E153B]">{ev.event_id} · {ev.db_id}</span>
                <div className="flex gap-1.5">
                  <StatusBadge tone="critical" label={`Risk ${ev.risk_score}`} showIcon={false} />
                  <StatusBadge tone="success" label={`raw_values_copied: ${String(ev.raw_values_copied)}`} showIcon={false} />
                </div>
              </div>
              <div className="text-[#1E153B] font-medium">{ev.pattern}</div>
              <div className="text-[11px] text-[#5B5F7A]">
                Actor: {ev.actor_class} · Object: <span className="font-mono">{ev.object_masked}</span> · Outside window: {ev.outside_change_window ? 'Yes' : 'No'}
              </div>
              <div className="text-[11px] text-[#4338CA] font-medium">Analyst action: {ev.analyst_action}</div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 6: Runbooks & Directives */}
      {tab === 'runbooks' && (
        <RunbooksDirectivesPanel
          execution={data.execution}
          filterCategories={['application', 'database']}
          onExecutionUpdate={handleExecutionUpdate}
          onAuditRefresh={onAuditRefresh}
          onToast={onToast}
        />
      )}

      {/* TAB: Part C Agent Specifications */}
      {tab === 'agent_specs' && ext && (
        <AgentSpecsCatalogPanel
          agents={ext.agents.filter((a) => a.part === 'C_appdb')}
          title="App & Database Intelligence Agent Specifications (13.1–13.10)"
          subtitle="Agent 13.8 (DB Activity & App Security) is strictly hidden from non-SOC roles per P-DATA-01."
        />
      )}
    </div>
  );
}
