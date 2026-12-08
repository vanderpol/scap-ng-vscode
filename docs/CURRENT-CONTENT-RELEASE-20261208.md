# Current SCAP-NG authoring content input — 2026-12-08

The current authoring input for VS Code content browsing is the public
`scap-ng-content` metadata release, not the historical November corpus and not
the RI archive:

- Release: [`scap-ng-content-0.1.0-20261208-metadata`](https://github.com/vanderpol/scap-ng-content/releases/tag/scap-ng-content-0.1.0-20261208-metadata)
- Editor input: [`scap-ng-content-authoring-0.1.0-20261208-metadata.tar.zst`](https://github.com/vanderpol/scap-ng-content/releases/download/scap-ng-content-0.1.0-20261208-metadata/scap-ng-content-authoring-0.1.0-20261208-metadata.tar.zst)
- Full metadata manifest: [`full65-20261208-metadata-manifest.json`](https://github.com/vanderpol/scap-ng-content/releases/download/scap-ng-content-0.1.0-20261208-metadata/full65-20261208-metadata-manifest.json)
- Repository manifest source: `scap-ng-content@4e098b0feba66e5c57b263a961d5150bdb260ab2`
- Tools converter: `scap-ng-tools@6661194a9bbca7b4227f452777d8da302f800165`
- Canonical schema: `scap-ng@2d983fcbd7b2367d567ca8ccc689a378d08905e4`
- Source corpus: `scap-content-library@543f06048a7a6b418649f45d8d3e9b6dc1d551b1`

The authoring archive SHA-256 is
`f418ccdb91861aeecc09dbd99ffaee0e67969d8ba10c4aa1b696fe2db33ac300` and the
full manifest SHA-256 is
`eba9ccda867e393b41638a859a840c6d8a8b01e9eb8584a1ef9cc110d39f9d48`.
Verify the archive against the release `checksums.txt` before use. The archive
contains 65 per-Benchmark authoring packages under
`authoring/<benchmark-id>/<benchmark-version>/`.

The verified local extraction used for this checkout is:

```text
.external/scap-ng-content-20261208-metadata/authoring/scap-ng-content-authoring-0.1.0-20261208-metadata/authoring
```

For a clean clone, fetch and verify it with:

```sh
npm run bootstrap:content
# or, after the assets are cached:
npm run verify:content:offline
```

This is schema-valid authoring/conversion metadata with an explicit proof
boundary. It is not RI execution proof, SCC equivalence proof, or native
Windows qualification. Do not substitute the similarly named RI archive.
