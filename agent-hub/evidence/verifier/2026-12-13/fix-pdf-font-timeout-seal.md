# 2026-12-13 - fix-pdf-font-timeout (verdict, round 2)
Worker: verifier · Node: `fix-pdf-font-timeout` · New PM status: SEALED
Verdict: SEAL · forbidden_hit: none · supersedes round 1 `fix-pdf-font-timeout-reopen.md`

## Isolation proof
Resumed REOPEN round: spawned fresh by `/todo` from a separate main session (cwd resume-vuejs-website) via the Agent tool, model sonnet; round 2 arrived as the coordinator's "Round 2: re-read ... fix-pdf-font-timeout-diff.md from disk" resume message. Note re-read from disk.

## Reasoning
- Round-1 gap closed: the note now has `## pdf-export-standard.md` with a per-rule table (10 rules) and extraction output (`SAME_TEXT true 5982`, `DATES ... BAD 0`, `MS normal 1033 stalled 5699`).
- Rule 2: standard allows a reasoned exception recorded in the same diagram node; row `fix-pdf-font-timeout` now records it (operator chose bounded wait, fonts awaited up to 5s, then the system stack). Code matches: createPDF.ts:511 classic font-family now ends in the standard's stack (seen in `git diff`).
- Rule 1: `letter-spacing` pre-existing (`git show staging:... | grep -c letter-spacing` → 5), not introduced; moved to Noticed. Rules 3-10: unchanged or N/A with reasons.
- Criteria 1-3 unchanged from round 1 and re-confirmed after round 2: `Tests: 40 passed, 40 total`, `build 0`, createPDF.ts lint 9 of the 13 counted on staging, total 259 <= baseline 274; the one `npm test` failure is pre-existing on staging.
- Feature doc cv-export.md Behavior #8 cited; Review present; Supersedes none; no seal gate needed.

## Re-run
none — audit-only; outputs are verbatim and cover each criterion.
