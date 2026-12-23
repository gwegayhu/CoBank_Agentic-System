export interface InfraCollector {
  source_id: string;
  name: string;
  protocol: string;
  classification: 'confidential' | 'restricted';
  edge_buffered: boolean;
  read_only: true;
  status: 'Healthy' | 'Silent' | 'Degraded' | 'Buffered';
  events_per_min: number;
  coverage_pct: number;
  clock_skew_ms: number;
  duplicate_rate_pct: number;
  late_arrival_rate_pct: number;
  last_seen_at: string;
  data_label: 'MOCK';
  data_gap_flag: boolean;
  note: string;
}

export interface InfraAsset {
  id: string;
  name: string;
  type: string;
  site: string;
  owner: string;
  tier: string;
  status: string;
  firmware_or_version: string;
  vendor: string;
  cpu_pct?: number;
  mem_pct?: number;
  temp_c?: number;
  ecc_errors?: number;
  link_util_pct?: number;
  latency_ms?: number;
  packet_loss_pct?: number;
  power_state?: string;
}

export interface InfraBusinessService {
  id: string;
  name: string;
  criticality: string;
  rto_min: number;
  rpo_min: number;
  owner: string;
  customer_journey: string;
  status: 'healthy' | 'degraded' | 'critical';
  affected_branches: number;
  est_customers_impacted: number;
  est_value_at_risk_etb_hr: number;
  confidence: number;
  root_cause_asset: string | null;
  supporting_assets: string[];
}

export interface InfraIncident {
  incident_id: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: string;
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
  coverage_pct: number;
  timeline: { time: string; event: string; source: string }[];
}

export interface InfraForecast {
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

export interface InfraAtmDevice {
  atm_id: string;
  site: string;
  region: string;
  vendor: string;
  model: string;
  status: string;
  failure_type: string;
  availability_pct: number;
  mtbf_hrs: number;
  mttr_min: number;
  cassette_cash_pct: number;
  est_cashout_hrs: number;
  predicted_fault_prob: number;
  probable_module: string;
  recommended_part: string;
  power_state: string;
  decline_rate_pct: number;
  last_event_code: string;
  tamper_flag: boolean;
}

export interface InfraPosCluster {
  cluster_id: string;
  district: string;
  terminal_count: number;
  online_pct: number;
  offline_count: number;
  decline_rate_pct: number;
  primary_cause: string;
  vendor_mix: string;
  recommended_action: string;
}

export interface InfraRunbook {
  runbook_id: string;
  version: number;
  title: string;
  category: string;
  risk_class: string;
  owner: string;
  approved_by: string;
  last_tested: string;
  review_due: string;
  signed: boolean;
  signature: string;
  past_review: boolean;
  steps: { id: string; type: string; automation_ref?: string; risk: string; expect?: string; owner_action?: string }[];
}

export interface InfraGrant {
  grant_id: string;
  runbook_id: string;
  version_range: string;
  category: string;
  max_risk_class: string;
  conditions: {
    environments: string[];
    time_window: string;
    max_blast_radius: number;
    max_runs_per_hour: number;
    canary_one_at_a_time: boolean;
    respect_change_freeze: boolean;
  };
  approver: string;
  effective_to: string;
  revoked: boolean;
  runs_this_hour: number;
}

export interface InfraDirective {
  directive_id: string;
  source_finding_ids: string[];
  incident_id: string | null;
  category: string;
  runbook_id: string;
  runbook_version: number;
  execution_mode: 'manual' | 'assisted' | 'automated_preapproved';
  risk_class: 'R0' | 'R1' | 'R2' | 'R3';
  target_assets: string[];
  blast_radius_count: number;
  expected_effect: string;
  owner_role: string;
  sla_min: number;
  approvals_required: string[];
  has_maker_checker: boolean;
  cab_reference: string | null;
  ticket_ref: string | null;
  status: string;
  last_result: string | null;
  output_hash: string | null;
  last_policy_checks: { rule_id: string; allowed: boolean; reason: string }[];
}

export interface InfraExecutionState {
  change_freeze_active: boolean;
  execution_kill_switch_global: boolean;
  category_kill_switches: Record<string, boolean>;
  runbooks: InfraRunbook[];
  grants: InfraGrant[];
  directives: InfraDirective[];
}

export interface InfraSocIncident {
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
    execution_note: string;
  }[];
  timeline: { time: string; detail: string }[];
  status: string;
}

