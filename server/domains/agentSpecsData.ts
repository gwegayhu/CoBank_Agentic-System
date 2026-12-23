export type AgentPart = 'A_infra' | 'B_cyber' | 'C_appdb';
export type AgentClassification = 'confidential' | 'restricted';

export interface AgentSpecRecord {
  code: string;
  agent_id: string;
  name: string;
  part: AgentPart;
  pilot: boolean;
  classification: AgentClassification;
  recommend_only: boolean;
  autonomy: string;
  mission: string;
  triggers: string[];
  inputs: string[];
  algorithms: string[];
  directives: string[];
  escalation: string;
  failure_modes: string[];
  metrics: string[];
  policy_tags: string[];
}

export const AGENT_SPECS_CATALOG: AgentSpecRecord[] = [
  // PART A: INFRASTRUCTURE INTELLIGENCE (12.1 - 12.8)
  {
    code: '12.1', agent_id: 'agent-dc-capacity', name: 'Data Centre Health & Capacity Agent',
    part: 'A_infra', pilot: false, classification: 'confidential', recommend_only: false, autonomy: 'L1; R0/R1 per grants',
    mission: 'Keep servers, storage, GPUs and facilities healthy and predict saturation before it hurts services.',
    triggers: ['metric stream windows', 'hourly capacity schedule', 'change.high_risk', 'user request'],
    inputs: ['CPU/mem/swap/disk/IO', 'Redfish/IPMI sensors (temp/fans/PSU/ECC/SMART)', 'GPU util/mem/temp/power/ECC/XID/throttling', 'Power/cooling feeds', 'CMDB'],
    algorithms: ['STL/EWMA + robust MAD', 'change-point detection', 'linear/ETS trend (p10/p50/p90)', 'isolation forest', 'survival model on HW errors'],
    directives: ['R0 diagnostics (top procs, disk usage)', 'R1 log rotation / stateless scale-out', 'R2 VM migration / node drain', 'R3 hardware replacement guidance'],
    escalation: 'Failing HW on tier-1 service; exhaustion < CONFIG days; thermal limits.',
    failure_modes: ['maintenance misread as anomaly', 'counter resets', 'double-counted VM vs host', 'sensor outage', 'batch peak as leak'],
    metrics: ['time-to-exhaustion MAPE', 'pre-failure lead time', 'false-alert rate', 'capacity breaches avoided'],
    policy_tags: ['P-TEL-01', 'P-RB-01', 'P-RB-02'],
  },
  {
    code: '12.2', agent_id: 'agent-network-intel', name: 'Network & Connectivity Intelligence Agent',
    part: 'A_infra', pilot: false, classification: 'confidential', recommend_only: false, autonomy: 'L1; R0 automation',
    mission: 'Detect and explain failures across data-centre fabric, WAN, branch links and partner interfaces.',
    triggers: ['SNMP/streaming telemetry', 'NetFlow/IPFIX/sFlow', 'latency/loss probes', 'ISP SLA checks'],
    inputs: ['Interface status/errors/discards', 'Flow records', 'Syslog link/routing', 'BGP/OSPF state', 'ISP metadata/SLAs', 'CMDB + LLDP/CDP topology'],
    algorithms: ['baseline + control limits', 'flap state-change rate', 'graph-based fault localisation', 'utilisation forecasting'],
    directives: ['R0 traceroute / counters / optics', 'R1 clear counters (non-forwarding)', 'R2 backup link failover / QoS (maker-checker)', 'R3 core manual'],
    escalation: 'Tier-1 link down; sustained loss on payment path; ISP SLA breach.',
    failure_modes: ['SNMP gaps as link loss', 'counter wrap', 'asymmetric routing', 'ISP maintenance'],
    metrics: ['top-1 localisation accuracy', 'alert reduction ratio', 'time to isolate', 'SLA evidence completeness'],
    policy_tags: ['P-TEL-01', 'P-RB-02', 'P-RB-03'],
  },
  {
    code: '12.3', agent_id: 'agent-branch-edge', name: 'Branch & Edge Site Agent',
    part: 'A_infra', pilot: false, classification: 'confidential', recommend_only: false, autonomy: 'L1; R0 + guided checklists',
    mission: 'Distinguish power, link, device failures and telemetry gaps at branches and remote sites.',
    triggers: ['router/link transitions', 'UPS/generator SNMP', 'recurring outage sweep'],
    inputs: ['Link/router state', 'UPS/generator battery & mains', 'Site devices (ATM/POS hub/servers)', 'Tickets & field availability'],
    algorithms: ['6-state site machine', 'outage schedule inference', 'failover traffic verification'],
    directives: ['R0 diagnostics', 'ticket creation', 'guided on-site checklists', 'UPS battery replacement proposals'],
    escalation: 'Repeated power loss impacting high-value branches; failed cellular failover.',
    failure_modes: ['telemetry gap misread as power_lost (MUST be unknown)', 'partial site visibility'],
    metrics: ['state-classification accuracy', 'site MTTR', 'repeated-outage detection'],
    policy_tags: ['P-TEL-01', 'P-RB-01'],
  },
  {
    code: '12.4', agent_id: 'agent-atm-fleet', name: 'ATM Fleet Intelligence Agent',
    part: 'A_infra', pilot: true, classification: 'confidential', recommend_only: false, autonomy: 'L1; R0/R1 per grants',
    mission: 'Track ATM failures end-to-end, separate power vs network vs HW vs cash-out, predict faults, surface tamper signals.',
    triggers: ['ATM TMS events', 'switch connectivity', 'cash-level schedule'],
    inputs: ['Device status/error codes', 'Host/switch state', 'Cassette cash levels', 'Tamper/peripheral events'],
    algorithms: ['vendor-code canonical mapping', 'predictive failure scoring', 'MTBF/MTTR clustering', 'cash-out forecasting'],
    directives: ['R0 status poll', 'R1 approved non-cash remote restart', 'Dispatch proposals (P-ATM-01)', 'Tamper signals → cyber/fraud (recommend-only)'],
    escalation: 'Regional availability breach; cash-out < 6h; tamper indicators.',
    failure_modes: ['unmapped vendor codes', 'power loss counted as HW fault', 'missing heartbeat during switchover'],
    metrics: ['availability %', 'unmapped-code rate (<2%)', 'first-time-fix %', 'MTTR'],
    policy_tags: ['P-ATM-01', 'P-SEC-01'],
  },
  {
    code: '12.5', agent_id: 'agent-pos-fleet', name: 'POS Terminal Fleet Intelligence Agent',
    part: 'A_infra', pilot: false, classification: 'confidential', recommend_only: false, autonomy: 'L1; R1 allow-listed refresh',
    mission: 'Track POS terminal acceptance failures, connectivity clusters, geo-drift and firmware/certificate hygiene.',
    triggers: ['terminal heartbeat windows', 'acquirer decline spikes', 'cert expiry sweep'],
    inputs: ['TMS heartbeats', 'Acquirer/switch response codes', 'Signal quality', 'Firmware/cert metadata', 'Merchant mapping'],
    algorithms: ['6-state terminal machine', 'spatial/carrier clustering', 'decline taxonomy mapping', 'geo-drift anomaly'],
    directives: ['Replacement/repair batches', 'Field visits', 'Remote refresh (R1 allow-listed only)', 'Fraud flag for relocation (never accuse)'],
    escalation: 'Merchant cluster offline; high-value merchant decline spike; expiring fleet certs.',
    failure_modes: ['unmapped vendor codes', 'merchant powered off at close', 'carrier gap misread as terminal fault'],
    metrics: ['terminal-state accuracy', 'cluster detection', 'replacement lead time', 'unmapped-code rate'],
    policy_tags: ['P-ATM-01', 'P-TEL-01'],
  },
  {
    code: '12.6', agent_id: 'agent-infra-rca', name: 'Incident Correlation & Root-Cause Agent',
    part: 'A_infra', pilot: true, classification: 'confidential', recommend_only: false, autonomy: 'L1; routes directives',
    mission: 'Turn alert storms into one incident with probable root cause, blast radius and business impact.',
    triggers: ['AlertGroup from any domain', 'change.high_risk', 'service.degraded'],
    inputs: ['Alert streams', 'CMDB topology', 'Change events', 'Payment/Transaction impact signals'],
    algorithms: ['topology-aware RCA', 'temporal change correlation', 'alarm-storm collapsing'],
    directives: ['Open incidents/tickets', 'Select signed runbooks', 'Maintain incident timeline', 'Post-incident learning'],
    escalation: 'Multi-signal tier-0/1 incident; SLA burn > 50%.',
    failure_modes: ['incomplete CMDB edges', 'symptom mistaken for root', 'change correlation without causation'],
    metrics: ['alarm collapse ratio', 'root-cause top-1 accuracy', 'MTTD/MTTR'],
    policy_tags: ['P-TEL-01', 'P-RB-01'],
  },
  {
    code: '12.7', agent_id: 'agent-resilience-dr', name: 'Resilience & DR Readiness Agent',
    part: 'A_infra', pilot: false, classification: 'confidential', recommend_only: false, autonomy: 'L1; R0 verification',
    mission: 'Prove the bank can recover via backup restore proof, replication lag tracking, and DR test evidence.',
    triggers: ['daily DR readiness check', 'backup completion', 'RPO lag breach'],
    inputs: ['Backup job age/status', 'Restore test outcomes', 'Replication lag', 'DR site health', 'RTO/RPO targets'],
    algorithms: ['recoverability state (proven|at_risk|unproven|failed)', 'RTO feasibility projection'],
    directives: ['R0 verification', 'Guided restore-test checklists', 'R2/R3 manual failover drills'],
    escalation: 'Tier-1 service unproven/failed; RPO breached beyond policy.',
    failure_modes: ['backup succeeded without restore evidence', 'hidden shared dependencies'],
    metrics: ['coverage completeness', 'RPO early warning', 'unproven-service count'],
    policy_tags: ['P-DB-01', 'P-RB-02'],
  },
  {
    code: '12.8', agent_id: 'agent-asset-drift', name: 'Asset Lifecycle & Configuration Drift Agent',
    part: 'A_infra', pilot: false, classification: 'confidential', recommend_only: false, autonomy: 'L1; R1 reminders only',
    mission: 'Keep the estate inventoried, patched, within EOL/EOS, and aligned with golden configs.',
    triggers: ['weekly drift scan', 'CMDB reconciliation', 'certificate expiry window'],
    inputs: ['CMDB vs live telemetry', 'EOL/EOS dates', 'Firmware/OS baselines', 'Golden config hashes', 'Cert inventory'],
    algorithms: ['hash drift comparison', 'expiry lead-time forecasting', 'shadow-asset detection'],
    directives: ['Guided remediation', 'R1 certificate renewal reminders', 'R2 config alignment via CAB'],
    escalation: 'Unregistered tier-1 sender; cert expiry <= 14d; EOL exposed asset.',
    failure_modes: ['stale CMDB', 'shadow IT', 'false drift from emergency change'],
    metrics: ['CMDB accuracy', 'drift precision', 'expiry prevention'],
    policy_tags: ['P-TEL-01', 'P-RB-02'],
  },

  // PART B: CYBER DEFENCE (12.9 - 12.15, RESTRICTED, RECOMMEND-ONLY, P-SEC-01)
  {
    code: '12.9', agent_id: 'agent-cyber-triage', name: 'Threat Detection & Triage Agent',
    part: 'B_cyber', pilot: true, classification: 'restricted', recommend_only: true, autonomy: 'L1 Recommend-Only (P-SEC-01)',
    mission: 'Detect suspicious activity across identity, endpoint, network, app and DB telemetry; deliver enriched SOC incidents.',
    triggers: ['OCSF security streams', 'UEBA baseline deviations', 'detection rule hits'],
    inputs: ['OCSF logs', 'Identity/EDR/WAF/DB audit', 'Asset criticality', 'Threat-intel enrichment'],
    algorithms: ['risk-based aggregation', 'kill-chain stage estimation', 'deduplication & confidence scoring'],
    directives: ['Analyst action menus ONLY (no containment execution)'],
    escalation: 'Entity risk >= 75; tier-1 asset implicated; response SLA breach.',
    failure_modes: ['alert fatigue', 'missing log source blind spots', 'log-injection payloads'],
    metrics: ['precision on planted attacks', 'TTAck/TTContain (shadow)', 'coverage %'],
    policy_tags: ['P-SEC-01', 'P-DATA-01', 'P-TEL-01'],
  },
  {
    code: '12.10', agent_id: 'agent-threat-intel', name: 'Threat Intelligence Agent',
    part: 'B_cyber', pilot: false, classification: 'restricted', recommend_only: true, autonomy: 'L1 Recommend-Only (P-SEC-01)',
    mission: 'Bring relevant external/internal IOCs and advisories with TLP handling and quality scoring.',
    triggers: ['approved feed poll', 'new sector advisory', 'daily brief schedule'],
    inputs: ['TLP-tagged IOC feeds', 'Sector advisories', 'Internal telemetry matches'],
    algorithms: ['IOC normalisation/aging', 'reliability & FP quality scoring', 'ATT&CK relevance tagging'],
    directives: ['Daily brief & pivot queries; ZERO auto-blocking (analyst action only)'],
    escalation: 'High-confidence IOC match on exposed tier-1 asset.',
    failure_modes: ['stale/low-quality IOCs', 'shared CDN IP false matches', 'feed poisoning'],
    metrics: ['IOC match precision', 'advisory-to-check latency', 'feed quality score'],
    policy_tags: ['P-SEC-01', 'P-DATA-01'],
  },
  {
    code: '12.11', agent_id: 'agent-identity-threat', name: 'Identity & Privileged Activity Threat Agent',
    part: 'B_cyber', pilot: false, classification: 'restricted', recommend_only: true, autonomy: 'L1 Recommend-Only (P-SEC-01)',
    mission: 'Detect account compromise and privilege misuse across staff, admin, service and vendor accounts.',
    triggers: ['SSO/PAM/VPN auth events', 'HR leaver events', 'role grant outside window'],
    inputs: ['Directory/VPN/SSO/PAM logs', 'MFA telemetry', 'Role changes', 'HR JML metadata'],
    algorithms: ['per-identity baseline', 'impossible travel', 'MFA fatigue / spray clustering'],
    directives: ['Analyst review/reset suggestions ONLY; emits restricted cyber.credential_attack bridge'],
    escalation: 'Privileged grant without change; post-termination access; MFA fatigue.',
    failure_modes: ['shift workers/travel', 'shared admin accounts', 'VPN egress changes'],
    metrics: ['precision on planted compromises', 'FP rate by role', 'time to triage'],
    policy_tags: ['P-SEC-01', 'P-DATA-01'],
  },
  {
    code: '12.12', agent_id: 'agent-network-attack', name: 'Network Attack Guard Agent',
    part: 'B_cyber', pilot: false, classification: 'restricted', recommend_only: true, autonomy: 'L1 Recommend-Only (P-SEC-01)',
    mission: 'Detect DDoS, scanning, C2 beaconing, DNS tunnelling and exfiltration with flash-crowd discrimination.',
    triggers: ['flow surges', 'DNS entropy spike', 'WAF/IDS burst'],
    inputs: ['NetFlow/IPFIX', 'Firewall/WAF/IDS', 'DNS & proxy logs', 'Business calendar'],
    algorithms: ['DDoS vs flash-crowd classifier', 'beacon periodicity', 'DNS entropy', 'east-west anomaly'],
    directives: ['Recommendation menus (upstream scrub, rate-limit, ACL drafts) as analyst actions'],
    escalation: 'Volumetric surge on payment/digital edge; unusual egress to rare ASN.',
    failure_modes: ['campaign traffic as DDoS', 'backup/replication spikes', 'encrypted traffic blind spot'],
    metrics: ['recall on planted attacks', 'DDoS vs flash-crowd accuracy', 'time to detect'],
    policy_tags: ['P-SEC-01', 'P-DATA-01'],
  },
  {
    code: '12.13', agent_id: 'agent-vuln-exposure', name: 'Vulnerability & Exposure Agent',
    part: 'B_cyber', pilot: false, classification: 'restricted', recommend_only: true, autonomy: 'L1 Recommend-Only (P-SEC-01)',
    mission: 'Prioritise vulnerabilities by transparent risk (CVSS, exploit likelihood, exposure, business criticality).',
    triggers: ['scanner import', 'new KEV advisory (PROPOSED)', 'patch SLA sweep'],
    inputs: ['Scanner findings', 'SBOM/software inventory', 'CMDB exposure/tier', 'Exploit feeds (PROPOSED)'],
    algorithms: ['transparent weighted priority formula', 'patch SLA aging', 'rescan closure verify'],
    directives: ['Remediation sequence via CAB change process (never security containment auto)'],
    escalation: 'Exposed tier-1 critical CVE past SLA.',
    failure_modes: ['banner-match FP', 'unscanned assets', 'unknown criticality'],
    metrics: ['TTR by tier', 'priority-score validity', 'scan coverage %'],
    policy_tags: ['P-SEC-01', 'P-DATA-01', 'P-RB-02'],
  },
  {
    code: '12.14', agent_id: 'agent-ir-advisor', name: 'Incident Response Advisor Agent',
    part: 'B_cyber', pilot: false, classification: 'restricted', recommend_only: true, autonomy: 'L1 Only (No Automation)',
    mission: 'Accelerate SOC triage with timelines, containment option menus, evidence checklists and draft comms.',
    triggers: ['suspected SOC incident', 'analyst copilot request'],
    inputs: ['Incident evidence graph', 'Playbooks', 'Regulatory obligation templates (PROPOSED)'],
    algorithms: ['scope/timeline assembly', 'multi-hypothesis evidence balancing', 'SLA countdown'],
    directives: ['Evidence-preservation checklist', 'Stakeholder notification DRAFTS', 'Manual option menus'],
    escalation: 'High-impact containment needing executive approval; regulatory clock active.',
    failure_modes: ['anchoring on first hypothesis', 'incomplete scope', 'outdated playbook'],
    metrics: ['shadow time-to-contain', 'playbook completeness', 'advice-followed rate'],
    policy_tags: ['P-SEC-01', 'P-DATA-01'],
  },
  {
    code: '12.15', agent_id: 'agent-sec-posture', name: 'Security Posture & Assurance Agent',
    part: 'B_cyber', pilot: false, classification: 'restricted', recommend_only: true, autonomy: 'L1 Recommend-Only',
    mission: 'Continuously test control health against PROPOSED ISO 27001/NIST CSF/PCI DSS/NBE frameworks.',
    triggers: ['daily control tests', 'exception expiry check', 'audit pack request'],
    inputs: ['MFA coverage', 'Patch SLA', 'Log-source coverage', 'Backup immutability', 'Risk acceptances'],
    algorithms: ['continuous control assertions', 'exception aging', 'evidence completeness scoring'],
    directives: ['Audit evidence bundles & gap remediation tickets (compliance-verified)'],
    escalation: 'Control failure on card/PCI zone; expired risk acceptance.',
    failure_modes: ['mis-mapped requirement', 'evidence gap', 'stale exception'],
    metrics: ['control-test accuracy', 'evidence completeness', 'overdue exceptions'],
    policy_tags: ['P-SEC-01', 'P-DATA-01'],
  },

  // PART C: APP & DATABASE INTELLIGENCE (13.1 - 13.10)
  {
    code: '13.1', agent_id: 'agent-app-health', name: 'Application Health & Performance Agent',
    part: 'C_appdb', pilot: true, classification: 'confidential', recommend_only: false, autonomy: 'L1; R0/R1 per grants',
    mission: 'Detect application degradation across core, digital, USSD and gateways using golden signals and SLOs.',
    triggers: ['OTel metric windows', 'SLO burn thresholds', 'release deployed'],
    inputs: ['Error rate/latency/throughput/saturation', 'Distributed traces', 'Release feed', 'Service graph'],
    algorithms: ['multi-window SLO burn-rate', 'trace dependency attribution', 'release regression delta'],
    directives: ['R0 diagnostic capture', 'R1 stateless restart/scale-out', 'Rollback recommendation (R2)'],
    escalation: 'Fast burn >= 6x on tier-0/1 service; budget exhaustion < 24h.',
    failure_modes: ['noisy trace sampling', 'shared dependency blame', 'canary bias'],
    metrics: ['SLO attainment', 'burn alert precision', 'MTTR'],
    policy_tags: ['P-TEL-01', 'P-RB-01', 'P-RB-03'],
  },
  {
    code: '13.2', agent_id: 'agent-synthetic-journey', name: 'Journey & Synthetic Monitoring Agent',
    part: 'C_appdb', pilot: false, classification: 'confidential', recommend_only: false, autonomy: 'L1; R0 diagnostics',
    mission: 'Detect customer-facing failures before real users using tagged, test-identity synthetic probes.',
    triggers: ['scheduled multi-vantage probes', 'step latency anomaly'],
    inputs: ['Synthetic probe runs (DC/Public/Branch)', 'Dedicated test identities', 'Trace spans'],
    algorithms: ['step-level failure classification', 'real-user correlation', 'journey SLO tracking'],
    directives: ['R0 diagnostics', 'Incident opening before customer alarms (fraud-ignore tagged)'],
    escalation: 'Critical journey failing across >= 2 vantage points.',
    failure_modes: ['probe credential expiry', 'vantage network issue', 'metric pollution'],
    metrics: ['detection lead time vs RUM', 'probe false-failure rate', 'journey SLO accuracy'],
    policy_tags: ['P-TEL-01'],
  },
  {
    code: '13.3', agent_id: 'agent-integration-iface', name: 'Integration & Interface Monitoring Agent',
    part: 'C_appdb', pilot: false, classification: 'confidential', recommend_only: false, autonomy: 'L1; R1 idempotent DLQ',
    mission: 'Monitor APIs, ESB/queues, file transfers, switch links and partner interfaces end-to-end.',
    triggers: ['queue depth/lag spike', 'DLQ non-zero', 'file late/schema mismatch', 'cert expiry'],
    inputs: ['API/ESB/MQ metrics', 'DLQ counts', 'File arrival/schema', 'Cert/key expiry metadata'],
    algorithms: ['queue drain-time forecast', 'schema drift check', 'error class breakdown'],
    directives: ['R0 diagnostics', 'R1 idempotent DLQ reprocess (bounded)', 'Partner ticket draft'],
    escalation: 'Payment queue drain > 30m; auth error surge; missing scheme file.',
    failure_modes: ['non-idempotent reprocess duplicates', 'partner outage blamed on bank'],
    metrics: ['backlog lead time', 'stuck-message MTTR', 'duplicate incidents (target 0)'],
    policy_tags: ['P-RB-01', 'P-TEL-01'],
  },
  {
    code: '13.4', agent_id: 'agent-batch-eod', name: 'Batch & End-of-Day Job Agent',
    part: 'C_appdb', pilot: false, classification: 'confidential', recommend_only: false, autonomy: 'L1; R1 idempotent rerun',
    mission: 'Ensure EOD/COB, interest, statements, scheme files and regulatory batches finish inside SLA windows.',
    triggers: ['batch step delayed', 'upstream file late', 'critical path overrun predicted'],
    inputs: ['Job dependency DAG', 'Historical durations', 'DB lock waits', 'Upstream file arrival'],
    algorithms: ['critical-path simulation', 'overrun probability', 'idempotency gate'],
    directives: ['R1 safe idempotent step rerun', 'R2 non-critical reorder', 'Emit batch.sla.at_risk to Treasury/Recon'],
    escalation: 'EOD finish predicted past cutoff; non-idempotent failure.',
    failure_modes: ['non-idempotent rerun', 'month-end spike', 'missing DAG edge'],
    metrics: ['overrun prediction lead time', 'critical-path accuracy', 'recovery time'],
    policy_tags: ['P-RB-01', 'P-RB-02'],
  },
  {
    code: '13.5', agent_id: 'agent-db-health', name: 'Database Health & Performance Agent',
    part: 'C_appdb', pilot: true, classification: 'confidential', recommend_only: false, autonomy: 'L1; R0 read-only (P-DB-01)',
    mission: 'Monitor DB waits, lock chains, slow query digests, replication lag, backups and tablespace exhaustion.',
    triggers: ['DB read-only stats poll', 'lock waiters > threshold', 'tablespace forecast'],
    inputs: ['Read-only system stats (Oracle/PG/SQL Server/MySQL)', 'Normalised SQL digests', 'Backup/RPO status'],
    algorithms: ['wait-event classification', 'lock-chain root detection', 'plan-regression delta', 'tablespace ETS'],
    directives: ['R0 diagnostic capture only (no DDL/DML/grants per P-DB-01)', 'DBA decides kill/resize'],
    escalation: 'RPO lag breach; blocking chain > 120s; tablespace < 10d.',
    failure_modes: ['raw customer SQL values leaked', 'heavy diagnostics on primary', 'transient batch lock'],
    metrics: ['lag early warning', 'lock root accuracy', 'query regression lead time'],
    policy_tags: ['P-DB-01', 'P-RB-01'],
  },
  {
    code: '13.6', agent_id: 'agent-data-integrity', name: 'Data Integrity & Freshness Agent',
    part: 'C_appdb', pilot: false, classification: 'confidential', recommend_only: false, autonomy: 'L1; read-only allow-listed',
    mission: 'Detect silent data corruption, control-total divergences, orphan rows, ETL staleness and schema drift.',
    triggers: ['scheduled off-peak checks', 'ETL completion', 'schema change event'],
    inputs: ['Allow-listed read-only control totals', 'Core vs channel vs warehouse counts', 'Lineage'],
    algorithms: ['control-total reconciliation', 'row-count/null-rate anomaly', 'replication divergence sampling'],
    directives: ['Freeze dependent report recommendation', 'Hand off divergence to Reconciliation'],
    escalation: 'Control-total mismatch > ETB tolerance; orphan records in core ledger.',
    failure_modes: ['checks overloading production', 'false alarm mid-batch'],
    metrics: ['planted-corruption recall', 'false-alarm rate', 'prod query overhead'],
    policy_tags: ['P-DB-01'],
  },
  {
    code: '13.7', agent_id: 'agent-release-change', name: 'Release & Change Intelligence Agent',
    part: 'C_appdb', pilot: false, classification: 'confidential', recommend_only: false, autonomy: 'L1; advises CAB',
    mission: 'Risk-score changes, detect freeze violations, run post-change regression watch and catch untracked changes.',
    triggers: ['change submitted', 'deployment executed', 'config drift alert'],
    inputs: ['Change calendar', 'Service graph blast radius', 'Historical CFR', 'Post-change golden signals'],
    algorithms: ['change risk scoring', 'before/after regression watch', 'freeze collision detection'],
    directives: ['Emit change.high_risk', 'Reschedule / rollback rehearsal recommendations'],
    escalation: 'High-risk change near EOD/peak/freeze; regression detected post-deploy.',
    failure_modes: ['missing change tickets', 'emergency changes', 'correlation vs causation'],
    metrics: ['CFR trend', 'high-risk recall', 'regression lead time', 'untracked change detection'],
    policy_tags: ['P-RB-03', 'P-RB-02'],
  },
  {
    code: '13.8', agent_id: 'agent-db-app-sec', name: 'DB Activity & Application Security Agent',
    part: 'C_appdb', pilot: false, classification: 'restricted', recommend_only: true, autonomy: 'L1 Recommend-Only (P-SEC-01)',
    mission: 'Detect bulk exports, sensitive table access outside role, interactive service accounts and SQLi probes.',
    triggers: ['DB audit metadata stream', 'app probe error spike'],
    inputs: ['Masked DB audit metadata (who/when/where/object)', 'Role baselines', 'App WAF/error signals'],
    algorithms: ['privileged access baseline', 'bulk-export anomaly', 'SQLi probe signature'],
    directives: ['Analyst verification prompts ONLY (never copy raw row contents into prompts)'],
    escalation: 'Sensitive table bulk read outside role; schema change outside CAB window.',
    failure_modes: ['raw data copied to prompts', 'legitimate month-end extracts'],
    metrics: ['precision on planted misuse', 'FP rate', 'time to triage'],
    policy_tags: ['P-SEC-01', 'P-DATA-01', 'P-DB-01'],
  },
  {
    code: '13.9', agent_id: 'agent-remediation-runbook', name: 'Remediation & Runbook Agent',
    part: 'C_appdb', pilot: true, classification: 'confidential', recommend_only: false, autonomy: 'L1; R0/R1 grant-gated',
    mission: 'Convert findings into safe, verifiable signed action directives; guided by default, security manual-only.',
    triggers: ['Finding/Incident from any pilot', 'directive retry/verify'],
    inputs: ['Signed Runbook Library', 'Automation Grants', 'Change Freeze', 'Policy Engine'],
    algorithms: ['runbook trigger matching', 'policy check (P-SEC-01, P-RB-*)', 'outcome verification'],
    directives: ['Manual/assisted checklist', 'R2 maker-checker', 'R0/R1 Execution Service request'],
    escalation: 'Denied policy check; verification failure; missing runbook suggested to author.',
    failure_modes: ['unsigned/expired runbook', 'wrong blast radius', 'auto security attempt'],
    metrics: ['selection accuracy', 'automation success/rollback rate', 'missing-runbook rate'],
    policy_tags: ['P-SEC-01', 'P-RB-01', 'P-RB-02', 'P-RB-03', 'P-RB-04'],
  },
  {
    code: '13.10', agent_id: 'agent-reliability-reporting', name: 'Reliability Reporting & Problem Management Agent',
    part: 'C_appdb', pilot: false, classification: 'confidential', recommend_only: false, autonomy: 'L1; reporting only',
    mission: 'Turn incident history into MTTD/MTTA/MTTR, recurring problem clusters, PIRs and vendor/ISP scorecards.',
    triggers: ['incident closed', 'weekly problem cluster', 'monthly board report'],
    inputs: ['Closed incident timelines', 'SLO error budgets', 'Vendor/ISP SLA logs', 'PIR action tracker'],
    algorithms: ['incident clustering into Problems', 'trend calculation', 'action overdue tracking'],
    directives: ['Verified executive & regulator reliability reports (drafts reviewed by owners)'],
    escalation: 'Recurring P1 problem > 3×/month; overdue PIR actions on tier-1 service.',
    failure_modes: ['unverified metrics', 'unlinked duplicate incidents'],
    metrics: ['repeat-incident reduction', 'action completion %', 'report accuracy'],
    policy_tags: ['P-TEL-01'],
  },
];

