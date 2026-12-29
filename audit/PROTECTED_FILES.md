# Protected files

Baseline taken before anything was changed: 29 Dec 2026, 12:15 Israel time, branch `test`, commit `1fd9dedbfac7b64ccf7028ef838f3a8c366e2407`.

| What | State at the start |
|---|---|
| Modified, not staged | none |
| Staged | none |
| Untracked | none |
| Stashes, other worktrees | none |
| Ignored folders on disk | `dist/` (a build of the app), `ios/Generated/` (made by the iPhone build). Not opened, not changed, not deleted by this audit |

So no pre-existing uncommitted work needed protecting. Files with an owner of their own are treated as protected all the same:

| File | Whose | Rule |
|---|---|---|
| `i18n/*.json`, `i18n/archive/` | also written by the languages bot (a commit on `main`, merged into `test`) | only new phrases are added; nothing of the bot's is overwritten; fetched and merged before every push |
| `whatsapp/index.json` | the owner | not changed |
| `CLAUDE.md` rules, settled decisions | the owner | not reopened |

## Check at the end

29 Dec 2026, 13:05 Israel time:

- `dist/` and `ios/Generated/`: the same, file for file (one fingerprint over all of them, `3ed34a8658796848`, before and after).
- `i18n/*.json`: the 18 new phrases of v41.57 added in each of the eleven files, nothing else changed or removed; the languages bot's commit of 12:37 merged in, not overwritten.
- `whatsapp/index.json`, `firestore.rules`, `cloudflare-worker.js`: not changed (the server's patch is a file in `audit/patches/`, not applied).
- `CLAUDE.md`: "Live now" and the line that names the latest audit; no rule changed.
- No reset, stash, clean or forced push was used; no branch, release or tag was removed.

## Files made or changed by the audit

**Made:** `audit/` (this folder), `tests/backup-restore.test.mjs`.
**Changed:** `index.html`, `self-tests.js`, `version.json`, `i18n/*.json` (eleven), `tools/restore-firestore.mjs`, `tools/backup-firestore.mjs` (one line, for the test), `tests/contrast-scan.js`, `tests/phone-fit.js`,
`tests/screen-walk.js`, `.github/workflows/self-tests.yml` (one step added), `ARCHITECTURE.md`, `CLAUDE.md`, `RECONSTRUCTION_PROMPT.md`, `docs/history/2026-12.md`.
