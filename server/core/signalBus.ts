import crypto from 'crypto';
import type { Signal } from './contracts.ts';

const signalLog: Signal[] = [];
const dedupeKeys = new Set<string>();

function computePriority(severity: Signal['severity'], weight = 1): number {
  const base =
    severity === 'critical' ? 100 :
    severity === 'high' ? 80 :
    severity === 'medium' ? 55 :
    severity === 'low' ? 30 : 15;
  return Math.min(100, Math.round(base * weight));
}

export function publishSignal(input: Omit<Signal, 'signal_id' | 'produced_at' | 'priority_score'> & { priority_weight?: number }): Signal | null {
  if (dedupeKeys.has(input.dedupe_key)) {
    return null; // Idempotent consumer / dedupe guarantee
  }
  dedupeKeys.add(input.dedupe_key);
  const sig: Signal = {
    signal_id: `SIG-${crypto.randomUUID().slice(0, 8).toUpperCase()}`,
    type: input.type,
    version: input.version,
    subject: input.subject,
    severity: input.severity,
    payload: input.payload,
    evidence_ids: input.evidence_ids,
    producer: input.producer,
    produced_at: new Date().toISOString(),
    dedupe_key: input.dedupe_key,
    ttl_seconds: input.ttl_seconds,
    priority_score: computePriority(input.severity, input.priority_weight ?? 1),
  };
  signalLog.unshift(sig);
  if (signalLog.length > 80) signalLog.pop();
  return sig;
}

export function listSignals(limit = 30): Signal[] {
  const now = Date.now();
  return signalLog
    .filter((s) => now - new Date(s.produced_at).getTime() <= s.ttl_seconds * 1000)
    .slice(0, limit);
}

// Seed initial domain signals so the bus is immediately informative
publishSignal({
  type: 'recon.break.created',
  version: 1,
  subject: { batch_id: 'ET-4821', ref: '8C7GJ2L1' },
  severity: 'high',
  payload: { channel: 'T24 ↔ EthSwitch', amount_diff: '50.00', currency: 'USD', count: 5 },
  evidence_ids: ['EVD-INIT-RECON'],
  producer: 'agent-recon',
  dedupe_key: 'init-recon-et-4821',
  ttl_seconds: 86400 * 7,
});
publishSignal({
  type: 'limit.breached',
  version: 1,
  subject: { currency: 'JPY', desk: 'FX Treasury' },
  severity: 'high',
  payload: { utilization_pct: 112, limit_pct: 100, directive: 'NBE/FXD/02/2026' },
  evidence_ids: ['EVD-INIT-FX'],
  producer: 'agent-reg',
  dedupe_key: 'init-fx-jpy-112',
  ttl_seconds: 86400 * 7,
});
publishSignal({
  type: 'scam.campaign.emerging',
  version: 1,
  subject: { campaign_id: 'CMP-2026-014', vector: 'Impersonation Call + SMS' },
  severity: 'critical',
  payload: { velocity_per_hour: 19, languages: ['am', 'en', 'om'], target_channel: 'Mobile App' },
  evidence_ids: ['EVD-INIT-SCAM'],
  producer: 'agent-scam-pattern',
  dedupe_key: 'init-cmp-2026-014',
  ttl_seconds: 86400 * 7,
});
publishSignal({
  type: 'credit.early_warning',
  version: 1,
  subject: { borrower_id: 'LN-84923', name: 'Blue Nile Real Estate Dev' },
  severity: 'medium',
  payload: { dti_pct: 54.1, collateral_coverage: 1.08, stage: 'Stage 2 Watchlist' },
  evidence_ids: ['EVD-INIT-CREDIT'],
  producer: 'agent-credit-score',
  dedupe_key: 'init-credit-84923',
  ttl_seconds: 86400 * 7,
});
publishSignal({
  type: 'infra.incident.opened',
  version: 1,
  subject: { incident_id: 'INC-2026-4101', root_asset: 'core-sw-addis-01' },
  severity: 'critical',
  payload: { collapsed_alarms: 19, affected_services: ['core-banking', 'atm-network', 'mobile-banking'] },
  evidence_ids: ['EVD-INFRA-RCA-01'],
  producer: 'agent-infra-rca',
  dedupe_key: 'init-infra-inc-4101',
  ttl_seconds: 86400 * 7,
});
publishSignal({
  type: 'atm.fleet.degraded',
  version: 1,
  subject: { region: 'Addis Central & Adama', vendor_cluster: 'multi-vendor' },
  severity: 'high',
  payload: { availability_pct: 91.4, power_loss_sites: 7, hardware_faults: 5, cash_out_imminent: 9 },
  evidence_ids: ['EVD-ATM-FLEET-01'],
  producer: 'agent-atm-fleet',
  dedupe_key: 'init-atm-degraded-01',
  ttl_seconds: 86400 * 7,
});
publishSignal({
  type: 'db.health.warning',
  version: 1,
  subject: { database: 't24-core-replica-02', tablespace: 'TBS_TXN_HIST' },
  severity: 'high',
  payload: { replication_lag_s: 42.6, tablespace_pct: 88.4, lock_waiters: 14 },
  evidence_ids: ['EVD-DB-HEALTH-01'],
  producer: 'agent-db-health',
  dedupe_key: 'init-db-warn-01',
  ttl_seconds: 86400 * 7,
});
publishSignal({
  type: 'batch.sla.at_risk',
  version: 1,
  subject: { batch_id: 'EOD-COB-2026-12-23', stage: 'INTEREST_ACCRUAL' },
  severity: 'high',
  payload: { projected_finish: '06:42', sla_cutoff: '06:00', delay_min: 42 },
  evidence_ids: ['EVD-BATCH-01'],
  producer: 'agent-batch-intel',
  dedupe_key: 'init-batch-sla-01',
  ttl_seconds: 86400 * 7,
});
publishSignal({
  type: 'app.slo.burn',
  version: 1,
  subject: { service: 'mobile-banking-api', release: 'v4.12.3' },
  severity: 'high',
  payload: { burn_rate_1h: 6.4, error_rate_pct: 2.38, p95_ms: 1840 },
  evidence_ids: ['EVD-APP-SLO-01'],
  producer: 'agent-app-health',
  dedupe_key: 'init-app-slo-01',
  ttl_seconds: 86400 * 7,
});
publishSignal({
  type: 'cyber.credential_attack',
  version: 1,
  subject: { incident_id: 'SOC-2026-901', vector: 'Password Spraying + Impossible Travel', classification: 'restricted' },
  severity: 'critical',
  payload: { restricted: true, mitre_technique: 'T1110.003', status: 'PROPOSED_MAPPING', targeted_accounts: 38 },
  evidence_ids: ['EVD-SEC-901'],
  producer: 'agent-cyber-triage',
  dedupe_key: 'init-cyber-901',
  ttl_seconds: 86400 * 7,
});

