import fs from 'fs';
import path from 'path';
import YAML from 'yaml';
import { loadAllCrosswalks, loadAllOntologies } from '../ontology/loader.ts';
import { WorkflowSpecSchema, type WorkflowSpec, validateWorkflowSpec } from './spec.ts';

const WORKFLOWS_LIB = path.resolve(process.cwd(), 'server', 'workflows', 'library');
const DOCS_WF_DIR = path.resolve(process.cwd(), 'docs', 'workflows');
const DOCS_ONT_DIR = path.resolve(process.cwd(), 'docs', 'ontology');

let cachedWorkflows: Map<string, WorkflowSpec> | null = null;
let cachedWorkflowDirs: Map<string, string> | null = null;

export function loadAllWorkflows(forceReload = false): Map<string, WorkflowSpec> {
  if (cachedWorkflows && !forceReload) return cachedWorkflows;
  const map = new Map<string, WorkflowSpec>();
  const dirs = new Map<string, string>();
  if (!fs.existsSync(WORKFLOWS_LIB)) return map;

  for (const dir of fs.readdirSync(WORKFLOWS_LIB).sort()) {
    const file = path.join(WORKFLOWS_LIB, dir, 'workflow.yaml');
    if (!fs.existsSync(file)) continue;
    const raw = YAML.parse(fs.readFileSync(file, 'utf-8'));
    const parsed = WorkflowSpecSchema.parse(raw);
    map.set(parsed.workflow_id, parsed);
    dirs.set(parsed.workflow_id, dir);
  }
  cachedWorkflows = map;
  cachedWorkflowDirs = dirs;
  return map;
}

export function getWorkflowDirName(workflowId: string): string {
  if (!cachedWorkflowDirs) loadAllWorkflows();
  return cachedWorkflowDirs?.get(workflowId) ?? workflowId.replace(/\./g, '_');
}

export function findWorkflow(idOrAgent: string): WorkflowSpec | undefined {
  const all = loadAllWorkflows();
  if (all.has(idOrAgent)) return all.get(idOrAgent);
  for (const spec of all.values()) {
    if (spec.agent_id === idOrAgent || getWorkflowDirName(spec.workflow_id) === idOrAgent) {
      return spec;
    }
  }
  return undefined;
}