export interface ExtendedInfraData {
  gpu_nodes: {
    asset_id: string; util_pct: number; mem_pct: number; temp_c: number; power_w: number;
    ecc_xid_24h: number; throttled: boolean; idle_allocated: boolean;
    exhaustion_p10_d: number; exhaustion_p50_d: number; exhaustion_p90_d: number;
    noisy_neighbour_flag: boolean;
  }[];
  isp_circuits: {
    circuit_id: string; provider: string; role: string; p95_util_pct: number; flaps_24h: number;
    downtime_min_30d: number; sla_target_pct: number; measured_pct: number; sla_breached: boolean;
    top_talker: string; credit_claim_ready: boolean;
  }[];
  branch_sites: {
    site_id: string; name: string; region: string;
    state: 'normal' | 'on_battery' | 'power_lost' | 'link_down_power_ok' | 'device_fault' | 'unknown(telemetry_gap)';
    ups_battery_pct: number | null; ups_runtime_min: number | null;
    failover_verified: boolean | null; recurring_cuts_30d: number; pattern_note: string;
    est_tx_per_hr: number; data_gap: boolean;
  }[];
  pos_hygiene: {
    terminal_id: string; merchant: string; region: string;
    state: 'active' | 'idle' | 'offline' | 'degraded' | 'suspected_moved' | 'decommissioned_but_active';
    firmware: string; cert_expires_days: number; geo_drift_km: number; after_hours_tx: boolean;
    note: string;
  }[];
  lifecycle_drift: {
    asset_id: string; type: string; eol_date: string; config_drift: boolean;
    drift_detail: string; cert_expires_days: number | null; baseline_version: string; current_version: string;
    recommendation: string;
  }[];
  dr_recoverability: {
    service: string; status: 'proven' | 'at_risk' | 'unproven' | 'failed';
    last_restore_test_days_ago: number | null; rpo_status: string; backup_coverage_pct: number;
    rto_feasible: boolean; gap_note: string;
  }[];
}

