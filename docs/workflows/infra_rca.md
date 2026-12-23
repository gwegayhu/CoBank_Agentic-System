# Workflow: Incident Correlation & Root-Cause Management (`rca.manage_incident`)

> **Generated artefact** — single source of truth: `server/workflows/library/infra_rca/workflow.yaml`. Do not edit by hand.

- **Agent ID:** `infra_rca`
- **Version:** `2`
- **Ontology Binding:** `infra_rca@2`
- **State Schema:** `contracts.InfraRcaState`
- **Checkpoint Mode:** `file_backed_dev` (Postgres DDL ready; dev runtime persists checkpoints to `data/workflow-checkpoints.json`)
- **Budgets:** max_steps=40, max_seconds=120, max_tokens=6000, max_cost=CONFIG
- **Terminals:** `incident_closed`, `needs_human`
- **Forbidden Tools:** `action.execute_*`, `infra.direct_mutate_*`, `security.contain_*`
- **Structural Validation:** 0 error(s), 0 warning(s)

## Diagram (Mermaid)
```mermaid
flowchart TD
  %% Generated from workflow.yaml (rca.manage_incident v2, ontology: infra_rca@2)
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

  ingest_alert_groups["Ingest Alert Groups (All Domains)"]
  class ingest_alert_groups tool
  merge_into_incident["Merge Into Incident (Topology + Window)"]
  class merge_into_incident rule
  data_quality_check["Data Quality & Clock Skew Check"]
  class data_quality_check rule
  flag_data_gap["Flag Data Gap (DataQuality=partial)"]
  class flag_data_gap rule
  enrich_context_cmdb_graph["Enrich Context (CMDB Dependency Graph)"]
  class enrich_context_cmdb_graph tool
  topology_root_candidates["Topology Root Candidates & Symptom Collapse"]
  class topology_root_candidates rule
  change_correlation["Correlate Recent Change Events"]
  class change_correlation tool
  business_impact_estimation["Estimate Business Impact (Source-Backed)"]
  class business_impact_estimation tool
  rank_hypotheses(["✦ Rank Hypotheses (Rules Score + Evidence LLM)"])
  class rank_hypotheses llm
  template_hypotheses["Fallback Template Hypotheses (No LLM)"]
  class template_hypotheses rule
  severity_one_or_two{"Severity 1 or 2?"}
  class severity_one_or_two router
  human_gate_incident_commander_ack[["👤 Incident Commander Acknowledgement (Sev1/2)"]]
  class human_gate_incident_commander_ack human_gate
  request_directives["Request Directives (remediation.handle_finding)"]
  class request_directives subgraph
  open_or_update_ticket["Open / Update ITSM Ticket"]
  class open_or_update_ticket tool
  monitor_for_recovery["Monitor Golden Signals For Recovery"]
  class monitor_for_recovery rule
  escalate_to_manager["Escalate SLA Breach To Manager"]
  class escalate_to_manager tool
  verify_resolution["Verify Baseline Stability (N Windows)"]
  class verify_resolution rule
  close_and_seed_post_incident["Close & Seed Post-Incident Review"]
  class close_and_seed_post_incident rule
  verify_and_audit[("✓ Verify Ontology Constraints & Hash Audit")]
  class verify_and_audit verifier

  incident_closed((("incident_closed")))
  class incident_closed terminal
  needs_human((("needs_human")))
  class needs_human terminal

  ingest_alert_groups --> merge_into_incident
  merge_into_incident --> data_quality_check
  data_quality_check -->|"coverage low"| flag_data_gap
  data_quality_check -->|"state.coverage_low != true"| enrich_context_cmdb_graph
  flag_data_gap --> enrich_context_cmdb_graph
  enrich_context_cmdb_graph --> topology_root_candidates
  topology_root_candidates --> change_correlation
  change_correlation --> business_impact_estimation
  business_impact_estimation --> rank_hypotheses
  rank_hypotheses --> severity_one_or_two
  rank_hypotheses -.->|"llm unavailable"| template_hypotheses
  template_hypotheses --> request_directives
  severity_one_or_two -->|"yes"| human_gate_incident_commander_ack
  severity_one_or_two -->|"no"| request_directives
  human_gate_incident_commander_ack --> request_directives
  request_directives --> open_or_update_ticket
  open_or_update_ticket --> monitor_for_recovery
  monitor_for_recovery -->|"recovered"| verify_resolution
  monitor_for_recovery -->|"not recovered"| monitor_for_recovery
  monitor_for_recovery -.->|"sla_breach"| escalate_to_manager
  escalate_to_manager --> monitor_for_recovery
  verify_resolution -->|"ok"| close_and_seed_post_incident
  verify_resolution -->|"fails"| rank_hypotheses
  close_and_seed_post_incident --> verify_and_audit
  verify_and_audit --> incident_closed
```

