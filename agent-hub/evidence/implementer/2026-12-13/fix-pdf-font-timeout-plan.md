# 2026-12-13 - fix-pdf-font-timeout (plan)
Worker: implementer · Version: 0.1.0 · Node: `haven/diagrams/dev-loop.prime-mermaid.md` → `fix-pdf-font-timeout`
Task: datvt243/resume-nodejs-api#540, "Classic/Modern PDF export 500: page.pdf waits forever for Google Fonts (Puppeteer 30s timeout)", opened from datvt243/resume-vuejs-website#566 (`/todo "fix #566"`).

## Hub bytes before: 102004

## Feature doc: doctrine/features/cv-export.md
Behavior #8 (classic/modern rendered with Puppeteer, streamed). The fix restores that behavior; it does not contradict the doc.

## Prior fixes
- `af716d2` fix(pdf): `--disable-dev-shm-usage` (#225) — launch flags, not the font wait.
- `cf0b416` stop writing PDFs to public/ — unrelated.
- `git log --oneline -n 8 -- src/services/createPDF.ts`: nothing touches `page.pdf` options or fonts.

## Diagnosis (this node's own output)
- Live, 2026-12-13, `qa.full`: `download-pdf` with no profile → `500 42.2s`, `500 38.8s`; with `profile=6adf…` → `500 38.8s`, `500 40.5s`; `template=ats` → `200 12.3s`. So the profile is not the trigger, and #566's correlation was coincidence.
- `?format=json` with and without the profile: byte-identical (11397 B each).
- Render log error `Timed out after waiting 30000ms` at `puppeteer-core/.../common/util.js:290` = `timeout()`, raced against `document.fonts.ready` in `cdp/Page.js` `createPDFStream` when `waitForFonts` (default true) is set. Puppeteer 22.15.0.
- Local repro: request interception stalls `fonts.gstatic.com`, CSS loaded first → `PDF FAIL 10031 Timed out after waiting 10000ms` (timeout set to 10s for the test).
- Classic HTML requests `fonts.googleapis.com/css2?family=Barlow` + 6 `fonts.gstatic.com/*.woff2`; ATS loads no web font.

## Plan
Operator chose "bounded font wait": wait up to 5s for `document.fonts.status === 'loaded'` (swallow the timeout), then `page.pdf({ …, waitForFonts: false })`. Same in `createCV` and `renderPdfBuffer`. Tests: a mocked unit test for the call shape + a real-Chrome test (skipped under `CI_NO_CHROME`) that stalls gstatic and expects a PDF.

## Dead ends
- Stalling every request (or gstatic only) and printing right after `setContent` → PDF OK in 125-183ms. `pdf()` ran before the font CSS registered any face, so `fonts.ready` resolved at once. The stall only bites once the CSS has loaded, which is why the real-Chrome test must wait for `document.fonts.status === 'loading'` first.
