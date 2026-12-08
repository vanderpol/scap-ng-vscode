# Current SCAP-NG 0.4.1 editor cutover — 2026-12-05

This repository now consumes the current canonical 0.4.1 schema family that
contains the owner-approved declarative Benchmark CPE identity contract.

## Exact tuple

| Input | Pin |
|---|---|
| Canonical SCAP-NG | `2d983fcbd7b2367d567ca8ccc689a378d08905e4` |
| Flat schema family | `dc650646a24e727e68de242027cca3058683accc531f07bf6ace217609755b24` |
| Tools pack generator | `scap-ng-tools@fc857c96bbb850168cc730e55d03e18d4ea895c7` |
| Editor pack | 239 resources, 101 active capabilities |
| Pack manifest SHA-256 | `51a96cbe8e596be475804cbc1eeae85ccacaacef729c137c167973fc4b47939c` |
| Pack resource identity SHA-256 | `ca00d6ea05749956ed393154693c21a6189993bcbe52dd9b32b6b71f9270cdc1` |
| OVAL 5.12.3 | `2f140ee5c5dd1ed9606fcd5afc301f6baeb48706` |

The previous d1ab/238-resource pack remains historical qualification evidence;
it is not an alternate runtime grammar.

## Why this is still 0.4.1

Canonical PR #125/#126 added an optional, source-preserving CPE metadata
contract approved under canonical Issue #70. It preserves exact CPE 2.2/2.3
spelling, binding and provenance on `benchmark.platform`, and supports an
unambiguous expected-identity echo in Benchmark Results. It does **not** match
CPEs, gate scans, create synthetic Assessments, or alter executable
applicability semantics. Tools PR #116 implemented the corresponding converter
passthrough and repinned the pack atomically.

## Qualification boundary

The pin and pack are schema/editor qualified only. They do not prove converter
runtime equivalence, RI execution, SCC equivalence, or CPE matching. Historical
`direct-slice` content is not rewritten or promoted. A newly generated Ubuntu
V1R6 conversion may be materialized only after its source/provenance, schema,
reference graph and converter qualification gates pass.

## Reproduction

```sh
npm run bootstrap:pack
npm run verify:offline
npm run lint
npm test
SCAP_NG_METADATA_PACK=.external/editor-pack \
SCAP_NG_SOURCE_ROOT=.external/scap-ng \
npm run test:integration
```
