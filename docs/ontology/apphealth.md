# Ontology: Application Health & Performance Ontology (`apphealth`)

> **Generated artefact** — single source of truth: `server/ontology/library/apphealth/*.yaml`. Do not edit by hand.

- **Release ID:** `apphealth@2-909647c4`
- **Content Hash:** `909647c48473d617`
- **Owner:** VP Digital Channels (Technical: Digital SRE)
- **Agent:** `app_health`
- **Concepts:** 46 · **Edges:** 7 · **Constraints:** 6 · **Competency Questions:** 10

## Core Concepts
| Concept | Kind | Status | Enum Group | Definition |
|---|---|---|---|---|
| `apphealth:ServiceNode` | `class` | `active` | — | Application microservice, API gateway, or integration bridge monitored via OTel. |
| `apphealth:Service` | `class` | `active` | — | Banking application service declaring tier, owner, and RTO. |
| `apphealth:SLI` | `class` | `active` | — | Service Level Indicator measuring availability, latency, or correctness. |
| `apphealth:SLO` | `class` | `active` | — | Service Level Objective declaring objective, windowDays, and SLI definition. |
| `apphealth:ErrorBudget` | `class` | `active` | — | Remaining allowable unreliability margin derived from SLO over windowDays. |
| `apphealth:BurnRate` | `class` | `active` | — | Rate of error-budget consumption across fast and slow configured windows. |
| `apphealth:SLOBurnWindow` | `class` | `active` | — | Multi-window error-budget burn rate evaluation (e.g., 1h + 6h). |
| `apphealth:GoldenSignal` | `class` | `active` | — | Core OTel/APM telemetry signal category. |
| `apphealth:Latency` | `enum_value` | `active` | `GoldenSignal` | Time taken to serve a request (p50/p95/p99). |
| `apphealth:Traffic` | `enum_value` | `active` | `GoldenSignal` | Request throughput demand arriving at the service. |
| `apphealth:Errors` | `enum_value` | `active` | `GoldenSignal` | Rate of technically failing requests (distinct from business declines). |
| `apphealth:Saturation` | `enum_value` | `active` | `GoldenSignal` | Utilization pressure on CPU, memory, threads, queues, or pools. |
| `apphealth:Release` | `class` | `active` | — | Software release with version, timestamp, and change type. |
| `apphealth:ReleaseEvent` | `class` | `active` | — | Production deployment correlated against post-release regressions. |
| `apphealth:ReleaseCorrelation` | `class` | `active` | — | Look-back correlation linking a Finding to a Release with explicit confidence (not proven cause). |
| `apphealth:Trace` | `class` | `active` | — | Distributed request trace linking spans across services. |
| `apphealth:Span` | `class` | `active` | — | Individual timed operation inside a distributed Trace. |
| `apphealth:ServiceDependency` | `class` | `active` | — | Runtime caller-to-callee dependency observed via traces/CMDB. |
| `apphealth:CustomerJourney` | `class` | `active` | — | Synthetic end-to-end banking journey (e.g., Mobile P2P, ATM Withdrawal, USSD Balance). |
| `apphealth:Journey` | `class` | `active` | — | Customer channel journey composed of sequential JourneySteps. |
| `apphealth:JourneyStep` | `class` | `active` | — | Individual step inside a Journey served by a Service. |
| `apphealth:SyntheticProbe` | `class` | `active` | — | Multi-vantage synthetic probe using a designated test identity tagged to exclude fraud/monitoring alerts. |
| `apphealth:Regression` | `class` | `active` | — | Statistically significant degradation compared to seasonal baseline after a change. |
| `apphealth:FailureClass` | `class` | `active` | — | Closed application failure taxonomy (Unknown permitted). |
| `apphealth:CodeDefect` | `enum_value` | `active` | `FailureClass` | Unhandled exception, logic regression, or defect introduced in code. |
| `apphealth:ConfigError` | `enum_value` | `active` | `FailureClass` | Misconfigured parameter, flag, endpoint, or timeout setting. |
| `apphealth:DependencyFailure` | `enum_value` | `active` | `FailureClass` | Downstream service, switch, or database dependency failing requests. |
| `apphealth:CapacitySaturation` | `enum_value` | `active` | `FailureClass` | Exhaustion of compute, memory, pool, or queue capacity under load. |
| `apphealth:CertificateOrCredential` | `enum_value` | `active` | `FailureClass` | Expired/invalid TLS certificate, API key, or service credential. |
| `apphealth:DataIssue` | `enum_value` | `active` | `FailureClass` | Schema mismatch, corrupt payload, or unexpected null/encoding condition. |
| `apphealth:InfrastructureFault` | `enum_value` | `active` | `FailureClass` | Underlying host, network, or storage fault degrading the service. |
| `apphealth:ExternalPartner` | `enum_value` | `active` | `FailureClass` | Third-party clearing, telecom, or partner API outage/latency. |
| `apphealth:Unknown` | `enum_value` | `active` | `FailureClass` | Unclassified failure pending deeper evidence or trace inspection. |
| `apphealth:Finding` | `class` | `active` | — | Corroborated application health finding emitted to remediation or RCA. |
| `apphealth:AlertGroup` | `class` | `active` | — | Grouped app-health alert bundle exported to infra_rca:Symptom. |
| `apphealth:Corroboration` | `class` | `active` | — | Evidence check requiring >=2 independent signals for findings above Sev3 unless hard failure. |
| `apphealth:BatchJob` | `class` | `active` | — | Scheduled EOD/COB batch stream with SLA cutoff and idempotency flag. |
| `apphealth:monitoredBy` | `object_property` | `active` | — | Links service node to active SLO burn rule. |
| `apphealth:impactedByRelease` | `object_property` | `active` | — | Links observed SLO burn to recent release. |
| `apphealth:hasSLO` | `object_property` | `active` | — | Declares governing SLO for a Service. |
| `apphealth:measuredBy` | `object_property` | `active` | — | Links SLO target to underlying SLI measurement. |
| `apphealth:comprisesStep` | `object_property` | `active` | — | Journey contains ordered JourneySteps. |
| `apphealth:exercisesJourney` | `object_property` | `active` | — | Synthetic probe executes a tagged non-production Journey. |
| `apphealth:correlatedWithRelease` | `object_property` | `active` | — | Associates Finding with recent Release at stated confidence. |
| `apphealth:burnRate` | `data_property` | `active` | — | Ratio of observed error rate to allowable SLO error budget rate. |
| `apphealth:p95LatencyMs` | `data_property` | `active` | — | 95th percentile service response latency in milliseconds. |

