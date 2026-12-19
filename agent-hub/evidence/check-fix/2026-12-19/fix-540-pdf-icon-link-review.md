# 2026-12-19 - fix-540-pdf-icon-link (check-fix review)
Task: datvt243/resume-nodejs-api#540 (follow-up from issue comment): remove the unclosed `<link rel="icon" href="/>` in the classic/modern HTML head (`src/services/createPDF.ts:489` on `staging` @ `7b7a18e`).
Author: operator (manual fix, adopted by /check-fix). Branch: `fix/540-pdf-icon-link`. Diff is uncommitted (1 deleted line).

## Branch check
| Check | Result |
|---|---|
| Not on base / not detached | ✅ `fix/540-pdf-icon-link` |
| Name matches `<type>/<n>-<desc>` | ✅ |
| Linked to issue | ⚠ `gh issue develop 540 --list` shows only `fix/540-pdf-font-timeout` |
| Cut from right base | ✅ `git log --oneline origin/staging..HEAD` empty |
| Base fresh | ✅ `git rev-list --count HEAD..origin/staging` = 0 |
| Uncommitted | `M src/services/createPDF.ts` |

## Commands
- `npm run build` → exit 0 (`> cp -R ./src/public ./dist/`)
- `npm test` → run 1: `Tests: 2 failed, 997 passed, 999 total` (`auth.http.test.ts` rate-limit 429, `cvSnapshot.http.test.ts` snapshotId: both listed as pre-existing/load-dependent in `evidence/implementer/2026-12-13/fix-pdf-font-timeout-diff.md`); those 2 files alone twice → `Tests: 33 passed, 33 total`; run 2: `Test Suites: 88 passed, 88 total` / `Tests: 999 passed, 999 total`.

## Review (inline pass, 1-line deletion)
Cause confirmed by reading the HTML: `href="/>` opens a quote that closes at the `"` of the next `<link rel=`, so `<title>` and the normalize.css `<link>` were parsed as attribute text. Deleting the tag fixes the cause; no callers (static template string).

- ❌ none
- ⚠ `src/services/createPDF.ts:489` — `<title>Download CV</title>` is now a real title. Chromium writes `document.title` into the PDF Title metadata, so classic/modern PDFs will carry the hardcoded English "Download CV" for every `lang`: `doctrine/standards/pdf-export-standard.md` rule 3. Pre-existing text, made live by this fix. ATS does `<title>${escapeHtml(content.fullName)} CV</title>` (`createPDF.ats.ts:350`).
- ⚠ normalize.css now applies to classic/modern; visual spacing may shift. No rendered PDF compared.
- ⚠ no test covers the malformed head.

## Verdict
Stopped before node/verifier: the rule-3 ⚠ would REOPEN; operator decides the title fix.

## Round 2 (operator: "do 1, then re-check until shippable")
Title → `${escapeHtml(fullName)} CV`, regression test added, real PDF extracted. Rule-3 ⚠ and no-test ⚠ resolved. Details: `evidence/implementer/2026-12-19/fix-540-pdf-icon-link-diff.md`. Node recorded, sent to verifier.
