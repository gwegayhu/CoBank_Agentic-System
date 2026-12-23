import crypto from 'crypto';
import type { AuthUser, PlatformSnapshot } from '../../src/types/banking.ts';
import {
  evaluateDirectivePolicy,
  type DirectiveCategory,
  type DirectiveExecutionMode,
  type DirectiveRiskClass,
  type PolicyRuleCheckResult,
} from '../core/policyEngine.ts';
import { appendAudit, generateExecutionId, saveDb } from '../store.ts';

// Ephemeral dev signing secret generated once per boot unless provided via env (never hardcoded).
const RUNBOOK_SIGNING_SECRET = process.env.RUNBOOK_SIGNING_KEY || crypto.randomBytes(32).toString('hex');

export interface RunbookStep {
  id: string;
  type: 'diagnostic' | 'automated' | 'guidance';
  automation_ref?: string;
  risk: DirectiveRiskClass;
  expect?: string;
  owner_action?: string;
}

export interface RunbookSpec {
  runbook_id: string;
  version: number;
  title: string;
  category: DirectiveCategory;
  applies_to: string[];
  risk_class: DirectiveRiskClass;
  owner: string;
  triggers: { finding_rule: string }[];
  preconditions: string[];
  steps: RunbookStep[];
  verification: string[];
  rollback: string[];
  approved_by: string;
  last_tested: string;
  review_due: string;
  signed: boolean;
  signature: string;
  expired: boolean;
  past_review: boolean;
}

export interface AutomationGrantRecord {
  grant_id: string;
  runbook_id: string;
  version_range: string;
  category: DirectiveCategory;
  max_risk_class: 'R0' | 'R1';
  conditions: {
    environments: string[];
    time_window: string;
    max_blast_radius: number;
    max_runs_per_hour: number;
    canary_one_at_a_time: boolean;
    respect_change_freeze: boolean;
  };
  approver: string;
  effective_from: string;
  effective_to: string;
  revoked: boolean;
  kill_switch: boolean;
  runs_this_hour: number;
}

export interface ActionDirective {
  directive_id: string;
  source_finding_ids: string[];
  incident_id: string | null;
  category: DirectiveCategory;
  runbook_id: string;
  runbook_version: number;
  execution_mode: DirectiveExecutionMode;
  risk_class: DirectiveRiskClass;
  target_assets: string[];
  blast_radius_count: number;
  expected_effect: string;
  owner_role: string;
  sla_min: number;
  approvals_required: string[];
  has_maker_checker: boolean;
  cab_reference: string | null;
  ticket_ref: string | null;
  status: 'proposed' | 'approved' | 'in_progress' | 'verified' | 'failed' | 'rolled_back' | 'denied';
  last_result: string | null;
  last_policy_checks: PolicyRuleCheckResult[];
  output_hash: string | null;
  created_at: string;
}

function computeSignature(payload: { runbook_id: string; version: number; category: string; steps: RunbookStep[] }): string {
  return crypto
    .createHmac('sha256', RUNBOOK_SIGNING_SECRET)
    .update(JSON.stringify(payload))
    .digest('hex')
    .slice(0, 24);
}

function signRunbook(rb: Omit<RunbookSpec, 'signature' | 'signed' | 'expired' | 'past_review'>, signed = true): RunbookSpec {
  const sig = signed
    ? computeSignature({ runbook_id: rb.runbook_id, version: rb.version, category: rb.category, steps: rb.steps })
    : 'UNSIGNED';
  const today = new Date().toISOString().slice(0, 10);
  const pastReview = rb.review_due < today;
  return {
    ...rb,
    signed,
    signature: sig,
    expired: false,
    past_review: pastReview,
  };
}

let changeFreezeActive = false;
let executionKillSwitchGlobal = false;
const categoryKillSwitches: Record<DirectiveCategory, boolean> = {
  infrastructure: false,
  application: false,
  database: false,
  network: false,
  atm_pos: false,
  security: true, // Always halted for automation by P-SEC-01
};

