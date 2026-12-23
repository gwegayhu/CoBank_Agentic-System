# Workflow: Threat Detection & Triage (Restricted SOC — Recommend-Only) (`threat.triage_stream`)

> **Generated artefact** — single source of truth: `server/workflows/library/cyber_triage/workflow.yaml`. Do not edit by hand.

- **Agent ID:** `cyber_triage`
- **Version:** `2`
- **Ontology Binding:** `cyber_triage@2`
- **State Schema:** `contracts.CyberTriageState`
- **Checkpoint Mode:** `file_backed_dev` (Postgres DDL ready; dev runtime persists checkpoints to `data/workflow-checkpoints.json`)
- **Budgets:** max_steps=30, max_seconds=90, max_tokens=4000, max_cost=CONFIG
- **Terminals:** `analyst_decision_recorded`, `needs_human`
- **Forbidden Tools:** `action.execute_*`, `firewall.*`, `edr.*`, `iam.disable_*`, `iam.revoke_*`, `security.contain_*`, `network.isolate_*`
- **Structural Validation:** 0 error(s), 0 warning(s)

## Diagram (Mermaid)
```mermaid
flowchart TD
  %% Generated from workflow.yaml (threat.triage_stream v2, ontology: cyber_triage@2)
  classDef tool fill:#eff6ff,stroke:#1d4ed8,stroke-width:1.5px,color:#0f172a
  classDef rule fill:#f0fdf4,stroke:#15803d,stroke-width:1.5px,color:#0f172a
  classDef llm fill:#f5f3ff,stroke:#6d28d9,stroke-width:1.5px,color:#0f172a
  classDef router fill:#fffbeb,stroke:#d97706,stroke-width:1.5px,color:#0f172a
  classDef fanout fill:#e0f2fe,stroke:#0369a1,stroke-width:1.5px,color:#0f172a
  classDef parallel_fanout fill:#e0f2fe,stroke:#0369a1,stroke-width:1.5px,color:#0f172a
  classDef join fill:#e0e7ff,stroke:#4338ca,stroke-width:1.5px,color:#0f172a
  classDef human_gate fill:#fef2f2,stroke:#dc2626,stroke-width:2px,color:#7f1d1d
  classDef verifier fill:#ecfeff,stroke:#0e7490,stroke-width:2px,color:#164e63
  classDef compensate fill:#fff7ed,stroke:#c2410c,stroke-width:1.5px,color:#7c2d12
  classDef terminal fill:#0f172a,stroke:#0f172a,color:#ffffff

  ingest_security_events_ocsf["Ingest Security Events (OCSF-Aligned)"]
  class ingest_security_events_ocsf tool
  sanitise_untrusted_fields["Sanitise Untrusted Fields (Strip Markup/Caps)"]
  class sanitise_untrusted_fields rule
  redact_secrets_pii["Redact Secrets & PII Before Enrichment"]
  class redact_secrets_pii rule
  detection_rules_eval["Evaluate Versioned Detection Rules"]
  class detection_rules_eval rule
  ueba_baseline_eval["Evaluate UEBA Entity Baselines"]
  class ueba_baseline_eval rule
  risk_aggregation_per_entity["Additive Risk Aggregation With Decay & Cap"]
  class risk_aggregation_per_entity rule
  enrich_asset_criticality_identity_intel["Enrich Asset Criticality, Identity & IOC Match"]
  class enrich_asset_criticality_identity_intel tool
  dedupe_group_into_incident["Dedupe & Group Into Security Incident"]
  class dedupe_group_into_incident rule
  estimate_killchain_stage["Estimate Kill-Chain Stage (ATT&CK Table)"]
  class estimate_killchain_stage rule
  score_severity_confidence["Score Severity & Confidence (Transparent Formula)"]
  class score_severity_confidence rule
  page_oncall_soc_out_of_band["Out-of-Band Page On-Call SOC (SMS/Voice)"]
  class page_oncall_soc_out_of_band tool
  above_notify_threshold{"Above Notify Threshold?"}
  class above_notify_threshold router
  hold_in_watchlist["Hold In SOC Watchlist (Restricted)"]
  class hold_in_watchlist rule
  build_incident_card(["✦ Build Incident Card (Evidence Only, Redacted)"])
  class build_incident_card llm
  request_ir_advisor_menu["Build Analyst-Manual Containment Option Menu"]
  class request_ir_advisor_menu subgraph
  human_gate_soc_analyst[["👤 SOC Analyst Human Gate (Accept/Reject/Escalate)"]]
  class human_gate_soc_analyst human_gate
  record_decision_and_feedback["Record Analyst Decision & Rule Feedback"]
  class record_decision_and_feedback rule
  verify_and_audit[("✓ Verify P-SEC-01 (analystManual Only) & Audit")]
  class verify_and_audit verifier

  analyst_decision_recorded((("analyst_decision_recorded")))
  class analyst_decision_recorded terminal
  needs_human((("needs_human")))
  class needs_human terminal

  ingest_security_events_ocsf --> sanitise_untrusted_fields
  sanitise_untrusted_fields --> redact_secrets_pii
  redact_secrets_pii --> detection_rules_eval
  redact_secrets_pii --> ueba_baseline_eval
  detection_rules_eval --> risk_aggregation_per_entity
  ueba_baseline_eval --> risk_aggregation_per_entity
  risk_aggregation_per_entity --> enrich_asset_criticality_identity_intel
  enrich_asset_criticality_identity_intel --> dedupe_group_into_incident
  dedupe_group_into_incident --> estimate_killchain_stage
  estimate_killchain_stage --> score_severity_confidence
  score_severity_confidence --> above_notify_threshold
  score_severity_confidence -.->|"critical"| page_oncall_soc_out_of_band
  page_oncall_soc_out_of_band --> build_incident_card
  above_notify_threshold -->|"no"| hold_in_watchlist
  above_notify_threshold -->|"yes"| build_incident_card
  hold_in_watchlist --> verify_and_audit
  build_incident_card --> request_ir_advisor_menu
  request_ir_advisor_menu --> human_gate_soc_analyst
  human_gate_soc_analyst --> record_decision_and_feedback
  record_decision_and_feedback --> verify_and_audit
  verify_and_audit --> analyst_decision_recorded
```

