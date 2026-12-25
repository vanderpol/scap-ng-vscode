# DISA-derived example set — source-backed research cases

This is a deliberately small demonstration set selected from the pinned
65-Benchmark research corpus (`scap-ng-content@543f06048a7a6b418649f45d8d3e9b6dc1d551b1`).
The cases are **automated classification opinions pending DISA/expert review**;
they are not a gold set, approval, or a false-positive rate for the full corpus.
The full 470-row receipt remains in Tools PR #164:
`reports/independent-adjudication-20261225.json`.

The corresponding editable YAML files are created under `Policies/Common/`,
`Rules/Common/`, `Assessments/<platform>/`, and `Benchmarks/` by
`npm run demo:materialize`. Each Policy Element preserves source archive names,
source Rule IDs, and the selected evidence fields.

## Selected cases

| Case | Classification | Source example | Demonstration disposition |
|---|---|---|---|
| `review-be351dde97078349b3a104e0` | Identical requirement and implementation | Windows 11 `SV-253416` ↔ Windows 10 `SV-220862` | One shared Policy Element and Assessment; two standalone Benchmarks |
| `review-a3d6f8d7b0db9c7c8a07e11f` | Equivalent requirement, different implementation | Windows 11 `SV-253312` ↔ Windows 10 `SV-220754` | Shared intent; implementation/procedure remains visible and review-labelled |
| `review-f5163c6a72d9f296e4af93da` | Equivalent requirement, different parameters | RHEL 9 `SV-258120` ↔ Ubuntu 18 `SV-251506` | Shared intent with explicit RHEL/Ubuntu parameters |
| `review-5e31b1a2c5294744aa75c903` | Related but independently maintained | RHEL 9 `SV-258118` ↔ Oracle Linux 9 `SV-271726` | Separate Rules and platform Assessments; no silent merge |
| `review-6648ae5266a23e13b266d6e9` | Incorrect proposed consolidation | RHEL 7 `SV-204576` ↔ Ubuntu 24 `SV-270677` | Separate Policy Elements; rejected candidate is visible in the UI |

## Source observations

### Windows: identical WinRM Basic-authentication control

Both source Rules state that the WinRM client must not use Basic
authentication. The source discussion explains the plaintext-password risk, and
the fix text names the same policy path and disabled setting. The independent
receipt records title, discussion, normalized OVAL/OCIL evidence, mode and
manual procedure equality.

This is the strongest demonstration of “author once, publish many.” It is still
shown as a candidate so DISA can change the disposition.

### Windows: same process-creation policy, different implementation evidence

`SV-253312` and `SV-220754` have the same requirement and discussion: successful
Detailed Tracking / Process Creation auditing. Both fixes select the same
Advanced Audit Policy setting. The receipt nevertheless records a procedure or
implementation difference. The demonstration therefore shares the policy text
but does not hide the platform Assessment boundary.

### Linux: blank-password requirement with platform parameters

RHEL 9 `SV-258120` and Ubuntu 18 `SV-251506` address accounts with blank or null
passwords and share CCI-000366. The source wording names different operating
systems and the receipts record a parameter signal, different normalized OVAL
core and non-identical manual procedures. The demo keeps one policy intent and
two platform bindings; it does not flatten the source Rules.

### Linux: related privilege-escalation requirements kept separate

RHEL 9 `SV-258118` and Oracle Linux 9 `SV-271726` both address reauthentication
for privilege escalation and use a similar `/etc/pam.d/sudo` remediation. The
receipt marks them related but independently maintained because title,
discussion and manual procedure evidence are not sufficiently equivalent. The
workspace has separate Policy Elements, Rules, Assessments and publications.

### Linux: deliberately rejected concurrent-session consolidation

RHEL 7 `SV-204576` and Ubuntu 24 `SV-270677` both mention a maximum of ten
concurrent sessions and similar `maxlogins` remediation. The independent review
found materially different requirement text and implementation evidence. The
workspace intentionally creates two separate Policy Elements and labels the
candidate `incorrect_match`. The authoring UI makes the rejection visible
instead of allowing a shared edit to propagate.

## RHEL 9 → RHEL 10 challenge analysis

The published simulated transition reports 445 RHEL 9 Rules, 435 RHEL 10 Rules,
zero “inherited unchanged,” 221 parameter/implementation changes, 214 new or
unmatched-new Rules, and 224 legacy-unmatched Rules. Those are screening results,
not maintenance savings.

I independently separated the signals using the retained source-rule mapping:

| Layer | Challenge result | Interpretation |
|---|---:|---|
| Raw authored wording | 0 exact title keys | Every title includes a release/version or other wording difference |
| Version-neutralized wording | 120 shared normalized title keys (120 RHEL 9 rows; 121 RHEL 10 rows) | At least this many are policy-intent candidates before semantic review |
| Retained Policy Element IDs | 354 IDs in both releases | Matcher-derived reuse evidence, not normative equivalence |
| Exact strict Assessment IDs | 0 shared | Technical implementation identity changed or was regenerated |
| Assessment-match IDs | 354 shared | Useful implementation similarity signal, not proof that policy can merge |
| Source status | RHEL 9: 419 converted / 26 manual-only; RHEL 10: 409 converted / 25 manual-only / 1 blocked | Capability and qualification boundaries differ |

The zero unchanged result is therefore not evidence that RHEL 9 and RHEL 10
share no security intent. It is the consequence of the strict unchanged bucket
requiring the complete unchanged predicate, including exact wording and strict
Assessment identity. A version-only title change can exclude a requirement from
that bucket, while regenerated or platform-specific Assessment IDs can exclude
it again.

The machine-readable calculation is `RHEL9-RHEL10-CHALLENGE-20261225.json`.

The proposed normalized model should expose these as separate fields:

- policy intent candidate;
- authored wording and source identifiers;
- platform/version parameters;
- executable Assessment and manual procedure;
- applicability and severity;
- remediation;
- review disposition and exception.

It must never silently turn the 120 wording candidates or 354 retained IDs into
approved inheritance. Those are the cases DISA should adjudicate in a pilot.
