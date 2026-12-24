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
