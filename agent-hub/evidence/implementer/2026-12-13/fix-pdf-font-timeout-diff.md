# 2026-12-13 - fix-pdf-font-timeout (diff)
Worker: implementer · Version: 0.1.0 · Node: `haven/diagrams/dev-loop.prime-mermaid.md` → `fix-pdf-font-timeout`
Task: datvt243/resume-nodejs-api#540, "Classic/Modern PDF export 500: page.pdf waits forever for Google Fonts (Puppeteer 30s timeout)", from datvt243/resume-vuejs-website#566. Branch: `fix/540-pdf-font-timeout` (off `staging` @ `79c3172`).
Status: sealed_pending_verifier

## Hub bytes before: 102004

## Feature doc: doctrine/features/cv-export.md
Behavior #8 (classic/modern rendered with Puppeteer and streamed) is restored. The doc is unchanged.

## Prior fixes
none on the font wait. `git log --oneline -n 8 -- src/services/createPDF.ts`: `af716d2` (#225 /dev/shm flag), `cf0b416` (no disk write) and feature commits. None touch `page.pdf` options. Diagnosis + live timings: `evidence/implementer/2026-12-13/fix-pdf-font-timeout-plan.md`.

## Diff
| File | Why |
|---|---|
| `src/services/createPDF.ts` | New `waitForFonts(page)`: `page.waitForFunction(() => document.fonts.status === 'loaded', { timeout: 5000 })`, both outcomes resolve. Called after `setContent` in `createCV` and `renderPdfBuffer`; both `page.pdf()` calls pass `waitForFonts: false`, so Puppeteer's own unbounded (30s) `fonts.ready` wait is off. |
| `src/services/createPDF.ts:511` (round 2) | Classic `html { font-family: 'Barlow' }` → `'Barlow', Arial, Helvetica, 'Liberation Sans', sans-serif` (rule 2's default stack). Without it, a timed-out font fell back to Chromium's default serif. Modern already had `'Barlow', Arial, sans-serif`. No change when Barlow loads. |
| `src/__tests__/services/createPDF.test.ts` | Fake page gets `waitForFunction`; new `describe('font wait')` × `createCV`/`renderPdfBuffer`: a rejected font wait still prints, and `pdf` is called with `waitForFonts: false`. |
| `src/__tests__/services/classicPdfFontStall.test.ts` | New real-Chrome test (skipped under `CI_NO_CHROME`). It wraps `puppeteer.launch`: a stub Google Fonts CSS, `fonts.gstatic.com` never answered, and `setContent` returns only once `document.fonts.status === 'loading'`. `renderPdfBuffer` must return `%PDF-` in < 20s. |

## Command
- `npx jest src/__tests__/services/classicPdfFontStall.test.ts src/__tests__/services/createPDF.test.ts`
- `npm test`
- `npm run build` (Typecheck row: inside Build)
- `npm run lint`

## Output
Targeted, with fix:
```
PASS src/__tests__/services/classicPdfFontStall.test.ts (8.75 s)
  classic PDF with a stalled web-font download
    ✓ returns a PDF instead of timing out (6351 ms)

Test Suites: 2 passed, 2 total
Tests:       40 passed, 40 total
```
Stall test with `src/services/createPDF.ts` stashed (fix removed), the same error as Render's log:
```
    ✕ returns a PDF instead of timing out (30604 ms)
    TimeoutError: Timed out after waiting 30000ms
Tests:       1 failed, 1 total
```
`npm test` (run twice with the fix; same result both times):
```
    ✕ rate-limits change-password with the shared auth limiter (11th request → 429) (5005 ms)
Test Suites: 1 failed, 87 passed, 88 total
Tests:       1 failed, 998 passed, 999 total
```
`npm test` on `staging` (all `src/` changes stashed). The same test fails, plus one more:
```
    ✕ rate-limits change-password with the shared auth limiter (11th request → 429) (5005 ms)
    ✕ rejects another candidate's snapshot with 400 at snapshotId, stores an own one, keeps it when omitted and unlinks on '' (5013 ms)
Test Suites: 2 failed, 85 passed, 87 total
Tests:       2 failed, 994 passed, 996 total
```
That file alone, with the fix: `npx jest src/__tests__/integration/auth.http.test.ts` → `Tests:       12 passed, 12 total`.
`npm run build`: `build exit 0`, last lines `> resume-nodejs-api@2.13.0 copy` / `> cp -R ./src/public ./dist/`.
`npm run lint`: `✖ 259 problems (259 errors, 0 warnings)` (baseline 274).
Touched files: `npx eslint src/services/createPDF.ts src/__tests__/services/createPDF.test.ts` → `✖ 13 problems (13 errors, 0 warnings)` both on staging (stashed) and with the diff. With the new file added to that command: still `✖ 13 problems`, and no `classicPdf` line. The 13 errors are pre-existing: `no-unused-expressions` in the render helpers (createPDF.ts 250-317) and `unbound-method` on `expect(puppeteer.launch)` (test 194-225), all outside the new lines.

## Acceptance
| Criterion | Evidence |
|---|---|
| (1) `createCV` + `renderPdfBuffer` bound the font wait and print with `waitForFonts: false` | Diff above. Unit: `font wait` × 2 in "Tests: 40 passed, 40 total" |
| (2) Real-Chrome test with `fonts.gstatic.com` stalled renders a PDF | `✓ returns a PDF instead of timing out (6351 ms)`. Without the fix: `✕ … (30604 ms) TimeoutError: Timed out after waiting 30000ms` |
| (3) `npm test` + `npm run build` green, lint ≤ baseline, none new in touched files | Build exit 0. Lint 259 ≤ 274, touched files 13 = 13 on staging. `npm test`: 998/999. The 1 failure (`auth.http.test.ts` rate-limit, 5s timeout) also fails on staging without this diff and passes alone (12/12), so it is pre-existing and load-dependent, not caused here |
| Matches `features/cv-export.md` Behavior #8 | Classic/modern still rendered by Puppeteer and streamed (`res.send(pdfBuffer)` unchanged) |
| Callers covered | `grep -rn "\.pdf(\|fonts.googleapis\|renderPdfBuffer(\|createCV(" src --exclude-dir=__tests__` → `.pdf(` only at createPDF.ts:56, :96 (both changed) and createPDF.ats.ts:470 (ATS, no web font); `fonts.googleapis` only in createPDF.ts; callers `candidate_me/index.ts:420` (createCV) and `candidate_me/ats-check.ts:57` (renderPdfBuffer) |
| Comments per code-comments.md | One `/** */` above `FONT_WAIT_MS` gives the why (font stall → failed export, fallback font). One `//` in the new test is the why behind waiting for `loading`. No issue refs in comments. The new test's file JSDoc mirrors `atsPdfIntegration.test.ts` |

## Round 2 (REOPEN `evidence/verifier/2026-12-13/fix-pdf-font-timeout-reopen.md`)
Gap: no `pdf-export-standard.md` check. Added the fallback stack row above and the section below.
Re-run after round 2: `npx jest src/__tests__/services/classicPdfFontStall.test.ts src/__tests__/services/createPDF.test.ts` → `Tests:       40 passed, 40 total`. `npm run build` → `build 0`. `npx eslint src/services/createPDF.ts` → `✖ 9 problems (9 errors, 0 warnings)` (the createPDF.ts share of the 13 counted on staging above).

## pdf-export-standard.md
Extraction run, a throwaway jest file (deleted after): the real `qa.full` export data (`?format=json`, 2026-12-13) → `renderPdfBuffer(data, 'vi')`, once normal and once with `fonts.gstatic.com` stalled (after the font CSS loaded) → `extractPdfText` (pdf-parse, the ATS path). Output:
```
    MS normal 1033 stalled 5699
    SAME_TEXT true 5982
    SPACED true
    DATES 02/2022,05/2024,11/2014,07/2020,12/2024,05/2024 BAD 0
    LS 4
    HEAD N G U Y Ễ N V Ă N F U L L TP. Hồ Chí Minh - qa.full@example.com - …
```
| Rule | Status |
|---|---|
| 1 no letter-spacing | **Pre-existing violation, not introduced or changed here**: `git show staging:src/services/createPDF.ts \| grep -c letter-spacing` → `5` (lines 508/518/545/552 CSS + 1 comment), and the name extracts as `N G U Y Ễ N` in BOTH the normal and stalled PDFs (`SAME_TEXT true`). The diff adds no CSS spacing. Out of scope, see Noticed |
| 2 network fonts: none, or wait for real | **Recorded exception** (operator decision 2026-12-13: "bounded font wait" over "drop Google Fonts"; on the diagram node). The font is awaited for real up to 5s (`waitForFunction(fonts.status === 'loaded')`). Past that, it prints with rule 2's own default stack instead of failing with a 500. The text-level effect is nil: `SAME_TEXT true 5982`. Only glyph shapes and line widths differ in the stalled case |
| 3 lang labels / html lang / title | Unchanged. The diff touches no strings, `getHTMLLayout` lang or locale lookup |
| 4 dates MM/YYYY | `DATES 02/2022,05/2024,… BAD 0` (no single-digit month) on the stalled PDF. `formatDate` untouched |
| 5 list fields render | Unchanged render helpers. Extracted text identical normal vs stalled |
| 6 sanitize free text | Unchanged. The diff touches no HTML injection path |
| 7 no DOB/gender/photo | Unchanged. No data fields added |
| 8 ATS single-column | N/A: the classic/modern templates don't claim ATS-safety. The ATS template is untouched |
| 9 PDF metadata | Unchanged. The classic path is streamed as before, with no metadata step added or removed |
| 10 no PII on disk | Unchanged: `res.send(pdfBuffer)` / `return Buffer.from(pdfBuffer)`, no file write |

## Supersedes: none
`grep -n "#540\|fix-pdf-font-timeout"` on the active diagram finds only this row (line 84).

## Review
Inline: `/code-review` would review the frontend repo's diff, not this repo's (the session runs in resume-vuejs-website), so I read the touched files and their two callers in full.
- Happy path is unchanged: before, `pdf()` raced `fonts.ready` straight after `domcontentloaded`. Now `waitForFunction` checks the same state first. Same timing, plus at most 5s when fonts stall.
- Swallowing every `waitForFunction` error: a crashed or closed page still fails at `page.pdf()`, which rethrows (the #225 tests still pass), so no real failure is hidden.
- `document` in a Node file: `npm run build` (tsc) exit 0.
- No correctness/security findings.

## Noticed, not done
- pdf-export-standard rule 1: the classic template still has 4 `letter-spacing` rules (staging lines 508/518/545/552), so the name extracts as `N G U Y Ễ N`. This is a pre-existing ATS defect; it needs its own issue.
- `getHTMLLayout` has a malformed `<link rel="icon" href="/>`: the unclosed quote swallows the next tag, so `normalize.css` never loads. Fixing it changes the PDF's look and adds another external fetch, so it is out of scope; noted in #540.
- The fallback is silent: no log line when fonts time out. Add one if ops wants to see how often Render serves the fallback font.
- `auth.http.test.ts` rate-limit test and the cv-snapshot test time out at 5s under the full suite on `staging`, a pre-existing flake.
- The frontend UX point in #566 (show which profile "Tải CV" downloads) was left out of scope by the operator.

## Dead ends
- See plan note: stalling requests and printing right after `setContent` did not reproduce (fonts not yet registered).

## Seal gate
none. No commit, push or deploy; `/ship` is the operator's.
