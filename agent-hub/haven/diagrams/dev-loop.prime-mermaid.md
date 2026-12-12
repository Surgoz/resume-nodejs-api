<!-- Diagram: dev-loop -->
<!-- Dev loop: plan - implement - verify - seal -->
DNA: 'smallest_diff / edit_x_read_back_proof_x_independent_verdict'
Auth: 65537 | Version: 1.0.0
Law: LAI-13 - monotonic ratchet (PENDING -> IN_PROGRESS -> SEALED, never demote)
States: PENDING, IN_PROGRESS, BLOCKED_<reason> (<-> IN_PROGRESS), SEALED (verifier only, final). REOPEN is a verdict (row stays IN_PROGRESS); DRAFT is creating a row (lands PENDING).

> Every repo code change enters here and exits as SEALED; a
> REOPEN verdict sends it back to implement, still IN_PROGRESS.

```mermaid
flowchart TD
    task[Task] --> pick[implementer: pick_next]
    pick --> exist{Node exists on diagram?}
    exist -- no --> draft[DRAFT node<br/>diagram-first: no node, no code]
    draft --> pick
    exist -- yes --> impl[implementer: implement<br/>smallest diff]
    impl --> outward{Outward-facing?}
    outward -- yes --> gate[SEAL GATE<br/>show diff, wait for approval]
    gate --> test
    outward -- no --> test[Run the EXACT test command<br/>from doctrine/MEMORY.md]
    test --> readback{Output read back<br/>verbatim yet?}
    readback -- no --> unverified[EDIT_UNVERIFIED]
    unverified --> impl
    readback -- yes --> evidence[Write evidence note]
    evidence --> verifier[verifier subagent: verify_seal]
    verifier --> verdict{All acceptance<br/>criteria met?}
    verdict -- no --> reopen[REOPEN + specific reason]
    reopen --> impl
    verdict -- yes --> seal[SEAL<br/>update PM status]

    classDef gate fill:#f5c518,color:#000
    classDef bad fill:#e05555,color:#fff
    classDef good fill:#2fa84f,color:#fff
    class gate gate
    class unverified,reopen bad
    class seal good
```

## PM status
> Older SEALED nodes (2026-08-22 through 2026-08-25; then a 2nd pass
> 2026-08-30 covering 7 more nodes dated 2026-08-29/2026-08-30; then a
> 3rd pass 2026-09-03 covering the 4 remaining full-content SEALED rows,
> dated 2026-08-30 through 2026-09-02) moved to
> `haven/diagrams/dev-loop-archive.md` to keep this file small — every
> worker session reads this file in full. Nothing deleted: the archive
> has each row's full original text verbatim. The compact rows below
> point to it; open the archive only when you need the full story
> behind an old node. `pick_next` only needs non-archived rows. Run
> `/hub-health` periodically — if this file flags >15KB again, repeat
> this archiving pass for nodes older than the current work session.
>
> Any regression must be a **new node** (LAI-13) — never edit an existing
> node's PM status directly to "undo" an existing SEAL.
>
> The table below is the LAST block of this file: a new row is appended
> at end-of-file (`AppendOnly`), a removed row is deleted with its line —
> no blank lines, no text after the table.

