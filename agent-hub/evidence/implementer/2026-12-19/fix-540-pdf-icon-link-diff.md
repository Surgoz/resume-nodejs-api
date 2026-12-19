# 2026-12-19 - fix-540-pdf-icon-link (diff)
Worker: implementer · Node: `haven/diagrams/dev-loop.prime-mermaid.md` → `fix-540-pdf-icon-link`
Task: datvt243/resume-nodejs-api#540 follow-up (issue comment pointed at the broken icon tag). Branch: `fix/540-pdf-icon-link` (off `staging` @ `7b7a18e`).
Status: sealed_pending_verifier

## Author: operator (manual fix, adopted by /check-fix)
Round 1 (operator, by hand): delete line 489. Round 2 (operator asked after review): title from the candidate's name.

## Hub bytes before: 101972

## Feature doc: doctrine/features/cv-export.md
Behavior #8 unchanged (still Puppeteer + `res.send`). Doc unchanged.

## Prior fixes
See plan note. No earlier fix touched the `<head>`.

## Diff
| File | Why |
|---|---|
| `src/services/createPDF.ts` (`getHTMLLayout`) | Deleted `<link rel="icon" href="/>`: the unclosed quote ran to the next `<link rel="`, so `<title>` and the normalize.css `<link>` were attribute text, never elements. `<title>Download CV</title>` → `<title>${escapeHtml(fullName)} CV</title>` (rule 3; ATS does the same at `createPDF.ats.ts:350`). New 4th param `fullName = ''`. |
| `src/services/createPDF.ts` (`pageRender`) | Passes `` `${candidate.firstName} ${candidate.lastName}`.trim() ``; imports `escapeHtml` from `createPDF.ats`. |
| `src/__tests__/services/createPDF.test.ts` | New `pageRender` case: title is the escaped name (`Jane &lt;Doe&gt; CV`), `</title>` is followed by the normalize `<link rel="stylesheet">`, no `href="/>`. |

Callers: `grep -n "getHTMLLayout(" -r src` → only `createPDF.ts:145` (`pageRender`), used by `createCV` and `renderPdfBuffer`.

## Command
- `npx jest src/__tests__/services/createPDF.test.ts`
- `npm run build` (Typecheck row: inside Build)
- `npm test`
- `npx eslint src/services/createPDF.ts src/__tests__/services/createPDF.test.ts`

## Output
`npx jest src/__tests__/services/createPDF.test.ts`, with fix:
```
Test Suites: 1 passed, 1 total
Tests:       40 passed, 40 total
```
New case with `src/services/createPDF.ts` reverted to HEAD:
```
    ✕ builds a well-formed head: escaped name as title, normalize.css as its own link (2 ms)
Tests:       1 failed, 39 skipped, 40 total
```
`npm run build`: `> cp -R ./src/public ./dist/` / `BUILD_EXIT=0`.
`npx eslint <touched files>`: `✖ 13 problems (13 errors, 0 warnings)` = staging baseline in `evidence/implementer/2026-12-13/fix-pdf-font-timeout-diff.md`; `-f unix` filtered to the changed lines (createPDF.ts 140-149, 479-499; test 60-75) → no lines.
`npm test`, four full runs with the final diff:
```
Tests:       1 failed, 999 passed, 1000 total   (auth.http rate-limit, 5s)
Tests:       2 failed, 998 passed, 1000 total   (auth.http rate-limit; visitDigest "a failed send…", 5s)
Tests:       3 failed, 997 passed, 1000 total   (auth.http rate-limit; visitDigest "mails only opted-in…"; cvSnapshot snapshotId, all 5s)
Tests:       1 failed, 999 passed, 1000 total   (visitDigest "mails only opted-in…", 5s)
```
A different test times out each run; none import the HTML head path. `npx jest visitDigest.service.test.ts auth.http.test.ts` alone → `Tests: 18 passed, 18 total`. Before round 2 the same suite once gave `Tests: 999 passed, 999 total`. `auth.http` and `cvSnapshot` timeouts are already recorded as pre-existing on staging in the 2026-12-13 note.

## pdf-export-standard.md
Extraction run: throwaway `src/__tests__/zzProbe.test.ts` (deleted after) → `renderPdfBuffer(data, lang)` real Chrome for vi + en, `extractPdfText` (pdf-parse) + `pdf-lib` `getTitle()`. Once with the diff, once with `createPDF.ts` from HEAD:
```
after:  vi TITLE= "Nguyễn Văn An CV" PAGES= 1 LEN= 311
        en TITLE= "Nguyễn Văn An CV" PAGES= 1 LEN= 266
before: vi TITLE= "about:blank" PAGES= 1 LEN= 311
        en TITLE= "about:blank" PAGES= 1 LEN= 266
cmp before/after text: vi SAME_TEXT, en SAME_TEXT
```
| Rule | Status |
|---|---|
| 1 letter-spacing | Unchanged by this diff (text byte-identical). Pre-existing: classic headings extract spaced (`C A R E E R   O R I E N TAT I O N`) — see Noticed |
| 2 network fonts | Unchanged; bounded wait from 9b390d7 kept |
| 3 i18n labels/lang/title | Fixed for `<title>`: was hardcoded "Download CV" (and swallowed → `about:blank`), now the candidate's name, language-neutral; `<html lang>` unchanged |
| 4 dates | Unchanged; extract shows `09/2021 - 01/2023` |
| 5 lists render | Unchanged; `Professional skills: Node.js`, `TypeScript` present |
| 6 sanitized free text | Unchanged; name now escaped in `<title>` |
| 7 no DOB/gender/photo | Unchanged |
| 8 single-column | n/a: classic/modern is not ATS-branded |
| 9 metadata | Improved: Title was `about:blank`, now the name. Full pdf-lib metadata still only on ATS — see Noticed |
| 10 no PII on disk | Unchanged; classic still only `res.send` |

## Acceptance
| Criterion | Evidence |
|---|---|
| 1 well-formed head | New test passes with the fix, fails at HEAD (output above) |
| 2 title per rule 3 | Diff + test `<title>Jane &lt;Doe&gt; CV</title>` |
| 3 real PDF text unchanged, Title = name | Extraction run above |
| 4 build/test/lint | `BUILD_EXIT=0`; npm test only load-dependent 5s timeouts in unrelated suites; lint 13 = 13 |
| Matches `features/cv-export.md` Behavior #8 | Puppeteer + streamed path untouched |
| Comments per code-comments.md | No comments added or changed |

## Review
Inline pass (diff is 1 deleted tag + 4 changed lines; touched functions + only caller read in full). Findings from `evidence/check-fix/2026-12-19/fix-540-pdf-icon-link-review.md`: rule-3 title ⚠ → fixed in round 2; "no test" ⚠ → fixed. ❌ none left. Remaining ⚠: normalize.css now applies, but extracted text and page count are identical (above); visual spacing not compared by eye.

## Supersedes: none
`grep "#540"` on the active diagram: only `fix-pdf-font-timeout` (SEALED).

## Noticed, not done
- Classic/modern headings use `letter-spacing` (rule 1): `S K I L L S`, `E X P E R I E N C E` in extracted text. Pre-existing, out of scope → candidate issue.
- Classic/modern get no pdf-lib metadata (Author/Subject/Language), rule 9. Pre-existing → candidate issue.
