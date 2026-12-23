import { getCmdbGraph, getCollectorSources } from './infraTelemetry.ts';

export interface CorrelatedIncident {
  incident_id: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: 'open' | 'investigating' | 'mitigating' | 'resolved';
  root_candidate_asset: string;
  collapsed_alarm_count: number;
  downstream_symptoms: string[];
  multi_signal_confirmed: boolean;
  signals: string[];
  change_correlation: { change_id: string; summary: string; deployed_at: string; minutes_before: number } | null;
  affected_services: string[];
  est_customers_impacted: number;
  est_branches_impacted: number;
  est_value_at_risk_etb_hr: number;
  confidence: number;
  what_failed: string;
  why_likely: string;
  recommended_runbook: string;
  owner_role: string;
  sla_remaining_min: number;
  data_as_of: string;
  coverage_pct: number;
  timeline: { time: string; event: string; source: string }[];
  data_label: 'SYNTHETIC';
}

export interface CapacityForecast {
  id: string;
  asset: string;
  metric: string;
  current_pct: number;
  daily_slope_pct: number;
  threshold_pct: number;
  days_to_exhaustion: number;
  forecast_date: string;
  confidence: number;
  series: { label: string; actual?: number; forecast: number; threshold: number }[];
}

export interface DetectionRule {
  rule_id: string;
  domain: 'infrastructure' | 'appdb' | 'atm_pos' | 'security';
  title: string;
  format: 'SIGMA_NEUTRAL_PROPOSED';
  owner: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  mitre_attack: string | null;
  mitre_status: 'PROPOSED' | 'N/A';
  precision_pct: number;
  false_alerts_per_day: number;
  status: 'active' | 'shadow';
  unit_tests_passed: string;
  review_due: string;
  fp_notes: string;
}

export interface AtmVendorErrorMapEntry {
  vendor: string;
  vendor_code: string;
  canonical_taxonomy:
    | 'cash_dispenser_fault'
    | 'card_reader_fault'
    | 'printer_fault'
    | 'pin_pad_fault'
    | 'network_down'
    | 'host_unreachable'
    | 'out_of_cash'
    | 'cassette_low'
    | 'power_loss'
    | 'door_open_unauthorised'
    | 'software_hang'
    | 'host_decline_surge';
  provenance: string;
  verified: boolean;
}

export interface AtmDeviceHealth {
  atm_id: string;
  site: string;
  region: string;
  vendor: string;
  model: string;
  status: 'in_service' | 'degraded' | 'offline_power' | 'offline_network' | 'hardware_fault' | 'cash_out';
  failure_type: string;
  availability_pct: number;
  mtbf_hrs: number;
  mttr_min: number;
  cassette_cash_pct: number;
  est_cashout_hrs: number;
  predicted_fault_prob: number;
  probable_module: string;
  recommended_part: string;
  power_state: 'grid' | 'ups' | 'generator' | 'lost';
  decline_rate_pct: number;
  last_event_code: string;
  tamper_flag: boolean;
  lat: number;
  lng: number;
}

export interface PosClusterHealth {
  cluster_id: string;
  district: string;
  terminal_count: number;
  online_pct: number;
  offline_count: number;
  decline_rate_pct: number;
  primary_cause: 'carrier_outage' | 'power_loss' | 'host_timeout' | 'firmware_bug' | 'healthy';
  vendor_mix: string;
  recommended_action: string;
}

export interface AppServiceHealth {
  service_id: string;
  name: string;
  version: string;
  owner: string;
  slo_target_pct: number;
  availability_pct: number;
  error_rate_pct: number;
  p95_latency_ms: number;
  p99_latency_ms: number;
  burn_rate_1h: number;
  burn_rate_6h: number;
  budget_remaining_pct: number;
  status: 'healthy' | 'warning' | 'burning';
  linked_change: string | null;
  burn_series: { hour: string; burn: number; errorPct: number; p95: number }[];
}

export interface CustomerJourneyCheck {
  journey_id: string;
  name: string;
  channel: string;
  success_rate_pct: number;
  p95_ms: number;
  step_failures: { step: string; drop_pct: number; dependency: string }[];
  last_synthetic_check: string;
  status: 'pass' | 'degraded' | 'fail';
}

export interface BatchJobItem {
  job_id: string;
  name: string;
  stream: string;
  start_min: number; // minutes from 00:00
  duration_min: number;
  sla_cutoff_min: number;
  baseline_duration_min: number;
  status: 'completed' | 'running' | 'at_risk' | 'delayed' | 'queued';
  idempotent: boolean;
  blocker: string | null;
  downstream_impact: string;
}

export interface DbHealthInstance {
  db_id: string;
  name: string;
  role: 'primary' | 'replica';
  engine_label: string;
  status: 'healthy' | 'warning' | 'critical';
  replication_lag_s: number;
  cpu_pct: number;
  active_sessions: number;
  lock_waiters: number;
  tablespace_pct: number;
  tablespace_name: string;
  days_to_full: number;
  backup_last_ok_hrs: number;
  rpo_status: 'within_rpo' | 'breaching_rpo';
  wait_events: { event: string; wait_pct: number; sessions: number }[];
  lock_chain: { blocker_pid: number; blocking_pid: number; object: string; wait_s: number; app_module: string }[];
  slow_queries: { digest_id: string; normalized_sql: string; avg_ms: number; baseline_ms: number; calls_min: number; change_ref: string | null }[];
}

export interface ChangeReleaseItem {
  change_id: string;
  title: string;
  service: string;
  owner: string;
  risk_score: number;
  deployed_at: string;
  cab_ref: string;
  regression_detected: boolean;
  post_change_delta: string;
  rollback_ready: boolean;
  status: 'monitoring' | 'flagged_regression' | 'completed' | 'scheduled_freeze';
}

export interface DrReadinessItem {
  service: string;
  primary_site: string;
  dr_site: string;
  rto_target_min: number;
  last_measured_rto_min: number;
  rpo_target_min: number;
  current_rpo_min: number;
  last_drill_date: string;
  drill_passed: boolean;
  status: 'ready' | 'gap_detected' | 'overdue';
  gap_note: string;
}

