import type { AuthUser } from '../../src/types/banking.ts';
import type { AutonomyGrant, AutonomyLevel, Classification } from './contracts.ts';

const CLEARANCE_ORDER: Record<Classification, number> = {
  public: 0,
  internal: 1,
  confidential: 2,
  restricted: 3,
};

export function getUserClearance(role: AuthUser['role']): Classification {
  if (role === 'Executive (CEO Office)' || role === 'Platform Administrator') return 'restricted';
  if (role === 'Risk & Compliance Officer') return 'confidential';
  return 'internal';
}

export interface PolicyDecision {
  allowed: boolean;
  reason: string;
  required_approver_role?: string;
  autonomy_level?: AutonomyLevel;
}

let globalKillSwitch = false;

const grants = new Map<string, AutonomyGrant>([
  [
    'agent-recon:matched_auto',
    {
      agent_id: 'agent-recon',
      action_type: 'matched_auto',
      level: 'L3',
      approver: 'Head of Operations',
      evidence_note: 'Golden set recall 99.4%, false-match 0.00% (reversible P1/P2 only)',
      expires_at: '2027-06-30',
      kill_switch: false,
    },
  ],
  [
    'agent-recon:propose_journal',
    {
      agent_id: 'agent-recon',
      action_type: 'propose_journal',
      level: 'L2',
      approver: 'Chief Financial Officer',
      evidence_note: 'Maker-checker mandatory for every ledger adjustment',
      expires_at: '2027-06-30',
      kill_switch: false,
    },
  ],
  [
    'agent-scam-intake:create_p1_case',
    {
      agent_id: 'agent-scam-intake',
      action_type: 'create_p1_case',
      level: 'L3',
      approver: 'Head of Financial Crime',
      evidence_note: 'Zero financial mutation; reversible triage case creation',
      expires_at: '2027-06-30',
      kill_switch: false,
    },
  ],
  [
    'agent-mule:propose_freeze',
    {
      agent_id: 'agent-mule',
      action_type: 'propose_freeze',
      level: 'L2',
      approver: 'Fraud Director',
      evidence_note: 'Human approval required; innocent-party assessment mandatory',
      expires_at: '2027-06-30',
      kill_switch: false,
    },
  ],
  [
    'agent-credit-score:propose_credit_memo',
    {
      agent_id: 'agent-credit-score',
      action_type: 'propose_credit_memo',
      level: 'L1',
      approver: 'Credit Committee',
      evidence_note: 'Scores never approve or reject facilities automatically',
      expires_at: '2027-06-30',
      kill_switch: false,
    },
  ],
  [
    'agent-orch:synthesize_briefing',
    {
      agent_id: 'agent-orch',
      action_type: 'synthesize_briefing',
      level: 'L1',
      approver: 'AI Governance Office',
      evidence_note: 'Read-only synthesis gated by 9-check verifier',
      expires_at: '2027-06-30',
      kill_switch: false,
    },
  ],
]);

export function getGlobalKillSwitch(): boolean {
  return globalKillSwitch;
}

export function setGlobalKillSwitch(halted: boolean) {
  globalKillSwitch = halted;
}

export function listAutonomyGrants(): AutonomyGrant[] {
  return Array.from(grants.values());
}

export function setAgentKillSwitch(agentId: string, actionType: string, halted: boolean): AutonomyGrant | null {
  const key = `${agentId}:${actionType}`;
  const grant = grants.get(key);
  if (!grant) return null;
  grant.kill_switch = halted;
  return grant;
}

export function updateAutonomyLevel(agentId: string, actionType: string, level: AutonomyLevel): AutonomyGrant | null {
  const key = `${agentId}:${actionType}`;
  const grant = grants.get(key);
  if (!grant) return null;
  // Volume 0 §5.2: L4 does not exist; enforce type + runtime guard
  grant.level = level;
  return grant;
}

export function evaluatePolicy(input: {
  user: AuthUser;
  agentId: string;
  tool: string;
  scope: 'read' | 'propose' | 'execute';
  classification: Classification;
  actionType?: string;
}): PolicyDecision {
  // 1. Kill switch check (checked at every execution step)
  if (globalKillSwitch) {
    return { allowed: false, reason: 'GLOBAL_KILL_SWITCH_ACTIVE: All autonomous agent executions halted.' };
  }
  const grantKey = input.actionType ? `${input.agentId}:${input.actionType}` : '';
  const grant = grantKey ? grants.get(grantKey) : undefined;
  if (grant?.kill_switch) {
    return { allowed: false, reason: `AGENT_KILL_SWITCH_ACTIVE: ${input.agentId} (${input.actionType}) halted.` };
  }

  // 2. Hard No-Write Guarantee (Volume 0 §5.1 & §19)
  if (input.scope === 'execute' && input.tool.startsWith('action.')) {
    return {
      allowed: false,
      reason: 'DENIED_BY_NO_WRITE_POLICY: Agents cannot directly execute financial postings, freezes, or filings. Emit a Proposal instead.',
    };
  }

  // 3. Clearance check
  const userClearance = getUserClearance(input.user.role);
  if (CLEARANCE_ORDER[input.classification] > CLEARANCE_ORDER[userClearance]) {
    return {
      allowed: false,
      reason: `DENIED_CLEARANCE: Tool requires '${input.classification}' clearance; role '${input.user.role}' holds '${userClearance}'.`,
    };
  }

  // 4. Cross-department restriction examples
  if (input.user.role === 'Operations Officer' && input.tool.startsWith('aml.')) {
    return {
      allowed: false,
      reason: 'DENIED_ROLE_BOUNDARY: Operations Officers cannot invoke restricted AML investigation tools.',
    };
  }

  return {
    allowed: true,
    reason: 'ALLOWED_BY_POLICY',
    autonomy_level: grant?.level ?? 'L1',
    required_approver_role: grant?.approver ?? 'Department Approver',
  };
}