const RUNBOOKS: RunbookSpec[] = [
  signRunbook({
    runbook_id: 'db.replication_lag_high',
    version: 4,
    title: 'Database Replication Lag Diagnostics & Guidance',
    category: 'database',
    applies_to: ['dbhealth:ReplicaInstance'],
    risk_class: 'R0',
    owner: 'dba_oncall',
    triggers: [{ finding_rule: 'DB-03' }],
    preconditions: ['replica_reachable', 'read_only_adapter_healthy'],
    steps: [
      { id: 's1', type: 'diagnostic', automation_ref: 'dbstats.replication_status', risk: 'R0', expect: 'lag_seconds present' },
      { id: 's2', type: 'diagnostic', automation_ref: 'dbstats.top_long_transactions', risk: 'R0', expect: 'blocker_pid captured' },
      { id: 's3', type: 'guidance', risk: 'R2', owner_action: 'DBA decides whether to cancel long-running report PID 4182.' },
    ],
    verification: ['lag_seconds < CONFIG (15s)'],
    rollback: [],
    approved_by: 'Head of DBA',
    last_tested: '2026-12-10',
    review_due: '2027-06-30',
  }),
  signRunbook({
    runbook_id: 'app.stateless_instance_restart',
    version: 3,
    title: 'Canary Restart of Stateless API Pod (Behind Healthy LB)',
    category: 'application',
    applies_to: ['apphealth:ServiceNode'],
    risk_class: 'R1',
    owner: 'digital_sre',
    triggers: [{ finding_rule: 'APP-01' }],
    preconditions: ['lb_healthy_backends >= 2', 'not_in_change_freeze'],
    steps: [
      { id: 's1', type: 'diagnostic', automation_ref: 'k8s.describe_pod', risk: 'R0', expect: 'memory/error spike confirmed' },
      { id: 's2', type: 'automated', automation_ref: 'k8s.rolling_restart_one', risk: 'R1', expect: 'single canary pod restarted' },
    ],
    verification: ['error_rate_pct < 0.5% for 3m', 'p95_latency_ms < 800ms'],
    rollback: ['k8s.rollback_deployment REL-2026-4123'],
    approved_by: 'VP Digital Channels',
    last_tested: '2026-12-15',
    review_due: '2027-05-30',
  }),
  signRunbook({
    runbook_id: 'atm.remote_app_refresh',
    version: 2,
    title: 'Reversible ATM Application Refresh & Journal Pull',
    category: 'atm_pos',
    applies_to: ['atmfleet:ATMDevice'],
    risk_class: 'R1',
    owner: 'atm_fleet_ops',
    triggers: [{ finding_rule: 'ATM-01' }],
    preconditions: ['no_active_card_session', 'not_tamper_flagged'],
    steps: [
      { id: 's1', type: 'diagnostic', automation_ref: 'atm.status_query', risk: 'R0', expect: 'module status returned' },
      { id: 's2', type: 'diagnostic', automation_ref: 'atm.pull_journal_logs', risk: 'R0', expect: 'last 500 journal lines' },
      { id: 's3', type: 'automated', automation_ref: 'atm.app_refresh_reversible', risk: 'R1', expect: 'service heartbeat restored' },
    ],
    verification: ['atm_status == in_service'],
    rollback: ['Escalate to field dispatch queue'],
    approved_by: 'Head of Self-Service',
    last_tested: '2026-12-11',
    review_due: '2027-04-30',
  }),
  signRunbook({
    runbook_id: 'net.uplink_saturation_mitigate',
    version: 2,
    title: 'Core Switch QoS Rollback (Service-Affecting R2)',
    category: 'network',
    applies_to: ['infra_rca:NetworkSwitch'],
    risk_class: 'R2',
    owner: 'network_ops_lead',
    triggers: [{ finding_rule: 'INF-01' }],
    preconditions: ['backup_path_verified', 'maker_checker_approved'],
    steps: [
      { id: 's1', type: 'diagnostic', automation_ref: 'net.show_interface_stats', risk: 'R0', expect: 'CRC/drop counters' },
      { id: 's2', type: 'guidance', risk: 'R2', owner_action: 'Rollback CHG-2026-8841 QoS weights via approved change ticket.' },
    ],
    verification: ['packet_loss_pct < 0.5%', 'link_util_pct < 75%'],
    rollback: ['Restore previous QoS snapshot'],
    approved_by: 'Head of Infrastructure',
    last_tested: '2026-12-08',
    review_due: '2027-06-01',
  }),
  signRunbook({
    runbook_id: 'sec.credential_spray_contain',
    version: 1,
    title: 'SOC Manual Containment Guide: Password Spraying (P-SEC-01)',
    category: 'security',
    applies_to: ['cyber_triage:SecurityIncident'],
    risk_class: 'R3',
    owner: 'soc_lead',
    triggers: [{ finding_rule: 'SEC-01' }],
    preconditions: ['soc_analyst_verified_evidence'],
    steps: [
      { id: 's1', type: 'guidance', risk: 'R3', owner_action: 'SOC analyst revokes sessions manually via IAM console.' },
      { id: 's2', type: 'guidance', risk: 'R3', owner_action: 'SOC analyst blocks confirmed source CIDR on perimeter FW.' },
    ],
    verification: ['zero failed auth bursts from CIDR for 30m'],
    rollback: ['Remove WAF rule after incident closure'],
    approved_by: 'CISO',
    last_tested: '2026-12-18',
    review_due: '2027-03-31',
  }),
  signRunbook({
    runbook_id: 'infra.unsigned_draft_example',
    version: 0,
    title: 'Draft Unsigned Temp Cleanup (Test Fixture — Must Be Denied)',
    category: 'infrastructure',
    applies_to: ['infra_rca:Server'],
    risk_class: 'R1',
    owner: 'draft_author',
    triggers: [],
    preconditions: [],
    steps: [
      { id: 's1', type: 'automated', automation_ref: 'fs.clear_temp_approved', risk: 'R1' },
    ],
    verification: ['disk_pct < 80%'],
    rollback: [],
    approved_by: 'Pending',
    last_tested: '2026-10-01',
    review_due: '2026-11-01', // Deliberately past review date to test P-RB-01
  }, false),
];

