# VS Code Studio retrospective handoff (2026-12-04)

**Non-normative project memory.** The current `AGENTS.md`, canonical 0.4.1 schema commit/pack, current code and tests supersede historical implementation status. No application code or historical transcript is modified here.

## Durable user requirements

- Make native SCAP-NG authoring understandable to STIG authors who are not OVAL experts. YAML remains a first-class source of truth; graphical and guided views are synchronized views, not competing models.
- Use the wide monitor: compact navigation/tree, central structured inspector and contextual help/source area. Keep human-readable Test summaries and explain what a check does, while never fabricating runtime PASS/FAIL.
- Support complex existing Assessments, not only toy wizard output. Every schema field should be editable with schema-derived controls, including arrays, dynamic keys, nested logic, Variables, Inputs, Objects and references.
- Preserve comments, anchors, quoting, inline/block style and unrelated bytes. A no-op open/save should be byte-identical where possible; a targeted graphical edit should produce a targeted YAML mutation, undo/redo and a reviewable diff. Never silently reserialize an entire document.
- Use one active canonical 0.4.1 pack. Historical 0.4.0 or old sample archives may be read only as explicitly diagnosed legacy material, never as current authoring examples or a silent compatibility grammar.
- Provide offline operation and pinned provenance. About/diagnostics should show schema/source/pack identity. A schema-valid editor document is not proof that RI can execute it.

## Repeated corrections and rejected approaches

- Context-free dictionary autocomplete was rejected: suggestions must be scoped to the current schema location, capability and operator.
- Incremental autocomplete patches were rejected in favor of a schema-driven architecture and a real extension-host test.
- Read-only YAML preview was rejected for the current workflow; Source YAML plus Graphical/Structured editing are the supported synchronized surfaces, with Guided/New Assessment Wizard coordinated separately.
- Hard-coded editor enums, duplicate “schema-lite” metadata and a moving-main dependency were rejected. Use the exact offline pack and canonical schemas/vocabulary.
- Historical corpus files are not safe templates: old Assessment paths, noisy per-field result shapes and stale 0.4.0 structures must be explicitly labeled, not silently repaired or promoted.
- A new result-network schema is not an editor-only implementation detail. If schemas/results change, the editor pack/pins and fixture qualification must be coordinated, but RI runtime claims remain separate.

## Qualification and handoff rules

Check exact pack manifest/source SHA, resource counts/digests and offline closure before testing UI behavior. Test positive and negative schema cases, stale-version diagnosis, comments/anchors/inline YAML, no-op byte identity, targeted edit/undo/redo, dynamic fields, invalid references and real extension-host/VSIX behavior. Distinguish parse/schema/graph/compiler/editor diagnostics from independent runtime proof.

Do not copy credentials, host data, raw benchmark evidence or large scan outputs into this knowledge base. Keep source-linked receipts and generated artifacts external or in their designated evidence locations. Do not claim that mock JSON, converter output or SCC output demonstrates RI execution.
