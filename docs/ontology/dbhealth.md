# Ontology: Database Health & Performance Ontology (`dbhealth`)

> **Generated artefact** — single source of truth: `server/ontology/library/dbhealth/*.yaml`. Do not edit by hand.

- **Release ID:** `dbhealth@2-9c64219e`
- **Content Hash:** `9c64219e7ba0830c`
- **Owner:** Head of DBA (Technical: Database Reliability)
- **Agent:** `db_health`
- **Concepts:** 41 · **Edges:** 6 · **Constraints:** 7 · **Competency Questions:** 10

## Core Concepts
| Concept | Kind | Status | Enum Group | Definition |
|---|---|---|---|---|
| `dbhealth:DatabaseInstance` | `class` | `active` | — | Primary or standby database monitored exclusively through read-only views (P-DB-01). |
| `dbhealth:PrimaryInstance` | `class` | `active` | — | Read-write primary banking database instance. |
| `dbhealth:ReplicaInstance` | `class` | `active` | — | Standby or reporting database tracking replication lag and RPO posture. |
| `dbhealth:Engine` | `class` | `active` | — | Relational database engine family (engine individuals confirmed per deployment, never hard-coded). |
| `dbhealth:Session` | `class` | `active` | — | Active database connection session inspected via read-only performance views. |
| `dbhealth:WaitEvent` | `class` | `active` | — | Canonical wait-event class mapped from engine-specific events via mapping table (unmapped counted, never guessed). |
| `dbhealth:IO` | `enum_value` | `active` | `WaitEvent` | Storage read/write or tablespace I/O wait category. |
| `dbhealth:Lock` | `enum_value` | `active` | `WaitEvent` | Row, table, enqueue, or latch lock contention category. |
| `dbhealth:CPU` | `enum_value` | `active` | `WaitEvent` | CPU scheduling or spin/compute-bound wait category. |
| `dbhealth:Network` | `enum_value` | `active` | `WaitEvent` | Client-server or replication network transport wait category. |
| `dbhealth:Commit` | `enum_value` | `active` | `WaitEvent` | Redo/WAL flush and synchronous commit wait category. |
| `dbhealth:Other` | `enum_value` | `active` | `WaitEvent` | Mapped secondary wait class outside IO/Lock/CPU/Network/Commit. |
| `dbhealth:WaitEventProfile` | `class` | `active` | — | Aggregated canonical wait-event distribution for bottleneck diagnosis. |
| `dbhealth:LockChain` | `class` | `active` | — | Blocking-to-waiting session graph causing batch or API stalls. |
| `dbhealth:BlockingChain` | `class` | `active` | — | Directed lock-blocking chain anchored to a root blocking Session. |
| `dbhealth:Query` | `class` | `active` | — | Fingerprinted SQL statement with literals strictly masked before storage or LLM use. |
| `dbhealth:Plan` | `class` | `active` | — | Query execution plan metadata captured read-only. |
| `dbhealth:PlanRegression` | `class` | `active` | — | Execution plan change linked to latency or I/O degradation. |
| `dbhealth:StorageObject` | `class` | `active` | — | Tablespace, filesystem, or block volume backing database files. |
| `dbhealth:TablespaceForecast` | `class` | `active` | — | Trend-to-threshold exhaustion projection for database storage pools. |
| `dbhealth:CapacityForecast` | `class` | `active` | — | Time-to-exhaustion forecast carrying p50/p90 intervals and history window. |
| `dbhealth:Backup` | `class` | `active` | — | Full, incremental, or log backup artefact; proven ONLY with a successful RestoreTest. |
| `dbhealth:RestoreTest` | `class` | `active` | — | Periodic isolated restore verification validating recoverability of a Backup. |
| `dbhealth:ReplicationLink` | `class` | `active` | — | Log-shipping or streaming replication channel between Primary and Replica instances. |
| `dbhealth:LagMeasure` | `class` | `active` | — | Replication/apply/transport lag observation stating source, unit, and comparison against RPO. |
| `dbhealth:ConnectionPool` | `class` | `active` | — | Application-tier pool utilization connecting to a DatabaseInstance. |
| `dbhealth:DeadlockEvent` | `class` | `active` | — | Mutual lock cycle detected by engine deadlock monitor. |
| `dbhealth:Finding` | `class` | `active` | — | Database reliability or performance finding linked to CMDB business services and evidence. |
| `dbhealth:DiagnosticCommand` | `class` | `active` | — | R0 allow-listed read-only diagnostic command (no agent-generated SQL; P-DB-01). |
| `dbhealth:AdapterQuery` | `class` | `active` | — | Pre-approved read-only adapter query executed with least-privilege credential. |
| `dbhealth:RPO` | `class` | `active` | — | Recovery Point Objective defining maximum acceptable data-loss window. |
| `dbhealth:RTO` | `class` | `active` | — | Recovery Time Objective defining maximum acceptable restoration duration. |
| `dbhealth:BatchOverrun` | `class` | `active` | — | EOD/COB batch window overrun signal forwarded to Reconciliation and Treasury. |
| `dbhealth:experiencesLock` | `object_property` | `active` | — | Associates active lock chain with database instance. |
| `dbhealth:hasForecast` | `object_property` | `active` | — | Storage exhaustion forecast attached to database instance. |
| `dbhealth:replicates` | `object_property` | `active` | — | Standby replica replicates from PrimaryInstance. |
| `dbhealth:hasRootSession` | `object_property` | `active` | — | Identifies root blocker session in a blocking chain. |
| `dbhealth:validatesBackup` | `object_property` | `active` | — | RestoreTest proves recoverability of a Backup. |
| `dbhealth:affectsQuery` | `object_property` | `active` | — | Plan regression affects a masked Query fingerprint. |
| `dbhealth:lagSeconds` | `data_property` | `active` | — | Observed replication lag in seconds from explicit lagSource. |
| `dbhealth:daysToExhaustion` | `data_property` | `active` | — | Projected days until storage exhaustion with p50/p90 bounds. |

