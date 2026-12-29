# Feature inventory — v41.57, 29 December 2026

Status: **works** (seen working in this audit or covered by a test that runs at every push), **fixed** (was defective, mended in v41.57), **partial**,
**not there** (documented, not built), **not tried** (needs something this environment has not got). "Test" names a Self Test of `self-tests.js` or a file in `tests/`.

## The four ways in that the owner named

| Way | Status | How it is known |
|---|---|---|
| ✏️ Filling in by hand | **fixed** (photo, drafts, order of ingredients, keyboard) | `edit_photo_ready`, `edit_draft_kept`, `ing_line_moves`, `edit_steps_and_secret`; a walk in a browser |
| 🔗 A website's address | **fixed** (page marks, duplicates, numbers checked) | `page_marks_read`, `dup_by_whole_address`, `read_as_written`; the server's own tests. **Not tried** against live sites: this environment has no way to them |
| 📷 Photos and screenshots | **fixed** ([?] for numbers too, numbers checked) | the reading's instructions asserted, a stand-in answer through the whole window. **Not tried** with the live AI |
| 🤖 The AI's extraction | **fixed** (told to copy as written; its answer compared with the text) | `read_as_written`. The AI's own behaviour under the new instruction: **unverified** here |

## Everything else

| Area | Status | Test |
|---|---|---|
| Free-hand text, Word, Excel, PDF, saved pages, video files, a video's link, sharing from a phone, the browser extension | works | import tests; `extension.mjs` |
| Preview before adding; choosing among a page's recipes; "you already have this" | works | `feat_import_duplicates` and the collection tests |
| Collections, sub-titles, links between recipes, notes, secret recipes, version history | works | their Self Tests |
| Scaling (×, servings, Dynamic), units, half an egg noticed | **fixed** | `scale_every_amount`, `scale_dynamic`, `feat_convert` |
| Cooking view: ticking, the line you are on, timers that ring, screen kept on, voice | works | their Self Tests; voice **not tried** on a device |
| Search, filters, sorting, Recent | **fixed** (search) | `search_as_people_type` |
| Weekly meal plan; several shopping lists shared by a kitchen; the list's own icon | works | `meal_*`, `shop_*`, the emulator tests with several devices |
| Work Planner, nutrition, ideas, translation of a recipe, photo search | works | their Self Tests (the AI's answers are stand-ins) |
| Kitchens: members and rights, invitations, linked kitchens, chats, sent recipes, requests to delete | works | 599 checks of the rules; `e2e-sync.mjs` |
| Offline: opening, reading, writing, sending later | works | `sw-probe.js`, `e2e-sync.mjs` |
| Backup file, automatic folder backup, restore in the app | works | the Backup group |
| Nightly backup of the whole database, and putting it back | **fixed** (the way back) | `backup-restore.test.mjs` |
| Twelve languages, right to left | **fixed** (the editor's indents) | the language tests, twice in full in Hebrew |
| Accessibility: contrast, names, keyboard, colour-blind colours, sounds | **fixed** (AUD-14, AUD-16) | `axe-scan.js`, `contrast-scan.js` |
| Installing, updates, sign-in by Google / e-mail, account deletion | works by its tests; sign-in **not tried** live | sign-in tests on the emulator |
| Store apps | not in a store yet (accounts) | `docs/play-store.md`, `docs/app-store.md` |

## Not there (documented, not built: they are the owner's decisions)

Search in the notes and the source · a draft of a long free-hand text (AUD-24) · a rotated or cropped photo before reading · a description of a photo for the blind
(the accessibility statement says so) · public pages of recipes that search engines list (they ask not to be listed, on purpose).
