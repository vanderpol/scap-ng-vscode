# Normalization metric ledger and qualification plan

## Recorded fixture metrics

These values are copied from the research fixture's pinned receipt and are not current
production or DISA metrics. Recompute them from the exact source corpus and Tools
commit before presenting them as measured results.

| Metric | Value | Required reproduction |
| --- | ---: | --- |
| Source Rule records | 9,257 | Exact source corpus pin `543f06048a7a6b418649f45d8d3e9b6dc1d551b1` |
| Candidate reuse percentage | 78.55% | Re-run matcher at Tools receipt `9d212d6ad524e77088de6542ef1aae63932e04b2` |
| Exact Assessment reuse | 761 | Re-run identity/deduplication ledger |
| Demo Policy Elements | 2 | `policy-repository.json` |
| Demo candidate Rules | 3 | `policy-repository.json` |
| Demo publications | 5 | `policy-repository.json` |

## Gold-set protocol

Create a stratified sample before tuning the matcher. Include exact text matches,
near-duplicates, platform/version variants, domain-controller variants, organizational
inputs, manual procedures, different applicability, and known non-equivalences.
Independent reviewers label each pair as:

- `equivalent`;
- `equivalent_with_explicit_parameters`;
- `related_but_not_equivalent`; or
- `distinct`.

Freeze reviewer labels and the matcher version before calculating results.

- **Precision:** approved equivalent proposals / all equivalent proposals.
- **Recall:** approved equivalent proposals found / all equivalent pairs in the gold set.
- **False-merge rate:** proposals labeled related/distinct that would have been
  published as one requirement without adjudication.
- **Reviewer agreement:** agreement and adjudication notes by category.
- **Publication integrity:** every accepted candidate compiles to the same independent
  source publications with complete provenance and no unresolved parameter.

No automatic merge or publication should be enabled until the false-merge threshold,
reviewer agreement, and publication reproducibility criteria are approved.

## Independent qualification update — 2026-12-25

The independent Tools receipt (`independent-metrics-20261225.json`) verified:

- 65 individual source archives;
- 9,257 XCCDF Rules;
- 65/65 source SHA-256 matches against the pinned manifest; and
- 761 strict Assessment identities shared by multiple source Rules.

It also added a fresh challenge-only reconstruction and corrected the interpretation of the candidate savings layers. The v3
`7,793 shared Rules` count starts from 10,945 Policy Elements, not 9,257 source
Rules. Retaining the 282 source-only Rules gives 8,075 text-seed candidate
records, not 7,793 maintained requirements.

### Presentation rule

Do not present 4,050, 78.55%, 85.46%, or 84.04% as the number or percentage of
approved reusable requirements. Their arithmetic is internally consistent, but
the original combined-edge graph and scope-selection ledger were not retained
for independent regeneration. Use the following sensitivity table instead:

| Scenario | Records | Candidate reduction | Qualification |
| --- | ---: | ---: | --- |
| Current source maintenance | 9,257 | 0 | Defensible baseline |
| Exact Assessment identity | 8,360 | 897 / 9.69% | Candidate only |
| Exact normalized text + held Rules | 8,075 | 1,182 / 12.77% | Candidate only |
| Structural Assessment graph | 4,967 | 4,290 / 46.34% | High-risk candidate |
| Historical combined graph | 4,050 | 5,207 / 56.25% | Not independently regenerated |
| Fresh challenge-only graph | 3,659 | 5,598 / 60.47% | Deliberately simple sensitivity check; not semantic approval |

All scenarios preserve 65 standalone publication views. The challenge-only result is a sensitivity analysis: it intentionally uses only normalized
source Rule IDs, titles, NIST IDs, and Policy Element IDs, and excludes parameters,
applicability, severity, manual procedures, and matcher state. Actual labor savings,
quarterly change reduction, precision, recall, false-merge rate, and reviewer agreement
remain unmeasured.

## Independent adjudication update — 2026-12-25

A separate Codex-assisted source comparison evaluated all 470 pending review rows
without executing the original matcher. It compared pinned XCCDF titles/discussions,
embedded OVAL definition graphs, and OCIL procedures, retaining archive hashes and
source Rule IDs for every opinion.

| Opinion | Rows |
| --- | ---: |
| Identical requirement and implementation | 55 |
| Equivalent requirement, different implementation | 8 |
| Equivalent requirement, different parameters | 77 |
| Related but independently maintained | 104 |
| Incorrect match | 202 |
| Insufficient information | 24 |

The 140 provisional consolidation opinions are a review-fixture result only. The
202 incorrect opinions demonstrate that structural and parameter similarity cannot
be treated as semantic equivalence. See the full source-backed receipt in Tools:
`reports/INDEPENDENT-ADJUDICATION-20261225.md`.