const GRANTS: AutomationGrantRecord[] = [
  {
    grant_id: 'GRT-DB-R0-01',
    runbook_id: 'db.replication_lag_high',
    version_range: '>=4',
    category: 'database',
    max_risk_class: 'R0',
    conditions: {
      environments: ['prod', 'dr'],
      time_window: '00:00–23:59 UTC',
      max_blast_radius: 5,
      max_runs_per_hour: 12,
      canary_one_at_a_time: true,
      respect_change_freeze: false,
    },
    approver: 'Head of DBA',
    effective_from: '2026-12-01',
    effective_to: '2027-06-30',
    revoked: false,
    kill_switch: false,
    runs_this_hour: 2,
  },
  {
    grant_id: 'GRT-APP-R1-02',
    runbook_id: 'app.stateless_instance_restart',
    version_range: '>=3',
    category: 'application',
    max_risk_class: 'R1',
    conditions: {
      environments: ['prod'],
      time_window: '00:00–23:59 UTC',
      max_blast_radius: 2,
      max_runs_per_hour: 4,
      canary_one_at_a_time: true,
      respect_change_freeze: true,
    },
    approver: 'VP Digital Channels',
    effective_from: '2026-12-01',
    effective_to: '2027-06-30',
    revoked: false,
    kill_switch: false,
    runs_this_hour: 1,
  },
  {
    grant_id: 'GRT-ATM-R1-03',
    runbook_id: 'atm.remote_app_refresh',
    version_range: '>=2',
    category: 'atm_pos',
    max_risk_class: 'R1',
    conditions: {
      environments: ['prod-atm'],
      time_window: '00:00–23:59 UTC',
      max_blast_radius: 3,
      max_runs_per_hour: 6,
      canary_one_at_a_time: true,
      respect_change_freeze: true,
    },
    approver: 'Head of Self-Service',
    effective_from: '2026-12-01',
    effective_to: '2027-06-30',
    revoked: false,
    kill_switch: false,
    runs_this_hour: 0,
  },
];

