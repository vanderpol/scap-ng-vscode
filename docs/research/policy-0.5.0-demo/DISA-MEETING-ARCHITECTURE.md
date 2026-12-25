# Proposed 0.5.0 normalization architecture

```mermaid
flowchart LR
  A[Authoritative STIG sources] --> B[Ingestion + provenance]
  B --> C[Candidate matcher]
  C --> D[Human / DISA adjudication]
  D --> E[Optional Policy repository]
  E --> F[Publication compiler]
  F --> G[Standalone 0.4.1 Benchmark + Assessment views]
  G --> H[Existing signing and release gates]
  H --> I[Compass / SCC / downstream consumers]
  A --> J[Direct standalone publication path]
  J --> H
```

## Trust boundaries

- **Ingestion** may preserve source material and metadata, but cannot declare
  equivalence.
- **Candidate matching** is advisory. It can propose structural, textual, or
  parameterized relationships and must retain its algorithm version and input pins.
- **Adjudication** is the authority for the proposal's review state. A candidate may
  be rejected, split, parameterized, or marked as an explicit exception.
- **Policy storage** is optional. A consumer that only receives compiled Benchmarks
  never needs to resolve the Policy graph.
- **Publication compilation** must fail closed on unresolved candidates, missing
  parameters, unsupported targets, ambiguous scope, or missing source provenance.
- **Signing and runtime** remain unchanged. A compiled artifact is independently
  schema-validated, qualified, signed, admitted, and tested as normal content.

## Non-goals for the proposal

- No automatic deletion of source Rules.
- No implicit inheritance of platform, version, scope, or organizational values.
- No change to SCAP-NG 0.4.1 evaluation semantics.
- No runtime network lookup or Policy resolution by Compass.
- No claim that shared text, shared collection, or a passing result proves equivalence.