function mermaidNodeShape(id: string, label: string, type: string): string {
  const safe = label.replace(/"/g, "'");
  switch (type) {
    case 'router':
      return `  ${id}{"${safe}"}`;
    case 'human_gate':
      return `  ${id}[["👤 ${safe}"]]`;
    case 'verifier':
      return `  ${id}[("✓ ${safe}")]`;
    case 'llm':
      return `  ${id}(["✦ ${safe}"])`;
    case 'compensate':
      return `  ${id}(("↩ ${safe}"))`;
    case 'fanout':
    case 'parallel_fanout':
    case 'join':
      return `  ${id}[/"${safe}"/]`;
    default:
      return `  ${id}["${safe}"]`;
  }
}

export function compileWorkflowToMermaid(spec: WorkflowSpec): string {
  const lines: string[] = [
    'flowchart TD',
    `  %% Generated from workflow.yaml (${spec.workflow_id} v${spec.version}, ontology: ${spec.ontology_release_ref})`,
    '  classDef tool fill:#eff6ff,stroke:#1d4ed8,stroke-width:1.5px,color:#0f172a',
    '  classDef rule fill:#f0fdf4,stroke:#15803d,stroke-width:1.5px,color:#0f172a',
    '  classDef llm fill:#f5f3ff,stroke:#6d28d9,stroke-width:1.5px,color:#0f172a',
    '  classDef router fill:#fffbeb,stroke:#d97706,stroke-width:1.5px,color:#0f172a',
    '  classDef fanout fill:#e0f2fe,stroke:#0369a1,stroke-width:1.5px,color:#0f172a',
    '  classDef parallel_fanout fill:#e0f2fe,stroke:#0369a1,stroke-width:1.5px,color:#0f172a',
    '  classDef join fill:#e0e7ff,stroke:#4338ca,stroke-width:1.5px,color:#0f172a',
    '  classDef human_gate fill:#fef2f2,stroke:#dc2626,stroke-width:2px,color:#7f1d1d',
    '  classDef verifier fill:#ecfeff,stroke:#0e7490,stroke-width:2px,color:#164e63',
    '  classDef compensate fill:#fff7ed,stroke:#c2410c,stroke-width:1.5px,color:#7c2d12',
    '  classDef terminal fill:#0f172a,stroke:#0f172a,color:#ffffff',
    '',
  ];

  for (const n of spec.nodes) {
    lines.push(mermaidNodeShape(n.id, n.label ?? n.id, n.type));
    lines.push(`  class ${n.id} ${n.type}`);
  }
  lines.push('');
  for (const t of spec.terminals) {
    lines.push(`  ${t}((("${t}")))`);
    lines.push(`  class ${t} terminal`);
  }
  lines.push('');

  for (const e of spec.edges) {
    const lbl = e.label || (e.when ? e.when.replace(/"/g, "'") : '');
    const arrow = e.kind === 'error' || e.kind === 'compensation' ? '-.->' : '-->';
    if (lbl) lines.push(`  ${e.from} ${arrow}|"${lbl}"| ${e.to}`);
    else lines.push(`  ${e.from} ${arrow} ${e.to}`);
  }

  for (const n of spec.nodes) {
    if (n.on_error && !spec.edges.some((e) => e.from === n.id && e.to === n.on_error)) {
      lines.push(`  ${n.id} -.->|"on_error"| ${n.on_error}`);
    }
  }

  return lines.join('\n') + '\n';
}

export function compileWorkflowToMarkdown(spec: WorkflowSpec): string {
  const issues = validateWorkflowSpec(spec);
  const mermaid = compileWorkflowToMermaid(spec);
  const lines: string[] = [
    `# Workflow: ${spec.title} (\`${spec.workflow_id}\`)`,
    '',
    `> **Generated artefact** — single source of truth: \`server/workflows/library/${getWorkflowDirName(spec.workflow_id)}/workflow.yaml\`. Do not edit by hand.`,
    '',
    `- **Agent ID:** \`${spec.agent_id}\``,
    `- **Version:** \`${spec.version}\``,
    `- **Ontology Binding:** \`${spec.ontology_release_ref}\``,
    `- **State Schema:** \`${spec.state_schema}\``,
    `- **Checkpoint Mode:** \`${spec.checkpoint}\` (Postgres DDL ready; dev runtime persists checkpoints to \`data/workflow-checkpoints.json\`)`,
    `- **Budgets:** max_steps=${spec.budgets.max_steps}, max_seconds=${spec.budgets.max_seconds}, max_tokens=${spec.budgets.max_tokens}, max_cost=${spec.budgets.max_cost}`,
    `- **Terminals:** ${spec.terminals.map((t) => `\`${t}\``).join(', ')}`,
    `- **Forbidden Tools:** ${spec.guards.forbid_tools.map((t) => `\`${t}\``).join(', ')}`,
    `- **Structural Validation:** ${issues.filter((i) => i.severity === 'error').length} error(s), ${issues.filter((i) => i.severity === 'warning').length} warning(s)`,
    '',
    '## Diagram (Mermaid)',
    '```mermaid',
    mermaid.trim(),
    '```',
    '',
    '## Nodes',
    '| ID | Type | Tool | Reads | Writes | Concepts Out | Timeout |',
    '|---|---|---|---|---|---|---|',
    ...spec.nodes.map(
      (n) =>
        `| \`${n.id}\` | \`${n.type}\` | ${n.tool ? `\`${n.tool}\`` : '—'} | ${n.reads.join(', ') || '—'} | ${n.writes.join(', ') || '—'} | ${n.ontology.concepts_out.join(', ') || '—'} | ${n.timeout_s}s |`
    ),
    '',
    '## Edges',
    '| From | To | Kind | Condition |',
    '|---|---|---|---|',
    ...spec.edges.map((e) => `| \`${e.from}\` | \`${e.to}\` | \`${e.kind}\` | ${e.when ? `\`${e.when}\`` : 'unconditional'} |`),
    '',
  ];

  if (spec.interrupts.length > 0) {
    lines.push('## Human Gates & Interrupts', '| Node | Role | SLA | On Timeout |', '|---|---|---|---|');
    for (const intr of spec.interrupts) {
      lines.push(`| \`${intr.node}\` | \`${intr.role}\` | \`${intr.sla}\` | \`${intr.on_timeout}\` |`);
    }
    lines.push('');
  }

  return lines.join('\n');
}