export interface SocIncidentItem {
  incident_id: string;
  title: string;
  severity: 'critical' | 'high' | 'medium';
  risk_score: number;
  classification: 'restricted';
  entity: string;
  mitre_tactics: string[];
  mitre_techniques: { id: string; name: string; status: 'PROPOSED' }[];
  events_correlated: number;
  response_sla_min: number;
  time_to_ack_min: number;
  evidence_ids: string[];
  analyst_summary: string;
  manual_containment_options: {
    option_id: string;
    action: string;
    exact_command_preview: string;
    blast_radius: string;
    rollback: string;
    execution_note: 'MANUAL SOC ANALYST ONLY — P-SEC-01 BLOCKS AUTOMATION';
  }[];
  timeline: { time: string; detail: string }[];
  status: 'open' | 'triaging' | 'escalated';
}

export function getCorrelatedIncidents(): CorrelatedIncident[] {
  const nowIso = new Date().toISOString();
  return [
    {
      incident_id: 'INC-2026-4101',
      title: 'Core Switch Addis-01 Packet Loss & Saturation Storm',
      severity: 'critical',
      status: 'investigating',
      root_candidate_asset: 'core-sw-addis-01',
      collapsed_alarm_count: 19,
      downstream_symptoms: [
        'mobile-banking-api p95 latency > 1,800 ms (5 alarms)',
        'ATM Cluster Addis Central timeout spikes (8 alarms)',
        'T24 Primary ↔ Replica-02 replication lag 42.6s (3 alarms)',
        'POS Merkato carrier fallback warnings (3 alarms)',
      ],
      multi_signal_confirmed: true,
      signals: ['packet_loss_pct 6.8% (z=8.1)', 'link_util_pct 94%', 'interface_crc_errors +420/min'],
      change_correlation: {
        change_id: 'CHG-2026-8841',
        summary: 'QoS policy weight update on Core Switch Addis-01 uplink Gi0/1/1',
        deployed_at: '2026-12-23 11:42 UTC',
        minutes_before: 28,
      },
      affected_services: ['Core Banking (T24)', 'Mobile Banking App', 'ATM Cash Network'],
      est_customers_impacted: 52200,
      est_branches_impacted: 42,
      est_value_at_risk_etb_hr: 9910000,
      confidence: 0.89,
      what_failed: 'Core Switch Addis-01 uplink Gi0/1/1 saturated at 94% with 6.8% packet loss.',
      why_likely: 'Correlates 28 min after CHG-2026-8841 QoS weight change; 19 downstream symptoms collapse cleanly to this single root candidate.',
      recommended_runbook: 'net.uplink_saturation_mitigate',
      owner_role: 'Network Ops Lead',
      sla_remaining_min: 17,
      data_as_of: nowIso,
      coverage_pct: 99.1,
      timeline: [
        { time: '11:42', event: 'CHG-2026-8841 applied to Gi0/1/1 QoS profile', source: 'ITSM Change Feed' },
        { time: '12:08', event: 'Packet loss crossed EWMA+4×MAD baseline (0.4% → 6.8%)', source: 'SNMPv3 Poller' },
        { time: '12:10', event: 'Topology correlator collapsed 19 downstream alarms under core-sw-addis-01', source: 'Correlation Engine' },
        { time: '12:11', event: 'Signal infra.incident.opened emitted; Payment Intelligence & Branch Ops notified', source: 'Signal Bus' },
      ],
      data_label: 'SYNTHETIC',
    },
    {
      incident_id: 'INC-2026-4104',
      title: 'Mobile Banking API v4.12.3 Error Budget Burn',
      severity: 'high',
      status: 'open',
      root_candidate_asset: 'app-mobile-api',
      collapsed_alarm_count: 7,
      downstream_symptoms: [
        'P2P Transfer step-3 confirmation error spike (2.38%)',
        'Retry queue backlog rising +14%/10m',
      ],
      multi_signal_confirmed: true,
      signals: ['error_rate_pct 2.38%', 'p95_latency_ms 1,840 ms', 'burn_rate_1h 6.4x'],
      change_correlation: {
        change_id: 'REL-2026-4123',
        summary: 'Mobile Banking API v4.12.3 release (new beneficiary validation path)',
        deployed_at: '2026-12-23 10:15 UTC',
        minutes_before: 75,
      },
      affected_services: ['Mobile Banking App'],
      est_customers_impacted: 28400,
      est_branches_impacted: 0,
      est_value_at_risk_etb_hr: 3120000,
      confidence: 0.91,
      what_failed: 'Error rate rose from 0.21% baseline to 2.38% (6.4× SLO burn rate).',
      why_likely: 'Regression began post REL-2026-4123 release; amplified by switch packet loss on backend DB calls.',
      recommended_runbook: 'app.stateless_instance_restart',
      owner_role: 'Digital Channels SRE',
      sla_remaining_min: 34,
      data_as_of: nowIso,
      coverage_pct: 98.4,
      timeline: [
        { time: '10:15', event: 'REL-2026-4123 rolled out to 3/3 API pods', source: 'Release Feed' },
        { time: '11:30', event: '1h SLO burn crossed 6.0x threshold', source: 'OTel Collector' },
        { time: '11:32', event: 'Signal app.slo.burn emitted', source: 'Signal Bus' },
      ],
      data_label: 'SYNTHETIC',
    },
    {
      incident_id: 'INC-2026-4107',
      title: 'T24 Reporting Replica-02 High Lag & Tablespace Pressure',
      severity: 'high',
      status: 'open',
      root_candidate_asset: 'db-t24-replica-02',
      collapsed_alarm_count: 5,
      downstream_symptoms: [
        'EOD Interest Accrual stage projected +42 min past 06:00 SLA',
        'Reporting queries experiencing snapshot-too-old warnings',
      ],
      multi_signal_confirmed: true,
      signals: ['replication_lag_s 42.6s', 'lock_waiters 14', 'TBS_TXN_HIST 88.4%'],
      change_correlation: null,
      affected_services: ['Core Banking (T24)'],
      est_customers_impacted: 0,
      est_branches_impacted: 0,
      est_value_at_risk_etb_hr: 820000,
      confidence: 0.86,
      what_failed: 'Replica lag climbed to 42.6s during long-running lock-holding batch report.',
      why_likely: 'PID 4182 holding exclusive lock on TXN_ACCRUAL_STG for 312s while TBS_TXN_HIST approaches 90%.',
      recommended_runbook: 'db.replication_lag_high',
      owner_role: 'DBA On-Call',
      sla_remaining_min: 29,
      data_as_of: nowIso,
      coverage_pct: 99.6,
      timeline: [
        { time: '11:55', event: 'Long-running read-heavy report started on Replica-02', source: 'DB Stats Collector' },
        { time: '12:02', event: 'Replication lag exceeded 30s sustained threshold', source: 'Detection Engine' },
      ],
      data_label: 'SYNTHETIC',
    },
  ];
}

