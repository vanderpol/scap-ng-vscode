# SCAP-NG 0.5.0 Policy Normalization — DISA discussion draft

**Status:** research proposal; not normative, not DISA-approved, and not a compliance result.

## Objective

Reduce duplicated authoring and maintenance work across related STIGs while preserving
source authority, platform-specific behavior, exceptions, signatures, and independent
publication. The proposal adds an **optional 0.5.0 authoring/publication layer**; it
does not change the 0.4.1 runtime contract or require Compass/SCC to understand Policy
records.

## Proposed model

1. **Source requirements remain authoritative.** A source Rule, Assessment, benchmark,
   version, discussion text, applicability condition, and provenance are retained.
2. **Policy Elements express proposed common intent.** A candidate relationship links
   source Rules; it does not erase or silently rewrite them.
3. **Parameters are explicit.** Platform, product, version, scope, and organization
   values are bound at publication time rather than inherited implicitly.
4. **Exceptions are first-class.** Domain-controller, platform, product, and policy
   differences remain visible and require review.
5. **Publication compiles to independent 0.4.1-compatible Benchmarks.** Existing
   signing, tailoring, Compass, SCC, and downstream ingestion continue to work without
   a Policy resolver or network access.
6. **Human/DISA adjudication is mandatory for equivalence.** Text similarity or shared
   collection code is only a candidate signal.

## Demonstrable value

The editor prototype shows a Policy Element fan-out to Windows and Ubuntu source Rules,
platform-specific Assessments, explicit parameters, an exception, provenance, review
labels, and an in-memory change-impact preview. It intentionally does **not** claim
that the candidate mappings are semantically equivalent or that the reported research
counts equal labor savings.

The fixture currently records the following research metrics from the pinned research
receipt; these are briefing inputs, not independently requalified results:

| Metric | Recorded value | Qualification boundary |
| --- | ---: | --- |
| Source Rules in research corpus | 9,257 | Reproduce from the exact Tools/source pins |
| Candidate reuse percentage | 78.55% | Candidate structural similarity, not approved reuse |
| Exact Assessment reuse | 761 | Verify definition and deduplication rules before use |
| Demo Policy Elements | 2 | Small illustrative fixture |
| Demo publications | 5 | Standalone publication fan-out preview |

## Proposed pilot

Start with a bounded, adjudicated slice: one Windows audit-policy family, one Linux
password-policy family, and a deliberately difficult control set containing platform
exceptions, different applicability, manual/organizational input, and near-duplicate
wording. Produce both normalized candidates and independently compiled publications.

The pilot succeeds only if it measures semantic precision, recall, false-merge rate,
reviewer agreement, publication reproducibility, and runtime equivalence. It must not
be judged by candidate count or estimated savings alone.

## Decisions requested from DISA

- Is an optional normalized policy/publication layer acceptable if source STIGs and
  signed standalone publications remain authoritative?
- What evidence is required to label two Rules equivalent, parameterized-equivalent,
  or merely related?
- Which version, platform, applicability, organizational-input, and exception
  differences must prevent a merge?
- What identifier and change-control model should survive publication and benchmark
  updates?
- Which pilot family and adjudicators should establish the gold set?

## Independent metric qualification (2026-12-25)

A separate Tools research branch independently counted the pinned source XML
rather than trusting the matcher summary: **65 archives and 9,257 Rules**, with
all 65 archive hashes matching the source manifest. It independently aggregated
the retained v3 occurrences and found these candidate record populations:

| Interpretation | Candidate maintained records | Potential reduction |
| --- | ---: | ---: |
| No normalization | 9,257 | 0 |
| Exact shared Assessment identity | 8,360 | 897 / 9.69% |
| Exact normalized-text seed plus held Rules | 8,075 | 1,182 / 12.77% |
| Structural Assessment candidate graph | 4,967 | 4,290 / 46.34% |
| Previously reported combined graph | 4,050 | 5,207 / 56.25% |
| Fresh challenge-only reconstruction | 3,659 | 5,598 / 60.47% |

Only the first row is an existing maintenance baseline. The other rows are
research candidates, not approved semantic requirements. The reported 78.55%,
85.46%, and 84.04% percentages have reconciled arithmetic, but their original
edge list and scope-selection ledger were not retained well enough to reproduce
the graph independently. They must be presented as historical candidate
statistics, not validated reuse rates.

The current defensible DISA answer is therefore **9,257 source Rule records and
65 independent publications, with the eventual unique maintained requirement
count unresolved pending adjudication**. The fresh 3,659-component graph is a challenge-only sensitivity result, not a savings claim. See the Tools report
`INDEPENDENT-METRICS-VALIDATION-20261225.md` for methodology, false-match
examples, and explicit holds.

## Final pre-meeting research update

The independent source adjudication of all 470 pending pairs produced 140 provisional
consolidation opinions, 104 related-but-separate opinions, 202 incorrect-match
opinions, and 24 insufficient-information opinions. This is an additional Codex
opinion, not a human/DISA gold set. The high incorrect-match count is useful evidence
that the pilot must require explicit adjudication rather than automatically trusting
title, CCI, NIST, or structural similarity.

The family sensitivity and simulated-release tables are in the metric ledger. The
recommended meeting proposal remains an optional authoring/publication pilot; leave
the 0.5.0 normative schema undecided pending a joint Linux/Windows gold-set pilot.
