/**
 * File-backed research repository for the optional SCAP-NG 0.5.0 Policy Studio
 * demonstration. This is deliberately not part of the 0.4.1 language or
 * Compass runtime. The manifest is an index; YAML files are the editable source
 * of truth for the demonstration.
 */
import { mkdir, readFile, readdir, rm, stat, writeFile } from 'node:fs/promises';
import { dirname, join, relative, resolve } from 'node:path';
import { createHash } from 'node:crypto';
import { parseDocument, stringify } from 'yaml';
import type { PolicyRepository, PolicyElement, NormalizedRule, NormalizedAssessment, NormalizedPublication } from './policy-studio.js';

export type PolicyFileKind = 'policy-element' | 'rule' | 'assessment' | 'benchmark';
export interface PolicyFileIndex {
  policyElements: Record<string, string>;
  rules: Record<string, string>;
  assessments: Record<string, string>;
  benchmarks: Record<string, string>;
}
export interface FileBackedPolicyRepository extends PolicyRepository {
  root: string;
  files: PolicyFileIndex;
}

const MANIFEST = 'policy-repository.json';
const MAX_BYTES = 8 * 1024 * 1024;
function safeAbsolute(root: string, path: string): string {
  if (typeof path !== 'string' || !path.trim()) throw new Error('The repository manifest contains an empty source path.');
  const base = resolve(root); const absolute = resolve(root, path); const rel = relative(base, absolute);
  if (rel === '..' || rel.startsWith(`..${process.platform === 'win32' ? '\\' : '/'}`) || absolute === base) throw new Error(`Repository source path escapes the selected workspace: ${path}`);
  return absolute;
}

