# Ontology: Remediation & Runbook Ontology (Shared Governance) (`remediation`)

> **Generated artefact** — single source of truth: `server/ontology/library/remediation/*.yaml`. Do not edit by hand.

- **Release ID:** `remediation@1-bc1a7c09`
- **Content Hash:** `bc1a7c09068c0f68`
- **Owner:** Head of Infrastructure & SRE (Technical: Platform Execution Service)
- **Agent:** `execution_service`
- **Concepts:** 42 · **Edges:** 6 · **Constraints:** 8 · **Competency Questions:** 10

## Core Concepts
| Concept | Kind | Status | Enum Group | Definition |
|---|---|---|---|---|
| `remediation:Runbook` | `class` | `active` | — | Reusable, versioned, signed, approved, and tested operational procedure; agents select and parameterise only. |
| `remediation:RunbookStep` | `class` | `active` | — | Individual step belonging to a Runbook. |
| `remediation:DiagnosticStep` | `class` | `active` | — | Read-only diagnostic step causing no state mutation (P-DB-01/R0). |
| `remediation:GuidanceStep` | `class` | `active` | — | Human-executed advisory instruction (mandatory for Security and R3). |
| `remediation:ActionStep` | `class` | `active` | — | State-changing step requiring Verification and (where possible) Rollback. |
| `remediation:RiskClass` | `class` | `active` | — | Highest risk tier across all steps in a Directive (R0 lowest to R3 highest). |
| `remediation:R0` | `enum_value` | `active` | `RiskClass` | Read-only diagnostic or log collection step. |
| `remediation:R1` | `enum_value` | `active` | `RiskClass` | Low-risk reversible action eligible for AutomatedPreapproved with matching AutomationGrant. |
| `remediation:R2` | `enum_value` | `active` | `RiskClass` | Moderate-risk state change requiring maker-checker Approval by a different role. |
| `remediation:R3` | `enum_value` | `active` | `RiskClass` | High-risk change requiring CAB reference; guided manual execution only. |
| `remediation:Category` | `class` | `active` | — | Operational domain category driving policy gates (Security => Manual only). |
| `remediation:Infrastructure` | `enum_value` | `active` | `Category` | Server, VM, cluster, power, or facility runbook category. |
| `remediation:Application` | `enum_value` | `active` | `Category` | Microservice, gateway, or channel runtime category. |
| `remediation:Database` | `enum_value` | `active` | `Category` | Database diagnostic or DBA-guided category (P-DB-01). |
| `remediation:Network` | `enum_value` | `active` | `Category` | Switch, router, load-balancer, or ISP circuit category. |
| `remediation:AtmPos` | `enum_value` | `active` | `Category` | ATM/POS self-service category (P-ATM-01 allow-list only). |
| `remediation:Security` | `enum_value` | `active` | `Category` | Security containment category — STRICTLY Manual only (P-SEC-01). |
| `remediation:ExecutionMode` | `class` | `active` | — | Permitted execution pathway for a Directive. |
| `remediation:Manual` | `enum_value` | `active` | `ExecutionMode` | Human-only execution of guided steps; mandatory for Security and R3. |
| `remediation:Assisted` | `enum_value` | `active` | `ExecutionMode` | Human executes with tool-prepared parameters (forbidden for Security per P-SEC-01). |
| `remediation:AutomatedPreapproved` | `enum_value` | `active` | `ExecutionMode` | Scoped execution service pathway allowed ONLY for R0/R1 with grant, preconditions, no freeze, and blast limit. |
| `remediation:AutomationGrant` | `class` | `active` | — | Time-bounded authorization permitting AutomatedPreapproved execution for a specific Runbook and blast cap. |
| `remediation:Directive` | `class` | `active` | — | Signed, evidence-linked instantiation of a Runbook with owner, SLA, and expected effect. |
| `remediation:Precondition` | `class` | `active` | — | Guard check evaluated before execution proceeds. |
| `remediation:Verification` | `class` | `active` | — | Post-execution check confirming desired state before closing a Directive. |
| `remediation:Rollback` | `class` | `active` | — | Compensating recovery procedure executed if Verification fails. |
| `remediation:BlastRadius` | `class` | `active` | — | Count and tier of assets impacted by a Directive (checked against grant limit per P-RB-04). |
| `remediation:Approval` | `class` | `active` | — | Maker-checker approval by a role distinct from requester required for R2 Directives. |
| `remediation:ExecutionRun` | `class` | `active` | — | Separate execution-service run record carrying hash-chained audit trail. |
| `remediation:ChangeFreezeCalendar` | `class` | `active` | — | Configured blackout windows during which automated execution is blocked (P-RB-03). |
| `remediation:Ticket` | `class` | `active` | — | Change/incident ticket reference tracking approvals and manual outcomes. |
| `remediation:Effectiveness` | `class` | `active` | — | Historical runbook success rate, rollback rate, and mean time-to-restore metrics. |
| `remediation:PolicyDecision` | `class` | `active` | — | Deterministic decision emitted by P-SEC-01, P-RB-01..04, P-ATM-01, P-DB-01, and change-freeze checks. |
| `remediation:Trigger` | `class` | `active` | — | Ontology-bound trigger rule selecting candidate Runbooks for an incoming Finding. |
| `remediation:hasStep` | `object_property` | `active` | — | Composition link from Runbook to ordered RunbookSteps. |
| `remediation:instantiatesRunbook` | `object_property` | `active` | — | Directive instantiates a signed approved Runbook. |
| `remediation:requiresApproval` | `object_property` | `active` | — | R2 Directive requires distinct-role maker-checker Approval. |
| `remediation:permitsRunbook` | `object_property` | `active` | — | AutomationGrant authorizes pre-approved execution for a Runbook. |
| `remediation:executesDirective` | `object_property` | `active` | — | ExecutionRun records execution of a signed Directive. |
| `remediation:verifiedBy` | `object_property` | `active` | — | ExecutionRun must attach Verification outcome. |
| `remediation:signatureValid` | `data_property` | `active` | — | Cryptographic signature verification flag for Runbook integrity (P-RB-01). |
| `remediation:maxBlastRadius` | `data_property` | `active` | — | Maximum number of assets permitted per automated execution run (P-RB-04). |

