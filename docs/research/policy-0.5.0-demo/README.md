# SCAP-NG 0.5.0 Policy Studio demonstration

This directory contains a small, research-only normalized authoring fixture for
an early DISA demonstration. It is intentionally **not** a SCAP-NG 0.4.1
Benchmark, Assessment, production content release, or compliance result.

Open **SCAP-NG: Open 0.5.0 Policy Studio (research)**. The panel can now create
or open a file-backed `DISA-STIG-Repository` workspace. The workspace contains
human-readable YAML source files:

```text
Policies/Common/                 normalized candidate Policy Elements
Rules/Common/                    shared Rule relationships
Assessments/<platform>/          platform-specific implementations
Benchmarks/                      standalone publication definitions
Publications/Generated/          generated research-only YAML and manuals
```

The demonstration supports:

- Policy Element → Rule → Assessment → Benchmark navigation;
- direct native YAML editing and selected graphical shared-text editing;
- YAML reload validation, VS Code undo, and reset to the fixture;
- impact preview for shared changes, including explicit propagation exceptions;
- platform-specific Assessment edits with publication fan-out boundaries;
- standalone research Benchmark YAML, Markdown manuals, and native VS Code diff;
- source identifiers, review status and provenance retained in generated output.

The fixture uses DISA-derived identifiers and source references from the pinned
research corpus. Candidate relationships remain review-labelled and are not
DISA-approved. No generated file is signed, accepted by Compass, or qualified
as SCAP-NG 0.4.1 content. Publication generation is an authoring/presentation
experiment only; it does not invoke a scanner or fabricate compliance results.

## Reproduce and reset

From the extension repository:

```sh
npm run demo:materialize -- /tmp
# Open /tmp/DISA-STIG-Repository in VS Code
npm run demo:reset -- /tmp/DISA-STIG-Repository
```

The reset command refuses targets not named `DISA-STIG-Repository`. The panel
also offers the same guarded reset after confirmation.

## Provenance

- Source corpus pin: `543f06048a7a6b418649f45d8d3e9b6dc1d551b1`
- Research metrics and independent adjudication: Tools `365bf931bf48cc562ddff20d84e2897b36c236cf`
- Canonical production schema remains SCAP-NG 0.4.1 at `2d983fcbd7b2367d567ca8ccc689a378d08905e4`
- The optional authoring exchange is research-only and does not alter that schema.

## Qualification boundary

Automated tests qualify file-backed round trips, validation, source edits,
publication fan-out, explicit exceptions and path safety. The installed-host
probe qualifies command registration and ordinary extension activation, but a
new screenshot of this file-backed workflow remains a separate visual receipt.
Schema validity, publication generation and scanner/runtime qualification are
separate gates.

See `FIVE-MINUTE-DEMO.md` and `FIFTEEN-MINUTE-WALKTHROUGH.md` for meeting
scripts.
