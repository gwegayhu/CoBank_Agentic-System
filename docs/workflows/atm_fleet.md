# Workflow: ATM Fleet Intelligence Cycle (`atm.fleet_cycle`)

> **Generated artefact** — single source of truth: `server/workflows/library/atm_fleet/workflow.yaml`. Do not edit by hand.

- **Agent ID:** `atm_fleet`
- **Version:** `2`
- **Ontology Binding:** `atmfleet@2`
- **State Schema:** `contracts.AtmFleetState`
- **Checkpoint Mode:** `file_backed_dev` (Postgres DDL ready; dev runtime persists checkpoints to `data/workflow-checkpoints.json`)
- **Budgets:** max_steps=30, max_seconds=90, max_tokens=2000, max_cost=CONFIG
- **Terminals:** `cycle_complete`, `needs_human`
- **Forbidden Tools:** `atm.change_cash_config`, `atm.update_security_setting`, `atm.direct_lock`, `atm.direct_dispatch`
- **Structural Validation:** 0 error(s), 0 warning(s)

## Diagram (Mermaid)
```mermaid
flowchart TD
  %% Generated from workflow.yaml (atm.fleet_cycle v2, ontology: atmfleet@2)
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

  ingest_device_events["Ingest Device Events (Event + Hourly)"]
  class ingest_device_events tool
  sanitise_and_validate["Sanitise & Validate Untrusted Text"]
  class sanitise_and_validate rule
  mark_unknown_state["Telemetry Gap -> Unknown State"]
  class mark_unknown_state rule
  map_vendor_codes["Map Vendor Codes (Provenance Table)"]
  class map_vendor_codes rule
  unmapped_queue["Queue Unmapped Vendor Code (Never Guess)"]
  class unmapped_queue tool
  update_device_state["Update Device State Machine"]
  class update_device_state rule
  root_cause_split["Root Cause Split (Power/Net/HW/Host/Decline)"]
  class root_cause_split rule
  compute_kpis["Compute Availability, MTBF & MTTR KPIs"]
  class compute_kpis tool
  predict_failures["Predict Module Failure Risk (7d Horizon)"]
  class predict_failures tool
  cash_forecast_handoff["Cash Forecast Handoff (To Treasury 7.3)"]
  class cash_forecast_handoff tool
  tamper_indicator_check["Tamper Indicator Check (Recommend-Only)"]
  class tamper_indicator_check rule
  publish_restricted_signal["Publish Restricted Tamper Signal (No Auto-Lock)"]
  class publish_restricted_signal tool
  build_ticket_and_dispatch_proposals["Build Batched Ticket & Dispatch Proposals"]
  class build_ticket_and_dispatch_proposals tool
  human_gate_dispatcher[["👤 Dispatcher Approves Routes"]]
  class human_gate_dispatcher human_gate
  track_resolution["Track Field Ticket Resolution"]
  class track_resolution tool
  report_and_ifrr["Report KPIs & Emit IFRR Signals"]
  class report_and_ifrr rule
  verify_and_audit[("✓ Verify P-ATM-01 Allow-List & Audit")]
  class verify_and_audit verifier

  cycle_complete((("cycle_complete")))
  class cycle_complete terminal
  needs_human((("needs_human")))
  class needs_human terminal

  ingest_device_events --> sanitise_and_validate
  sanitise_and_validate --> map_vendor_codes
  sanitise_and_validate -.->|"feed gap"| mark_unknown_state
  mark_unknown_state --> update_device_state
  map_vendor_codes -->|"unmapped"| unmapped_queue
  map_vendor_codes -->|"state.unmapped_code != true"| update_device_state
  unmapped_queue --> update_device_state
  update_device_state --> root_cause_split
  root_cause_split --> compute_kpis
  compute_kpis --> predict_failures
  predict_failures --> cash_forecast_handoff
  cash_forecast_handoff --> tamper_indicator_check
  tamper_indicator_check -->|"indicator"| publish_restricted_signal
  tamper_indicator_check -->|"state.tamper_detected != true"| build_ticket_and_dispatch_proposals
  publish_restricted_signal --> build_ticket_and_dispatch_proposals
  build_ticket_and_dispatch_proposals --> human_gate_dispatcher
  human_gate_dispatcher --> track_resolution
  track_resolution --> report_and_ifrr
  report_and_ifrr --> verify_and_audit
  verify_and_audit --> cycle_complete
```

