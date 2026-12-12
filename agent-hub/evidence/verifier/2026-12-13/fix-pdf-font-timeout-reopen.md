# 2026-12-13 - fix-pdf-font-timeout (verdict)
Worker: verifier · Node: `fix-pdf-font-timeout` · New PM status: IN_PROGRESS (unchanged, REOPEN)
Verdict: REOPEN · forbidden_hit: EDIT_UNVERIFIED (CLAUDE.md "Touching PDF/DOCX export")

## Isolation proof
Spawned fresh from a separate main session (cwd resume-vuejs-website) by `/todo` via the Agent tool, model sonnet, round 1, task "agent-hub verifier ... grade fix-pdf-font-timeout". Blank context, never saw the implementer pass.

## Reasoning
- Criterion 1 (bound font wait, `waitForFonts: false`): diff table + "Tests: 40 passed, 40 total". Cited.
- Criterion 2 (real-Chrome stalled-gstatic test): `✓ ... (6351 ms)` with fix, `✕ ... (30604 ms) TimeoutError` without. Cited.
- Criterion 3: build exit 0 (typecheck inside Build), lint 259 <= baseline 274, touched files 13 = 13 on staging; `npm test` 1 failure shown also failing on staging and passing alone (12/12). Accepted as pre-existing.
- Feature doc cited (cv-export.md Behavior #8), review present, caller coverage has exact grep, comments row present, Supersedes none, no seal gate needed. Output not truncated.

## Missing
- CLAUDE.md project extension: a diff touching `src/services/createPDF*.ts` must confirm each of the 10 invariants in `doctrine/standards/pdf-export-standard.md` in the note, or name which do not apply and why. The note has no such section.
- Invariant 2 ("no network-fetched fonts, or fetch-and-wait-for-real: await document.fonts.ready before page.pdf()") is directly affected: the fix caps the wait at 5s and prints with a fallback font. The note must state this explicitly, justify it against the standard (or propose a standard/doctrine change with the operator's answer), and confirm the other nine (letter-spacing, i18n labels, MM/YYYY dates, per-item lists, sanitized HTML, no DOB/gender/photo, single-column ATS, PDF metadata, no PII in paths) as unchanged/not applicable.
- The rule says extracting the rendered PDF's real text is needed for the first five rules; the note has only a "starts with %PDF-" check. State N/A with reason or add extracted text.

## Re-run
none — audit-only; the note is complete verbatim output and REOPEN was decided from a missing section, not from doubt about output.