export function getCapacityForecasts(): CapacityForecast[] {
  return [
    {
      id: 'cap-tbs-txn',
      asset: 'db-t24-replica-02',
      metric: 'TBS_TXN_HIST Tablespace',
      current_pct: 88.4,
      daily_slope_pct: 1.05,
      threshold_pct: 95,
      days_to_exhaustion: 6,
      forecast_date: '2026-12-29',
      confidence: 0.92,
      series: [
        { label: 'D-6', actual: 82.1, forecast: 82.1, threshold: 95 },
        { label: 'D-3', actual: 85.3, forecast: 85.3, threshold: 95 },
        { label: 'Today', actual: 88.4, forecast: 88.4, threshold: 95 },
        { label: 'D+3', forecast: 91.6, threshold: 95 },
        { label: 'D+6', forecast: 94.9, threshold: 95 },
        { label: 'D+9', forecast: 98.1, threshold: 95 },
      ],
    },
    {
      id: 'cap-san-log',
      asset: 'san-hq-01',
      metric: 'Archive Log Pool Usage',
      current_pct: 79.2,
      daily_slope_pct: 0.85,
      threshold_pct: 90,
      days_to_exhaustion: 13,
      forecast_date: '2027-01-05',
      confidence: 0.88,
      series: [
        { label: 'D-6', actual: 74.1, forecast: 74.1, threshold: 90 },
        { label: 'D-3', actual: 76.8, forecast: 76.8, threshold: 90 },
        { label: 'Today', actual: 79.2, forecast: 79.2, threshold: 90 },
        { label: 'D+5', forecast: 83.5, threshold: 90 },
        { label: 'D+10', forecast: 87.7, threshold: 90 },
        { label: 'D+15', forecast: 92.0, threshold: 90 },
      ],
    },
    {
      id: 'cap-wan-link',
      asset: 'wan-ethswitch-link',
      metric: 'Peak WAN Link Utilisation',
      current_pct: 89.0,
      daily_slope_pct: 0.6,
      threshold_pct: 92,
      days_to_exhaustion: 5,
      forecast_date: '2026-12-28',
      confidence: 0.83,
      series: [
        { label: 'D-6', actual: 85.4, forecast: 85.4, threshold: 92 },
        { label: 'D-3', actual: 87.2, forecast: 87.2, threshold: 92 },
        { label: 'Today', actual: 89.0, forecast: 89.0, threshold: 92 },
        { label: 'D+3', forecast: 90.8, threshold: 92 },
        { label: 'D+6', forecast: 92.6, threshold: 92 },
        { label: 'D+9', forecast: 94.4, threshold: 92 },
      ],
    },
    {
      id: 'cap-tls-cert',
      asset: 'app-mobile-api',
      metric: 'Wildcard TLS Certificate Expiry',
      current_pct: 84.0,
      daily_slope_pct: 1.1,
      threshold_pct: 100,
      days_to_exhaustion: 14,
      forecast_date: '2027-01-06',
      confidence: 0.99,
      series: [
        { label: 'D-6', actual: 77, forecast: 77, threshold: 100 },
        { label: 'D-3', actual: 80, forecast: 80, threshold: 100 },
        { label: 'Today', actual: 84, forecast: 84, threshold: 100 },
        { label: 'D+7', forecast: 92, threshold: 100 },
        { label: 'D+14', forecast: 100, threshold: 100 },
      ],
    },
  ];
}

export function getAtmVendorErrorMap(): AtmVendorErrorMapEntry[] {
  return [
    { vendor: 'NCR', vendor_code: 'DISP-ERR-402', canonical_taxonomy: 'cash_dispenser_fault', provenance: 'Vendor Manual v6.1', verified: true },
    { vendor: 'Diebold', vendor_code: 'CRD-019', canonical_taxonomy: 'card_reader_fault', provenance: 'TMS Feed Spec v3.2', verified: true },
    { vendor: 'HYO', vendor_code: 'PWR-GRID-00', canonical_taxonomy: 'power_loss', provenance: 'UPS Relay Integration', verified: true },
    { vendor: 'NCR', vendor_code: 'CAS-LOW-15', canonical_taxonomy: 'cassette_low', provenance: 'Vendor Manual v6.1', verified: true },
    { vendor: 'Diebold', vendor_code: 'NET-HB-MISS', canonical_taxonomy: 'network_down', provenance: 'Switch Log Spec v2', verified: true },
    { vendor: 'HYO', vendor_code: 'SAFE-DR-09', canonical_taxonomy: 'door_open_unauthorised', provenance: 'Physical Security Relay', verified: true },
    { vendor: 'NCR', vendor_code: 'HOST-91', canonical_taxonomy: 'host_decline_surge', provenance: 'ISO 8583 RC Mapping', verified: true },
    { vendor: 'Diebold', vendor_code: 'SW-HANG-77', canonical_taxonomy: 'software_hang', provenance: 'TMS Feed Spec v3.2', verified: false },
  ];
}

