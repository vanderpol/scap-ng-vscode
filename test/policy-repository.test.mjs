import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { parseDocument } from 'yaml';
import { materializePolicyWorkspace, loadFileBackedPolicyRepository, generateResearchPublications, updateYamlScalar } from '../dist/policy-repository.js';
import { validatePolicyRepository } from '../dist/policy-studio.js';

function repository() {
  return validatePolicyRepository({
    format: 'scap-ng.policy-authoring/0.5.0-research', status: 'proposed_not_normative',
    provenance: { researchCommit: 'research', sourceCommit: 'source', sourceDescription: 'fixture' },
    metrics: { policyElementCount: 1, ruleCount: 1, assessmentCount: 1, publicationCount: 1 },
    policyElements: [{ id: 'pe-1', title: 'Shared', proposedText: 'Original', reviewStatus: 'candidate', sourceRefs: [{ benchmark: 'DISA.zip', ruleId: 'SV-1', title: 'Original' }] }],
    rules: [{ id: 'r-1', title: 'Shared', policyElementId: 'pe-1', sourceRuleIds: ['SV-1'], reviewStatus: 'candidate', assessmentIds: ['a-1'], publicationIds: ['pub-1'] }],
    assessments: [{ id: 'a-1', title: 'Check', platform: 'Linux', capability: 'linux.test', sourceAssessmentId: 'a-source', reviewStatus: 'candidate', parameters: { source: '/etc/example' } }],
    publications: [{ id: 'pub-1', title: 'Linux STIG', platform: 'Linux', version: 'V1R1', ruleIds: ['r-1'] }]
  });
}

test('file-backed workspace round-trips YAML and preserves source provenance', async () => {
  const root = await mkdtemp(join(tmpdir(), 'scap-ng-policy-'));
  try {
    const materialized = await materializePolicyWorkspace(repository(), root);
    assert.match(await readFile(join(root, materialized.files.policyElements['pe-1']), 'utf8'), /SV-1/);
    const loaded = await loadFileBackedPolicyRepository(root, validatePolicyRepository);
    assert.equal(loaded.policyElements[0].proposedText, 'Original');
    await updateYamlScalar(root, loaded.files.policyElements['pe-1'], ['proposedText'], 'Changed');
    const edited = await loadFileBackedPolicyRepository(root, validatePolicyRepository);
    assert.equal(edited.policyElements[0].proposedText, 'Changed');
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('publication generation emits a benchmark and human-readable manual, then detects changes', async () => {
  const root = await mkdtemp(join(tmpdir(), 'scap-ng-policy-publish-'));
  try {
    const materialized = await materializePolicyWorkspace(repository(), root);
    const first = await generateResearchPublications(materialized);
    assert.equal(first.generated.length, 2);
    assert.equal(first.unchanged.length, 0);
    const firstYaml = await readFile(join(root, 'Publications/Generated/Benchmarks/pub-1.yaml'), 'utf8');
    assert.match(firstYaml, /Research publication/);
    assert.equal(parseDocument(firstYaml).errors.length, 0);
    const second = await generateResearchPublications(materialized);
    assert.equal(second.unchanged.length, 2);
    await updateYamlScalar(root, materialized.files.policyElements['pe-1'], ['proposedText'], 'Changed');
    const edited = await loadFileBackedPolicyRepository(root, validatePolicyRepository);
    const third = await generateResearchPublications(edited);
    assert.equal(third.changed.length, 2);
    assert.match(await readFile(join(root, 'Publications/Generated/Manuals/pub-1.md'), 'utf8'), /Changed/);
  } finally { await rm(root, { recursive: true, force: true }); }
});


test('platform Assessment edits change only publications that consume that implementation', async () => {
  const root = await mkdtemp(join(tmpdir(), 'scap-ng-policy-platform-'));
  try {
    // Add a second publication with an unrelated platform so the hash boundary is observable.
    const input = repository();
    input.publications.push({ id: 'pub-windows', title: 'Windows STIG', platform: 'Windows', version: '1', ruleIds: [] });
    const materialized = await materializePolicyWorkspace(input, root);
    const first = await generateResearchPublications(materialized);
    const assessmentPath = join(root, materialized.files.assessments['a-1']);
    const original = await readFile(assessmentPath, 'utf8');
    await writeFile(assessmentPath, original.replace('/etc/example', '/etc/changed'), 'utf8');
    const edited = await loadFileBackedPolicyRepository(root, validatePolicyRepository);
    const second = await generateResearchPublications(edited);
    assert.ok(second.changed.some(path => path.endsWith('pub-1.yaml')));
    assert.ok(second.unchanged.some(path => path.endsWith('pub-windows.yaml')));
    assert.equal(first.generated.length, 4);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('file-backed loader rejects manifest paths outside the selected workspace', async () => {
  const root = await mkdtemp(join(tmpdir(), 'scap-ng-policy-path-'));
  try {
    await materializePolicyWorkspace(repository(), root);
    const manifestPath = join(root, 'policy-repository.json');
    const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
    manifest.files.policyElements['pe-1'] = '../outside.yaml';
    await writeFile(manifestPath, JSON.stringify(manifest), 'utf8');
    await assert.rejects(() => loadFileBackedPolicyRepository(root, validatePolicyRepository), /escapes/);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test('DISA-derived demonstration includes all five adjudication dispositions with source evidence', async () => {
  const fixture = JSON.parse(await readFile(new URL('../docs/research/policy-0.5.0-demo/policy-repository.json', import.meta.url), 'utf8'));
  const loaded = validatePolicyRepository(fixture);
  const cases = loaded.policyElements.map(item => item.researchCase).filter(Boolean);
  assert.deepEqual(new Set(cases.map(item => item.category)), new Set(['windows', 'linux']));
  assert.equal(cases.length, 7);
  assert.ok(cases.some(item => item.decision === 'identical_requirement_and_implementation'));
  assert.ok(cases.some(item => item.decision === 'equivalent_requirement_with_different_implementation'));
  assert.ok(cases.some(item => item.decision === 'equivalent_requirement_with_different_parameters'));
  assert.ok(cases.some(item => item.decision === 'related_but_independently_maintained'));
  assert.ok(cases.some(item => item.decision === 'incorrect_match'));
  for (const item of cases) assert.ok(item.sourceEvidence?.left && item.sourceEvidence?.right || item.sourceEvidence?.left || item.sourceEvidence?.right);
});
