# 0.5.0 Policy Studio — live demo script

**Target duration:** 8–10 minutes. **Demo status:** research-only.

## Preparation

1. Use the branch's built VSIX and record its SHA-256.
2. Open a clean VS Code profile with the VSIX installed and no network dependency.
3. Run `npm run demo:materialize -- /tmp` or use **Create file-backed demo**, then open `/tmp/DISA-STIG-Repository` as a VS Code workspace.
4. Keep the native YAML view and Explorer available; all edits target the research workspace and no 0.4.1 file is rewritten.

## Walkthrough

1. Run **SCAP-NG: Open 0.5.0 Policy Studio (research)**.
2. Point out the banner: this is proposed, non-normative, and not a compliance result.
3. Show the two Policy Elements and the metrics. Explain that the counts are fixture
   metadata and candidate research metrics, not savings claims.
4. Expand the Windows audit-policy candidate. Show source Rule IDs, source benchmark
   names, the shared candidate Assessment, and the domain-controller exception.
5. Expand the Ubuntu password candidate. Show that maximum and minimum lifetime are
   separate Rules with explicit parameters; they are not silently merged into one
   Boolean requirement.
6. Change the proposed text for a Policy Element, select **Preview affected
   publications**, then **Save shared requirement to YAML**. Explain the
   affected/unchanged fan-out and the explicit DC exception.
7. Open the selected Policy Element YAML and a platform Assessment YAML in the native
   editor. Edit the Assessment parameter, refresh, and show its publication boundary.
8. Select **Generate publications + diff**. Show the generated standalone Benchmark,
   human-readable manual and native VS Code before/after diff. These outputs remain
   research-only; a future compiler would still need independent qualification/signing.
9. Show the 0.4.1 source editor separately and run the installed-host qualification
   receipt. This demonstrates packaging/editor operation, not scanner equivalence.

## Questions to invite

- Which apparent matches should be in the pilot gold set?
- Which platform or applicability difference is an automatic no-merge?
- What evidence is required before a candidate can be labeled equivalent?
- What source, reviewer, and publication lineage must appear in a signed release?