export function getAtmFleetData(): {
  summary: {
    total_atms: number;
    in_service: number;
    availability_pct: number;
    power_loss_count: number;
    network_down_count: number;
    hardware_fault_count: number;
    cash_out_imminent: number;
    unmapped_error_rate_pct: number;
    unmapped_threshold_pct: number;
    mtbf_hrs: number;
    mttr_min: number;
    first_time_fix_pct: number;
  };
  devices: AtmDeviceHealth[];
  pos_clusters: PosClusterHealth[];
  dispatch_batches: { batch_id: string; zone: string; atm_ids: string[]; fault_type: string; spare_part: string; eta_hrs: number; status: 'Proposed (Human Dispatch)' }[];
  error_map: AtmVendorErrorMapEntry[];
} {
  const devices: AtmDeviceHealth[] = [
    { atm_id: 'ATM-ADD-014', site: 'Bole Medhanialem Branch', region: 'Addis Central', vendor: 'NCR', model: 'SelfServ 84', status: 'hardware_fault', failure_type: 'cash_dispenser_fault', availability_pct: 84.2, mtbf_hrs: 214, mttr_min: 145, cassette_cash_pct: 48, est_cashout_hrs: 19, predicted_fault_prob: 0.91, probable_module: 'Pick Module / Presenter', recommended_part: 'NCR-PK-402 Kit', power_state: 'grid', decline_rate_pct: 12.4, last_event_code: 'DISP-ERR-402', tamper_flag: false, lat: 8.997, lng: 38.786 },
    { atm_id: 'ATM-ADD-029', site: 'Piazza Main Lobby', region: 'Addis Central', vendor: 'Diebold', model: 'DN Series 200', status: 'degraded', failure_type: 'card_reader_fault', availability_pct: 92.6, mtbf_hrs: 310, mttr_min: 98, cassette_cash_pct: 61, est_cashout_hrs: 28, predicted_fault_prob: 0.78, probable_module: 'Motorized Card Reader', recommended_part: 'DB-MCR-19', power_state: 'grid', decline_rate_pct: 8.9, last_event_code: 'CRD-019', tamper_flag: false, lat: 9.033, lng: 38.75 },
    { atm_id: 'ATM-ADA-007', site: 'Adama Bus Terminal Offsite', region: 'Oromia East', vendor: 'HYO', model: 'MX5600', status: 'offline_power', failure_type: 'power_loss', availability_pct: 88.1, mtbf_hrs: 420, mttr_min: 190, cassette_cash_pct: 72, est_cashout_hrs: 42, predicted_fault_prob: 0.18, probable_module: 'External Grid / UPS Depleted', recommended_part: 'No repair — utility outage', power_state: 'lost', decline_rate_pct: 0, last_event_code: 'PWR-GRID-00', tamper_flag: false, lat: 8.54, lng: 39.27 },
    { atm_id: 'ATM-HWS-003', site: 'Hawassa Lakefront', region: 'Sidama', vendor: 'Diebold', model: 'Opteva 522', status: 'offline_network', failure_type: 'network_down', availability_pct: 90.4, mtbf_hrs: 356, mttr_min: 120, cassette_cash_pct: 55, est_cashout_hrs: 31, predicted_fault_prob: 0.22, probable_module: 'Branch WAN Link', recommended_part: 'Carrier check (no ATM part)', power_state: 'ups', decline_rate_pct: 0, last_event_code: 'NET-HB-MISS', tamper_flag: false, lat: 7.05, lng: 38.47 },
    { atm_id: 'ATM-ADD-051', site: 'Meskel Square Annex', region: 'Addis Central', vendor: 'NCR', model: 'SelfServ 84', status: 'cash_out', failure_type: 'cassette_low', availability_pct: 95.8, mtbf_hrs: 510, mttr_min: 75, cassette_cash_pct: 9, est_cashout_hrs: 3.5, predicted_fault_prob: 0.12, probable_module: 'Cash Cassette #1/#2', recommended_part: 'CIT Replenishment Run', power_state: 'grid', decline_rate_pct: 2.1, last_event_code: 'CAS-LOW-15', tamper_flag: false, lat: 9.01, lng: 38.761 },
    { atm_id: 'ATM-BDR-011', site: 'Bahir Dar Tana Plaza', region: 'Amhara', vendor: 'HYO', model: 'MX5600', status: 'hardware_fault', failure_type: 'door_open_unauthorised', availability_pct: 96.4, mtbf_hrs: 480, mttr_min: 80, cassette_cash_pct: 64, est_cashout_hrs: 36, predicted_fault_prob: 0.84, probable_module: 'Safe Door Sensor (Tamper)', recommended_part: 'Escalated to SOC (Restricted)', power_state: 'grid', decline_rate_pct: 0, last_event_code: 'SAFE-DR-09', tamper_flag: true, lat: 11.59, lng: 37.39 },
    { atm_id: 'ATM-ADD-062', site: 'Kazanchis ECA Corridor', region: 'Addis Central', vendor: 'NCR', model: 'SelfServ 88', status: 'in_service', failure_type: 'none', availability_pct: 99.3, mtbf_hrs: 740, mttr_min: 48, cassette_cash_pct: 77, est_cashout_hrs: 48, predicted_fault_prob: 0.08, probable_module: 'Healthy', recommended_part: 'None', power_state: 'grid', decline_rate_pct: 1.4, last_event_code: 'OK-000', tamper_flag: false, lat: 9.016, lng: 38.771 },
    { atm_id: 'ATM-MKL-005', site: 'Mekelle Central Branch', region: 'Tigray', vendor: 'Diebold', model: 'DN Series 200', status: 'degraded', failure_type: 'host_decline_surge', availability_pct: 93.1, mtbf_hrs: 390, mttr_min: 110, cassette_cash_pct: 52, est_cashout_hrs: 26, predicted_fault_prob: 0.41, probable_module: 'Upstream Switch Link', recommended_part: 'Verify core-sw-addis-01', power_state: 'generator', decline_rate_pct: 18.6, last_event_code: 'HOST-91', tamper_flag: false, lat: 13.49, lng: 39.47 },
  ];

  const pos_clusters: PosClusterHealth[] = [
    { cluster_id: 'POS-MRK-01', district: 'Merkato Wholesale', terminal_count: 148, online_pct: 83.1, offline_count: 25, decline_rate_pct: 9.4, primary_cause: 'carrier_outage', vendor_mix: 'Pax/Ingenico', recommended_action: 'Switch SIM APN fallback via carrier ticket (no hardware dispatch).' },
    { cluster_id: 'POS-BLE-02', district: 'Bole Hospitality', terminal_count: 210, online_pct: 97.6, offline_count: 5, decline_rate_pct: 1.9, primary_cause: 'healthy', vendor_mix: 'Pax/Verifone', recommended_action: 'Monitor normal baseline.' },
    { cluster_id: 'POS-ADA-03', district: 'Adama Corridor', terminal_count: 92, online_pct: 79.3, offline_count: 19, decline_rate_pct: 6.2, primary_cause: 'power_loss', vendor_mix: 'Ingenico', recommended_action: 'Correlated to regional grid feeder drop — separate from hardware faults.' },
    { cluster_id: 'POS-HWS-04', district: 'Hawassa Commercial', terminal_count: 74, online_pct: 91.9, offline_count: 6, decline_rate_pct: 11.8, primary_cause: 'host_timeout', vendor_mix: 'Verifone', recommended_action: 'Linked to INC-2026-4101 packet loss on MPLS uplink.' },
  ];

  return {
    summary: {
      total_atms: 1248,
      in_service: 1141,
      availability_pct: 91.4,
      power_loss_count: 42,
      network_down_count: 29,
      hardware_fault_count: 27,
      cash_out_imminent: 9,
      unmapped_error_rate_pct: 1.2,
      unmapped_threshold_pct: 2.0,
      mtbf_hrs: 425,
      mttr_min: 108,
      first_time_fix_pct: 79.4,
    },
    devices,
    pos_clusters,
    dispatch_batches: [
      { batch_id: 'DSP-ADD-09', zone: 'Addis Central', atm_ids: ['ATM-ADD-014', 'ATM-ADD-029'], fault_type: 'Hardware Modules', spare_part: 'NCR-PK-402 Kit + DB-MCR-19', eta_hrs: 1.5, status: 'Proposed (Human Dispatch)' },
      { batch_id: 'DSP-CIT-04', zone: 'Addis Central', atm_ids: ['ATM-ADD-051'], fault_type: 'Cash Replenishment (Handoff → 7.3)', spare_part: 'Cassette Load Pack', eta_hrs: 2.0, status: 'Proposed (Human Dispatch)' },
    ],
    error_map: getAtmVendorErrorMap(),
  };
}