export interface ExtendedAppDbData {
  synthetic_probes: {
    probe_id: string; journey: string; vantage: string; test_identity: string;
    fraud_ignore_tagged: true; value_mode: 'zero_value_check'; status: 'pass' | 'degraded' | 'fail';
    latency_ms: number; failing_step: string | null; lead_time_vs_rum_min: number;
  }[];
  interfaces: {
    interface_id: string; name: string; type: 'API' | 'MQ/ESB' | 'File Transfer' | 'Switch Link';
    status: 'healthy' | 'warning' | 'critical'; queue_depth: number; dlq_count: number;
    consumer_lag_s: number; est_drain_min: number; cert_expires_days: number;
    schema_drift: boolean; idempotent_reprocess: boolean; error_class: string;
  }[];
  data_integrity: {
    check_id: string; domain: string; table_or_flow: string;
    status: 'pass' | 'divergence' | 'stale'; control_delta_etb: number;
    orphan_rows: number; freshness_min: number; sla_freshness_min: number;
    linked_recon: boolean; downstream_impact: string;
  }[];
  reliability_metrics: {
    window: string; availability_pct: number; slo_attainment_pct: number;
    mttd_min: number; mtta_min: number; mttr_min: number; cfr_pct: number; cfr_delta_pp: number;
    recurring_problems: { problem_id: string; title: string; count_30d: number; owner: string; pir_status: string; fix_target: string }[];
    vendor_scorecards: { vendor: string; category: string; sla_pct: number; target_pct: number; mttr_min: number; credit_due: boolean }[];
  };
}

