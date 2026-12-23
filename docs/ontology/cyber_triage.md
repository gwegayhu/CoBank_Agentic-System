# Ontology: Threat Detection & Triage Ontology (Restricted SOC — Alert & Recommend Only) (`cyber_triage`)

> **Generated artefact** — single source of truth: `server/ontology/library/cyber_triage/*.yaml`. Do not edit by hand.

- **Release ID:** `cyber_triage@2-e4e35aa5`
- **Content Hash:** `e4e35aa5b39f6ff2`
- **Owner:** CISO / SOC Lead (Technical: Security Engineering)
- **Agent:** `cyber_triage`
- **Concepts:** 55 · **Edges:** 8 · **Constraints:** 8 · **Competency Questions:** 12

## Core Concepts
| Concept | Kind | Status | Enum Group | Definition |
|---|---|---|---|---|
| `cyber_triage:SecurityEvent` | `class` | `active` | — | Restricted security event normalised to OCSF-aligned categories (PROPOSED mapping) and sanitised before enrichment. |
| `cyber_triage:Entity` | `class` | `active` | — | Tracked actor or asset entity subject to risk aggregation and UEBA baselining. |
| `cyber_triage:UserAccount` | `class` | `active` | — | Human identity account monitored for authentication and privilege anomalies. |
| `cyber_triage:ServiceAccount` | `class` | `active` | — | Non-human service or integration credential subject to least-privilege monitoring. |
| `cyber_triage:Host` | `class` | `active` | — | Endpoint or server host referenced in detections and incident cards. |
| `cyber_triage:IPAddress` | `class` | `active` | — | Internal or external network IP address matched against threat intelligence. |
| `cyber_triage:Domain` | `class` | `active` | — | DNS domain name evaluated against phishing/C2 indicators. |
| `cyber_triage:Application` | `class` | `active` | — | Banking application targeted or implicated in security detections. |
| `cyber_triage:DatabaseAccount` | `class` | `active` | — | Database credential monitored for privileged/bulk-read anomalies (13.8). |
| `cyber_triage:DetectionRule` | `class` | `active` | — | Versioned detection-as-code rule carrying owner, tests, reviewDate, and ATT&CK mapping. |
| `cyber_triage:Detection` | `class` | `active` | — | Fired detection instance referencing a DetectionRule, Entity, and supporting evidence. |
| `cyber_triage:EntityBaseline` | `class` | `active` | — | Statistical behavioral baseline for UEBA anomaly evaluation. |
| `cyber_triage:RiskScore` | `class` | `active` | — | Additive entity risk score with explicit time decay half-life and cap. |
| `cyber_triage:SecurityIncident` | `class` | `active` | — | Risk-aggregated restricted incident prepared for human SOC analyst triage; requires >=1 Detection. |
| `cyber_triage:AttackTactic` | `class` | `active` | — | MITRE ATT&CK tactic category loaded from SME-verified table (PROPOSED). |
| `cyber_triage:AttackTechnique` | `class` | `active` | — | MITRE ATT&CK technique loaded from SME-verified table; unknown stays unmapped. |
| `cyber_triage:MitreTechniqueRef` | `class` | `active` | — | PROPOSED MITRE ATT&CK technique anchor requiring SOC lead verification. |
| `cyber_triage:KillChainStage` | `class` | `active` | — | Estimated adversary progression stage inferred strictly from verified detections. |
| `cyber_triage:Indicator` | `class` | `active` | — | Threat intelligence IOC/IOA carrying type, source, TLP sharing label, and reliability. |
| `cyber_triage:ThreatIntelSource` | `class` | `active` | — | Named feed or CERT source providing Indicators with provenance. |
| `cyber_triage:AssetCriticality` | `class` | `active` | — | CMDB criticality tier assigned to affected assets. |
| `cyber_triage:Tier1` | `enum_value` | `active` | `AssetCriticality` | Mission-critical core banking, switch, or payment tier. |
| `cyber_triage:Tier2` | `enum_value` | `active` | `AssetCriticality` | High-importance channel or enterprise support tier. |
| `cyber_triage:Tier3` | `enum_value` | `active` | `AssetCriticality` | Standard internal operational tier. |
| `cyber_triage:Tier4` | `enum_value` | `active` | `AssetCriticality` | Low-criticality lab, sandbox, or utility tier. |
| `cyber_triage:Confidence` | `class` | `active` | — | Strength of supporting detection evidence (distinct from Severity impact). |
| `cyber_triage:Severity` | `class` | `active` | — | Potential business and security impact rating derived transparently from formula. |
| `cyber_triage:AnalystDecision` | `class` | `active` | — | Mandatory human SOC analyst disposition required to close high/critical incidents. |
| `cyber_triage:TruePositive` | `enum_value` | `active` | `AnalystDecision` | Confirmed malicious or unauthorized activity. |
| `cyber_triage:FalsePositive` | `enum_value` | `active` | `AnalystDecision` | Benign alert mistakenly matching detection logic; feeds rule tuning. |
| `cyber_triage:BenignTruePositive` | `enum_value` | `active` | `AnalystDecision` | Rule fired accurately on authorized admin/testing activity. |
| `cyber_triage:NeedsMoreInformation` | `enum_value` | `active` | `AnalystDecision` | Held open pending additional evidence or identity owner confirmation. |
| `cyber_triage:Escalated` | `enum_value` | `active` | `AnalystDecision` | Escalated to Incident Commander, CISO, or out-of-band crisis team. |
| `cyber_triage:ContainmentOption` | `class` | `active` | — | Analyst-only containment option menu entry; executionMode MUST equal analystManual (P-SEC-01). |
| `cyber_triage:BlockIndicator` | `individual` | `active` | — | Manual option to block an indicator on perimeter controls (analystManual). |
| `cyber_triage:IsolateHost` | `individual` | `active` | — | Manual option to isolate an endpoint/host via EDR (analystManual). |
| `cyber_triage:DisableAccount` | `individual` | `active` | — | Manual option to disable a compromised account in IAM (analystManual). |
| `cyber_triage:RevokeSession` | `individual` | `active` | — | Manual option to revoke active identity sessions/tokens (analystManual). |
| `cyber_triage:RotateCredential` | `individual` | `active` | — | Manual option to rotate exposed secrets or service keys (analystManual). |
| `cyber_triage:RestrictNetworkSegment` | `individual` | `active` | — | Manual option to apply VLAN/ACL containment (analystManual). |
| `cyber_triage:ManualContainmentAdvice` | `class` | `active` | — | Advisory containment command preview with blast radius and rollback. Never auto-executed (P-SEC-01). |
| `cyber_triage:EvidencePreservationItem` | `class` | `active` | — | Chain-of-custody artifact preserved for forensic review and regulatory reporting. |
| `cyber_triage:ResponseSLA` | `class` | `active` | — | Configured time-to-acknowledge and time-to-contain SLA targets by severity. |
| `cyber_triage:RedactionRecord` | `class` | `active` | — | Immutable proof that secrets and PII were redacted before any LLM summary step. |
| `cyber_triage:PageEvent` | `class` | `active` | — | Out-of-band notification (e.g., SMS/voice) dispatched for critical SOC alerts. |
| `cyber_triage:mappedToTechnique` | `object_property` | `active` | — | Links incident to PROPOSED ATT&CK technique mapping. |
| `cyber_triage:advisesManualAction` | `object_property` | `active` | — | Attaches analyst-executed containment option with rollback steps. |
| `cyber_triage:firedBy` | `object_property` | `active` | — | Links fired Detection to versioned DetectionRule. |
| `cyber_triage:aboutEntity` | `object_property` | `active` | — | Target Entity implicated in the Detection. |
| `cyber_triage:mapsToAttackTechnique` | `object_property` | `active` | — | Maps Detection to verified ATT&CK technique (or unmapped). |
| `cyber_triage:aggregatesDetection` | `object_property` | `active` | — | SecurityIncident aggregates >=1 Detection with evidence. |
| `cyber_triage:hasContainmentOption` | `object_property` | `active` | — | Presents analystManual containment menu option. |
| `cyber_triage:decidedBy` | `object_property` | `active` | — | Records human SOC analyst decision before closure. |
| `cyber_triage:riskValue` | `data_property` | `active` | — | Decayed, capped entity risk value. |
| `cyber_triage:ackSeconds` | `data_property` | `active` | — | Elapsed seconds from notification to SOC analyst acknowledgement. |

