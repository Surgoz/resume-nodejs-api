# Ship — fix-540-pdf-icon-link
- Node: `fix-540-pdf-icon-link` (SEALED, `agent-hub/evidence/verifier/2026-12-19/fix-540-pdf-icon-link-seal.md`) · Branch: `fix/540-pdf-icon-link` · Remote: `https://github.com/datvt243/resume-nodejs-api.git`

## Commands
- `git commit -m "fix(pdf): repair the classic/modern HTML head so title and normalize.css load

The unclosed <link rel="icon" href="/> in getHTMLLayout swallowed <title>
and the normalize.css <link> as attribute text, so the PDF Title metadata
was "about:blank" and normalize.css never loaded.

- src/services/createPDF.ts: drop the broken icon tag; <title> is now
  "${escapeHtml(fullName)} CV" (language-neutral, same as ATS) instead of
  the hardcoded "Download CV"; pageRender passes the candidate name.
- src/__tests__/services/createPDF.test.ts: head regression test (fails at HEAD).

Real-PDF extraction (vi + en): text identical before/after; Title
"about:blank" -> candidate name.
npm run build: BUILD_EXIT=0. npm test: 999/1000, only load-dependent 5s
timeouts in unrelated suites (pass alone).

Node: fix-540-pdf-icon-link (SEALED)
Evidence: agent-hub/evidence/verifier/2026-12-19/fix-540-pdf-icon-link-seal.md

Refs #540

Co-Authored-By: Claude Sonnet 5 <noreply@anthropic.com>"`
- `git push -u origin fix/540-pdf-icon-link`
- `gh pr create --base staging --head fix/540-pdf-icon-link (reuse an open one)`
- `gh pr checks <pr> --watch --required`
- `gh pr merge <pr> --merge`
- `git checkout staging`
- `git pull --ff-only origin staging`

## Output
Commit = the one that adds this note (`git log -1 -- agent-hub/evidence/ship/2026-12-19/fix-540-pdf-icon-link-ship.md`). Push/PR/merge output: printed verbatim by ship.sh at run time, not stored here.

## Seal gate
Approved by the operator invoking /ship (AutoCommitNoGate), covering the whole chain above.