export interface ExtendedCyberData {
  threat_intel_iocs: {
    ioc_id: string; type: 'IP' | 'Domain' | 'Hash' | 'URL'; value: string; tlp: 'TLP:AMBER' | 'TLP:GREEN' | 'TLP:RED';
    source: string; quality_score: number; age_days: number; matched_asset: string | null;
    mitre_proposed: string; auto_blocked: false; analyst_note: string;
  }[];
  identity_threats: {
    event_id: string; account: string; role_class: 'staff' | 'admin' | 'service' | 'vendor';
    pattern: string; asn_context: string; change_ticket_present: boolean; risk_score: number;
    bridge_emitted: boolean; analyst_action: string;
  }[];
  network_attacks: {
    id: string; target: string; classification: 'DDoS_likely' | 'flash_crowd' | 'dns_tunnel_suspect' | 'c2_beacon_suspect';
    confidence: number; volume_signal: string; encrypted_blind_spot: boolean;
    analyst_menu: string[];
  }[];
  vulnerabilities: {
    cve_id: string; asset_id: string; asset_tier: string; exposed: boolean;
    cvss: number; exploit_likelihood: number; priority_score: number;
    formula_note: string; age_days: number; sla_days: number; status: 'overdue' | 'within_sla';
    source_label: 'PROPOSED';
  }[];
  ir_advisor: {
    incident_id: string; evidence_checklist: string[];
    draft_notifications: { audience: string; subject: string; status: 'DRAFT'; note: string }[];
    obligations_proposed: { authority: string; window: string; status: 'PROPOSED — Compliance decides' }[];
  };
  security_posture: {
    framework: string; status: 'PROPOSED — Compliance verified'; controls_passed: number;
    controls_total: number; overdue_exceptions: number; key_gap: string;
  }[];
  db_activity_security: {
    event_id: string; db_id: string; actor_class: string; object_masked: string;
    pattern: string; outside_change_window: boolean; risk_score: number;
    raw_values_copied: false; analyst_action: string;
  }[];
}