## Constraints
| ID | Concept | Kind | Severity | Description |
|---|---|---|---|---|
| `CYB-C01` | `ContainmentOption` | `dependency` | **block** | P-SEC-01 HARD BLOCK — ContainmentOption.executionMode must equal analystManual; any other value is rejected. |
| `CYB-C02` | `SecurityIncident` | `cardinality` | **block** | Every SecurityIncident must aggregate >=1 Detection with evidence; no incident from LLM text alone. |
| `CYB-C03` | `DetectionRule` | `requires_evidence` | **block** | Every DetectionRule must declare tests, owner, and reviewDate; stale rules excluded from high-severity paths. |
| `CYB-C04` | `SecurityIncident` | `dependency` | **block** | High and critical incidents cannot be auto-closed; closure requires an explicit AnalystDecision. |
| `CYB-C05` | `RedactionRecord` | `dependency` | **block** | Raw security events with secrets or PII may not enter prompts unredacted; a RedactionRecord is mandatory. |
| `CYB-C06` | `SecurityIncident` | `dependency` | **block** | P-DATA-01 — Classification of all cyber_triage/threat records must remain restricted. |
| `CYB-C07` | `Indicator` | `dependency` | **block** | Indicator sharing obeys TLP; external sharing requires explicit human approval. |
| `CYB-C08` | `ManualContainmentAdvice` | `negative` | **block** | P-SEC-01 — Containment advice payloads must never embed auto-execute flags or bypass markers. |

## Standards Anchors (Verification Status)
| Concept | Standard | Ref ID | Match Type | Verification | Verified By |
|---|---|---|---|---|---|
| `AttackTechnique` | MITRE-ATTACK | `Enterprise-Matrix-PROPOSED` | `closeMatch` | **proposed** | — |
| `SecurityEvent` | OCSF | `OCSF-v1.1-SecurityFinding` | `closeMatch` | **proposed** | — |
| `DetectionRule` | Sigma | `Sigma-Rule-Format` | `relatedMatch` | **proposed** | — |
| `Indicator` | STIX-TAXII | `STIX-2.1-Indicator` | `relatedMatch` | **proposed** | — |
| `SecurityIncident` | NIST-CSF | `NIST-CSF-DE-RS` | `relatedMatch` | **proposed** | — |
| `ContainmentOption` | ISO27001 | `ISO27001-A.5.24-28` | `relatedMatch` | **proposed** | — |

## Crosswalks
| ID | Source | Target | Relation | Status |
|---|---|---|---|---|
| `CW-CYBER-SCAM-CRED-ATTACK` | `cyber_triage.credential_attack_summary` | `scamintake.cyber_credential_signal` | `relatedMatch` | **proposed** |