export function getAppDbData(): {
  applications: AppServiceHealth[];
  journeys: CustomerJourneyCheck[];
  batch_jobs: BatchJobItem[];
  databases: DbHealthInstance[];
  changes: ChangeReleaseItem[];
  dr_readiness: DrReadinessItem[];
} {
  const applications: AppServiceHealth[] = [
    {
      service_id: 'app-mobile-api', name: 'Mobile Banking API', version: 'v4.12.3', owner: 'Digital Channels',
      slo_target_pct: 99.9, availability_pct: 98.82, error_rate_pct: 2.38, p95_latency_ms: 1840, p99_latency_ms: 3120,
      burn_rate_1h: 6.4, burn_rate_6h: 3.1, budget_remaining_pct: 22.4, status: 'burning', linked_change: 'REL-2026-4123',
      burn_series: [
        { hour: '08:00', burn: 0.7, errorPct: 0.19, p95: 380 },
        { hour: '09:00', burn: 0.9, errorPct: 0.24, p95: 410 },
        { hour: '10:00', burn: 1.4, errorPct: 0.42, p95: 590 },
        { hour: '11:00', burn: 3.8, errorPct: 1.35, p95: 1210 },
        { hour: '12:00', burn: 6.4, errorPct: 2.38, p95: 1840 },
      ],
    },
    {
      service_id: 'app-ussd-gw', name: 'USSD Gateway (*889#)', version: 'v3.8.1', owner: 'Digital Channels',
      slo_target_pct: 99.9, availability_pct: 99.94, error_rate_pct: 0.14, p95_latency_ms: 420, p99_latency_ms: 780,
      burn_rate_1h: 0.6, burn_rate_6h: 0.5, budget_remaining_pct: 84.0, status: 'healthy', linked_change: null,
      burn_series: [
        { hour: '08:00', burn: 0.5, errorPct: 0.12, p95: 390 },
        { hour: '09:00', burn: 0.6, errorPct: 0.15, p95: 405 },
        { hour: '10:00', burn: 0.5, errorPct: 0.11, p95: 400 },
        { hour: '11:00', burn: 0.7, errorPct: 0.18, p95: 440 },
        { hour: '12:00', burn: 0.6, errorPct: 0.14, p95: 420 },
      ],
    },
    {
      service_id: 'iface-rtgs', name: 'NBE RTGS ISO 20022 Bridge', version: 'v2.9.0', owner: 'Payments Platform',
      slo_target_pct: 99.95, availability_pct: 99.98, error_rate_pct: 0.04, p95_latency_ms: 260, p99_latency_ms: 490,
      burn_rate_1h: 0.3, burn_rate_6h: 0.4, budget_remaining_pct: 91.5, status: 'healthy', linked_change: null,
      burn_series: [
        { hour: '08:00', burn: 0.4, errorPct: 0.05, p95: 245 },
        { hour: '09:00', burn: 0.3, errorPct: 0.04, p95: 250 },
        { hour: '10:00', burn: 0.4, errorPct: 0.05, p95: 270 },
        { hour: '11:00', burn: 0.3, errorPct: 0.03, p95: 255 },
        { hour: '12:00', burn: 0.3, errorPct: 0.04, p95: 260 },
      ],
    },
    {
      service_id: 'app-ethswitch-gw', name: 'EthSwitch ISO 8583 Connector', version: 'v5.4.1', owner: 'Payments Platform',
      slo_target_pct: 99.9, availability_pct: 99.41, error_rate_pct: 1.12, p95_latency_ms: 980, p99_latency_ms: 1790,
      burn_rate_1h: 2.9, burn_rate_6h: 1.8, budget_remaining_pct: 48.2, status: 'warning', linked_change: 'CHG-2026-8841',
      burn_series: [
        { hour: '08:00', burn: 0.6, errorPct: 0.16, p95: 310 },
        { hour: '09:00', burn: 0.8, errorPct: 0.21, p95: 340 },
        { hour: '10:00', burn: 1.1, errorPct: 0.32, p95: 420 },
        { hour: '11:00', burn: 1.9, errorPct: 0.74, p95: 760 },
        { hour: '12:00', burn: 2.9, errorPct: 1.12, p95: 980 },
      ],
    },
  ];

  const journeys: CustomerJourneyCheck[] = [
    {
      journey_id: 'JRN-MOB-P2P', name: 'Mobile P2P Transfer', channel: 'Mobile App',
      success_rate_pct: 96.4, p95_ms: 2420, last_synthetic_check: '42s ago', status: 'degraded',
      step_failures: [
        { step: '1. Auth & Token', drop_pct: 0.2, dependency: 'IAM Gateway' },
        { step: '2. Payee Name Lookup', drop_pct: 0.9, dependency: 'app-ethswitch-gw' },
        { step: '3. Submit & Post', drop_pct: 2.5, dependency: 'app-mobile-api → db-t24-primary' },
      ],
    },
    {
      journey_id: 'JRN-ATM-WD', name: 'ATM Cash Withdrawal', channel: 'ATM Fleet',
      success_rate_pct: 93.8, p95_ms: 3180, last_synthetic_check: '1m ago', status: 'fail',
      step_failures: [
        { step: '1. PIN Verify', drop_pct: 0.4, dependency: 'HSM Cluster' },
        { step: '2. Switch Auth', drop_pct: 3.1, dependency: 'core-sw-addis-01 → EthSwitch' },
        { step: '3. Dispense Confirm', drop_pct: 2.7, dependency: 'ATM Dispenser Hardware' },
      ],
    },
    {
      journey_id: 'JRN-USSD-BAL', name: 'USSD Balance & Mini-Statement', channel: 'USSD (*889#)',
      success_rate_pct: 99.6, p95_ms: 540, last_synthetic_check: '30s ago', status: 'pass',
      step_failures: [
        { step: '1. Menu Select', drop_pct: 0.1, dependency: 'app-ussd-gw' },
        { step: '2. DB Read Replica', drop_pct: 0.3, dependency: 'db-t24-primary' },
      ],
    },
  ];

  const batch_jobs: BatchJobItem[] = [
    { job_id: 'JOB-01', name: 'GL Pre-COB Snapshot', stream: 'Core Close', start_min: 30, duration_min: 45, sla_cutoff_min: 120, baseline_duration_min: 42, status: 'completed', idempotent: true, blocker: null, downstream_impact: 'None' },
    { job_id: 'JOB-02', name: 'EthSwitch Settlement File Ingest', stream: 'Payments', start_min: 75, duration_min: 55, sla_cutoff_min: 180, baseline_duration_min: 40, status: 'completed', idempotent: true, blocker: null, downstream_impact: 'Reconciliation (Domain 1)' },
    { job_id: 'JOB-03', name: 'Interest Accrual & Fee Batch', stream: 'Core Close', start_min: 130, duration_min: 185, sla_cutoff_min: 300, baseline_duration_min: 120, status: 'delayed', idempotent: false, blocker: 'Lock waiter chain on db-t24-replica-02 (PID 4182)', downstream_impact: 'Projected finish +42 min past 06:00 SLA' },
    { job_id: 'JOB-04', name: 'Regulatory NBE Liquidity Extract', stream: 'Compliance', start_min: 255, duration_min: 50, sla_cutoff_min: 360, baseline_duration_min: 45, status: 'at_risk', idempotent: true, blocker: 'Waiting on JOB-03 completion', downstream_impact: 'NBE Filing Readiness' },
    { job_id: 'JOB-05', name: 'ATM Cash-Out Forecast Push', stream: 'Treasury', start_min: 290, duration_min: 25, sla_cutoff_min: 390, baseline_duration_min: 22, status: 'queued', idempotent: true, blocker: 'Waiting on JOB-03 completion', downstream_impact: 'Cash Flow Agent (7.3)' },
  ];

  const databases: DbHealthInstance[] = [
    {
      db_id: 'db-t24-primary', name: 'T24 Core Primary DB', role: 'primary', engine_label: 'RDBMS 19c (Read-Only Stats)',
      status: 'warning', replication_lag_s: 0, cpu_pct: 79, active_sessions: 184, lock_waiters: 5,
      tablespace_pct: 74.2, tablespace_name: 'TBS_CORE_LEDGER', days_to_full: 44, backup_last_ok_hrs: 2.1, rpo_status: 'within_rpo',
      wait_events: [
        { event: 'log file sync', wait_pct: 36, sessions: 64 },
        { event: 'db file sequential read', wait_pct: 28, sessions: 51 },
        { event: 'enq: TX - row lock contention', wait_pct: 19, sessions: 35 },
        { event: 'CPU + other', wait_pct: 17, sessions: 34 },
      ],
      lock_chain: [
        { blocker_pid: 2044, blocking_pid: 2091, object: 'T24.FBNK_ACCOUNT', wait_s: 14, app_module: 'app-mobile-api' },
      ],
      slow_queries: [
        { digest_id: 'Q-88412', normalized_sql: 'SELECT /* read-only digest */ * FROM payee_lookup WHERE acct_hash = :1', avg_ms: 482, baseline_ms: 68, calls_min: 910, change_ref: 'REL-2026-4123' },
      ],
    },
    {
      db_id: 'db-t24-replica-02', name: 'T24 Reporting Replica-02', role: 'replica', engine_label: 'RDBMS 19c (DR Site Adama)',
      status: 'critical', replication_lag_s: 42.6, cpu_pct: 88, active_sessions: 126, lock_waiters: 14,
      tablespace_pct: 88.4, tablespace_name: 'TBS_TXN_HIST', days_to_full: 6, backup_last_ok_hrs: 5.8, rpo_status: 'breaching_rpo',
      wait_events: [
        { event: 'enq: TX - row lock contention', wait_pct: 44, sessions: 55 },
        { event: 'redo apply wait', wait_pct: 31, sessions: 39 },
        { event: 'direct path read temp', wait_pct: 16, sessions: 20 },
        { event: 'CPU + other', wait_pct: 9, sessions: 12 },
      ],
      lock_chain: [
        { blocker_pid: 4182, blocking_pid: 4209, object: 'T24.TXN_ACCRUAL_STG', wait_s: 312, app_module: 'COB_REPORT_GEN' },
        { blocker_pid: 4182, blocking_pid: 4221, object: 'T24.TXN_ACCRUAL_STG', wait_s: 288, app_module: 'EOD_INTEREST_JOB' },
      ],
      slow_queries: [
        { digest_id: 'Q-77109', normalized_sql: 'SELECT /* read-only digest */ sum(amt) FROM txn_hist WHERE posted_dt >= :1 GROUP BY br_id', avg_ms: 6420, baseline_ms: 1180, calls_min: 24, change_ref: null },
        { digest_id: 'Q-77115', normalized_sql: 'SELECT /* read-only digest */ * FROM accrual_stg WHERE status = :1', avg_ms: 2810, baseline_ms: 410, calls_min: 48, change_ref: null },
      ],
    },
  ];

  const changes: ChangeReleaseItem[] = [
    { change_id: 'CHG-2026-8841', title: 'Core Switch Addis-01 QoS Policy Update', service: 'Network Core', owner: 'Network Ops', risk_score: 88, deployed_at: '2026-12-23 11:42 UTC', cab_ref: 'CAB-2026-391', regression_detected: true, post_change_delta: 'Packet loss +6.4pp, 19 downstream alarms', rollback_ready: true, status: 'flagged_regression' },
    { change_id: 'REL-2026-4123', title: 'Mobile Banking API v4.12.3', service: 'Mobile Banking App', owner: 'Digital Channels', risk_score: 79, deployed_at: '2026-12-23 10:15 UTC', cab_ref: 'CAB-2026-388', regression_detected: true, post_change_delta: 'Error rate 0.21% → 2.38%, p95 +1,460 ms', rollback_ready: true, status: 'flagged_regression' },
    { change_id: 'CHG-2026-8850', title: 'Month-End Freeze Window (T24 Core)', service: 'Core Banking (T24)', owner: 'CAB Chair', risk_score: 30, deployed_at: '2026-12-28 00:00 UTC', cab_ref: 'CAB-2026-402', regression_detected: false, post_change_delta: 'Scheduled change freeze', rollback_ready: true, status: 'scheduled_freeze' },
    { change_id: 'REL-2026-3810', title: 'USSD Gateway v3.8.1 Timeout Tuning', service: 'USSD Banking (*889#)', owner: 'Digital Channels', risk_score: 22, deployed_at: '2026-12-21 22:00 UTC', cab_ref: 'CAB-2026-374', regression_detected: false, post_change_delta: 'p95 improved -18%', rollback_ready: true, status: 'completed' },
  ];

  const dr_readiness: DrReadinessItem[] = [
    { service: 'Core Banking (T24)', primary_site: 'Addis HQ', dr_site: 'Adama DR', rto_target_min: 15, last_measured_rto_min: 19, rpo_target_min: 5, current_rpo_min: 0.7, last_drill_date: '2026-11-12', drill_passed: false, status: 'gap_detected', gap_note: 'Measured failover 19 min exceeded 15 min RTO; replica lag currently 42.6s.' },
    { service: 'Mobile Banking App', primary_site: 'Addis HQ', dr_site: 'Adama DR', rto_target_min: 15, last_measured_rto_min: 12, rpo_target_min: 5, current_rpo_min: 1.0, last_drill_date: '2026-11-28', drill_passed: true, status: 'ready', gap_note: 'Last active-passive drill met RTO/RPO.' },
    { service: 'NBE RTGS Connectivity', primary_site: 'Addis HQ', dr_site: 'Adama DR', rto_target_min: 10, last_measured_rto_min: 9, rpo_target_min: 0, current_rpo_min: 0, last_drill_date: '2026-12-01', drill_passed: true, status: 'ready', gap_note: 'Dual-path ISO 20022 verified.' },
    { service: 'ATM Switch Host', primary_site: 'Addis HQ', dr_site: 'Adama DR', rto_target_min: 30, last_measured_rto_min: 34, rpo_target_min: 10, current_rpo_min: 4.0, last_drill_date: '2026-08-19', drill_passed: false, status: 'overdue', gap_note: 'Quarterly drill overdue (> 90 days).' },
  ];

  return { applications, journeys, batch_jobs, databases, changes, dr_readiness };
}

