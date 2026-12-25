# Fifteen-minute technical walkthrough

## 0–2 minutes: provenance and boundary

Open the workspace README and `policy-repository.json`. Point out the source
corpus commit, research format, candidate review labels, original DISA Rule IDs,
and the explicit warning that this is not 0.4.1 runtime content.

## 2–6 minutes: normalized relationships

Use `ADJUDICATED-EXAMPLES.md` to explain that the five visible dispositions are automated, source-backed opinions pending DISA review. Include the deliberately rejected RHEL 7/Ubuntu 24 case.

Use Policy Studio to navigate Policy Element → shared Rule → platform
Assessment → standalone Benchmark. Open the YAML files in VS Code and show that
the editor is operating on files, not a hardcoded presentation table.

## 6–9 minutes: shared change

Edit the shared Policy Element graphically and save it. Refresh from YAML, open
the native diff, and inspect the publication impact preview. The explicit DC
exception remains independently maintained; it is not silently rewritten.

## 9–12 minutes: platform-specific change

Open `Assessments/Ubuntu/assessment-ubuntu-password-lifetime.yaml` or a Windows
Assessment. Edit a parameter in native YAML, refresh and regenerate. Compare the
Ubuntu publication and a Windows publication. The platform implementation is
kept separate from shared policy text.

## 12–14 minutes: publication and manual

Generate standalone research Benchmark YAML and human-readable Markdown. Show
source references, implementation capability, parameters, version and
provenance. Use VS Code's native `vscode.diff` view between the prior and new
publication.

## 14–15 minutes: honesty and reset

Mention the RHEL 9→10 challenge: zero strict unchanged does not mean zero policy reuse; the demo separates wording, intent, implementation and version signals.

Show the candidate/exception labels and explain that schema validity,
publication generation, and runtime scanner qualification are separate gates.
Run `npm run demo:reset -- /tmp/DISA-STIG-Repository` or use **Reset demo
workspace**. Preserve the generated before snapshot for review; do not sign or
scan this research output.