## Constraints
| ID | Concept | Kind | Severity | Description |
|---|---|---|---|---|
| `REM-C01` | `Directive` | `dependency` | **block** | P-SEC-01 — If Category = Security then ExecutionMode MUST equal Manual; any other value is rejected. |
| `REM-C02` | `AutomationGrant` | `dependency` | **block** | P-RB-02 — AutomatedPreapproved allowed only when RiskClass is R0 or R1 with matching grant and no change freeze. |
| `REM-C03` | `Approval` | `dependency` | **block** | P-RB-02 — R2 requires distinct-role maker-checker Approval; R3 requires CAB reference and is Manual only. |
| `REM-C04` | `Runbook` | `dependency` | **block** | P-RB-01 — Runbook must be signed, approved, within review date, and tested before automation. |
| `REM-C05` | `ActionStep` | `requires_evidence` | **block** | Every state-changing ActionStep must declare Verification criteria and (where possible) Rollback. |
| `REM-C06` | `Directive` | `requires_evidence` | **block** | A Directive must cite finding evidence, owner, SLA, and expected effect. |
| `REM-C07` | `Directive` | `negative` | **block** | Agents may select and parameterise signed runbooks only; free-form command execution text is invalid. |
| `REM-C08` | `ChangeFreezeCalendar` | `dependency` | **block** | P-RB-03 — Automated execution is blocked during active ChangeFreezeCalendar blackout windows. |

## Standards Anchors (Verification Status)
| Concept | Standard | Ref ID | Match Type | Verification | Verified By |
|---|---|---|---|---|---|
| `ChangeFreezeCalendar` | ITIL | `ITIL-4-ChangeEnablement` | `relatedMatch` | **proposed** | — |
| `GuidanceStep` | NIST-800-61 | `NIST-IR-Phases` | `relatedMatch` | **proposed** | — |
| `Approval` | ISO27001 | `ISO27001-A.8.32` | `relatedMatch` | **proposed** | — |

## Crosswalks
| ID | Source | Target | Relation | Status |
|---|---|---|---|---|
| `CW-APP-TO-REMEDIATION-TRIGGER` | `apphealth.runbook_trigger_class` | `remediation.runbook_trigger_class` | `exactMatch` | **proposed** |
| `CW-REMEDIATION-TO-ORCH-DIRECTIVE` | `remediation.directive_id` | `orch.directive_ref` | `closeMatch` | **proposed** |
