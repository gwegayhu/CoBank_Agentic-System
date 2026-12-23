# Workflow: Application Health & Service Evaluation (`apphealth.evaluate_service`)

> **Generated artefact** — single source of truth: `server/workflows/library/app_health/workflow.yaml`. Do not edit by hand.

- **Agent ID:** `app_health`
- **Version:** `2`
- **Ontology Binding:** `apphealth@2`
- **State Schema:** `contracts.AppHealthState`
- **Checkpoint Mode:** `file_backed_dev` (Postgres DDL ready; dev runtime persists checkpoints to `data/workflow-checkpoints.json`)
- **Budgets:** max_steps=30, max_seconds=90, max_tokens=3000, max_cost=CONFIG
- **Terminals:** `service_evaluation_done`, `needs_human`
- **Forbidden Tools:** `k8s.delete_namespace`, `action.execute_*`
- **Structural Validation:** 0 error(s), 1 warning(s)

## Diagram (Mermaid)
```mermaid
flowchart TD
  %% Generated from workflow.yaml (apphealth.evaluate_service v2, ontology: apphealth@2)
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

  collect_golden_signals["Collect Golden Signals (OTel / APM)"]
  class collect_golden_signals tool
  coverage_check["Telemetry Coverage Check"]
  class coverage_check rule
  emit_data_gap_flag["Emit Data Gap Flag (No Data != Healthy)"]
  class emit_data_gap_flag rule
  baseline_and_slo_burn_eval["Baseline & Multi-Window SLO Burn Eval"]
  class baseline_and_slo_burn_eval rule
  corroborated_or_hard_failure{"Corroborated (>=2 Signals) or Hard Failure?"}
  class corroborated_or_hard_failure router
  watch_only["Watch Only (Insufficient Corroboration)"]
  class watch_only rule
  trace_dependency_analysis["Trace & Span Dependency Analysis"]
  class trace_dependency_analysis tool
  release_change_correlation["Release & Config Change Correlation"]
  class release_change_correlation tool
  journey_impact_check["Journey & Tagged Synthetic Probe Check"]
  class journey_impact_check tool
  classify_failure["Classify Failure (Closed FailureClass Enum)"]
  class classify_failure rule
  request_directives_subgraph["Request Directives (remediation.handle_finding)"]
  class request_directives_subgraph subgraph
  notify_owner_and_ticket["Notify Service Owner & Update Ticket"]
  class notify_owner_and_ticket tool
  monitor_recovery["Monitor Recovery Windows"]
  class monitor_recovery rule
  verify_and_audit[("✓ Verify Probe Tags, Corroboration & Audit")]
  class verify_and_audit verifier

  service_evaluation_done((("service_evaluation_done")))
  class service_evaluation_done terminal
  needs_human((("needs_human")))
  class needs_human terminal

  collect_golden_signals --> coverage_check
  coverage_check -->|"gap"| emit_data_gap_flag
  coverage_check -->|"state.coverage_gap != true"| baseline_and_slo_burn_eval
  emit_data_gap_flag --> baseline_and_slo_burn_eval
  baseline_and_slo_burn_eval --> corroborated_or_hard_failure
  corroborated_or_hard_failure -->|"no"| watch_only
  corroborated_or_hard_failure -->|"yes"| trace_dependency_analysis
  trace_dependency_analysis --> release_change_correlation
  release_change_correlation --> journey_impact_check
  journey_impact_check --> classify_failure
  classify_failure --> request_directives_subgraph
  request_directives_subgraph --> notify_owner_and_ticket
  notify_owner_and_ticket --> monitor_recovery
  monitor_recovery -->|"recovered"| verify_and_audit
  monitor_recovery -->|"not recovered"| trace_dependency_analysis
  watch_only --> verify_and_audit
  verify_and_audit --> service_evaluation_done
```

## Nodes
| ID | Type | Tool | Reads | Writes | Concepts Out | Timeout |
|---|---|---|---|---|---|---|
| `collect_golden_signals` | `tool` | `apm.collect_golden_signals` | golden_signals | golden_signals | apphealth:GoldenSignal | 15s |
| `coverage_check` | `rule` | — | golden_signals | coverage_gap | — | 10s |
| `emit_data_gap_flag` | `rule` | — | coverage_gap | data_gap_flag | apphealth:Finding | 10s |
| `baseline_and_slo_burn_eval` | `rule` | — | golden_signals, data_gap_flag | slo_burn, corroborated_or_hard_failure | apphealth:SLO, apphealth:BurnRate | 15s |
| `corroborated_or_hard_failure` | `router` | — | corroborated_or_hard_failure | corroborated_or_hard_failure | — | 5s |
| `watch_only` | `rule` | — | slo_burn | ticket | — | 10s |
| `trace_dependency_analysis` | `tool` | `apm.analyze_traces` | slo_burn | trace_deps | apphealth:Trace, apphealth:Span | 20s |
| `release_change_correlation` | `tool` | `release.correlate_lookback` | trace_deps, slo_burn | release_match | apphealth:ReleaseCorrelation | 15s |
| `journey_impact_check` | `tool` | `synthetic.check_journeys` | trace_deps | journey_impact | apphealth:Journey | 15s |
| `classify_failure` | `rule` | — | trace_deps, release_match, journey_impact | failure_class | apphealth:FailureClass | 10s |
| `request_directives_subgraph` | `subgraph` | `remediation.handle_finding` | failure_class, release_match | directive_refs | apphealth:Finding | 25s |
| `notify_owner_and_ticket` | `tool` | `itsm.notify_owner_ticket` | directive_refs, failure_class, journey_impact | ticket | — | 15s |
| `monitor_recovery` | `rule` | — | ticket, recovered | recovered | — | 15s |
| `verify_and_audit` | `verifier` | — | ticket, data_gap_flag, failure_class | verified | apphealth:Finding | 15s |

## Edges
| From | To | Kind | Condition |
|---|---|---|---|
| `collect_golden_signals` | `coverage_check` | `normal` | unconditional |
| `coverage_check` | `emit_data_gap_flag` | `normal` | `state.coverage_gap == true` |
| `coverage_check` | `baseline_and_slo_burn_eval` | `normal` | `state.coverage_gap != true` |
| `emit_data_gap_flag` | `baseline_and_slo_burn_eval` | `normal` | unconditional |
| `baseline_and_slo_burn_eval` | `corroborated_or_hard_failure` | `normal` | unconditional |
| `corroborated_or_hard_failure` | `watch_only` | `normal` | `state.corroborated_or_hard_failure != true` |
| `corroborated_or_hard_failure` | `trace_dependency_analysis` | `normal` | `state.corroborated_or_hard_failure == true` |
| `trace_dependency_analysis` | `release_change_correlation` | `normal` | unconditional |
| `release_change_correlation` | `journey_impact_check` | `normal` | unconditional |
| `journey_impact_check` | `classify_failure` | `normal` | unconditional |
| `classify_failure` | `request_directives_subgraph` | `normal` | unconditional |
| `request_directives_subgraph` | `notify_owner_and_ticket` | `normal` | unconditional |
| `notify_owner_and_ticket` | `monitor_recovery` | `normal` | unconditional |
| `monitor_recovery` | `verify_and_audit` | `normal` | `state.recovered == true` |
| `monitor_recovery` | `trace_dependency_analysis` | `loop` | `state.recovered != true` |
| `watch_only` | `verify_and_audit` | `normal` | unconditional |
| `verify_and_audit` | `service_evaluation_done` | `normal` | unconditional |
