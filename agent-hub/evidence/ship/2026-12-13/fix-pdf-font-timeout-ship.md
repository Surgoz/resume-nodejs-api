# Ship — fix-pdf-font-timeout
- Node: `fix-pdf-font-timeout` (SEALED, `agent-hub/evidence/verifier/2026-12-13/fix-pdf-font-timeout-seal.md`) · Branch: `fix/540-pdf-font-timeout` · Remote: `https://github.com/datvt243/resume-nodejs-api.git`

## Commands
- `git commit -m "fix(pdf): bound the web-font wait so classic/modern export can't time out

Classic/modern PDFs load Barlow from Google Fonts, and page.pdf() waited up to
30s for document.fonts.ready. A stalled font download made GET /download-pdf
return 500 (TimeoutError: Timed out after waiting 30000ms), with or without
?profile=.

- src/services/createPDF.ts: waitForFonts() waits up to 5s, then
  createCV and renderPdfBuffer print with waitForFonts: false. The classic
  font stack falls back to Arial/Helvetica/Liberation Sans/sans-serif.
- src/__tests__/services/createPDF.test.ts: unit test for the font-wait
  timeout path.
- src/__tests__/services/classicPdfFontStall.test.ts: real-Chrome test with
  fonts.gstatic.com stalled. It fails without the fix (30s timeout) and
  passes with it.

Tests: targeted 40 passed, 40 total. npm test: 998/999, and the 1 failure
(auth.http rate-limit, 5s timeout) also fails on staging. npm run build: exit 0.
Node: fix-pdf-font-timeout (SEALED). Evidence:
agent-hub/evidence/verifier/2026-12-13/fix-pdf-font-timeout-seal.md

Closes #540
Refs datvt243/resume-vuejs-website#566

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"`
- `git push -u origin fix/540-pdf-font-timeout`
- `gh pr create --base staging --head fix/540-pdf-font-timeout (reuse an open one)`
- `gh pr checks <pr> --watch --required`
- `gh pr merge <pr> --merge`
- `git checkout staging`
- `git pull --ff-only origin staging`

## Output
Commit = the one that adds this note (`git log -1 -- agent-hub/evidence/ship/2026-12-13/fix-pdf-font-timeout-ship.md`). Push/PR/merge output: printed verbatim by ship.sh at run time, not stored here.

## Seal gate
Approved by the operator invoking /ship (AutoCommitNoGate), covering the whole chain above.