export interface InfraOverviewResponse {
  data_label: string;
  collectors: InfraCollector[];
  data_gap_count: number;
  cmdb: {
    assets: InfraAsset[];
    relations: { source: string; relation: string; target: string; confidence: string }[];
    services: InfraBusinessService[];
    drift: { unregistered_sending: string[]; stale_cis: string[]; inferred_links_pending_review: number };
  };
  incidents: InfraIncident[];
  forecasts: InfraForecast[];
  atm: {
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
    devices: InfraAtmDevice[];
    pos_clusters: InfraPosCluster[];
    dispatch_batches: { batch_id: string; zone: string; atm_ids: string[]; fault_type: string; spare_part: string; eta_hrs: number; status: string }[];
    error_map: { vendor: string; vendor_code: string; canonical_taxonomy: string; provenance: string; verified: boolean }[];
  };
  appdb: {
    applications: {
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
      status: string;
      linked_change: string | null;
      burn_series: { hour: string; burn: number; errorPct: number; p95: number }[];
    }[];
    journeys: {
      journey_id: string;
      name: string;
      channel: string;
      success_rate_pct: number;
      p95_ms: number;
      step_failures: { step: string; drop_pct: number; dependency: string }[];
      last_synthetic_check: string;
      status: string;
    }[];
    batch_jobs: {
      job_id: string;
      name: string;
      stream: string;
      start_min: number;
      duration_min: number;
      sla_cutoff_min: number;
      baseline_duration_min: number;
      status: string;
      idempotent: boolean;
      blocker: string | null;
      downstream_impact: string;
    }[];
    databases: {
      db_id: string;
      name: string;
      role: string;
      engine_label: string;
      status: string;
      replication_lag_s: number;
      cpu_pct: number;
      active_sessions: number;
      lock_waiters: number;
      tablespace_pct: number;
      tablespace_name: string;
      days_to_full: number;
      backup_last_ok_hrs: number;
      rpo_status: string;
      wait_events: { event: string; wait_pct: number; sessions: number }[];
      lock_chain: { blocker_pid: number; blocking_pid: number; object: string; wait_s: number; app_module: string }[];
      slow_queries: { digest_id: string; normalized_sql: string; avg_ms: number; baseline_ms: number; calls_min: number; change_ref: string | null }[];
    }[];
    changes: {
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
      status: string;
    }[];
    dr_readiness: {
      service: string;
      primary_site: string;
      dr_site: string;
      rto_target_min: number;
      last_measured_rto_min: number;
      rpo_target_min: number;
      current_rpo_min: number;
      last_drill_date: string;
      drill_passed: boolean;
      status: string;
      gap_note: string;
    }[];
  };
  detection: {
    rules: {
      rule_id: string;
      domain: string;
      title: string;
      format: string;
      owner: string;
      severity: string;
      mitre_attack: string | null;
      mitre_status: string;
      precision_pct: number;
      false_alerts_per_day: number;
      status: string;
      unit_tests_passed: string;
      review_due: string;
      fp_notes: string;
    }[];
    coverage: {
      asset_classes_covered_pct: number;
      attack_tactics: { tactic: string; techniques_covered: number; techniques_total: number; blind_spots: string[] }[];
      blind_spots_flagged: string[];
      shadow_metrics_90d: { avg_time_to_ack_min: number; avg_time_to_contain_min: number; note: string };
    };
  };
  soc_allowed: boolean;
  soc_incidents?: InfraSocIncident[];
  execution: InfraExecutionState;
}

export interface AgentSpecRecord {
  code: string;
  agent_id: string;
  name: string;
  part: 'A_infra' | 'B_cyber' | 'C_appdb';
  pilot: boolean;
  classification: 'confidential' | 'restricted';
  recommend_only: boolean;
  autonomy: string;
  mission: string;
  triggers: string[];
  inputs: string[];
  algorithms: string[];
  directives: string[];
  escalation: string;
  failure_modes: string[];
  metrics: string[];
  policy_tags: string[];
}