const safeId = (id: string) => id.replace(/[^A-Za-z0-9._-]+/g, '-');
const pathFor = (root: string, kind: PolicyFileKind, id: string, platform?: string) => {
  const platformDir = (platform?.replace(/[^A-Za-z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'Common').slice(0, 80);
  const group = kind === 'policy-element' ? 'Policies/Common' : kind === 'rule' ? 'Rules/Common' : kind === 'assessment' ? `Assessments/${platformDir}` : 'Benchmarks';
  const name = kind === 'policy-element' ? `PE-${safeId(id)}.yaml` : kind === 'rule' ? `${safeId(id)}.yaml` : kind === 'assessment' ? `${safeId(id)}.yaml` : `${safeId(id)}.yaml`;
  return join(group, name);
};

function clone<T>(value: T): T { return JSON.parse(JSON.stringify(value)) as T; }
function manifestRepository(repository: PolicyRepository, files: PolicyFileIndex): Record<string, unknown> {
  return { ...clone(repository), files, generatedBy: 'SCAP-NG Policy Studio 0.5.0 research', warning: 'Research-only authoring exchange; not normative SCAP-NG 0.4.1 content and not a compliance result.' };
}
function wrapper(kind: PolicyFileKind, value: unknown): Record<string, unknown> {
  return { _research: { format: 'scap-ng.policy-authoring/0.5.0-research', kind, note: 'Editable research demonstration source. Publication output is generated and must be independently qualified.' }, [kind === 'policy-element' ? 'policy_element' : kind]: value };
}
function unwrap(kind: PolicyFileKind, value: unknown): any {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error(`${kind} YAML must be a mapping.`);
  const key = kind === 'policy-element' ? 'policy_element' : kind;
  const record = (value as Record<string, unknown>)[key];
  if (!record || typeof record !== 'object' || Array.isArray(record)) throw new Error(`${kind} YAML must contain ${key}.`);
  return record;
}
async function writeYaml(root: string, path: string, kind: PolicyFileKind, value: unknown): Promise<void> {
  const absolute = safeAbsolute(root, path);
  await mkdir(dirname(absolute), { recursive: true });
  await writeFile(absolute, stringify(wrapper(kind, value), { indent: 2, lineWidth: 100 }), 'utf8');
}
async function readYaml(root: string, path: string, kind: PolicyFileKind): Promise<any> {
  const absolute = safeAbsolute(root, path);
  const details = await stat(absolute);
  if (!details.isFile() || details.size > MAX_BYTES) throw new Error(`Invalid policy source file ${path}.`);
  return unwrap(kind, parseDocument(await readFile(absolute, 'utf8')).toJS());
}

/** Materialize the small DISA-derived fixture into human-readable YAML files. */
export async function materializePolicyWorkspace(repository: PolicyRepository, root: string): Promise<FileBackedPolicyRepository> {
  await mkdir(root, { recursive: true });
  const files: PolicyFileIndex = { policyElements: {}, rules: {}, assessments: {}, benchmarks: {} };
  for (const item of repository.policyElements) { files.policyElements[item.id] = pathFor(root, 'policy-element', item.id); await writeYaml(root, files.policyElements[item.id], 'policy-element', item); }
  for (const item of repository.rules) { files.rules[item.id] = pathFor(root, 'rule', item.id); await writeYaml(root, files.rules[item.id], 'rule', item); }
  for (const item of repository.assessments) { files.assessments[item.id] = pathFor(root, 'assessment', item.id, item.platform); await writeYaml(root, files.assessments[item.id], 'assessment', item); }
  for (const item of repository.publications) { files.benchmarks[item.id] = pathFor(root, 'benchmark', item.id); await writeYaml(root, files.benchmarks[item.id], 'benchmark', item); }
  const result = { ...clone(repository), root, files } as FileBackedPolicyRepository;
  await writeFile(join(root, MANIFEST), `${JSON.stringify(manifestRepository(repository, files), null, 2)}\n`, 'utf8');
  await writeFile(join(root, 'README.md'), demoReadme(), 'utf8');
  await mkdir(join(root, 'Publications', 'Generated', 'Benchmarks'), { recursive: true });
  await mkdir(join(root, 'Publications', 'Generated', 'Manuals'), { recursive: true });
  return result;
}

export async function loadFileBackedPolicyRepository(root: string, validate: (value: unknown) => PolicyRepository): Promise<FileBackedPolicyRepository> {
  const details = await stat(root);
  if (!details.isDirectory()) throw new Error('A file-backed Policy Studio repository must be a directory.');
  const manifestPath = join(root, MANIFEST);
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8')) as Record<string, unknown>;
  const repository = validate(manifest);
  const rawFiles = manifest.files;
  if (!rawFiles || typeof rawFiles !== 'object' || Array.isArray(rawFiles)) throw new Error('The repository manifest is missing its YAML file index.');
  const files = rawFiles as PolicyFileIndex;
  for (const required of ['policyElements', 'rules', 'assessments', 'benchmarks'] as const) if (!files[required] || typeof files[required] !== 'object' || Array.isArray(files[required])) throw new Error(`The repository manifest is missing its ${required} YAML index.`);
  for (const [kind, ids] of Object.entries(files)) {
    if (!['policyElements', 'rules', 'assessments', 'benchmarks'].includes(kind) || !ids || typeof ids !== 'object' || Array.isArray(ids)) throw new Error(`Invalid ${kind} YAML file index.`);
    for (const [id, path] of Object.entries(ids as Record<string, unknown>)) { if (typeof path !== 'string') throw new Error(`Invalid YAML path for ${kind}.${id}.`); safeAbsolute(root, path); }
  }
  const policyElements = await Promise.all(repository.policyElements.map(item => readYaml(root, files.policyElements?.[item.id], 'policy-element')));
  const rules = await Promise.all(repository.rules.map(item => readYaml(root, files.rules?.[item.id], 'rule')));
  const assessments = await Promise.all(repository.assessments.map(item => readYaml(root, files.assessments?.[item.id], 'assessment')));
  const publications = await Promise.all(repository.publications.map(item => readYaml(root, files.benchmarks?.[item.id], 'benchmark')));
  const merged = validate({ ...repository, policyElements, rules, assessments, publications });
  return { ...merged, root, files: clone(files) };
}

export async function syncPolicyManifest(repository: FileBackedPolicyRepository): Promise<void> {
  await writeFile(join(repository.root, MANIFEST), `${JSON.stringify(manifestRepository(repository, repository.files), null, 2)}\n`, 'utf8');
}

export async function updateYamlScalar(root: string, path: string, yamlPath: string[], value: string, api?: any): Promise<void> {
  const absolute = safeAbsolute(root, path);
  const text = await readFile(absolute, 'utf8');
  const document = parseDocument(text);
  const keyPath = ['policy_element', ...yamlPath];
  document.setIn(keyPath, value);
  const next = String(document);
  if (api?.workspace?.openTextDocument && api.workspace.applyEdit && api.WorkspaceEdit && api.Uri) {
    const documentRef = await api.workspace.openTextDocument(api.Uri.file(absolute));
    const edit = new api.WorkspaceEdit();
    edit.replace(documentRef.uri, new api.Range(new api.Position(0, 0), documentRef.positionAt(documentRef.getText().length)), next);
    if (!await api.workspace.applyEdit(edit)) throw new Error(`VS Code refused the edit to ${path}.`);
    await documentRef.save();
  } else await writeFile(absolute, next, 'utf8');
}

export interface PublicationGenerationResult { outputRoot: string; generated: string[]; changed: string[]; unchanged: string[]; beforeRoot: string; }

/** Generate standalone, readable research publications; never claims 0.4.1 validity. */
export async function generateResearchPublications(repository: FileBackedPolicyRepository, outputRoot = join(repository.root, 'Publications', 'Generated')): Promise<PublicationGenerationResult> {
  const benchmarkRoot = join(outputRoot, 'Benchmarks');
  const manualRoot = join(outputRoot, 'Manuals');
  const beforeRoot = join(outputRoot, 'Before');
  await mkdir(benchmarkRoot, { recursive: true }); await mkdir(manualRoot, { recursive: true });
  const prior = new Map<string, string>();
  for (const [kind, dir] of [['Benchmarks', benchmarkRoot], ['Manuals', manualRoot] as const]) {
    try { for (const file of await readdir(dir)) if (file.endsWith('.yaml') || file.endsWith('.md')) prior.set(`${kind}/${file}`, await readFile(join(dir, file), 'utf8')); } catch { /* first generation */ }
  }
  await mkdir(beforeRoot, { recursive: true });
  for (const [key, content] of prior) await writeFile(join(beforeRoot, key.replace('/', '__')), content, 'utf8');
  const generated: string[] = [];
  for (const publication of repository.publications) {
    const rules = repository.rules.filter(rule => publication.ruleIds.includes(rule.id));
    const source = ['# Research publication — not normative SCAP-NG 0.4.1 content', '# Generated by SCAP-NG Policy Studio 0.5.0 research', `# Source corpus: ${repository.provenance.sourceCommit}`, '', 'publication:', `  id: ${publication.id}`, `  title: ${JSON.stringify(publication.title)}`, `  platform: ${publication.platform}`, `  version: ${publication.version}`, '  status: research_candidate', `  exception: ${JSON.stringify(publication.exception ?? '')}`, `  propagation: ${publication.propagation === 'excluded' ? 'excluded_by_explicit_exception' : 'included'}`, '  rules:'];
    for (const rule of rules) {
      const element = repository.policyElements.find(item => item.id === rule.policyElementId);
      source.push(`    - id: ${rule.id}`, `      source_rule_ids: [${rule.sourceRuleIds.join(', ')}]`, `      title: ${JSON.stringify(element?.title ?? rule.title)}`, `      proposed_requirement: ${JSON.stringify(publication.propagation === 'excluded' && publication.exceptionBaselineText ? publication.exceptionBaselineText : (element?.proposedText ?? rule.title))}`,  `      review_status: ${rule.reviewStatus}`, '      assessments:');
      for (const assessmentId of rule.assessmentIds) { const assessment = repository.assessments.find(item => item.id === assessmentId); source.push(`        - id: ${assessmentId}`, `          platform: ${JSON.stringify(assessment?.platform ?? '')}`, `          capability: ${JSON.stringify(assessment?.capability ?? '')}`, `          parameters: ${JSON.stringify(assessment?.parameters ?? {})}`); }
      if (element) { source.push('      source_provenance:'); for (const ref of element.sourceRefs) source.push(`        - rule_id: ${JSON.stringify(ref.ruleId)}`, `          title: ${JSON.stringify(ref.title)}`, `          benchmark: ${JSON.stringify(ref.benchmark)}`); }
    }
    const yamlPath = join(benchmarkRoot, `${safeId(publication.id)}.yaml`); const markdownPath = join(manualRoot, `${safeId(publication.id)}.md`);
    await writeFile(yamlPath, `${source.join('\n')}\n`, 'utf8');
    const md = [`# ${publication.title}`, '', '> **Research-only generated manual.** This is not a signed SCAP-NG Benchmark, not a compliance result, and not approved DISA content.', '', `- Platform: **${publication.platform}**`, `- Version: **${publication.version}**`, `- Source corpus commit: \`${repository.provenance.sourceCommit}\``, `- Policy Studio format: \`${repository.format}\``, publication.exception ? `- Explicit exception: **${publication.exception}**` : '', '', '## Requirements', ...rules.flatMap(rule => { const element = repository.policyElements.find(item => item.id === rule.policyElementId); const assessment = rule.assessmentIds.map(id => repository.assessments.find(item => item.id === id)).filter(Boolean).map(item => `${item!.title} (${item!.capability})`).join('; '); return [`### ${element?.title ?? rule.title}`, '', publication.propagation === 'excluded' && publication.exceptionBaselineText ? publication.exceptionBaselineText : (element?.proposedText ?? rule.title), '', `- Source Rule IDs: ${rule.sourceRuleIds.join(', ')}`, `- Implementation: ${assessment || 'not linked'}`, `- Review status: ${rule.reviewStatus}`, '']; }), '## Provenance', ...repository.provenance.sourceDescription.split('\n').map(line => `- ${line}`)];
    await writeFile(markdownPath, `${md.filter(Boolean).join('\n')}\n`, 'utf8'); generated.push(yamlPath, markdownPath);
  }
  const changed: string[] = []; const unchanged: string[] = [];
  for (const path of generated) {
    const isBenchmark = path.startsWith(`${benchmarkRoot}/`); const key = `${isBenchmark ? 'Benchmarks' : 'Manuals'}/${relative(isBenchmark ? benchmarkRoot : manualRoot, path)}`;
    const now = await readFile(path, 'utf8'); const old = prior.get(key);
    if (old !== undefined && old === now) unchanged.push(path); else changed.push(path);
  }
  return { outputRoot, generated, changed, unchanged, beforeRoot };
}

function demoReadme(): string { return `# DISA Policy Studio research workspace\n\nThis is a file-backed, editable 0.5.0 research demonstration.\n\n- Policies/Common: normalized candidate policy elements\n- Rules/Common: shared Rule relationships\n- Assessments/Common: platform-specific implementations\n- Benchmarks: standalone publication definitions\n- Publications/Generated: generated research-only Benchmarks and manuals\n\nThe YAML files preserve DISA source identifiers and provenance. They are not normative SCAP-NG 0.4.1 content, are not signed, and must not be used as compliance results. Use the Policy Studio refresh and publication actions after direct YAML edits.\n`; }