## Nodes
| ID | Type | Tool | Reads | Writes | Concepts Out | Timeout |
|---|---|---|---|---|---|---|
| `ingest_device_events` | `tool` | `atm.ingest_events` | raw_event | raw_event | atmfleet:DeviceStatusEvent | 15s |
| `sanitise_and_validate` | `rule` | — | raw_event | sanitised_event | atmfleet:DeviceStatusEvent | 10s |
| `mark_unknown_state` | `rule` | — | raw_event | device_state | atmfleet:DeviceState | 10s |
| `map_vendor_codes` | `rule` | — | sanitised_event | mapped_code, unmapped_code | atmfleet:VendorCodeMapping, atmfleet:FailureClass | 15s |
| `unmapped_queue` | `tool` | `atm.enqueue_unmapped_code` | sanitised_event, unmapped_code | mapped_code | atmfleet:FailureClass | 10s |
| `update_device_state` | `rule` | — | mapped_code, device_state | device_state | atmfleet:DeviceState | 10s |
| `root_cause_split` | `rule` | — | device_state, mapped_code | root_cause_split | atmfleet:RootCauseSplit | 15s |
| `compute_kpis` | `tool` | `atm.compute_kpis` | device_state, root_cause_split | kpis | atmfleet:AvailabilityMeasure | 15s |
| `predict_failures` | `tool` | `atm.predict_failure_risk` | sanitised_event, kpis | failure_risk | atmfleet:FailureRisk | 20s |
| `cash_forecast_handoff` | `tool` | `treasury.handoff_cash_level` | sanitised_event | cash_handoff | atmfleet:CashLevel | 15s |
| `tamper_indicator_check` | `rule` | — | sanitised_event, mapped_code | tamper_detected | atmfleet:TamperIndicator | 10s |
| `publish_restricted_signal` | `tool` | `soc.publish_restricted_tamper_signal` | tamper_detected, sanitised_event | restricted_signal | atmfleet:TamperIndicator | 10s |
| `build_ticket_and_dispatch_proposals` | `tool` | `atm.build_dispatch_proposal` | root_cause_split, failure_risk, restricted_signal | dispatch_proposal | atmfleet:ServiceTicket, atmfleet:DispatchProposal | 20s |
| `human_gate_dispatcher` | `human_gate` | — | dispatch_proposal | dispatcher_approved | atmfleet:DispatchProposal | 30s |
| `track_resolution` | `tool` | `atm.track_resolution` | dispatcher_approved, dispatch_proposal | resolution_status | — | 15s |
| `report_and_ifrr` | `rule` | — | kpis, resolution_status, cash_handoff | report | — | 10s |
| `verify_and_audit` | `verifier` | — | report, restricted_signal | verified | atmfleet:DeviceState | 15s |

## Edges
| From | To | Kind | Condition |
|---|---|---|---|
| `ingest_device_events` | `sanitise_and_validate` | `normal` | unconditional |
| `sanitise_and_validate` | `map_vendor_codes` | `normal` | unconditional |
| `sanitise_and_validate` | `mark_unknown_state` | `error` | unconditional |
| `mark_unknown_state` | `update_device_state` | `normal` | unconditional |
| `map_vendor_codes` | `unmapped_queue` | `normal` | `state.unmapped_code == true` |
| `map_vendor_codes` | `update_device_state` | `normal` | `state.unmapped_code != true` |
| `unmapped_queue` | `update_device_state` | `normal` | unconditional |
| `update_device_state` | `root_cause_split` | `normal` | unconditional |
| `root_cause_split` | `compute_kpis` | `normal` | unconditional |
| `compute_kpis` | `predict_failures` | `normal` | unconditional |
| `predict_failures` | `cash_forecast_handoff` | `normal` | unconditional |
| `cash_forecast_handoff` | `tamper_indicator_check` | `normal` | unconditional |
| `tamper_indicator_check` | `publish_restricted_signal` | `normal` | `state.tamper_detected == true` |
| `tamper_indicator_check` | `build_ticket_and_dispatch_proposals` | `normal` | `state.tamper_detected != true` |
| `publish_restricted_signal` | `build_ticket_and_dispatch_proposals` | `normal` | unconditional |
| `build_ticket_and_dispatch_proposals` | `human_gate_dispatcher` | `normal` | unconditional |
| `human_gate_dispatcher` | `track_resolution` | `normal` | unconditional |
| `track_resolution` | `report_and_ifrr` | `normal` | unconditional |
| `report_and_ifrr` | `verify_and_audit` | `normal` | unconditional |
| `verify_and_audit` | `cycle_complete` | `normal` | unconditional |

## Human Gates & Interrupts
| Node | Role | SLA | On Timeout |
|---|---|---|---|
| `human_gate_dispatcher` | `ATM Field Dispatcher` | `PT60M` | `escalate_to_self_service_lead` |