export interface AgentsAndDomainsResponse {
  data_label: string;
  soc_allowed: boolean;
  agents: AgentSpecRecord[];
  infra_extended: {
    gpu_nodes: {
      asset_id: string; util_pct: number; mem_pct: number; temp_c: number; power_w: number;
      ecc_xid_24h: number; throttled: boolean; idle_allocated: boolean;
      exhaustion_p10_d: number; exhaustion_p50_d: number; exhaustion_p90_d: number;
      noisy_neighbour_flag: boolean;
    }[];
    isp_circuits: {
      circuit_id: string; provider: string; role: string; p95_util_pct: number; flaps_24h: number;
      downtime_min_30d: number; sla_target_pct: number; measured_pct: number; sla_breached: boolean;
      top_talker: string; credit_claim_ready: boolean;
    }[];
    branch_sites: {
      site_id: string; name: string; region: string;
      state: 'normal' | 'on_battery' | 'power_lost' | 'link_down_power_ok' | 'device_fault' | 'unknown(telemetry_gap)';
      ups_battery_pct: number | null; ups_runtime_min: number | null;
      failover_verified: boolean | null; recurring_cuts_30d: number; pattern_note: string;
      est_tx_per_hr: number; data_gap: boolean;
    }[];
    pos_hygiene: {
      terminal_id: string; merchant: string; region: string;
      state: 'active' | 'idle' | 'offline' | 'degraded' | 'suspected_moved' | 'decommissioned_but_active';
      firmware: string; cert_expires_days: number; geo_drift_km: number; after_hours_tx: boolean;
      note: string;
    }[];
    lifecycle_drift: {
      asset_id: string; type: string; eol_date: string; config_drift: boolean;
      drift_detail: string; cert_expires_days: number | null; baseline_version: string; current_version: string;
      recommendation: string;
    }[];
    dr_recoverability: {
      service: string; status: 'proven' | 'at_risk' | 'unproven' | 'failed';
      last_restore_test_days_ago: number | null; rpo_status: string; backup_coverage_pct: number;
      rto_feasible: boolean; gap_note: string;
    }[];
  };
  appdb_extended: {
    synthetic_probes: {
      probe_id: string; journey: string; vantage: string; test_identity: string;
      fraud_ignore_tagged: true; value_mode: 'zero_value_check'; status: 'pass' | 'degraded' | 'fail';
      latency_ms: number; failing_step: string | null; lead_time_vs_rum_min: number;
    }[];
    interfaces: {
      interface_id: string; name: string; type: 'API' | 'MQ/ESB' | 'File Transfer' | 'Switch Link';
      status: 'healthy' | 'warning' | 'critical'; queue_depth: number; dlq_count: number;
      consumer_lag_s: number; est_drain_min: number; cert_expires_days: number;
      schema_drift: boolean; idempotent_reprocess: boolean; error_class: string;
    }[];
    data_integrity: {
      check_id: string; domain: string; table_or_flow: string;
      status: 'pass' | 'divergence' | 'stale'; control_delta_etb: number;
      orphan_rows: number; freshness_min: number; sla_freshness_min: number;
      linked_recon: boolean; downstream_impact: string;
    }[];
    reliability_metrics: {
      window: string; availability_pct: number; slo_attainment_pct: number;
      mttd_min: number; mtta_min: number; mttr_min: number; cfr_pct: number; cfr_delta_pp: number;
      recurring_problems: { problem_id: string; title: string; count_30d: number; owner: string; pir_status: string; fix_target: string }[];
      vendor_scorecards: { vendor: string; category: string; sla_pct: number; target_pct: number; mttr_min: number; credit_due: boolean }[];
    };
  };
  cyber_extended?: {
    threat_intel_iocs: {
      ioc_id: string; type: 'IP' | 'Domain' | 'Hash' | 'URL'; value: string; tlp: 'TLP:AMBER' | 'TLP:GREEN' | 'TLP:RED';
      source: string; quality_score: number; age_days: number; matched_asset: string | null;
      mitre_proposed: string; auto_blocked: false; analyst_note: string;
    }[];
    identity_threats: {
      event_id: string; account: string; role_class: 'staff' | 'admin' | 'service' | 'vendor';
      pattern: string; asn_context: string; change_ticket_present: boolean; risk_score: number;
      bridge_emitted: boolean; analyst_action: string;
    }[];
    network_attacks: {
      id: string; target: string; classification: 'DDoS_likely' | 'flash_crowd' | 'dns_tunnel_suspect' | 'c2_beacon_suspect';
      confidence: number; volume_signal: string; encrypted_blind_spot: boolean;
      analyst_menu: string[];
    }[];
    vulnerabilities: {
      cve_id: string; asset_id: string; asset_tier: string; exposed: boolean;
      cvss: number; exploit_likelihood: number; priority_score: number;
      formula_note: string; age_days: number; sla_days: number; status: 'overdue' | 'within_sla';
      source_label: 'PROPOSED';
    }[];
    ir_advisor: {
      incident_id: string; evidence_checklist: string[];
      draft_notifications: { audience: string; subject: string; status: 'DRAFT'; note: string }[];
      obligations_proposed: { authority: string; window: string; status: 'PROPOSED — Compliance decides' }[];
    };
    security_posture: {
      framework: string; status: 'PROPOSED — Compliance verified'; controls_passed: number;
      controls_total: number; overdue_exceptions: number; key_gap: string;
    }[];
    db_activity_security: {
      event_id: string; db_id: string; actor_class: string; object_masked: string;
      pattern: string; outside_change_window: boolean; risk_score: number;
      raw_values_copied: false; analyst_action: string;
    }[];
  };
}