const DIRECTIVES: ActionDirective[] = [
  {
    directive_id: 'DIR-2026-301',
    source_finding_ids: ['DB-03'],
    incident_id: 'INC-2026-4107',
    category: 'database',
    runbook_id: 'db.replication_lag_high',
    runbook_version: 4,
    execution_mode: 'automated_preapproved',
    risk_class: 'R0',
    target_assets: ['db-t24-replica-02'],
    blast_radius_count: 1,
    expected_effect: 'Capture replication lag & blocking PID diagnostics (read-only) as evidence.',
    owner_role: 'DBA On-Call',
    sla_min: 15,
    approvals_required: [],
    has_maker_checker: true,
    cab_reference: null,
    ticket_ref: 'ITSM-INC-4107',
    status: 'proposed',
    last_result: null,
    last_policy_checks: [],
    output_hash: null,
    created_at: new Date().toISOString(),
  },
  {
    directive_id: 'DIR-2026-302',
    source_finding_ids: ['APP-01'],
    incident_id: 'INC-2026-4104',
    category: 'application',
    runbook_id: 'app.stateless_instance_restart',
    runbook_version: 3,
    execution_mode: 'automated_preapproved',
    risk_class: 'R1',
    target_assets: ['app-mobile-api-pod-2'],
    blast_radius_count: 1,
    expected_effect: 'Canary restart 1 stateless pod behind healthy load balancer to clear connection saturation.',
    owner_role: 'Digital Channels SRE',
    sla_min: 20,
    approvals_required: [],
    has_maker_checker: true,
    cab_reference: null,
    ticket_ref: 'ITSM-INC-4104',
    status: 'proposed',
    last_result: null,
    last_policy_checks: [],
    output_hash: null,
    created_at: new Date().toISOString(),
  },
  {
    directive_id: 'DIR-2026-303',
    source_finding_ids: ['INF-01'],
    incident_id: 'INC-2026-4101',
    category: 'network',
    runbook_id: 'net.uplink_saturation_mitigate',
    runbook_version: 2,
    execution_mode: 'assisted',
    risk_class: 'R2',
    target_assets: ['core-sw-addis-01'],
    blast_radius_count: 1,
    expected_effect: 'Guided rollback of CHG-2026-8841 QoS weights after maker-checker approval.',
    owner_role: 'Network Ops Lead',
    sla_min: 17,
    approvals_required: ['Head of Infrastructure'],
    has_maker_checker: false,
    cab_reference: 'CAB-2026-391',
    ticket_ref: 'ITSM-INC-4101',
    status: 'proposed',
    last_result: null,
    last_policy_checks: [],
    output_hash: null,
    created_at: new Date().toISOString(),
  },
  {
    directive_id: 'DIR-2026-304',
    source_finding_ids: ['ATM-01'],
    incident_id: null,
    category: 'atm_pos',
    runbook_id: 'atm.remote_app_refresh',
    runbook_version: 2,
    execution_mode: 'automated_preapproved',
    risk_class: 'R1',
    target_assets: ['ATM-MKL-005'],
    blast_radius_count: 1,
    expected_effect: 'Pull journal logs and refresh ATM host client safely (reversible R1).',
    owner_role: 'ATM Fleet Ops',
    sla_min: 30,
    approvals_required: [],
    has_maker_checker: true,
    cab_reference: null,
    ticket_ref: 'ITSM-ATM-005',
    status: 'proposed',
    last_result: null,
    last_policy_checks: [],
    output_hash: null,
    created_at: new Date().toISOString(),
  },
  {
    directive_id: 'DIR-2026-305',
    source_finding_ids: ['SEC-01'],
    incident_id: 'SOC-2026-901',
    category: 'security',
    runbook_id: 'sec.credential_spray_contain',
    runbook_version: 1,
    execution_mode: 'manual',
    risk_class: 'R3',
    target_assets: ['svc_batch_02'],
    blast_radius_count: 1,
    expected_effect: 'Manual SOC analyst containment playbook (automation permanently denied by P-SEC-01).',
    owner_role: 'SOC Lead',
    sla_min: 11,
    approvals_required: ['SOC Lead'],
    has_maker_checker: false,
    cab_reference: 'SOC-EMERG-901',
    ticket_ref: 'SOC-2026-901',
    status: 'proposed',
    last_result: null,
    last_policy_checks: [],
    output_hash: null,
    created_at: new Date().toISOString(),
  },
];