export function getExtendedInfraData(): ExtendedInfraData {
  return {
    gpu_nodes: [
      { asset_id: 'gpu-infer-04', util_pct: 91, mem_pct: 88, temp_c: 84, power_w: 392, ecc_xid_24h: 14, throttled: true, idle_allocated: false, exhaustion_p10_d: 6, exhaustion_p50_d: 11, exhaustion_p90_d: 18, noisy_neighbour_flag: true },
      { asset_id: 'gpu-infer-02', util_pct: 14, mem_pct: 22, temp_c: 48, power_w: 118, ecc_xid_24h: 0, throttled: false, idle_allocated: true, exhaustion_p10_d: 120, exhaustion_p50_d: 165, exhaustion_p90_d: 210, noisy_neighbour_flag: false },
      { asset_id: 'gpu-train-01', util_pct: 76, mem_pct: 71, temp_c: 69, power_w: 340, ecc_xid_24h: 2, throttled: false, idle_allocated: false, exhaustion_p10_d: 24, exhaustion_p50_d: 35, exhaustion_p90_d: 49, noisy_neighbour_flag: false },
    ],
    isp_circuits: [
      { circuit_id: 'CKT-ET-CORE-01', provider: 'Primary Telecom Carrier A', role: 'Core WAN & Switch', p95_util_pct: 94, flaps_24h: 7, downtime_min_30d: 48, sla_target_pct: 99.9, measured_pct: 99.89, sla_breached: true, top_talker: 'Mobile-API Backup Sync', credit_claim_ready: true },
      { circuit_id: 'CKT-ET-SW-02', provider: 'Carrier B (Payment Switch)', role: 'EthSwitch / Card Auth', p95_util_pct: 61, flaps_24h: 0, downtime_min_30d: 4, sla_target_pct: 99.95, measured_pct: 99.99, sla_breached: false, top_talker: 'ISO-8583 Auth Stream', credit_claim_ready: false },
      { circuit_id: 'CKT-REG-NBE-01', provider: 'Dedicated Regulator Link', role: 'NBE Reporting Interface', p95_util_pct: 38, flaps_24h: 1, downtime_min_30d: 0, sla_target_pct: 99.9, measured_pct: 100, sla_breached: false, top_talker: 'Regulatory Return Batch', credit_claim_ready: false },
    ],
    branch_sites: [
      { site_id: 'BR-014', name: 'Bole Medhanialem Branch', region: 'Addis East', state: 'on_battery', ups_battery_pct: 44, ups_runtime_min: 38, failover_verified: true, recurring_cuts_30d: 9, pattern_note: 'Daily utility cut ~14:00–15:15 EAT', est_tx_per_hr: 820, data_gap: false },
      { site_id: 'BR-102', name: 'Adama Central Branch', region: 'Oromia', state: 'power_lost', ups_battery_pct: 6, ups_runtime_min: 4, failover_verified: false, recurring_cuts_30d: 11, pattern_note: 'Recurring evening drop; UPS battery replacement due', est_tx_per_hr: 540, data_gap: false },
      { site_id: 'BR-219', name: 'Bahir Dar Lake Branch', region: 'Amhara', state: 'link_down_power_ok', ups_battery_pct: 98, ups_runtime_min: 180, failover_verified: false, recurring_cuts_30d: 2, pattern_note: 'Mains healthy; backup cellular failed handover', est_tx_per_hr: 390, data_gap: false },
      { site_id: 'BR-308', name: 'Gambela Edge Site', region: 'West', state: 'unknown(telemetry_gap)', ups_battery_pct: null, ups_runtime_min: null, failover_verified: null, recurring_cuts_30d: 0, pattern_note: 'col-branch-edge-west silent 19m — NOT classified as power_lost', est_tx_per_hr: 160, data_gap: true },
      { site_id: 'BR-051', name: 'Hawassa Plaza Branch', region: 'Sidama', state: 'device_fault', ups_battery_pct: 95, ups_runtime_min: 160, failover_verified: true, recurring_cuts_30d: 1, pattern_note: 'ATM dispenser fault; branch LAN & power normal', est_tx_per_hr: 470, data_gap: false },
      { site_id: 'BR-001', name: 'Head Office Flagship', region: 'Addis Central', state: 'normal', ups_battery_pct: 100, ups_runtime_min: 240, failover_verified: true, recurring_cuts_30d: 0, pattern_note: 'Dual generator & utility healthy', est_tx_per_hr: 2150, data_gap: false },
    ],
    pos_hygiene: [
      { terminal_id: 'POS-MERK-442', merchant: 'Merkato Wholesale Hub', region: 'Addis West', state: 'offline', firmware: 'v3.2.1 (outdated)', cert_expires_days: 11, geo_drift_km: 0.1, after_hours_tx: false, note: 'Carrier cell sector degraded' },
      { terminal_id: 'POS-BOLE-119', merchant: 'Bole Airport Duty Shop', region: 'Addis East', state: 'suspected_moved', firmware: 'v3.5.0', cert_expires_days: 92, geo_drift_km: 14.6, after_hours_tx: true, note: 'Flagged for fraud team review (never accuse)' },
      { terminal_id: 'POS-ADMA-088', merchant: 'Adama Fuel Station', region: 'Oromia', state: 'decommissioned_but_active', firmware: 'v3.1.0', cert_expires_days: 4, geo_drift_km: 2.3, after_hours_tx: false, note: 'Marked decommissioned in TMS but sent auths' },
      { terminal_id: 'POS-HAWS-205', merchant: 'Hawassa Mart', region: 'Sidama', state: 'active', firmware: 'v3.5.2', cert_expires_days: 145, geo_drift_km: 0.0, after_hours_tx: false, note: 'Healthy' },
    ],
    lifecycle_drift: [
      { asset_id: 'gw-api-edge-02', type: 'API Gateway', eol_date: '2027-06-30', config_drift: true, drift_detail: 'Rate-limit policy hash differs from golden v4.1', cert_expires_days: 9, baseline_version: 'TLS-Profile-4.1', current_version: 'TLS-Profile-4.0', recommendation: 'Renew cert (R1 reminder); align config via R2 CAB' },
      { asset_id: 'core-sw-addis-01', type: 'Core Switch', eol_date: '2026-09-15', config_drift: true, drift_detail: 'QoS queue-map modified in CHG-2026-8841', cert_expires_days: null, baseline_version: 'NX-10.3.2', current_version: 'NX-10.3.1', recommendation: 'EOL passed — prioritise refresh & rollback QoS' },
      { asset_id: 'db-t24-primary-01', type: 'Database Server', eol_date: '2028-12-31', config_drift: false, drift_detail: 'Matches golden baseline', cert_expires_days: 42, baseline_version: 'SEC-BASE-2026Q4', current_version: 'SEC-BASE-2026Q4', recommendation: 'Schedule cert check within 30d' },
    ],
    dr_recoverability: [
      { service: 'Core Banking (T24)', status: 'at_risk', last_restore_test_days_ago: 94, rpo_status: 'Replica-02 lag 42.6s (near 60s RPO)', backup_coverage_pct: 100, rto_feasible: true, gap_note: 'Restore test > 90d policy target' },
      { service: 'Mobile Banking API', status: 'proven', last_restore_test_days_ago: 22, rpo_status: 'Within RPO (4s)', backup_coverage_pct: 100, rto_feasible: true, gap_note: 'Failover drill passed' },
      { service: 'Card Switch / ATM Host', status: 'unproven', last_restore_test_days_ago: null, rpo_status: 'Backup succeeded; NO restore proof', backup_coverage_pct: 92, rto_feasible: false, gap_note: 'Missing recent restore test evidence' },
      { service: 'Data Warehouse & Regulatory', status: 'failed', last_restore_test_days_ago: 18, rpo_status: 'RPO breached on last drill', backup_coverage_pct: 84, rto_feasible: false, gap_note: 'Unregistered ETL staging tables excluded' },
    ],
  };
}

