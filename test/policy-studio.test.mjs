import test from 'node:test';
import assert from 'node:assert/strict';
import { previewPolicyChange, validatePolicyRepository } from '../dist/policy-studio.js';

function repository() {
  return validatePolicyRepository({
    format: 'scap-ng.policy-authoring/0.5.0-research',
    status: 'proposed_not_normative',
    provenance: { researchCommit: 'research', sourceCommit: 'source', sourceDescription: 'fixture' },
    metrics: { policyElementCount: 1, ruleCount: 1, assessmentCount: 1, publicationCount: 2 },
    policyElements: [{ id: 'pe-1', title: 'Shared', proposedText: 'Original', reviewStatus: 'candidate', sourceRefs: [{ benchmark: 'b', ruleId: 'SV-1', title: 'Shared' }] }],
    rules: [{ id: 'r-1', title: 'Shared', policyElementId: 'pe-1', sourceRuleIds: ['SV-1'], reviewStatus: 'candidate', assessmentIds: ['a-1'], publicationIds: ['pub-1'] }],
    assessments: [{ id: 'a-1', title: 'Check', platform: 'Windows', capability: 'windows.test', sourceAssessmentId: 'shared-a', reviewStatus: 'candidate' }],
    publications: [{ id: 'pub-1', title: 'Affected', platform: 'Windows', version: '1', ruleIds: ['r-1'] }, { id: 'pub-2', title: 'Unchanged', platform: 'Linux', version: '1', ruleIds: [] }]
  });
}

test('policy repository validation rejects missing provenance and dangling references', () => {
  assert.throws(() => validatePolicyRepository({ format: 'scap-ng.policy-authoring/0.5.0-research', status: 'x', metrics: {}, policyElements: [], rules: [], assessments: [], publications: [] }), /provenance/);
  const value = repository();
  assert.throws(() => validatePolicyRepository({ ...value, rules: [{ ...value.rules[0], assessmentIds: ['missing'] }] }), /missing Assessment/);
});

test('policy preview identifies only publications reached by the changed Policy Element', () => {
  const value = repository();
  const preview = previewPolicyChange(value, 'pe-1', 'Changed');
  assert.equal(preview.proposedText, 'Changed');
  assert.deepEqual(preview.affectedPublications.map(item => item.id), ['pub-1']);
  assert.deepEqual(preview.unchangedPublications.map(item => item.id), ['pub-2']);
  assert.deepEqual(preview.affectedAssessments.map(item => item.id), ['a-1']);
});

test('explicit publication exceptions are excluded from shared propagation', () => {
  const value = repository();
  value.publications.push({ id: 'pub-exception', title: 'Exception publication', platform: 'Windows', version: '1', ruleIds: ['r-1'], exception: 'maintained independently', propagation: 'excluded', exceptionBaselineText: 'Original' });
  const preview = previewPolicyChange(value, 'pe-1', 'Changed');
  assert.deepEqual(preview.affectedPublications.map(item => item.id), ['pub-1']);
  assert.deepEqual(preview.excludedPublications.map(item => item.id), ['pub-exception']);
  assert.deepEqual(preview.unchangedPublications.map(item => item.id), ['pub-2', 'pub-exception']);
});
