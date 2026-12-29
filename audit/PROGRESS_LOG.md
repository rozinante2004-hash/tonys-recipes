# Progress log — 29 December 2026 (Israel time; from the files' own time stamps)

| When | What |
|---|---|
| 11:43 | The live database's nightly backup: 507 documents, encrypted (looked up, not made for the audit). The code: every version is on GitHub |
| 12:15 | The baseline (`PROTECTED_FILES.md`): commit 1fd9ded, a clean tree, nothing uncommitted by anybody. Structure, workflows, tests and earlier audits read |
| 12:17–12:22 | Faults reproduced in a browser on v41.56 before anything was changed (AUD-01 to 04, 06 to 08) |
| 12:22 | Amounts rewritten (AUD-01) |
| 12:24–12:28 | Photo, drafts, full device, two tabs, the editor (AUD-02, 03, 04, 07, 08); addresses (AUD-06) |
| 12:30 | The AI's reading and the check of its numbers (AUD-05) |
| 12:33 | The restore of a backup tried on the emulator: it hung. Mended, tested, added to the automatic checks (AUD-09) |
| 12:35 | v41.56 went live on its own approval of that day (not part of the audit) |
| 12:37 | Search (AUD-12) |
| 12:38–12:48 | 405 screens at nine widths; meanwhile page marks (AUD-11), the smallest phone's two faults (AUD-13), the pale green button (AUD-14), the browser asked to keep the recipes (AUD-20) |
| 12:48 | The server's patch prepared and tried in a copy only (AUD-19) |
| 12:51 | Speed measured (`PERFORMANCE_BASELINE.md`) |
| 12:54 | The ingredient table (AUD-15 to 17); Help |
| 12:58 | First full run of both suites: 593 passed, 5 failed: three of the new tests left a window open, one old test tripped over a random key and one over an unrelated request, and the page had reached its size limit. All mended; the limit raised on purpose. Then the second run |
| 13:01 | Second full run: 598 passed, 0 failed, in both. Each new test tried with its fix taken out: 14 of 14 fail as they should. Builds, axe, contrast, phone fit, shopping list by touch |
| 13:04 | Several devices on the emulator: 162 checks. The languages-bot's commit of 12:37 merged in |
| 13:06 | Third full run, on the very code that is pushed: 598 passed, 0 failed, in both |
| 13:12 | The new windows looked at in Hebrew, light and dark: a bare "8" (the servings) stood outside the note, and the note glared in the dark. Mended; both suites again: 598 passed, 0 failed |
| 13:33 | GitHub's own run of everything on eab1be9: green |
| 15:42 | The owner: "Yes, release v41.57" |
| 16:07 | v41.57 live, on 404fbb7 |
