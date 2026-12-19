# 2026-12-19 - fix-540-pdf-icon-link (plan)
Worker: implementer · Node: `haven/diagrams/dev-loop.prime-mermaid.md` → `fix-540-pdf-icon-link`
Task: #540 follow-up (manual fix by operator, adopted by /check-fix). Branch `fix/540-pdf-icon-link` off `staging` @ `7b7a18e`.

## Hub bytes before: 101972

## Feature doc: doctrine/features/cv-export.md
Behavior #8 (classic/modern rendered by Puppeteer, streamed) unchanged.

## Prior fixes
`git log --oneline -n 5 -- src/services/createPDF.ts`: `9b390d7` (#540 font wait), `d6fc112`, `cf0b416`, `80ba039`, `7305544`. None touch the `<head>` tags. The broken `<link rel="icon" href="/>` predates all of them.

## Acceptance
1. Classic/modern `<head>` is well-formed: no unclosed `href="/>`, `<title>` and the normalize.css `<link>` are real elements (unit test in `src/__tests__/services/createPDF.test.ts`, fails without the fix).
2. `<title>` follows pdf-export-standard rule 3 (not a hardcoded one-locale string): `${escapeHtml(fullName)} CV`, same as ATS (`createPDF.ats.ts:350`).
3. Real classic PDF, vi + en: extracted text identical before/after; PDF Title metadata = candidate name.
4. `npm run build` exit 0; `npm test` with only known load-dependent 5s timeouts; lint on touched files not above staging (13).