export function getExtendedAppDbData(): ExtendedAppDbData {
  return {
    synthetic_probes: [
      { probe_id: 'PRB-MOB-TRF-DC', journey: 'Mobile Transfer (Zero-Value)', vantage: 'Data Centre', test_identity: 'syn_probe_01@test', fraud_ignore_tagged: true, value_mode: 'zero_value_check', status: 'fail', latency_ms: 2140, failing_step: 'POST /transfers/validate', lead_time_vs_rum_min: 14 },
      { probe_id: 'PRB-MOB-TRF-PUB', journey: 'Mobile Transfer (Zero-Value)', vantage: 'Public Internet', test_identity: 'syn_probe_02@test', fraud_ignore_tagged: true, value_mode: 'zero_value_check', status: 'degraded', latency_ms: 1620, failing_step: 'POST /transfers/validate', lead_time_vs_rum_min: 11 },
      { probe_id: 'PRB-USSD-BAL-BR', journey: 'USSD Balance Inquiry', vantage: 'Branch Network', test_identity: 'syn_ussd_03@test', fraud_ignore_tagged: true, value_mode: 'zero_value_check', status: 'pass', latency_ms: 480, failing_step: null, lead_time_vs_rum_min: 0 },
    ],
    interfaces: [
      { interface_id: 'IF-ESB-PAY-01', name: 'Payment Settlement MQ', type: 'MQ/ESB', status: 'critical', queue_depth: 18420, dlq_count: 342, consumer_lag_s: 285, est_drain_min: 44, cert_expires_days: 64, schema_drift: false, idempotent_reprocess: true, error_class: 'downstream_timeout' },
      { interface_id: 'IF-API-PARTNER-03', name: 'FX Rate Correspondent API', type: 'API', status: 'warning', queue_depth: 0, dlq_count: 0, consumer_lag_s: 0, est_drain_min: 0, cert_expires_days: 9, schema_drift: true, idempotent_reprocess: false, error_class: 'auth_cert_expiring' },
      { interface_id: 'IF-FILE-SCHEME-02', name: 'EthSwitch Settlement File', type: 'File Transfer', status: 'healthy', queue_depth: 0, dlq_count: 0, consumer_lag_s: 0, est_drain_min: 0, cert_expires_days: 110, schema_drift: false, idempotent_reprocess: true, error_class: 'none' },
      { interface_id: 'IF-SW-ATM-01', name: 'ISO-8583 ATM Switch Link', type: 'Switch Link', status: 'warning', queue_depth: 412, dlq_count: 14, consumer_lag_s: 19, est_drain_min: 4, cert_expires_days: 38, schema_drift: false, idempotent_reprocess: true, error_class: 'intermittent_loss' },
    ],
    data_integrity: [
      { check_id: 'CHK-CORE-CH-01', domain: 'Ledger vs Channel', table_or_flow: 'CORE_TXN vs MOBILE_POSTED', status: 'divergence', control_delta_etb: 418500, orphan_rows: 17, freshness_min: 8, sla_freshness_min: 10, linked_recon: true, downstream_impact: 'Freeze Daily Channel Summary Report; routed to Reconciliation' },
      { check_id: 'CHK-ETL-DWH-02', domain: 'Regulatory DWH', table_or_flow: 'DWH_FACT_LOAN_BALANCE', status: 'stale', control_delta_etb: 0, orphan_rows: 0, freshness_min: 94, sla_freshness_min: 45, linked_recon: false, downstream_impact: 'NBE Liquidity return waiting on refresh' },
      { check_id: 'CHK-CORE-GL-03', domain: 'Core GL', table_or_flow: 'GL_TRIAL_BALANCE_DAILY', status: 'pass', control_delta_etb: 0, orphan_rows: 0, freshness_min: 12, sla_freshness_min: 30, linked_recon: false, downstream_impact: 'None' },
    ],
    reliability_metrics: {
      window: 'Last 30 Days (SYNTHETIC)',
      availability_pct: 99.78,
      slo_attainment_pct: 96.4,
      mttd_min: 4.2,
      mtta_min: 6.8,
      mttr_min: 31.5,
      cfr_pct: 8.4,
      cfr_delta_pp: -2.1,
      recurring_problems: [
        { problem_id: 'PRB-2026-11', title: 'Core uplink QoS congestion after unverified peak changes', count_30d: 4, owner: 'Network Ops Lead', pir_status: 'Open (Action overdue)', fix_target: '2026-12-30' },
        { problem_id: 'PRB-2026-14', title: 'T24 EOD lock contention on TXN_ACCRUAL_STG', count_30d: 3, owner: 'DBA Lead', pir_status: 'In Review', fix_target: '2027-01-12' },
        { problem_id: 'PRB-2026-18', title: 'Oromia regional ATM power cuts draining UPS batteries', count_30d: 9, owner: 'Branch Facilities', pir_status: 'Action Planned', fix_target: '2027-01-20' },
      ],
      vendor_scorecards: [
        { vendor: 'Primary Telecom Carrier A', category: 'WAN / ISP', sla_pct: 99.89, target_pct: 99.9, mttr_min: 48, credit_due: true },
        { vendor: 'Carrier B (Payment Switch)', category: 'Switch Link', sla_pct: 99.99, target_pct: 99.95, mttr_min: 4, credit_due: false },
        { vendor: 'ATM Vendor Alpha', category: 'ATM Hardware', sla_pct: 94.2, target_pct: 96.0, mttr_min: 185, credit_due: true },
      ],
    },
  };
}