## Constraints
| ID | Concept | Kind | Severity | Description |
|---|---|---|---|---|
| `DB-C01` | `DiagnosticCommand` | `negative` | **block** | P-DB-01 — Only allow-listed read statements and approved diagnostic commands may run; no agent-generated SQL or DML/DDL. |
| `DB-C02` | `Query` | `dependency` | **block** | Query text must be stored as a fingerprint with literals masked; raw values never enter prompts. |
| `DB-C03` | `Backup` | `dependency` | **block** | Backup recoverability may be marked proven ONLY with a passing RestoreTest inside the configured period. |
| `DB-C04` | `LagMeasure` | `requires_evidence` | **block** | LagMeasure must state its lag_source and unit when compared against service RPO. |
| `DB-C05` | `CapacityForecast` | `requires_evidence` | **block** | Storage forecasts must carry p50/p90 intervals and history window; short history flagged low confidence. |
| `DB-C06` | `WaitEvent` | `enum` | **block** | Mapped wait events must belong to canonical WaitEvent enum (IO|Lock|CPU|Network|Commit|Other); unmapped counted, never guessed. |
| `DB-C07` | `DatabaseInstance` | `dependency` | **block** | State-changing actions (terminate session, failover, restart) are outside the agent and allowed only as guided steps or R2/R3 directives. |

## Standards Anchors (Verification Status)
| Concept | Standard | Ref ID | Match Type | Verification | Verified By |
|---|---|---|---|---|---|
| `Query` | OpenTelemetry | `OTel-DB-SemConv` | `relatedMatch` | **proposed** | — |
| `RPO` | ISO-IEC | `ISO-22301-RPO-RTO` | `relatedMatch` | **proposed** | — |
| `Finding` | ITIL | `ITIL-4-PM` | `relatedMatch` | **proposed** | — |

## Crosswalks
| ID | Source | Target | Relation | Status |
|---|---|---|---|---|
| `CW-BATCH-TREASURY-SLA` | `dbhealth.batch_sla_at_risk` | `recon.upstream_sla_signal` | `relatedMatch` | **proposed** |
