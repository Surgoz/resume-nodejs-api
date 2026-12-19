# 2026-12-19 - fix-540-pdf-icon-link (verdict)
Worker: verifier · Node: `fix-540-pdf-icon-link` · New PM status: SEALED
Verdict: SEAL

## Isolation proof
Spawned fresh via the Agent tool, description "agent-hub VERIFIER worker, spawned fresh (blank context)", task "grade ONE node ... fix-540-pdf-icon-link-diff.md"; no memory of the implementation/check-fix session. Author of the diff is the operator, not this context.

## Reasoning (audited from the note; diff not opened, per SOUL invariant 2)
| Criterion | Evidence cited in note |
|---|---|
| 1 well-formed head | New test passes with fix (`Tests: 40 passed, 40 total`), fails with createPDF.ts at HEAD (`✕ builds a well-formed head ... 1 failed, 39 skipped`) |
| 2 title per rule 3 | `<title>${escapeHtml(fullName)} CV</title>`; test asserts `Jane &lt;Doe&gt; CV` |
| 3 real PDF text unchanged, Title = name | Real-Chrome extraction vi+en before/after: `SAME_TEXT`, TITLE `about:blank` -> `Nguyễn Văn An CV` (throwaway probe, verbatim output pasted; probe file confirmed absent) |
| 4 build/test/lint | Build `BUILD_EXIT=0` (Typecheck row: inside Build). `npm test` 4 runs, each only 5s timeouts in unrelated suites, different test each run; affected files alone `18 passed`. Lint touched files 13 = 13 staging baseline (same comparison the SEALED 2026-12-13 node used), none on changed lines; total 13 <= 274 can only move via these 2 files |
| Behavior #8 of features/cv-export.md | Puppeteer + `res.send` path untouched; doc unchanged |
| Comments per code-comments.md | "No comments added or changed" |
| Coverage claim (callers) | `grep -n "getHTMLLayout(" -r src` -> only createPDF.ts:145, command + output cited |
| Supersedes / Review / Feature doc / Prior fixes | all present (`none`; inline review, no unresolved correctness/security finding; cv-export.md) |
| pdf-export-standard 10 rules | table present, each confirmed or n/a with reason; extraction run satisfies the "real text" requirement. Pre-existing rule 1 (classic heading letter-spacing) and rule 9 (no pdf-lib metadata on classic) are out of scope and recorded under Noticed, not done |

Forbidden states: none hit. Seal gate: no outward-facing action in this diff. Proportionality: 1 deleted tag + title/param/test, matches the node (SmallestDiff ok). Doctrine proposal: none.

## Re-run
none (audit-only; node is not outward-facing and PROJECT.md does not demand a re-run; output verbatim, command matches doctrine/MEMORY.md).

## Notes for the operator
- Note lacks `## Seal gate` / `## Dead ends` headings (format nit, not a criterion).
- Candidate issues: classic/modern letter-spacing headings (rule 1), classic/modern pdf-lib metadata (rule 9).
