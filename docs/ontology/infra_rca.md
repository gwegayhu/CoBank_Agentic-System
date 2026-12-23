# Ontology: Incident Correlation & RCA Ontology (Infrastructure) (`infra_rca`)

> **Generated artefact** — single source of truth: `server/ontology/library/infra_rca/*.yaml`. Do not edit by hand.

- **Release ID:** `infra_rca@2-f051e8bb`
- **Content Hash:** `f051e8bb01b7c724`
- **Owner:** Head of Infrastructure (Technical: Platform SRE)
- **Agent:** `infra_rca`
- **Concepts:** 74 · **Edges:** 11 · **Constraints:** 8 · **Competency Questions:** 12

## Core Concepts
| Concept | Kind | Status | Enum Group | Definition |
|---|---|---|---|---|
| `infra_rca:TelemetryRecord` | `class` | `active` | — | Normalised OTel/SNMP/flow/syslog record carrying coverage_pct and clock_skew_ms. |
| `infra_rca:CollectorSource` | `class` | `active` | — | Read-only vendor-neutral telemetry collector. Silent collectors emit a data-gap Flag. |
| `infra_rca:DataQuality` | `class` | `active` | — | Telemetry completeness and clock-skew assessment; missing coverage produces partial quality. |
| `infra_rca:Incident` | `class` | `active` | — | Correlated alert group anchored to root-candidate Asset(s), business impact, and recovery lifecycle. |
| `infra_rca:IncidentState` | `class` | `active` | — | Lifecycle state machine for correlated infrastructure incidents. |
| `infra_rca:Detected` | `enum_value` | `active` | `IncidentState` | Initial incident state created when alert groups are merged. |
| `infra_rca:Triaged` | `enum_value` | `active` | `IncidentState` | Root candidates, impact, and severity evaluated; Sev1/2 acknowledged. |
| `infra_rca:Mitigating` | `enum_value` | `active` | `IncidentState` | Approved remediation directives or manual steps are actively executing. |
| `infra_rca:Monitoring` | `enum_value` | `active` | `IncidentState` | Observing golden signals and synthetic checks over N stability windows (mandatory for Sev1/Sev2). |
| `infra_rca:Resolved` | `enum_value` | `active` | `IncidentState` | Recovery criteria satisfied and awaiting final post-incident seed and closure. |
| `infra_rca:Closed` | `enum_value` | `active` | `IncidentState` | Terminal closed state with verified resolution and audit trail. |
| `infra_rca:Severity` | `class` | `active` | — | Rule-derived incident severity level (Sev1 highest through Sev4 lowest). |
| `infra_rca:Sev1` | `enum_value` | `active` | `Severity` | Critical Tier-1 outage or severe customer/value impact requiring IC acknowledgement. |
| `infra_rca:Sev2` | `enum_value` | `active` | `Severity` | Major service degradation requiring IC acknowledgement and mandatory monitoring window. |
| `infra_rca:Sev3` | `enum_value` | `active` | `Severity` | Moderate localized degradation or non-critical asset fault. |
| `infra_rca:Sev4` | `enum_value` | `active` | `Severity` | Low-severity warning or informational operational issue. |
| `infra_rca:AlertGroup` | `class` | `active` | — | Grouped alerts emitted by an infra, app, or DB intelligence domain agent. |
| `infra_rca:Alert` | `class` | `active` | — | Individual raw threshold or anomaly alert emitted from telemetry. |
| `infra_rca:Symptom` | `class` | `active` | — | Observed failing or degraded condition on an asset downstream or at the root. |
| `infra_rca:RootCandidate` | `class` | `active` | — | Deepest failing upstream asset with a verified dependency path to at least one Symptom. |
| `infra_rca:Hypothesis` | `class` | `active` | — | Ranked root-cause explanation supported by >=1 evidence item with alternatives retained. |
| `infra_rca:Evidence` | `class` | `active` | — | Verifiable metric, log excerpt, trace span, or topology link supporting a Hypothesis. |
| `infra_rca:TimelineEntry` | `class` | `active` | — | Timestamped onset, detection, triage, change, or recovery event in an incident timeline. |
| `infra_rca:Asset` | `class` | `active` | — | CMDB-lite asset node tracked in the dependency graph. |
| `infra_rca:Server` | `class` | `active` | — | Physical bare-metal server hosting banking workloads. |
| `infra_rca:VirtualMachine` | `class` | `active` | — | Virtualized compute instance running application or middleware tiers. |
| `infra_rca:Container` | `class` | `active` | — | Containerized microservice workload scheduled on orchestration clusters. |
| `infra_rca:GPUNode` | `class` | `active` | — | GPU compute node supporting AI/analytics inference workloads. |
| `infra_rca:NetworkSwitch` | `class` | `active` | — | Core or access network switch carrying saturation and packet loss telemetry. |
| `infra_rca:Router` | `class` | `active` | — | WAN/branch routing device forwarding traffic across bank circuits. |
| `infra_rca:Firewall` | `class` | `active` | — | Network security enforcement appliance inspected via read-only telemetry. |
| `infra_rca:LoadBalancer` | `class` | `active` | — | L4/L7 traffic distributor fronting API gateways and banking channels. |
| `infra_rca:Link` | `class` | `active` | — | ISP, MPLS, fiber, or inter-DC circuit carrying connectivity telemetry. |
| `infra_rca:Storage` | `class` | `active` | — | SAN, NAS, or block storage volume supporting database and core systems. |
| `infra_rca:DatabaseInstance` | `class` | `active` | — | Database server instance asset linked to application services. |
| `infra_rca:Application` | `class` | `active` | — | Deployed banking application or integration service asset. |
| `infra_rca:Interface` | `class` | `active` | — | External or internal API, MQ, switch, or clearing interface endpoint. |
| `infra_rca:ATM` | `class` | `active` | — | Self-service ATM terminal represented in the dependency graph. |
| `infra_rca:POSTerminal` | `class` | `active` | — | Merchant point-of-sale terminal asset linked to switch/carrier dependencies. |
| `infra_rca:Site` | `class` | `active` | — | Physical branch, regional office, or off-site kiosk location. |
| `infra_rca:DataCentre` | `class` | `active` | — | Primary or DR data centre facility hosting core banking infrastructure. |
| `infra_rca:PowerSystem` | `class` | `active` | — | Grid feed, UPS, PDU, or backup generator supplying a site or data centre. |
| `infra_rca:BusinessService` | `class` | `active` | — | Business-facing banking service with criticality tier, RTO, RPO, and owner. |
| `infra_rca:Dependency` | `class` | `active` | — | Directed CMDB dependency edge between assets and services with confidence and provenance. |
| `infra_rca:runsOn` | `enum_value` | `active` | `DependencyKind` | Workload runs on compute host, VM, or container substrate. |
| `infra_rca:dependsOn` | `enum_value` | `active` | `DependencyKind` | Service or component depends logically on an upstream dependency. |
| `infra_rca:connectedTo` | `enum_value` | `active` | `DependencyKind` | Physical or L2/L3 network adjacency between assets. |
| `infra_rca:hostedAt` | `enum_value` | `active` | `DependencyKind` | Physical placement inside a site or data centre. |
| `infra_rca:replicatesTo` | `enum_value` | `active` | `DependencyKind` | Storage or database replication relationship. |
| `infra_rca:routesVia` | `enum_value` | `active` | `DependencyKind` | Network traffic traversal through a router, firewall, or link. |
| `infra_rca:supports` | `enum_value` | `active` | `DependencyKind` | Technical asset supports a business service. |
| `infra_rca:BlastRadius` | `class` | `active` | — | Set of assets, sites, and channels potentially affected by an incident. |
| `infra_rca:BusinessImpact` | `class` | `active` | — | Measured customer, branch, transaction, and value impact with explicit source and method. |
| `infra_rca:ChangeEvent` | `class` | `active` | — | Deployment, config, or firmware change evaluated within look-back correlation window. |
| `infra_rca:Ticket` | `class` | `active` | — | ITSM incident ticket opened or updated via governed adapter. |
| `infra_rca:RecoveryCriteria` | `class` | `active` | — | Golden-signal and synthetic-check baseline stability required across N windows before resolution. |
| `infra_rca:PostIncidentSeed` | `class` | `active` | — | Post-incident review seed capturing timeline, verified root cause, and lessons. |
| `infra_rca:ActionDirective` | `class` | `active` | — | Reference to a signed runbook directive (R0-R3) requested via remediation.handle_finding. |
| `infra_rca:DirectiveRef` | `class` | `active` | — | Cross-workflow reference linking an incident to a remediation directive ID. |
| `infra_rca:supportsService` | `object_property` | `active` | — | Links infrastructure asset to impacted business service. |
| `infra_rca:rootCandidate` | `object_property` | `active` | — | Deepest failing upstream node collapsing downstream symptoms. |
| `infra_rca:correlatedWithChange` | `object_property` | `active` | — | Recent change matching incident onset window with stated confidence. |
| `infra_rca:groupsAlertGroup` | `object_property` | `active` | — | Incident groups one or more domain AlertGroups. |
| `infra_rca:containsAlert` | `object_property` | `active` | — | AlertGroup contains individual Alert records. |
| `infra_rca:observedOn` | `object_property` | `active` | — | Symptom was observed on a specific CMDB Asset. |
| `infra_rca:isUpstreamOf` | `object_property` | `active` | — | RootCandidate reaches Symptom along a dependency path of length >= 1. |
| `infra_rca:explainsSymptom` | `object_property` | `active` | — | Ranked hypothesis explains observed symptom(s). |
| `infra_rca:supportedByEvidence` | `object_property` | `active` | — | Hypothesis is supported by one or more Evidence items. |
| `infra_rca:impactsService` | `object_property` | `active` | — | Incident impacts one or more BusinessServices. |
| `infra_rca:hasDirective` | `object_property` | `active` | — | Incident references requested remediation directive(s). |
| `infra_rca:onsetAt` | `data_property` | `active` | — | Timestamp when the incident condition began (onsetAt <= detectedAt). |
| `infra_rca:detectedAt` | `data_property` | `active` | — | Timestamp when monitoring first detected the incident. |
| `infra_rca:impactedValue` | `data_property` | `active` | — | Measured monetary transaction value impact with currency and authoritative source. |
| `infra_rca:coveragePct` | `data_property` | `active` | — | Percentage of expected collectors reporting telemetry during the incident window. |

