# Security and privacy — 29 December 2026

The audit of 26 December covered this in depth and its findings are closed (server v127). This pass re-read what changed since, the way in for
untrusted text, and the backups. Nothing urgent was found.

| Subject | What was looked at | Result | Evidence |
|---|---|---|---|
| Who reads and writes what | `firestore.rules`, the several-lists rules of v41.56 included | 599 checks pass | VERIFIED (emulator) |
| Text from outside (pages, files, AI answers, other people) | the two new places that show it: the import check, page marks | written as text; a hostile mark ran nothing | VERIFIED |
| Scripts | the page's content policy allows its own code only, no `eval` | as before | VERIFIED (read) |
| Addresses the server fetches | http(s) only, signed-in people only, limits a day, time and size limits | a second lock proposed (AUD-19) | INFERRED |
| Uploads | pictures are redrawn on the device before they are kept: hidden data in a photo, its place included, does not travel | as before | VERIFIED (read) |
| Keys | the repository searched for the shapes of private keys | none; the three Google keys found are the public kind that Firebase web pages carry | VERIFIED |
| Personal data in logs and in this folder | backup, restore, tests | counts only; a restore's failures are named with e-mail addresses hidden | VERIFIED |
| What is kept on the device | the new draft of an unsaved recipe | on the device only, 14 days, for the same account, cleared at sign-out with the rest | VERIFIED (test) |
| Backups | encrypted (AES-256-GCM), only the passphrase opens them, a changed byte is refused | proved with made-up data | VERIFIED |
| Dependencies | the Firebase SDK is of the current line; the Word reader is old (AUD-23) | hygiene, no known way in from a browser | INFERRED |

**Still the owner's, from before** (listed in `CLAUDE.md`): the browser key's restriction in two stages, Dependabot alerts, a protected `main`.