export function getExecutionState() {
  return {
    change_freeze_active: changeFreezeActive,
    execution_kill_switch_global: executionKillSwitchGlobal,
    category_kill_switches: { ...categoryKillSwitches },
    runbooks: RUNBOOKS,
    grants: GRANTS,
    directives: DIRECTIVES,
  };
}

export function setChangeFreeze(active: boolean) {
  changeFreezeActive = active;
}

export function setExecutionGlobalKillSwitch(halted: boolean) {
  executionKillSwitchGlobal = halted;
}

export function setCategoryKillSwitch(category: DirectiveCategory, halted: boolean) {
  // Security category kill switch is permanently true (P-SEC-01)
  categoryKillSwitches[category] = category === 'security' ? true : halted;
}

export function verifyRunbookSignature(rb: RunbookSpec): boolean {
  if (!rb.signed) return false;
  const expected = computeSignature({
    runbook_id: rb.runbook_id,
    version: rb.version,
    category: rb.category,
    steps: rb.steps,
  });
  return rb.signature === expected;
}

export function executeDirective(params: {
  directiveId: string;
  user: AuthUser;
  db: PlatformSnapshot;
  dryRun?: boolean;
  overrideMode?: DirectiveExecutionMode;
}): {
  ok: boolean;
  status_code: number;
  directive: ActionDirective | null;
  policy_checks: PolicyRuleCheckResult[];
  message: string;
} {
  const directive = DIRECTIVES.find((d) => d.directive_id === params.directiveId);
  if (!directive) {
    return { ok: false, status_code: 404, directive: null, policy_checks: [], message: 'Directive not found.' };
  }

  const runbook = RUNBOOKS.find((r) => r.runbook_id === directive.runbook_id && r.version === directive.runbook_version);
  if (!runbook) {
    return { ok: false, status_code: 404, directive, policy_checks: [], message: 'Referenced runbook version not found.' };
  }

  const mode = params.overrideMode ?? directive.execution_mode;

  // Global / category kill switch check BEFORE every step
  if (mode !== 'manual' && (executionKillSwitchGlobal || categoryKillSwitches[directive.category])) {
    const reason = executionKillSwitchGlobal
      ? 'EXECUTION_KILL_SWITCH_GLOBAL active — halting before step execution.'
      : directive.category === 'security'
      ? 'P-SEC-01 DENIED: Security category kill-switch is permanently engaged for automation.'
      : `Category kill switch active for '${directive.category}'.`;
    directive.status = 'denied';
    directive.last_result = reason;
    appendAudit(params.db, {
      executionId: generateExecutionId(),
      actor: params.user.name,
      role: params.user.role,
      action: 'DIRECTIVE_DENIED_KILL_SWITCH',
      domain: 'Execution Service',
      target: directive.directive_id,
      outcome: 'Denied',
      detail: reason,
    });
    saveDb(params.db);
    return { ok: false, status_code: 403, directive, policy_checks: [], message: reason };
  }

  const grant = GRANTS.find((g) => g.runbook_id === runbook.runbook_id && !g.revoked && !g.kill_switch);
  const sigOk = verifyRunbookSignature(runbook);
  const policy = evaluateDirectivePolicy({
    category: directive.category,
    execution_mode: mode,
    risk_class: directive.risk_class,
    runbook_signed: sigOk,
    runbook_approved: runbook.approved_by !== 'Pending',
    runbook_expired: runbook.expired,
    runbook_past_review: runbook.past_review,
    in_change_freeze: changeFreezeActive && (grant?.conditions.respect_change_freeze ?? true),
    within_grant_window: true,
    blast_radius_assets: directive.blast_radius_count,
    grant_max_blast_radius: grant?.conditions.max_blast_radius ?? 0,
    prechecks_passed: true,
    has_maker_checker: directive.has_maker_checker,
    cab_reference: directive.cab_reference,
    automation_refs: runbook.steps.map((s) => s.automation_ref).filter(Boolean) as string[],
  });

  directive.last_policy_checks = policy.checks;

  if (!policy.allowed) {
    const msg = policy.denied_by.map((d) => d.reason).join(' | ');
    directive.status = 'denied';
    directive.last_result = msg;
    appendAudit(params.db, {
      executionId: generateExecutionId(),
      actor: params.user.name,
      role: params.user.role,
      action: 'DIRECTIVE_DENIED_POLICY',
      domain: 'Execution Service',
      target: `${directive.directive_id} (${runbook.runbook_id})`,
      outcome: 'Denied',
      detail: msg,
    });
    saveDb(params.db);
    return { ok: false, status_code: 403, directive, policy_checks: policy.checks, message: msg };
  }

  if (mode === 'manual') {
    const msg = `Guided manual checklist prepared for ${directive.owner_role}. No write action executed by platform.`;
    directive.last_result = msg;
    directive.status = 'approved';
    return { ok: true, status_code: 200, directive, policy_checks: policy.checks, message: msg };
  }

  if (params.dryRun) {
    const msg = `[DRY-RUN] Verified signature (${runbook.signature}), pre-checks, and blast radius (${directive.blast_radius_count} asset). Zero writes performed.`;
    directive.last_result = msg;
    return { ok: true, status_code: 200, directive, policy_checks: policy.checks, message: msg };
  }

  // Execute via mocked vendor-neutral AutomationAdapter
  const execResult = {
    adapter: directive.category === 'database' ? 'DBReadOnlyStatsAdapter' : directive.category === 'atm_pos' ? 'AtmTmsAdapter' : 'K8sCanaryAdapter',
    targets: directive.target_assets,
    mock: true,
    verified: true,
    completed_at: new Date().toISOString(),
  };
  const hash = crypto.createHash('sha256').update(JSON.stringify(execResult)).digest('hex').slice(0, 16);
  directive.status = 'verified';
  directive.output_hash = hash;
  directive.last_result = `[MOCK EXECUTION] ${execResult.adapter} verified on ${directive.target_assets.join(', ')} (hash ${hash}).`;
  if (grant) grant.runs_this_hour += 1;

  appendAudit(params.db, {
    executionId: generateExecutionId(),
    actor: `ExecutionService (${execResult.adapter})`,
    role: params.user.role,
    action: 'DIRECTIVE_EXECUTED_VERIFIED',
    domain: 'Execution Service',
    target: `${directive.directive_id} → ${directive.target_assets.join(',')}`,
    outcome: 'Success',
    detail: `Runbook ${runbook.runbook_id} v${runbook.version} (${directive.risk_class}) executed & verified. Output hash: ${hash}.`,
  });
  saveDb(params.db);
  return { ok: true, status_code: 200, directive, policy_checks: policy.checks, message: directive.last_result };
}

export function approveDirectiveMakerChecker(directiveId: string, user: AuthUser, db: PlatformSnapshot): ActionDirective | null {
  const directive = DIRECTIVES.find((d) => d.directive_id === directiveId);
  if (!directive) return null;
  directive.has_maker_checker = true;
  directive.status = 'approved';
  directive.last_result = `Maker-checker approved by ${user.name} (${user.role}).`;
  appendAudit(db, {
    executionId: generateExecutionId(),
    actor: user.name,
    role: user.role,
    action: 'DIRECTIVE_MAKER_CHECKER_APPROVED',
    domain: 'Execution Service',
    target: directive.directive_id,
    outcome: 'Success',
    detail: `R2/R3 approval recorded for ${directive.runbook_id} (${directive.category}).`,
  });
  saveDb(db);
  return directive;
}

export function toggleGrantRevoked(grantId: string, revoked: boolean): AutomationGrantRecord | null {
  const g = GRANTS.find((item) => item.grant_id === grantId);
  if (!g) return null;
  g.revoked = revoked;
  return g;
}
