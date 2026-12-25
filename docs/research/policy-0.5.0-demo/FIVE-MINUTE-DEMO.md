# Five-minute DISA demonstration

This is an optional SCAP-NG 0.5.0 research authoring layer. It is not the
0.4.1 schema, a scanner, signed content, or a compliance result.

1. Run `npm run demo:materialize -- /tmp` (or use **Create file-backed demo**). The selected source-backed cases are documented in `ADJUDICATED-EXAMPLES.md`.
2. Open the generated `DISA-STIG-Repository` folder in VS Code and run
   **SCAP-NG: Open 0.5.0 Policy Studio (research)**.
3. Show `Policies/Common/PE-pe-windows-audit-process-creation.yaml` and its
   DISA source Rule IDs/provenance. Show `Rules/Common` and the platform
   `Assessments/Windows-10-11-Server` files in the Explorer.
4. Select **Audit process creation successes** or the Windows WinRM example, edit the requirement, click
   **Preview affected publications**, then **Save shared requirement to YAML**.
   The Windows publications fan out; the Server 2012 DC publication is marked
   as an explicit propagation exception.
5. Click **Generate publications + diff**. Open a generated Benchmark YAML and
   a generated Markdown manual. The generated files are clearly labelled
   research-only and retain source IDs, review status and provenance.
6. Open an Assessment YAML, change a platform parameter, refresh, regenerate,
   and show that only publications referencing that implementation change.

Use VS Code's native Explorer, YAML editor, Undo, and Diff views. Do not claim
that generated YAML is an accepted SCAP-NG Benchmark or that candidate matches
are DISA-approved.