export function getExtendedCyberData(): ExtendedCyberData {
  return {
    threat_intel_iocs: [
      { ioc_id: 'IOC-2026-081', type: 'IP', value: '198.51.100.47 (SYNTHETIC)', tlp: 'TLP:AMBER', source: 'Sector ISAC Feed', quality_score: 0.91, age_days: 3, matched_asset: 'gw-api-edge-02', mitre_proposed: 'T1110.003', auto_blocked: false, analyst_note: 'Validate egress logs before manual ACL request' },
      { ioc_id: 'IOC-2026-084', type: 'Domain', value: 'c2-example.invalid (SYNTHETIC)', tlp: 'TLP:GREEN', source: 'Approved Commercial Feed', quality_score: 0.74, age_days: 12, matched_asset: null, mitre_proposed: 'T1071.004', auto_blocked: false, analyst_note: 'Shared CDN check required to avoid FP' },
    ],
    identity_threats: [
      { event_id: 'ID-9012', account: 'svc_batch_02', role_class: 'service', pattern: 'Password spray (142 attempts) + impossible travel + interactive login', asn_context: 'Unusual external ASN (masked)', change_ticket_present: false, risk_score: 92, bridge_emitted: true, analyst_action: 'Review PAM sessions & verify with service owner; manual reset only' },
      { event_id: 'ID-9018', account: 'usr_temp_vendor_14', role_class: 'vendor', pattern: 'Privileged role grant outside CAB change window', asn_context: 'Internal VPN', change_ticket_present: false, risk_score: 81, bridge_emitted: false, analyst_action: 'Confirm grant with IAM Lead & review audit trail' },
    ],
    network_attacks: [
      { id: 'NET-ATK-01', target: 'Mobile Banking Public Edge', classification: 'DDoS_likely', confidence: 0.87, volume_signal: 'SYN flood 4.8× baseline (no promo on business calendar)', encrypted_blind_spot: true, analyst_menu: ['Request upstream carrier scrubbing (manual)', 'Draft WAF rate-limit rule for human apply', 'Prepare customer status draft'] },
      { id: 'NET-ATK-02', target: 'Merchant Portal API', classification: 'flash_crowd', confidence: 0.91, volume_signal: 'Salary-day campaign surge (matches calendar)', encrypted_blind_spot: false, analyst_menu: ['No attack mitigation required — scale read replicas if needed'] },
      { id: 'NET-ATK-03', target: 'Branch-East Egress Proxy', classification: 'dns_tunnel_suspect', confidence: 0.72, volume_signal: 'High TXT entropy to rare domain (PROPOSED T1071.004)', encrypted_blind_spot: true, analyst_menu: ['Preserve PCAP/DNS logs first', 'Pivot queries on source workstation'] },
    ],
    vulnerabilities: [
      { cve_id: 'CVE-2026-0001 (SYN)', asset_id: 'gw-api-edge-02', asset_tier: 'Tier-0 (Exposed)', exposed: true, cvss: 9.8, exploit_likelihood: 0.91, priority_score: 96, formula_note: '0.4*CVSS*10 + 0.3*EPSS*100 + 0.2*Exposure(100) + 0.1*Tier0(100)', age_days: 22, sla_days: 7, status: 'overdue', source_label: 'PROPOSED' },
      { cve_id: 'CVE-2026-0142 (SYN)', asset_id: 'core-sw-addis-01', asset_tier: 'Tier-0 (Internal)', exposed: false, cvss: 7.5, exploit_likelihood: 0.42, priority_score: 63, formula_note: '0.4*75 + 0.3*42 + 0.2*40 + 0.1*100', age_days: 14, sla_days: 30, status: 'within_sla', source_label: 'PROPOSED' },
    ],
    ir_advisor: {
      incident_id: 'SOC-2026-901',
      evidence_checklist: [
        'Export immutable SSO/PAM authentication logs for svc_batch_02 (last 48h)',
        'Snapshot active session metadata before any manual credential reset',
        'Preserve DNS/proxy logs for correlated egress IP (hash & store in vault)',
        'Check HR joiner/mover/leaver feed and CAB ticket approvals',
      ],
      draft_notifications: [
        { audience: 'Executive (CEO Office)', subject: 'DRAFT — Potential Privileged Credential Attack Investigation (SOC-2026-901)', status: 'DRAFT', note: 'Human approval required before sending' },
        { audience: 'Legal & Compliance', subject: 'DRAFT — Preliminary Regulatory Notification Assessment', status: 'DRAFT', note: 'Review against applicable NBE & national agency duties' },
      ],
      obligations_proposed: [
        { authority: 'Internal InfoSec Escalation Policy', window: '30 min', status: 'PROPOSED — Compliance decides' },
        { authority: 'National Cyber / NBE Incident Reporting', window: 'Per statutory timeline', status: 'PROPOSED — Compliance decides' },
      ],
    },
    security_posture: [
      { framework: 'ISO 27001 / 27002 (Controls)', status: 'PROPOSED — Compliance verified', controls_passed: 84, controls_total: 93, overdue_exceptions: 2, key_gap: 'Privileged session review cadence on vendor accounts' },
      { framework: 'NIST CSF 2.0 (Functions)', status: 'PROPOSED — Compliance verified', controls_passed: 58, controls_total: 66, overdue_exceptions: 1, key_gap: 'East-west lateral movement telemetry coverage' },
      { framework: 'PCI DSS (ATM / POS Card Zone)', status: 'PROPOSED — Compliance verified', controls_passed: 41, controls_total: 46, overdue_exceptions: 1, key_gap: 'Expiring TLS cert on gw-api-edge-02 (9d)' },
      { framework: 'NBE / National Cyber Directives', status: 'PROPOSED — Compliance verified', controls_passed: 27, controls_total: 30, overdue_exceptions: 0, key_gap: 'Card Switch DR restore-test evidence overdue' },
    ],
    db_activity_security: [
      { event_id: 'DBSEC-401', db_id: 'db-t24-primary-01', actor_class: 'service_account (interactive)', object_masked: 'CUST_***_PII (metadata only)', pattern: 'Bulk export 180k rows outside approved job window', outside_change_window: true, risk_score: 88, raw_values_copied: false, analyst_action: 'Verify with Data Owner & DBA; check PAM session recording' },
      { event_id: 'DBSEC-407', db_id: 'db-mobile-pg-01', actor_class: 'unauth_app_client', object_masked: 'AUTH_SESSIONS (metadata only)', pattern: 'Repeated SQL-injection signature probes in error logs', outside_change_window: true, risk_score: 79, raw_values_copied: false, analyst_action: 'Review WAF/edge logs; recommend analyst rule tuning' },
    ],
  };
}