## Nodes
| ID | Type | Tool | Reads | Writes | Concepts Out | Timeout |
|---|---|---|---|---|---|---|
| `ingest_alert_groups` | `tool` | `telemetry.ingest_alert_groups` | alert_groups | alert_groups | infra_rca:AlertGroup | 20s |
| `merge_into_incident` | `rule` | — | alert_groups | incident | infra_rca:Incident | 15s |
| `data_quality_check` | `rule` | — | incident, alert_groups | coverage_low, data_quality | infra_rca:DataQuality | 10s |
| `flag_data_gap` | `rule` | — | data_quality | data_quality | infra_rca:DataQuality | 10s |
| `enrich_context_cmdb_graph` | `tool` | `cmdb.enrich_graph` | incident | cmdb_context | infra_rca:Asset, infra_rca:Dependency | 20s |
| `topology_root_candidates` | `rule` | — | cmdb_context, incident | root_candidates | infra_rca:RootCandidate, infra_rca:Symptom | 20s |
| `change_correlation` | `tool` | `change.lookup_window` | root_candidates, incident | change_events | infra_rca:ChangeEvent | 15s |
| `business_impact_estimation` | `tool` | `impact.service_graph` | root_candidates, cmdb_context | business_impact | infra_rca:BusinessImpact, infra_rca:BlastRadius | 20s |
| `rank_hypotheses` | `llm` | — | root_candidates, change_events, business_impact | hypotheses, severity_high | infra_rca:Hypothesis | 30s |
| `template_hypotheses` | `rule` | — | root_candidates, change_events | hypotheses, severity_high | infra_rca:Hypothesis | 10s |
| `severity_one_or_two` | `router` | — | severity_high | severity_high | — | 5s |
| `human_gate_incident_commander_ack` | `human_gate` | — | incident, hypotheses, business_impact | ic_acked | infra_rca:IncidentState | 30s |
| `request_directives` | `subgraph` | `remediation.handle_finding` | hypotheses, root_candidates | directive_refs | infra_rca:DirectiveRef | 30s |
| `open_or_update_ticket` | `tool` | `itsm.upsert_ticket` | incident, directive_refs, business_impact | ticket | infra_rca:Ticket | 15s |
| `monitor_for_recovery` | `rule` | — | ticket, recovered | recovered | infra_rca:IncidentState | 20s |
| `escalate_to_manager` | `tool` | `notify.escalate_manager` | incident, ticket | ticket | — | 15s |
| `verify_resolution` | `rule` | — | recovered | verification_ok | infra_rca:IncidentState | 15s |
| `close_and_seed_post_incident` | `rule` | — | incident, hypotheses, ticket | post_incident_seed | infra_rca:PostIncidentSeed | 15s |
| `verify_and_audit` | `verifier` | — | post_incident_seed, data_quality, business_impact | verified | infra_rca:IncidentState | 15s |

## Edges
| From | To | Kind | Condition |
|---|---|---|---|
| `ingest_alert_groups` | `merge_into_incident` | `normal` | unconditional |
| `merge_into_incident` | `data_quality_check` | `normal` | unconditional |
| `data_quality_check` | `flag_data_gap` | `normal` | `state.coverage_low == true` |
| `data_quality_check` | `enrich_context_cmdb_graph` | `normal` | `state.coverage_low != true` |
| `flag_data_gap` | `enrich_context_cmdb_graph` | `normal` | unconditional |
| `enrich_context_cmdb_graph` | `topology_root_candidates` | `normal` | unconditional |
| `topology_root_candidates` | `change_correlation` | `normal` | unconditional |
| `change_correlation` | `business_impact_estimation` | `normal` | unconditional |
| `business_impact_estimation` | `rank_hypotheses` | `normal` | unconditional |
| `rank_hypotheses` | `severity_one_or_two` | `normal` | unconditional |
| `rank_hypotheses` | `template_hypotheses` | `error` | unconditional |
| `template_hypotheses` | `request_directives` | `normal` | unconditional |
| `severity_one_or_two` | `human_gate_incident_commander_ack` | `normal` | `state.severity_high == true` |
| `severity_one_or_two` | `request_directives` | `normal` | `state.severity_high != true` |
| `human_gate_incident_commander_ack` | `request_directives` | `normal` | unconditional |
| `request_directives` | `open_or_update_ticket` | `normal` | unconditional |
| `open_or_update_ticket` | `monitor_for_recovery` | `normal` | unconditional |
| `monitor_for_recovery` | `verify_resolution` | `normal` | `state.recovered == true` |
| `monitor_for_recovery` | `monitor_for_recovery` | `loop` | `state.recovered != true` |
| `monitor_for_recovery` | `escalate_to_manager` | `error` | unconditional |
| `escalate_to_manager` | `monitor_for_recovery` | `normal` | unconditional |
| `verify_resolution` | `close_and_seed_post_incident` | `normal` | `state.verification_ok == true` |
| `verify_resolution` | `rank_hypotheses` | `loop` | `state.verification_ok != true` |
| `close_and_seed_post_incident` | `verify_and_audit` | `normal` | unconditional |
| `verify_and_audit` | `incident_closed` | `normal` | unconditional |

## Human Gates & Interrupts
| Node | Role | SLA | On Timeout |
|---|---|---|---|
| `human_gate_incident_commander_ack` | `Incident Commander` | `PT15M` | `escalate_to_manager` |
