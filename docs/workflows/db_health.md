# Workflow: Database Health & Instance Evaluation (Read-Only P-DB-01) (`dbhealth.evaluate_instances`)

> **Generated artefact** — single source of truth: `server/workflows/library/db_health/workflow.yaml`. Do not edit by hand.

- **Agent ID:** `db_health`
- **Version:** `2`
- **Ontology Binding:** `dbhealth@2`
- **State Schema:** `contracts.DbHealthState`
- **Checkpoint Mode:** `file_backed_dev` (Postgres DDL ready; dev runtime persists checkpoints to `data/workflow-checkpoints.json`)
- **Budgets:** max_steps=35, max_seconds=90, max_tokens=2000, max_cost=CONFIG
- **Terminals:** `db_evaluation_done`, `needs_human`
- **Forbidden Tools:** `db.execute_arbitrary_sql`, `db.terminate_session`, `db.failover`, `db.restart`
- **Structural Validation:** 0 error(s), 0 warning(s)

## Diagram (Mermaid)
```mermaid
flowchart TD
  %% Generated from workflow.yaml (dbhealth.evaluate_instances v2, ontology: dbhealth@2)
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

  collect_stats_read_only["Collect Allow-Listed Read-Only Stats"]
  class collect_stats_read_only tool
  coverage_check["Coverage & Data-Gap Check"]
  class coverage_check rule
  evaluate_rules_fanout[/"Evaluate DB Health Rules (Fan-Out)"/]
  class evaluate_rules_fanout parallel_fanout
  storage_forecast["Storage Exhaustion Forecast (p50/p90)"]
  class storage_forecast tool
  locks_and_blocking["Locks & Blocking Chain Root Session"]
  class locks_and_blocking rule
  replication_lag["Replication Lag vs Service RPO"]
  class replication_lag rule
  backup_and_restore_proof["Backup Age & RestoreTest Proof"]
  class backup_and_restore_proof rule
  slow_query_and_plan_regression["Masked Slow Query & Plan Regression"]
  class slow_query_and_plan_regression rule
  connection_pool_saturation["Connection Pool Saturation"]
  class connection_pool_saturation rule
  join_findings[/"Join DB Health Findings"/]
  class join_findings join
  correlate_with_app_and_batch["Correlate With App Services & EOD Batch"]
  class correlate_with_app_and_batch tool
  classify_and_prioritise["Classify & Prioritise Findings"]
  class classify_and_prioritise rule
  request_directives_subgraph["Request Directives (remediation.handle_finding)"]
  class request_directives_subgraph subgraph
  r0_diagnostics_granted{"R0 Diagnostics Granted?"}
  class r0_diagnostics_granted router
  run_diagnostics_via_execution_service["Run R0 Allow-Listed Diagnostics"]
  class run_diagnostics_via_execution_service tool
  guided_steps_only["Guided Steps Only (No Execution)"]
  class guided_steps_only rule
  human_gate_dba_review[["👤 DBA Human Gate (Decides Any Action)"]]
  class human_gate_dba_review human_gate
  verify_outcome["Verify DB Outcome"]
  class verify_outcome rule
  verify_and_audit[("✓ Verify P-DB-01 (No Arbitrary SQL) & Audit")]
  class verify_and_audit verifier

  db_evaluation_done((("db_evaluation_done")))
  class db_evaluation_done terminal
  needs_human((("needs_human")))
  class needs_human terminal

  collect_stats_read_only --> coverage_check
  coverage_check --> evaluate_rules_fanout
  evaluate_rules_fanout --> storage_forecast
  evaluate_rules_fanout --> locks_and_blocking
  evaluate_rules_fanout --> replication_lag
  evaluate_rules_fanout --> backup_and_restore_proof
  evaluate_rules_fanout --> slow_query_and_plan_regression
  evaluate_rules_fanout --> connection_pool_saturation
  storage_forecast --> join_findings
  locks_and_blocking --> join_findings
  replication_lag --> join_findings
  backup_and_restore_proof --> join_findings
  slow_query_and_plan_regression --> join_findings
  connection_pool_saturation --> join_findings
  join_findings --> correlate_with_app_and_batch
  correlate_with_app_and_batch --> classify_and_prioritise
  classify_and_prioritise --> request_directives_subgraph
  request_directives_subgraph --> r0_diagnostics_granted
  r0_diagnostics_granted -->|"yes"| run_diagnostics_via_execution_service
  r0_diagnostics_granted -->|"no"| guided_steps_only
  run_diagnostics_via_execution_service --> human_gate_dba_review
  guided_steps_only --> human_gate_dba_review
  human_gate_dba_review --> verify_outcome
  verify_outcome --> verify_and_audit
  verify_and_audit --> db_evaluation_done
```