## Constraints
| ID | Concept | Kind | Severity | Description |
|---|---|---|---|---|
| `APP-C01` | `SLO` | `requires_evidence` | **block** | Every SLO must declare objective, window_days, and sli_definition; burn-rate windows require an owner. |
| `APP-C02` | `Corroboration` | `dependency` | **block** | Findings above Sev3 require >=2 independent signals unless classified as a hard failure. |
| `APP-C03` | `SyntheticProbe` | `dependency` | **block** | SyntheticProbe must use a designated test identity tagged to be excluded from fraud/monitoring; value-moving probes forbidden unless approved. |
| `APP-C04` | `ReleaseCorrelation` | `requires_evidence` | **block** | Release correlation requires lookback_minutes and confidence; correlation is never presented as proven cause. |
| `APP-C05` | `Finding` | `dependency` | **block** | Metrics below coverage threshold must emit a data-gap Flag; no data is never reported as healthy. |
| `APP-C06` | `FailureClass` | `enum` | **block** | FailureClass must belong to the closed enum (Unknown allowed). |

## Standards Anchors (Verification Status)
| Concept | Standard | Ref ID | Match Type | Verification | Verified By |
|---|---|---|---|---|---|
| `GoldenSignal` | OpenTelemetry | `OTel-HTTP-RPC-SemConv` | `relatedMatch` | **proposed** | — |
| `SLO` | SRE-Workbook | `SLI-SLO-ErrorBudget` | `closeMatch` | **proposed** | — |
| `Service` | ITIL | `ITIL-4-Service` | `relatedMatch` | **proposed** | — |
| `Journey` | ISO8583 | `Card-Auth-Journey` | `relatedMatch` | **proposed** | — |

## Crosswalks
| ID | Source | Target | Relation | Status |
|---|---|---|---|---|
| `CW-APP-REM-FINDING` | `apphealth.runbook_trigger_class` | `orch.runbook_applies_to` | `closeMatch` | **proposed** |
| `CW-INFRA-RCA-SYMPTOM` | `apphealth.alert_group` | `infra_rca.symptom` | `closeMatch` | **proposed** |
| `CW-APP-TO-REMEDIATION-TRIGGER` | `apphealth.runbook_trigger_class` | `remediation.runbook_trigger_class` | `exactMatch` | **proposed** |