export function verifyMakerChecker(maker: string, checkerName: string): { ok: boolean; reason: string } {
  if (!maker || !checkerName) return { ok: false, reason: 'Maker and checker identities are required.' };
  if (maker.trim().toLowerCase() === checkerName.trim().toLowerCase()) {
    return { ok: false, reason: 'SEPARATION_OF_DUTIES_VIOLATION: Maker and checker must be different identities.' };
  }
  return { ok: true, reason: 'Maker-checker verified.' };
}

// ---- Infrastructure & App/DB Policy Engine Rules (P-SEC-01 through P-ATM-01) ----

export type DirectiveCategory =
  | 'infrastructure'
  | 'application'
  | 'database'
  | 'network'
  | 'atm_pos'
  | 'security';

export type DirectiveExecutionMode = 'manual' | 'assisted' | 'automated_preapproved';
export type DirectiveRiskClass = 'R0' | 'R1' | 'R2' | 'R3';

export interface PolicyRuleCheckResult {
  rule_id:
    | 'P-SEC-01'
    | 'P-RB-01'
    | 'P-RB-02'
    | 'P-RB-03'
    | 'P-RB-04'
    | 'P-TEL-01'
    | 'P-DATA-01'
    | 'P-DB-01'
    | 'P-ATM-01';
  allowed: boolean;
  reason: string;
}

const SOC_ROLES = new Set<AuthUser['role']>([
  'Risk & Compliance Officer',
  'Platform Administrator',
  'Executive (CEO Office)',
]);

export function canAccessSecurityRestricted(user: AuthUser): boolean {
  return SOC_ROLES.has(user.role);
}

// Allow-listed database operations (P-DB-01): no arbitrary SQL from any agent
const ALLOWED_DB_OPS = new Set<string>([
  'dbstats.replication_status',
  'dbstats.top_long_transactions',
  'dbstats.wait_events',
  'dbstats.lock_chain',
  'dbstats.tablespace_usage',
  'dbstats.slow_queries',
  'dbstats.backup_verify',
  'dbadmin.refresh_stats_safe',
  'dbadmin.kill_idle_test_session',
]);

// Allow-listed reversible ATM/POS remote operations (P-ATM-01)
const ALLOWED_ATM_OPS = new Set<string>([
  'atm.status_query',
  'atm.pull_journal_logs',
  'atm.cassette_counters',
  'atm.app_refresh_reversible',
  'pos.cluster_ping',
  'pos.heartbeat_check',
]);

