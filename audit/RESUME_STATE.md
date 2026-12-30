# Where this stands, for whoever goes on

- **Branch** `test`; the audit's version is **v41.57, commit eab1be9** (built on Test, every check green); released on the owner's yes of 29 Dec from the commit that brings the languages' time stamps in, the app being the same. Live since 29 Dec, 16:07: **v41.57** (404fbb7). The server: v127, unchanged.
- **Done:** every P0–P2 finding; five of nine P3; tests, Help, specification, eleven languages. See `FINAL_REPORT.md`.
- **Waiting for the owner:** the rehearsal of the restore (`QUESTIONS_FOR_OWNER.md`).
- **The server's patch went in with v41.67** (Worker v128, 30 Dec 2026).
- **Left on purpose:** AUD-22, 23, 24 (reasons in `APPLICATION_AUDIT.md`).
- **Try again:** `node tests/screen-walk.js <folder> w320-en,w320-he,…` for the widths; `tests/backup-restore.test.mjs` for the backup.
- **Not reachable from the audit's environment:** the live sites, the live AI, the owner's accounts and devices. The first import by the live AI after the release is worth a look at ⚠️ *Check these lines*: it should be rare.