## Constraints
| ID | Concept | Kind | Severity | Description |
|---|---|---|---|---|
| `RCA-C01` | `RootCandidate` | `requires_evidence` | **block** | RootCandidate must declare a dependency_path (>=1 hop) to at least one Symptom asset; otherwise it is only a co-occurring asset. |
| `RCA-C02` | `BusinessImpact` | `dependency` | **block** | BusinessImpact values require an authoritative impact_source and method; unknown impact must never be estimated by the LLM. |
| `RCA-C03` | `Hypothesis` | `cardinality` | **block** | Every Hypothesis must cite at least one Evidence item; alternatives are retained. |
| `RCA-C04` | `IncidentState` | `state_transition` | **block** | Incident lifecycle transitions must follow Detected->Triaged->Mitigating->Monitoring->Resolved->Closed; Sev1/2 cannot skip Monitoring. |
| `RCA-C05` | `Incident` | `range_order` | **block** | onsetAt epoch timestamp must be less than or equal to detectedAt so MTTD is non-negative. |
| `RCA-C06` | `ChangeEvent` | `requires_evidence` | **block** | Change correlation requires an explicit lookback_minutes window and confidence (correlation is not causation). |
| `RCA-C07` | `DataQuality` | `dependency` | **warn** | Telemetry coverage below threshold must be flagged partial so severity is not silently inflated or dismissed. |
| `RCA-C08` | `BusinessImpact` | `negative` | **block** | BusinessImpact narratives must not present LLM-estimated monetary losses as measured facts. |

## Standards Anchors (Verification Status)
| Concept | Standard | Ref ID | Match Type | Verification | Verified By |
|---|---|---|---|---|---|
| `Incident` | ITIL | `ITIL-4-IM` | `closeMatch` | **proposed** | — |
| `ChangeEvent` | ITIL | `ITIL-4-CE` | `closeMatch` | **proposed** | — |
| `TelemetryRecord` | OpenTelemetry | `OTel-Resource-SemConv` | `relatedMatch` | **proposed** | — |
| `BusinessService` | BIAN | `BIAN-IT-System-Operations` | `relatedMatch` | **proposed** | — |

## Crosswalks
| ID | Source | Target | Relation | Status |
|---|---|---|---|---|
| `CW-INFRA-RCA-SYMPTOM` | `apphealth.alert_group` | `infra_rca.symptom` | `closeMatch` | **proposed** |
| `CW-RCA-ORCH-CASE` | `infra_rca.incident_id` | `orch.case_ref` | `closeMatch` | **proposed** |
| `CW-RCA-SERVICE-DEGRADED` | `infra_rca.service_degraded_signal` | `orch.service_degraded_signal` | `relatedMatch` | **proposed** |
