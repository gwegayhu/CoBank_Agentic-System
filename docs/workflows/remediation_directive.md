# Workflow: Shared Remediation & Runbook Handling (`remediation.handle_finding`)

> **Generated artefact** — single source of truth: `server/workflows/library/remediation_directive/workflow.yaml`. Do not edit by hand.

- **Agent ID:** `execution_service`
- **Version:** `2`
- **Ontology Binding:** `remediation@1`
- **State Schema:** `contracts.RemediationDirectiveState`
- **Checkpoint Mode:** `file_backed_dev` (Postgres DDL ready; dev runtime persists checkpoints to `data/workflow-checkpoints.json`)
- **Budgets:** max_steps=35, max_seconds=90, max_tokens=0, max_cost=CONFIG
- **Terminals:** `directive_closed`, `manual_handling_needed`
- **Forbidden Tools:** `security.contain_*`, `db.execute_arbitrary_sql`, `runbook.create_freeform`
- **Structural Validation:** 0 error(s), 0 warning(s)

## Diagram (Mermaid)
```mermaid
flowchart TD
  %% Generated from workflow.yaml (remediation.handle_finding v2, ontology: remediation@1)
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

  receive_finding["Receive Finding (All Domains)"]
  class receive_finding tool
  select_candidate_runbooks["Select Signed Candidate Runbooks"]
  class select_candidate_runbooks rule
  open_missing_runbook_task["Open Missing Runbook Task"]
  class open_missing_runbook_task tool
  parameterise_from_evidence["Parameterise Strictly From Evidence"]
  class parameterise_from_evidence rule
  classify_category_and_risk["Classify Category & Highest Step Risk"]
  class classify_category_and_risk rule
  policy_checks["Policy Checks (P-SEC-01, P-RB-01..04, P-ATM-01, P-DB-01)"]
  class policy_checks rule
  downgrade_to_guidance_only["Downgrade To Guidance Only (Policy Denied)"]
  class downgrade_to_guidance_only rule
  category_is_security{"Category == Security?"}
  class category_is_security router
  manual_analyst_guidance_only["Security -> Manual Analyst Guidance Only (P-SEC-01)"]
  class manual_analyst_guidance_only rule
  risk_class{"Risk Class Router (R0/R1 vs R2 vs R3)"}
  class risk_class router
  human_gate_maker_checker[["👤 R2 Maker-Checker Approval Gate"]]
  class human_gate_maker_checker human_gate
  guided_manual_with_cab_reference["R3 Guided Manual With CAB Reference"]
  class guided_manual_with_cab_reference rule
  submit_to_execution_service["Submit Signed Directive To Execution Service"]
  class submit_to_execution_service tool
  track_execution["Track Scoped Execution Run"]
  class track_execution tool
  verify_outcome["Verify Post-Execution Outcome"]
  class verify_outcome tool
  rollback_per_runbook(("↩ Rollback Per Runbook"))
  class rollback_per_runbook compensate
  escalate_to_owner["Escalate Failed Rollback/Verification To Owner"]
  class escalate_to_owner tool
  close_directive["Close Directive (Verified OK)"]
  class close_directive rule
  present_guided_steps["Present Guided Steps To Human Operator"]
  class present_guided_steps rule
  record_manual_outcome["Record Manual Execution Outcome"]
  class record_manual_outcome tool
  learn_and_update_effectiveness["Update Runbook Effectiveness & MTTR"]
  class learn_and_update_effectiveness rule
  verify_and_audit[("✓ Verify Policy Invariants & Hash-Chain Audit")]
  class verify_and_audit verifier

  directive_closed((("directive_closed")))
  class directive_closed terminal
  manual_handling_needed((("manual_handling_needed")))
  class manual_handling_needed terminal

  receive_finding --> select_candidate_runbooks
  select_candidate_runbooks -->|"none found"| open_missing_runbook_task
  open_missing_runbook_task --> manual_handling_needed
  select_candidate_runbooks -->|"state.runbook_found == true"| parameterise_from_evidence
  parameterise_from_evidence --> classify_category_and_risk
  classify_category_and_risk --> policy_checks
  policy_checks -->|"denied"| downgrade_to_guidance_only
  policy_checks -->|"state.policy_allowed == true"| category_is_security
  downgrade_to_guidance_only --> present_guided_steps
  category_is_security -->|"yes"| manual_analyst_guidance_only
  category_is_security -->|"no"| risk_class
  manual_analyst_guidance_only --> present_guided_steps
  risk_class -->|"R0/R1 grant"| submit_to_execution_service
  risk_class -->|"R2"| human_gate_maker_checker
  risk_class -->|"R3"| guided_manual_with_cab_reference
  human_gate_maker_checker --> submit_to_execution_service
  guided_manual_with_cab_reference --> present_guided_steps
  submit_to_execution_service --> track_execution
  track_execution --> verify_outcome
  verify_outcome -.->|"failed"| rollback_per_runbook
  rollback_per_runbook -.-> escalate_to_owner
  escalate_to_owner --> learn_and_update_effectiveness
  verify_outcome -->|"ok"| close_directive
  close_directive --> learn_and_update_effectiveness
  present_guided_steps --> record_manual_outcome
  record_manual_outcome --> learn_and_update_effectiveness
  learn_and_update_effectiveness --> verify_and_audit
  verify_and_audit --> directive_closed
```