export function getDetectionRulesAndCoverage(): {
  rules: DetectionRule[];
  coverage: {
    asset_classes_covered_pct: number;
    attack_tactics: { tactic: string; techniques_covered: number; techniques_total: number; blind_spots: string[] }[];
    blind_spots_flagged: string[];
    shadow_metrics_90d: { avg_time_to_ack_min: number; avg_time_to_contain_min: number; note: string };
  };
} {
  const rules: DetectionRule[] = [
    { rule_id: 'INF-01', domain: 'infrastructure', title: 'Core Switch Saturation & Packet Loss', format: 'SIGMA_NEUTRAL_PROPOSED', owner: 'Network Ops', severity: 'critical', mitre_attack: null, mitre_status: 'N/A', precision_pct: 94.2, false_alerts_per_day: 0.3, status: 'active', unit_tests_passed: '8/8', review_due: '2027-03-01', fp_notes: 'Requires >=2 signals (loss + saturation).' },
    { rule_id: 'INF-02', domain: 'infrastructure', title: 'GPU Thermal / Uncorrectable ECC Fault', format: 'SIGMA_NEUTRAL_PROPOSED', owner: 'AI Platform Ops', severity: 'high', mitre_attack: null, mitre_status: 'N/A', precision_pct: 96.5, false_alerts_per_day: 0.1, status: 'active', unit_tests_passed: '6/6', review_due: '2027-03-01', fp_notes: 'Warm-up ignores scheduled benchmark runs.' },
    { rule_id: 'INF-04', domain: 'infrastructure', title: 'Silent Collector / Data-Gap Detection', format: 'SIGMA_NEUTRAL_PROPOSED', owner: 'Platform SRE', severity: 'high', mitre_attack: null, mitre_status: 'N/A', precision_pct: 99.1, false_alerts_per_day: 0.1, status: 'active', unit_tests_passed: '5/5', review_due: '2027-02-15', fp_notes: 'Never emit all-clear below 95% coverage.' },
    { rule_id: 'ATM-01', domain: 'atm_pos', title: 'ATM Power vs Hardware vs Cash-Out Classifier', format: 'SIGMA_NEUTRAL_PROPOSED', owner: 'ATM Fleet Ops', severity: 'high', mitre_attack: null, mitre_status: 'N/A', precision_pct: 91.8, false_alerts_per_day: 0.7, status: 'active', unit_tests_passed: '10/10', review_due: '2027-02-28', fp_notes: 'Separates grid power loss from dispenser repair.' },
    { rule_id: 'APP-01', domain: 'appdb', title: 'Multi-Window SLO Burn Rate Alert', format: 'SIGMA_NEUTRAL_PROPOSED', owner: 'Digital SRE', severity: 'high', mitre_attack: null, mitre_status: 'N/A', precision_pct: 92.4, false_alerts_per_day: 0.4, status: 'active', unit_tests_passed: '7/7', review_due: '2027-03-15', fp_notes: '1h+6h fast burn confirmation.' },
    { rule_id: 'DB-03', domain: 'appdb', title: 'DB Replication Lag & Lock Chain Storm', format: 'SIGMA_NEUTRAL_PROPOSED', owner: 'DBA On-Call', severity: 'high', mitre_attack: null, mitre_status: 'N/A', precision_pct: 95.0, false_alerts_per_day: 0.2, status: 'active', unit_tests_passed: '9/9', review_due: '2027-03-10', fp_notes: 'Suppresses during approved index rebuild windows.' },
    { rule_id: 'SEC-01', domain: 'security', title: 'Password Spraying + Impossible Travel', format: 'SIGMA_NEUTRAL_PROPOSED', owner: 'SOC Lead', severity: 'critical', mitre_attack: 'T1110.003', mitre_status: 'PROPOSED', precision_pct: 89.6, false_alerts_per_day: 0.9, status: 'active', unit_tests_passed: '12/12', review_due: '2027-01-31', fp_notes: 'Risk-aggregated over 30m window; manual SOC containment only.' },
    { rule_id: 'SEC-02', domain: 'security', title: 'DNS Tunnelling Entropy Burst', format: 'SIGMA_NEUTRAL_PROPOSED', owner: 'SOC Lead', severity: 'high', mitre_attack: 'T1071.004', mitre_status: 'PROPOSED', precision_pct: 81.4, false_alerts_per_day: 1.6, status: 'shadow', unit_tests_passed: '8/8', review_due: '2027-01-20', fp_notes: 'In shadow mode awaiting allow-list tuning for CDN domains.' },
    { rule_id: 'SEC-03', domain: 'security', title: 'Ransomware-Precursor Mass File/DB Export', format: 'SIGMA_NEUTRAL_PROPOSED', owner: 'SOC Lead', severity: 'critical', mitre_attack: 'T1486', mitre_status: 'PROPOSED', precision_pct: 93.0, false_alerts_per_day: 0.2, status: 'active', unit_tests_passed: '7/7', review_due: '2027-01-31', fp_notes: 'Excludes approved nightly backup service accounts.' },
  ];

  return {
    rules,
    coverage: {
      asset_classes_covered_pct: 88.2,
      attack_tactics: [
        { tactic: 'Credential Access', techniques_covered: 4, techniques_total: 6, blind_spots: ['T1558 Kerberoasting (no domain controller feed)'] },
        { tactic: 'Lateral Movement', techniques_covered: 2, techniques_total: 5, blind_spots: ['T1021 Remote Services east-west flow'] },
        { tactic: 'Command & Control', techniques_covered: 3, techniques_total: 4, blind_spots: ['T1105 Ingress Tool Transfer'] },
        { tactic: 'Impact / Exfiltration', techniques_covered: 3, techniques_total: 4, blind_spots: ['Encrypted USB / DLP endpoint gap'] },
      ],
      blind_spots_flagged: [
        'Western Region Branch Edge Agent silent (col-branch-edge-west)',
        'GPU node gpu-infer-04 coverage at 84.5% (<95%)',
        'SOC: Domain controller Kerberoasting telemetry not yet onboarded (PROPOSED)',
      ],
      shadow_metrics_90d: {
        avg_time_to_ack_min: 6.4,
        avg_time_to_contain_min: 19.2,
        note: 'Measured in shadow mode for future 90-day governance review. P-SEC-01 strictly keeps containment manual today.',
      },
    },
  };
}