## Nodes
| ID | Type | Tool | Reads | Writes | Concepts Out | Timeout |
|---|---|---|---|---|---|---|
| `ingest_security_events_ocsf` | `tool` | `soc.ingest_ocsf_events` | raw_events | raw_events | cyber_triage:SecurityEvent | 15s |
| `sanitise_untrusted_fields` | `rule` | — | raw_events | sanitised_events | cyber_triage:SecurityEvent | 10s |
| `redact_secrets_pii` | `rule` | — | sanitised_events | sanitised_events, redaction_record | cyber_triage:RedactionRecord | 10s |
| `detection_rules_eval` | `rule` | — | sanitised_events | detections | cyber_triage:Detection | 15s |
| `ueba_baseline_eval` | `rule` | — | sanitised_events | ueba_signals | cyber_triage:Detection | 15s |
| `risk_aggregation_per_entity` | `rule` | — | detections, ueba_signals | entity_risk | cyber_triage:RiskScore | 10s |
| `enrich_asset_criticality_identity_intel` | `tool` | `soc.read_cmdb_and_intel` | entity_risk | enriched_context | cyber_triage:AssetCriticality, cyber_triage:Indicator | 15s |
| `dedupe_group_into_incident` | `rule` | — | detections, enriched_context | incident | cyber_triage:SecurityIncident | 10s |
| `estimate_killchain_stage` | `rule` | — | incident | killchain_stage | cyber_triage:AttackTactic, cyber_triage:AttackTechnique | 10s |
| `score_severity_confidence` | `rule` | — | incident, killchain_stage, enriched_context | severity_confidence, above_notify_threshold, critical_alert | cyber_triage:Severity, cyber_triage:Confidence | 10s |
| `page_oncall_soc_out_of_band` | `tool` | `notify.page_soc_out_of_band` | incident, severity_confidence | page_event | cyber_triage:PageEvent | 10s |
| `above_notify_threshold` | `router` | — | above_notify_threshold | above_notify_threshold | — | 5s |
| `hold_in_watchlist` | `rule` | — | incident | analyst_decision | cyber_triage:SecurityIncident | 10s |
| `build_incident_card` | `llm` | — | incident, redaction_record, severity_confidence, killchain_stage | incident_card | cyber_triage:SecurityIncident | 25s |
| `request_ir_advisor_menu` | `subgraph` | `soc.build_advisory_option_menu` | incident_card | containment_menu | cyber_triage:ContainmentOption | 15s |
| `human_gate_soc_analyst` | `human_gate` | — | incident_card, containment_menu | analyst_decision | cyber_triage:AnalystDecision | 30s |
| `record_decision_and_feedback` | `rule` | — | analyst_decision | analyst_decision | cyber_triage:AnalystDecision | 10s |
| `verify_and_audit` | `verifier` | — | analyst_decision, redaction_record, containment_menu | verified | cyber_triage:AnalystDecision | 15s |

## Edges
| From | To | Kind | Condition |
|---|---|---|---|
| `ingest_security_events_ocsf` | `sanitise_untrusted_fields` | `normal` | unconditional |
| `sanitise_untrusted_fields` | `redact_secrets_pii` | `normal` | unconditional |
| `redact_secrets_pii` | `detection_rules_eval` | `normal` | unconditional |
| `redact_secrets_pii` | `ueba_baseline_eval` | `normal` | unconditional |
| `detection_rules_eval` | `risk_aggregation_per_entity` | `normal` | unconditional |
| `ueba_baseline_eval` | `risk_aggregation_per_entity` | `normal` | unconditional |
| `risk_aggregation_per_entity` | `enrich_asset_criticality_identity_intel` | `normal` | unconditional |
| `enrich_asset_criticality_identity_intel` | `dedupe_group_into_incident` | `normal` | unconditional |
| `dedupe_group_into_incident` | `estimate_killchain_stage` | `normal` | unconditional |
| `estimate_killchain_stage` | `score_severity_confidence` | `normal` | unconditional |
| `score_severity_confidence` | `above_notify_threshold` | `normal` | unconditional |
| `score_severity_confidence` | `page_oncall_soc_out_of_band` | `error` | unconditional |
| `page_oncall_soc_out_of_band` | `build_incident_card` | `normal` | unconditional |
| `above_notify_threshold` | `hold_in_watchlist` | `normal` | `state.above_notify_threshold != true` |
| `above_notify_threshold` | `build_incident_card` | `normal` | `state.above_notify_threshold == true` |
| `hold_in_watchlist` | `verify_and_audit` | `normal` | unconditional |
| `build_incident_card` | `request_ir_advisor_menu` | `normal` | unconditional |
| `request_ir_advisor_menu` | `human_gate_soc_analyst` | `normal` | unconditional |
| `human_gate_soc_analyst` | `record_decision_and_feedback` | `normal` | unconditional |
| `record_decision_and_feedback` | `verify_and_audit` | `normal` | unconditional |
| `verify_and_audit` | `analyst_decision_recorded` | `normal` | unconditional |

## Human Gates & Interrupts
| Node | Role | SLA | On Timeout |
|---|---|---|---|
| `human_gate_soc_analyst` | `SOC Analyst / Lead` | `PT15M` | `page_oncall_soc_out_of_band` |