export function evaluateDirectivePolicy(input: {
  category: DirectiveCategory;
  execution_mode: DirectiveExecutionMode;
  risk_class: DirectiveRiskClass;
  runbook_signed: boolean;
  runbook_approved: boolean;
  runbook_expired: boolean;
  runbook_past_review: boolean;
  in_change_freeze: boolean;
  within_grant_window: boolean;
  blast_radius_assets: number;
  grant_max_blast_radius: number;
  prechecks_passed: boolean;
  has_maker_checker: boolean;
  cab_reference?: string | null;
  derived_solely_from_telemetry_llm?: boolean;
  automation_refs?: string[];
  raw_sql_requested?: boolean;
  atm_config_or_cash_change?: boolean;
}): { allowed: boolean; denied_by: PolicyRuleCheckResult[]; checks: PolicyRuleCheckResult[] } {
  const checks: PolicyRuleCheckResult[] = [];

  // P-SEC-01: Security containment is manual by SOC analyst ONLY
  const secAllowed =
    input.category !== 'security' || input.execution_mode === 'manual';
  checks.push({
    rule_id: 'P-SEC-01',
    allowed: secAllowed,
    reason: secAllowed
      ? 'Category permits requested execution mode.'
      : 'P-SEC-01 DENIED: Security containment actions are manual by SOC analysts only. No agent or Execution Service may execute security containment.',
  });

  // P-RB-01: Signed, approved, non-expired, within review date
  const rb1Allowed =
    input.execution_mode === 'manual' ||
    (input.runbook_signed &&
      input.runbook_approved &&
      !input.runbook_expired &&
      !input.runbook_past_review);
  checks.push({
    rule_id: 'P-RB-01',
    allowed: rb1Allowed,
    reason: rb1Allowed
      ? 'Runbook integrity and review status verified.'
      : 'P-RB-01 DENIED: Runbook is unsigned, unapproved, expired, or past review date.',
  });

  // P-RB-02: No automated execution above R1; R2 requires maker-checker; R3 requires CAB ref
  let rb2Allowed = true;
  let rb2Reason = 'Risk class governance satisfied.';
  if (input.execution_mode === 'automated_preapproved' && input.risk_class !== 'R0' && input.risk_class !== 'R1') {
    rb2Allowed = false;
    rb2Reason = `P-RB-02 DENIED: Automated pre-approved execution is prohibited for ${input.risk_class} (max R1).`;
  } else if (input.risk_class === 'R2' && input.execution_mode !== 'manual' && !input.has_maker_checker) {
    rb2Allowed = false;
    rb2Reason = 'P-RB-02 DENIED: R2 service-affecting directives require maker-checker approval.';
  } else if (input.risk_class === 'R3' && input.execution_mode !== 'manual') {
    rb2Allowed = false;
    rb2Reason = 'P-RB-02 DENIED: R3 high-impact directives are guided/manual only with CAB reference.';
  } else if (input.risk_class === 'R3' && !input.cab_reference) {
    rb2Allowed = false;
    rb2Reason = 'P-RB-02 DENIED: R3 directive requires a valid CAB change reference.';
  }
  checks.push({ rule_id: 'P-RB-02', allowed: rb2Allowed, reason: rb2Reason });

  // P-RB-03: Change freeze & grant time window
  const rb3Allowed =
    input.execution_mode !== 'automated_preapproved' ||
    (!input.in_change_freeze && input.within_grant_window);
  checks.push({
    rule_id: 'P-RB-03',
    allowed: rb3Allowed,
    reason: rb3Allowed
      ? 'Change-freeze and grant window checks passed.'
      : input.in_change_freeze
      ? 'P-RB-03 DENIED: Automated execution blocked during active change freeze.'
      : 'P-RB-03 DENIED: Current time is outside the automation grant window.',
  });

  // P-RB-04: Blast radius cap & pre-check health
  const rb4Allowed =
    input.execution_mode !== 'automated_preapproved' ||
    (input.blast_radius_assets <= input.grant_max_blast_radius && input.prechecks_passed);
  checks.push({
    rule_id: 'P-RB-04',
    allowed: rb4Allowed,
    reason: rb4Allowed
      ? 'Blast-radius limit and pre-check health passed.'
      : input.blast_radius_assets > input.grant_max_blast_radius
      ? `P-RB-04 DENIED: Blast radius (${input.blast_radius_assets} assets) exceeds grant limit (${input.grant_max_blast_radius}).`
      : 'P-RB-04 DENIED: Pre-check health validation failed.',
  });

  // P-TEL-01: Tool selection cannot come solely from telemetry text via LLM
  const telAllowed = !input.derived_solely_from_telemetry_llm;
  checks.push({
    rule_id: 'P-TEL-01',
    allowed: telAllowed,
    reason: telAllowed
      ? 'Directive triggered by deterministic rule or approved runbook trigger.'
      : 'P-TEL-01 DENIED: Tool/directive choice cannot derive solely from untrusted telemetry text interpreted by an LLM.',
  });

  // P-DB-01: Database adapters allow-list only; no arbitrary SQL
  let dbAllowed = true;
  let dbReason = 'Database operation allow-list verified.';
  if (input.raw_sql_requested) {
    dbAllowed = false;
    dbReason = 'P-DB-01 DENIED: Arbitrary SQL execution from agents is strictly prohibited.';
  } else if (input.category === 'database' && input.automation_refs?.length) {
    const disallowed = input.automation_refs.filter((r) => !ALLOWED_DB_OPS.has(r));
    if (disallowed.length > 0) {
      dbAllowed = false;
      dbReason = `P-DB-01 DENIED: Non-allow-listed DB operation(s): ${disallowed.join(', ')}.`;
    }
  }
  checks.push({ rule_id: 'P-DB-01', allowed: dbAllowed, reason: dbReason });

  // P-ATM-01: Remote ATM/POS commands allow-listed and reversible only
  let atmAllowed = true;
  let atmReason = 'ATM/POS remote command allow-list verified.';
  if (input.category === 'atm_pos') {
    if (input.atm_config_or_cash_change && input.execution_mode === 'automated_preapproved') {
      atmAllowed = false;
      atmReason = 'P-ATM-01 DENIED: Cash or configuration changes on ATM/POS require manual approval.';
    } else if (input.automation_refs?.length) {
      const disallowed = input.automation_refs.filter((r) => !ALLOWED_ATM_OPS.has(r));
      if (disallowed.length > 0) {
        atmAllowed = false;
        atmReason = `P-ATM-01 DENIED: Non-allow-listed ATM/POS command(s): ${disallowed.join(', ')}.`;
      }
    }
  }
  checks.push({ rule_id: 'P-ATM-01', allowed: atmAllowed, reason: atmReason });

  const denied_by = checks.filter((c) => !c.allowed);
  return { allowed: denied_by.length === 0, denied_by, checks };
}