## Nodes
| ID | Type | Tool | Reads | Writes | Concepts Out | Timeout |
|---|---|---|---|---|---|---|
| `receive_finding` | `tool` | `remediation.receive_finding` | finding | finding | remediation:Trigger | 10s |
| `select_candidate_runbooks` | `rule` | — | finding | candidate_runbooks, runbook_found | remediation:Runbook | 10s |
| `open_missing_runbook_task` | `tool` | `itsm.open_missing_runbook_task` | finding | manual_outcome | — | 10s |
| `parameterise_from_evidence` | `rule` | — | finding, candidate_runbooks | parameters | remediation:Directive | 10s |
| `classify_category_and_risk` | `rule` | — | candidate_runbooks, parameters | category, risk_class | remediation:RiskClass, remediation:Category | 10s |
| `policy_checks` | `rule` | — | category, risk_class, parameters | policy_decision, policy_allowed, has_grant | remediation:PolicyDecision | 10s |
| `downgrade_to_guidance_only` | `rule` | — | policy_decision | policy_decision | — | 10s |
| `category_is_security` | `router` | — | category | category | — | 5s |
| `manual_analyst_guidance_only` | `rule` | — | category, parameters | policy_decision | remediation:GuidanceStep | 10s |
| `risk_class` | `router` | — | risk_class, has_grant | risk_class | — | 5s |
| `human_gate_maker_checker` | `human_gate` | — | parameters, policy_decision | approval_ok | remediation:Approval | 30s |
| `guided_manual_with_cab_reference` | `rule` | — | parameters | policy_decision | remediation:GuidanceStep | 10s |
| `submit_to_execution_service` | `tool` | `execution.submit_signed_directive` | parameters, approval_ok, has_grant | execution_run | remediation:ExecutionRun | 30s |
| `track_execution` | `tool` | `execution.track_run` | execution_run | execution_run | — | 20s |
| `verify_outcome` | `tool` | `execution.verify_outcome` | execution_run | verify_ok | remediation:Verification | 20s |
| `rollback_per_runbook` | `compensate` | `execution.rollback` | execution_run | execution_run | remediation:Rollback | 30s |
| `escalate_to_owner` | `tool` | `notify.escalate_owner` | execution_run | manual_outcome | — | 15s |
| `close_directive` | `rule` | — | execution_run, verify_ok | manual_outcome | — | 10s |
| `present_guided_steps` | `rule` | — | policy_decision, parameters | manual_outcome | — | 10s |
| `record_manual_outcome` | `tool` | `itsm.record_manual_outcome` | manual_outcome | manual_outcome | — | 15s |
| `learn_and_update_effectiveness` | `rule` | — | manual_outcome, verify_ok | effectiveness | remediation:Effectiveness | 10s |
| `verify_and_audit` | `verifier` | — | effectiveness, policy_decision | verified | remediation:Directive | 15s |

## Edges
| From | To | Kind | Condition |
|---|---|---|---|
| `receive_finding` | `select_candidate_runbooks` | `normal` | unconditional |
| `select_candidate_runbooks` | `open_missing_runbook_task` | `normal` | `state.runbook_found != true` |
| `open_missing_runbook_task` | `manual_handling_needed` | `normal` | unconditional |
| `select_candidate_runbooks` | `parameterise_from_evidence` | `normal` | `state.runbook_found == true` |
| `parameterise_from_evidence` | `classify_category_and_risk` | `normal` | unconditional |
| `classify_category_and_risk` | `policy_checks` | `normal` | unconditional |
| `policy_checks` | `downgrade_to_guidance_only` | `normal` | `state.policy_allowed != true` |
| `policy_checks` | `category_is_security` | `normal` | `state.policy_allowed == true` |
| `downgrade_to_guidance_only` | `present_guided_steps` | `normal` | unconditional |
| `category_is_security` | `manual_analyst_guidance_only` | `normal` | `state.category == 'Security'` |
| `category_is_security` | `risk_class` | `normal` | `state.category != 'Security'` |
| `manual_analyst_guidance_only` | `present_guided_steps` | `normal` | unconditional |
| `risk_class` | `submit_to_execution_service` | `normal` | `state.risk_class == 'R0' or state.risk_class == 'R1' and state.has_grant == true` |
| `risk_class` | `human_gate_maker_checker` | `normal` | `state.risk_class == 'R2'` |
| `risk_class` | `guided_manual_with_cab_reference` | `normal` | `state.risk_class == 'R3'` |
| `human_gate_maker_checker` | `submit_to_execution_service` | `normal` | unconditional |
| `guided_manual_with_cab_reference` | `present_guided_steps` | `normal` | unconditional |
| `submit_to_execution_service` | `track_execution` | `normal` | unconditional |
| `track_execution` | `verify_outcome` | `normal` | unconditional |
| `verify_outcome` | `rollback_per_runbook` | `error` | `state.verify_ok != true` |
| `rollback_per_runbook` | `escalate_to_owner` | `compensation` | unconditional |
| `escalate_to_owner` | `learn_and_update_effectiveness` | `normal` | unconditional |
| `verify_outcome` | `close_directive` | `normal` | `state.verify_ok == true` |
| `close_directive` | `learn_and_update_effectiveness` | `normal` | unconditional |
| `present_guided_steps` | `record_manual_outcome` | `normal` | unconditional |
| `record_manual_outcome` | `learn_and_update_effectiveness` | `normal` | unconditional |
| `learn_and_update_effectiveness` | `verify_and_audit` | `normal` | unconditional |
| `verify_and_audit` | `directive_closed` | `normal` | unconditional |

## Human Gates & Interrupts
| Node | Role | SLA | On Timeout |
|---|---|---|---|
| `human_gate_maker_checker` | `Service Owner / Distinct-Role Approver` | `PT30M` | `escalate_to_head_of_infra` |