export function compileOntologyToMarkdown(ns: string): string | null {
  const ont = loadAllOntologies().get(ns);
  if (!ont) return null;
  const cw = loadAllCrosswalks().filter((c) => c.source_ns === ns || c.target_ns === ns);

  const lines: string[] = [
    `# Ontology: ${ont.meta.title} (\`${ns}\`)`,
    '',
    `> **Generated artefact** — single source of truth: \`server/ontology/library/${ns}/*.yaml\`. Do not edit by hand.`,
    '',
    `- **Release ID:** \`${ont.release_id}\``,
    `- **Content Hash:** \`${ont.content_hash}\``,
    `- **Owner:** ${ont.meta.owner} (Technical: ${ont.meta.technical_owner})`,
    `- **Agent:** \`${ont.meta.agent_id}\``,
    `- **Concepts:** ${ont.concepts.length} · **Edges:** ${ont.edges.length} · **Constraints:** ${ont.constraints.length} · **Competency Questions:** ${ont.competency_questions.length}`,
    '',
    '## Core Concepts',
    '| Concept | Kind | Status | Enum Group | Definition |',
    '|---|---|---|---|---|',
    ...ont.concepts.map(
      (c) => `| \`${ns}:${c.local_name}\` | \`${c.kind}\` | \`${c.status}\` | ${c.enum_group ? `\`${c.enum_group}\`` : '—'} | ${c.definition_en} |`
    ),
    '',
    '## Constraints',
    '| ID | Concept | Kind | Severity | Description |',
    '|---|---|---|---|---|',
    ...ont.constraints.map((c) => `| \`${c.id}\` | \`${c.concept}\` | \`${c.kind}\` | **${c.severity}** | ${c.description} |`),
    '',
    '## Standards Anchors (Verification Status)',
    '| Concept | Standard | Ref ID | Match Type | Verification | Verified By |',
    '|---|---|---|---|---|---|',
    ...ont.standards.map(
      (s) => `| \`${s.concept}\` | ${s.standard} | \`${s.ref_id}\` | \`${s.match_type}\` | **${s.verification}** | ${s.verified_by ?? '—'} |`
    ),
    '',
    '## Crosswalks',
    '| ID | Source | Target | Relation | Status |',
    '|---|---|---|---|---|',
    ...cw.map(
      (c) =>
        `| \`${c.id}\` | \`${c.source_ns}.${c.source_field}\` | \`${c.target_ns}.${c.target_field}\` | \`${c.relation}\` | **${c.status}** |`
    ),
    '',
  ];

  return lines.join('\n');
}

export function writeAllGeneratedArtefacts() {
  fs.mkdirSync(DOCS_WF_DIR, { recursive: true });
  fs.mkdirSync(DOCS_ONT_DIR, { recursive: true });

  const wfs = loadAllWorkflows(true);
  const generated: string[] = [];
  for (const spec of wfs.values()) {
    const dirName = getWorkflowDirName(spec.workflow_id);
    const mmdPath = path.join(WORKFLOWS_LIB, dirName, 'workflow.mmd');
    fs.writeFileSync(mmdPath, compileWorkflowToMermaid(spec), 'utf-8');
    const mdPath = path.join(DOCS_WF_DIR, `${dirName}.md`);
    fs.writeFileSync(mdPath, compileWorkflowToMarkdown(spec), 'utf-8');
    generated.push(mmdPath, mdPath);
  }

  const onts = loadAllOntologies(true);
  for (const ns of onts.keys()) {
    const md = compileOntologyToMarkdown(ns);
    if (md) {
      const mdPath = path.join(DOCS_ONT_DIR, `${ns}.md`);
      fs.writeFileSync(mdPath, md, 'utf-8');
      generated.push(mdPath);
    }
  }
  return generated;
}
