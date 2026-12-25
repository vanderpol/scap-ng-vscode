# Questions and proposed guardrails for DISA review

| Topic | Proposed guardrail | Decision needed |
| --- | --- | --- |
| Authority | Source STIGs remain authoritative; Policy is optional metadata/publication input | Confirm acceptable governance |
| Equivalence | Candidate, parameterized, exception, and approved states are distinct | Define evidence for promotion |
| Scope | Rule/Assessment scope is explicit; no implicit platform or benchmark inheritance | Confirm minimum scope vocabulary |
| Versioning | Source IDs, Policy IDs, matcher version, reviewer, and publication IDs are retained | Select identifier/change model |
| Exceptions | Domain controller, product, applicability, manual, and organizational differences remain visible | Define automatic no-merge cases |
| Compilation | Unresolved candidates and parameters fail closed | Approve release gate |
| Consumer compatibility | Emit standalone signed Benchmarks; Compass/SCC need no Policy resolver | Confirm deployment model |
| Metrics | Candidate count is not labor savings; report gold-set precision/recall and false merges | Approve pilot success criteria |
| Security | Offline operation, provenance, deterministic output, independent signature/admission | Identify required assurance evidence |

## Recommended pilot decision

Approve only a research pilot with a small adjudicated corpus. Do not authorize
production normalization, automatic source replacement, or compliance-score changes
until DISA accepts the evidence model and release controls.