| Node | State | Notes |
|---|---|---|
| `fix-candidate-password-leak` | PENDING | `src/candidate/candidate.service.ts` — `handlerGetInformationByEmail` has no `.select()` at all; `handlerGetInformationById` double-wraps `whitelistSelect([select])`, making the select a permanent no-op. Result: `GET /api/v1/candidate/:email` and `PUT/PATCH /candidate/update` return the raw bcrypt password hash in the response. |
| `fix-refresh-token-expiry-unused` | PENDING | `TOKEN_EXP_IN` (`.env`, already exported in config) is never used at any `jwtSign()` call site (`auth.service.ts`, `auth.controller.ts`, `api/v1/auth/services/login.ts`) — access and refresh tokens always share the same default 1h expiry, so the refresh token is pointless. |
| `auth-http-integration-tests` | SEALED | 2026-11-18 — archived, see `haven/diagrams/dev-loop-archive.md`. Evidence: `evidence/verifier/2026-11-18/auth-http-integration-tests-seal.md`. |
| `fix-access-token-jti` | SEALED | 2026-11-18 — archived, see `haven/diagrams/dev-loop-archive.md`. Evidence: `evidence/verifier/2026-11-18/fix-access-token-jti-seal.md`. |
| `email-auth-links` | SEALED | 2026-11-19 — archived, see `haven/diagrams/dev-loop-archive.md`. Evidence: `evidence/verifier/2026-11-19/email-auth-links-seal.md`. |
| `account-settings` | SEALED | 2026-11-20 — archived, see `haven/diagrams/dev-loop-archive.md`. Evidence: `evidence/verifier/2026-11-20/account-settings-seal.md`. |
| `confirm-general-info-unique-index` | SEALED | 2026-11-20 — archived, see `haven/diagrams/dev-loop-archive.md`. Evidence: `evidence/verifier/2026-11-20/confirm-general-info-unique-index-seal.md`. |
| `project-default-sort-company` | SEALED | 2026-11-28 — archived, see `haven/diagrams/dev-loop-archive.md`. Evidence: `evidence/verifier/2026-11-28/project-default-sort-company-seal.md`. |
| `export-skills-languages-lang` | SEALED | 2026-11-29 — archived, see `haven/diagrams/dev-loop-archive.md`. Evidence: `evidence/verifier/2026-11-29/export-skills-languages-lang-seal.md`. |
| `docs-mark-resolved-traps` | SEALED | 2026-11-29 — archived, see `haven/diagrams/dev-loop-archive.md`. Evidence: `evidence/verifier/2026-11-29/docs-mark-resolved-traps-seal.md`. |
| `register-model-validation` | SEALED | 2026-11-30 — archived, see `haven/diagrams/dev-loop-archive.md`. Evidence: `evidence/verifier/2026-11-30/register-model-validation-seal.md`. |
| `public-upload-images` | SEALED | 2026-11-30 — archived, see `haven/diagrams/dev-loop-archive.md`. Evidence: `evidence/verifier/2026-11-30/public-upload-images-seal.md` |
| `remove-v2-router` | SEALED | 2026-12-03 — archived, see dev-loop-archive.md. Evidence: evidence/verifier/2026-12-03/remove-v2-router-seal.md |
| `application-followup-stats` | SEALED | 2026-12-03 — archived, see dev-loop-archive.md. Evidence: evidence/verifier/2026-12-03/application-followup-stats-seal.md |
| `cv-tailor` | SEALED | 2026-12-03 — archived, see dev-loop-archive.md. Evidence: evidence/verifier/2026-12-03/cv-tailor-seal.md |
| `visit-digest` | SEALED | 2026-12-03 — archived, see dev-loop-archive.md. Evidence: evidence/verifier/2026-12-03/visit-digest-seal.md |
| `profile-share-links` | SEALED | 2026-12-04 — archived, see dev-loop-archive.md. Evidence: evidence/verifier/2026-12-04/profile-share-links-seal.md |
| `cover-letter` | SEALED | 2026-12-04 — archived, see dev-loop-archive.md. Evidence: evidence/verifier/2026-12-04/cover-letter-seal.md |
| `cv-snapshots` | SEALED | 2026-12-04 — archived, see dev-loop-archive.md. Evidence: evidence/verifier/2026-12-04/cv-snapshots-seal.md |
| `cv-ai-rewrite` | SEALED | 2026-12-04 — archived, see dev-loop-archive.md. Evidence: evidence/verifier/2026-12-04/cv-ai-rewrite-seal.md |
| `cv-snapshot-account-fields` | SEALED | 2026-12-05 — archived, see `haven/diagrams/dev-loop-archive.md`. Evidence: `evidence/verifier/2026-12-05/cv-snapshot-account-fields-seal.md`. |
| `fix-pdf-font-timeout` | SEALED | 2026-12-13 — archived, see dev-loop-archive.md. Evidence: evidence/verifier/2026-12-13/fix-pdf-font-timeout-seal.md |
