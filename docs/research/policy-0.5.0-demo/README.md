# SCAP-NG 0.5.0 Policy Studio demonstration

This directory contains a small, research-only normalized authoring fixture for
an early DISA demonstration. It is intentionally **not** a SCAP-NG 0.4.1
Benchmark, Assessment, production content release, or compliance result.

Open the VS Code command **SCAP-NG: Open 0.5.0 Policy Studio (research)** to
view it. The panel demonstrates:

- a Policy Element linked to multiple source Rules;
- platform-specific Assessment implementations;
- parameterized candidates that are not silently merged;
- an explicit publication exception; and
- a proposed shared-text change preview showing affected versus unchanged
  standalone Benchmark publications.

The preview is in memory only. It does not rewrite YAML, invoke Compass, alter
the active 0.4.1 pack, resolve Policy at runtime, or sign/publish content.
The repository may be replaced with another JSON document using the panel's
**Open normalized repository** action. It must use the deliberately small
`scap-ng.policy-authoring/0.5.0-research` exchange format and include complete
provenance and reference integrity.

## Provenance

- Research branch: `scap-ng-tools@codex/policy-050-independent-metrics-20261225`
- Independent-metrics commit: `365bf938f9c38762f9c226a7be7c2f6804e4c01a`
- Research receipt baseline: `9d212d6ad524e77088de6542ef1aae63932e04b2`
- Source corpus pin: `543f06048a7a6b418649f45d8d3e9b6dc1d551b1`
- The relationships shown are candidate or parameterized matches and require
  human/DISA adjudication. They must not be presented as approved equivalence.

## Proposed 0.5.0 boundary

The eventual normalized layer should be optional and authoring/publication
oriented. A compiler should materialize independent, self-contained Benchmark
views so existing Compass, SCC, signing, tailoring, and downstream consumers
continue to operate without a Policy resolver or network access.

## Visual qualification receipt — 2026-12-25

The research command was opened from an isolated, installed VSIX in a real VS Code
Extension Development Host. The active window title was
`SCAP-NG Policy Studio (0.5.0 research)`. Screenshot:

- `policy-studio-host-20261225.png`

Installed VSIX SHA-256:

```text
884911e7dfa0201a07bef345fb56b1872834e8a29aab06a862e82ee2737b56b7
```

The host probe recorded the command as registered and executed. The screenshot
qualifies presentation only; it does not qualify normalization semantics or
scanner equivalence.


Independent adjudication receipt: `reports/INDEPENDENT-ADJUDICATION-20261225.md` in Tools, containing all 470 provisional source-backed opinions, family sensitivity scenarios, and simulated release comparisons.