## Nodes
| ID | Type | Tool | Reads | Writes | Concepts Out | Timeout |
|---|---|---|---|---|---|---|
| `collect_stats_read_only` | `tool` | `db.collect_read_only_stats` | db_stats | db_stats | dbhealth:AdapterQuery | 20s |
| `coverage_check` | `rule` | — | db_stats | coverage_ok | — | 10s |
| `evaluate_rules_fanout` | `parallel_fanout` | — | db_stats, coverage_ok | storage_finding, lock_finding, lag_finding, backup_finding, query_finding, pool_finding | — | 10s |
| `storage_forecast` | `tool` | `db.forecast_storage` | db_stats | storage_finding | dbhealth:CapacityForecast | 15s |
| `locks_and_blocking` | `rule` | — | db_stats | lock_finding | dbhealth:BlockingChain | 10s |
| `replication_lag` | `rule` | — | db_stats | lag_finding | dbhealth:LagMeasure | 10s |
| `backup_and_restore_proof` | `rule` | — | db_stats | backup_finding | dbhealth:RestoreTest | 10s |
| `slow_query_and_plan_regression` | `rule` | — | db_stats | query_finding | dbhealth:PlanRegression | 10s |
| `connection_pool_saturation` | `rule` | — | db_stats | pool_finding | dbhealth:Finding | 10s |
| `join_findings` | `join` | — | storage_finding, lock_finding, lag_finding, backup_finding, query_finding, pool_finding | joined_findings | — | 10s |
| `correlate_with_app_and_batch` | `tool` | `db.correlate_app_batch` | joined_findings | correlated | dbhealth:BatchOverrun | 15s |
| `classify_and_prioritise` | `rule` | — | correlated | prioritised | — | 10s |
| `request_directives_subgraph` | `subgraph` | `remediation.handle_finding` | prioritised | directive_refs, r0_granted | — | 20s |
| `r0_diagnostics_granted` | `router` | — | r0_granted | r0_granted | — | 5s |
| `run_diagnostics_via_execution_service` | `tool` | `execution.run_db_r0_diagnostics` | directive_refs | diag_output | dbhealth:DiagnosticCommand | 20s |
| `guided_steps_only` | `rule` | — | directive_refs | diag_output | — | 10s |
| `human_gate_dba_review` | `human_gate` | — | prioritised, diag_output | dba_decision | dbhealth:Finding | 30s |
| `verify_outcome` | `rule` | — | dba_decision | outcome_ok | — | 10s |
| `verify_and_audit` | `verifier` | — | outcome_ok, diag_output | verified | dbhealth:Finding | 15s |

## Edges
| From | To | Kind | Condition |
|---|---|---|---|
| `collect_stats_read_only` | `coverage_check` | `normal` | unconditional |
| `coverage_check` | `evaluate_rules_fanout` | `normal` | unconditional |
| `evaluate_rules_fanout` | `storage_forecast` | `normal` | unconditional |
| `evaluate_rules_fanout` | `locks_and_blocking` | `normal` | unconditional |
| `evaluate_rules_fanout` | `replication_lag` | `normal` | unconditional |
| `evaluate_rules_fanout` | `backup_and_restore_proof` | `normal` | unconditional |
| `evaluate_rules_fanout` | `slow_query_and_plan_regression` | `normal` | unconditional |
| `evaluate_rules_fanout` | `connection_pool_saturation` | `normal` | unconditional |
| `storage_forecast` | `join_findings` | `normal` | unconditional |
| `locks_and_blocking` | `join_findings` | `normal` | unconditional |
| `replication_lag` | `join_findings` | `normal` | unconditional |
| `backup_and_restore_proof` | `join_findings` | `normal` | unconditional |
| `slow_query_and_plan_regression` | `join_findings` | `normal` | unconditional |
| `connection_pool_saturation` | `join_findings` | `normal` | unconditional |
| `join_findings` | `correlate_with_app_and_batch` | `normal` | unconditional |
| `correlate_with_app_and_batch` | `classify_and_prioritise` | `normal` | unconditional |
| `classify_and_prioritise` | `request_directives_subgraph` | `normal` | unconditional |
| `request_directives_subgraph` | `r0_diagnostics_granted` | `normal` | unconditional |
| `r0_diagnostics_granted` | `run_diagnostics_via_execution_service` | `normal` | `state.r0_granted == true` |
| `r0_diagnostics_granted` | `guided_steps_only` | `normal` | `state.r0_granted != true` |
| `run_diagnostics_via_execution_service` | `human_gate_dba_review` | `normal` | unconditional |
| `guided_steps_only` | `human_gate_dba_review` | `normal` | unconditional |
| `human_gate_dba_review` | `verify_outcome` | `normal` | unconditional |
| `verify_outcome` | `verify_and_audit` | `normal` | unconditional |
| `verify_and_audit` | `db_evaluation_done` | `normal` | unconditional |

## Human Gates & Interrupts
| Node | Role | SLA | On Timeout |
|---|---|---|---|
| `human_gate_dba_review` | `Lead DBA` | `PT30M` | `escalate_to_head_of_dba` |