export function getRestrictedSocIncidents(): SocIncidentItem[] {
  return [
    {
      incident_id: 'SOC-2026-901',
      title: 'Correlated Password Spraying + Impossible Travel (Service Acct)',
      severity: 'critical',
      risk_score: 92,
      classification: 'restricted',
      entity: 'svc_batch_02 (IAM)',
      mitre_tactics: ['Credential Access', 'Initial Access'],
      mitre_techniques: [
        { id: 'T1110.003', name: 'Password Spraying', status: 'PROPOSED' },
        { id: 'T1078', name: 'Valid Accounts', status: 'PROPOSED' },
      ],
      events_correlated: 142,
      response_sla_min: 11,
      time_to_ack_min: 4,
      evidence_ids: ['EVD-SEC-901A', 'EVD-SEC-901B'],
      analyst_summary: '142 failed authentications from 198.51.100.24 followed by a token request appearing from a second geo 11 min later. Handoff signal cyber.credential_attack emitted to ATO/SIM-swap guard (11.5).',
      manual_containment_options: [
        {
          option_id: 'OPT-1',
          action: 'Revoke active session tokens for svc_batch_02',
          exact_command_preview: 'iam-cli sessions revoke --principal svc_batch_02 --ticket SOC-2026-901',
          blast_radius: 'Pauses nightly reporting export until rotation completes (0 customer impact)',
          rollback: 'Re-issue scoped token via Secrets Manager rotation job',
          execution_note: 'MANUAL SOC ANALYST ONLY — P-SEC-01 BLOCKS AUTOMATION',
        },
        {
          option_id: 'OPT-2',
          action: 'Block source IP 198.51.100.24/32 at perimeter WAF/FW',
          exact_command_preview: 'fw-ctl deny-ip --cidr 198.51.100.24/32 --ttl 24h --reason SOC-2026-901',
          blast_radius: 'Blocks external test range only; verify not behind carrier NAT',
          rollback: 'fw-ctl remove-rule --reason SOC-2026-901',
          execution_note: 'MANUAL SOC ANALYST ONLY — P-SEC-01 BLOCKS AUTOMATION',
        },
      ],
      timeline: [
        { time: '11:51', detail: 'Risk accumulator crossed 75/100 after 90 sprayed attempts' },
        { time: '11:58', detail: 'Impossible travel event correlated via OCSF normaliser' },
        { time: '12:00', detail: 'cyber.credential_attack (restricted) dispatched to ATO guard' },
      ],
      status: 'escalated',
    },
    {
      incident_id: 'SOC-2026-904',
      title: 'Suspicious Off-Hours ATM Safe Door Tamper + Network Drop',
      severity: 'high',
      risk_score: 81,
      classification: 'restricted',
      entity: 'ATM-BDR-011 (Bahir Dar)',
      mitre_tactics: ['Impact'],
      mitre_techniques: [{ id: 'T1499', name: 'Endpoint / Physical Disruption', status: 'PROPOSED' }],
      events_correlated: 4,
      response_sla_min: 18,
      time_to_ack_min: 6,
      evidence_ids: ['EVD-SEC-904A'],
      analyst_summary: 'SAFE-DR-09 door sensor opened outside CIT schedule with simultaneous heartbeat loss. Cross-domain handoff from ATM Fleet Intelligence.',
      manual_containment_options: [
        {
          option_id: 'OPT-3',
          action: 'Coordinate physical guard verification & temporarily halt card dispenser',
          exact_command_preview: 'tms-manual out-of-service --atm ATM-BDR-011 --dual-auth required',
          blast_radius: '1 offsite ATM paused until physical inspection clears',
          rollback: 'tms-manual restore-service --atm ATM-BDR-011 --ticket SOC-2026-904',
          execution_note: 'MANUAL SOC ANALYST ONLY — P-SEC-01 BLOCKS AUTOMATION',
        },
      ],
      timeline: [
        { time: '11:44', detail: 'Unauthorised safe-door relay triggered (no CIT ticket active)' },
        { time: '11:46', detail: 'Routed to SOC analyst workbench with physical security contact' },
      ],
      status: 'triaging',
    },
  ];
}

export function getInfraAndAppDbOverview() {
  const collectors = getCollectorSources();
  const cmdb = getCmdbGraph();
  const incidents = getCorrelatedIncidents();
  const atm = getAtmFleetData();
  const appdb = getAppDbData();
  const rules = getDetectionRulesAndCoverage();
  const forecasts = getCapacityForecasts();
  const silentCollectors = collectors.filter((c) => c.data_gap_flag);

  return {
    data_label: 'SYNTHETIC / MOCK',
    collectors,
    data_gap_count: silentCollectors.length,
    cmdb,
    incidents,
    forecasts,
    atm,
    appdb,
    detection: rules,
  };
}
