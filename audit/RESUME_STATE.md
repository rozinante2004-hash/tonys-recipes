# Where this stands, for whoever goes on

- **Branch** `test`; the audit's version is **v41.57, commit eab1be9** (built on Test, every check green); released on the owner's yes of 29 Dec from the commit that brings the languages' time stamps in, the app being the same. Live since 29 Dec, 16:07: **v41.57** (404fbb7). The server: v127, unchanged.
- **Done:** every P0–P2 finding; five of nine P3; tests, Help, specification, eleven languages. See `FINAL_REPORT.md`.
- **Waiting for the owner:** the rehearsal of the restore (`QUESTIONS_FOR_OWNER.md`).
- **The server's patch goes in with the next change of the server** (the owner, 29 Dec): `git apply audit/patches/worker-v128-public-addresses.patch`, `node tests/worker-cors.mjs`, push to `test`: it is live for every copy within a minute; the job reads its health back.
- **Left on purpose:** AUD-22, 23, 24 (reasons in `APPLICATION_AUDIT.md`).
- **Try again:** `node tests/screen-walk.js <folder> w320-en,w320-he,…` for the widths; `tests/backup-restore.test.mjs` for the backup.
- **Not reachable from the audit's environment:** the live sites, the live AI, the owner's accounts and devices. The first import by the live AI after the release is worth a look at ⚠️ *Check these lines*: it should be rare.
