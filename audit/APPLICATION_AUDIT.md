# Application audit — 29 December 2026 (v41.56 → v41.57)

Asked for by the owner (Master prompt V3.1). **What was found, how it is known, and what was done.** Evidence: VERIFIED (seen in a browser, or by running the code), INFERRED (from the code or from how a platform works), UNKNOWN. Severity is what it does to a person; priority P0–P3 is the order of work. The audit of 26 December (`../AUDIT-2026-12-26.md`) was read first and what it settled is not reopened.

**In one line:** no P0. Eight P1, all fixed; of the seven P2, all fixed; nine P3: five fixed, three left with their reason, one kept for the next change of the server.

## Findings

| ID | Finding | Priority | Status |
|---|---|---|---|
| AUD-01 | A scaled recipe shows wrong amounts | P1 | VERIFIED |
| AUD-02 | Save pressed right after choosing a photo loses the new photo and the old one | P1 | VERIFIED |
| AUD-03 | Typing is lost when the page reloads, the tab closes or the phone puts the app away | P1 | VERIFIED |
| AUD-04 | "✅ Recipe saved!" on a full device, and the recipe is gone at the next start | P1 | VERIFIED |
| AUD-05 | The AI is not told to leave amounts as they are, and its answer is not checked | P1 | VERIFIED (the check); the instruction itself UNVERIFIED with the live AI |
| AUD-06 | Recipes of a site that numbers them after "?" are "the same recipe" | P1 | VERIFIED |
| AUD-07 | Two tabs without the cloud: what one saves erases what the other saved | P2 | VERIFIED |
| AUD-08 | The method cannot be emptied; closing after changing only 🔒 does not ask | P3 | VERIFIED |
| AUD-09 | The nightly backup could not have been restored whole | P1 | VERIFIED (made-up data) |
| AUD-10 | Half an egg is never noticed in Hebrew | P3 | VERIFIED |
| AUD-11 | "&frac12; cup" and "350&deg;F" of a page arrive as those letters | P2 | VERIFIED |
| AUD-12 | Search finds only the exact words in the exact order, accents and apostrophes included | P2 | VERIFIED |
| AUD-13 | On a 320 px phone the amount in 📝 Details has no room, and a longer notice runs off the screen | P2 | VERIFIED |
| AUD-14 | The green button that adds every import is hard to read | P2 | VERIFIED |
| AUD-15 | A tap on an ingredient’s ⠿ throws it to the end of the list | P2 | VERIFIED |
| AUD-16 | A keyboard cannot leave the ingredients, nor move them | P1 | VERIFIED |
| AUD-17 | In Hebrew (and ten other languages) an indented ingredient does not look indented in the editor | P3 | VERIFIED |
| AUD-18 | A saved translation loses the recipe’s source and diets | P3 | VERIFIED |
| AUD-19 | The server has no check of its own on which addresses it fetches | P3 | DEFERRED (the owner, 29 Dec: with the next change of the server) |
| AUD-20 | A browser short of space may clear the recipes of someone who is not signed in | P2 | VERIFIED |
| AUD-21 | `ARCHITECTURE.md` describes the app of September | P3 | VERIFIED |
| AUD-22 | Opening a recipe takes a quarter of a second on a slow phone | P3 | DEFERRED |
| AUD-23 | The reader of old Word files is an old version | P3 | DEFERRED |
| AUD-24 | A long text being pasted into ✍️ Paste free-hand text is not kept | P3 | DEFERRED |

### AUD-01 — A scaled recipe shows wrong amounts

- **Category:** recipe integrity
- **Severity:** High
- **Priority:** P1
- **Evidence:** VERIFIED in a browser on v41.56: at ×2, "½ cup" stayed ½ cup, "1½ cups" became 2½, "1 1/2" 2 1/2, "1,5 kg" 2,5 kg, "2 to 3" "4 to 3", "חצי כוס" unchanged; "1.000 g" was "0 oz" in imperial; "1/3" ×2 = 0.75
- **Components:** `scaleAmt`, `amtAt`, `amtRead`, `cvtIng`, `fmtAmt`; the recipe, Dynamic, the meal plan, the shopping list, Bring!
- **Solution:** Amounts read as numbers in every way people write them (fractions, mixed numbers, decimal commas, thousands, ranges, words, two amounts in one line), scaled, and said the way the recipe said them
- **Benefit:** What is cooked for eight is right for eight
- **Effort:** M
- **Dependencies:** none
- **Risk:** An amount written in a way not foreseen stays as it is (the old behaviour)
- **Validation:** Self Test `scale_every_amount`: 69 ways of writing, the list, the method and Dynamic together
- **Status:** VERIFIED

### AUD-02 — Save pressed right after choosing a photo loses the new photo and the old one

- **Category:** recipe integrity
- **Severity:** High
- **Priority:** P1
- **Evidence:** VERIFIED: a 12-megapixel photo chosen and Save pressed at once: the recipe had no photo at all
- **Components:** `onPhotoFile`, `saveRecipe`, `compressPhotoToDataUrl`
- **Solution:** Save waits for the photo; the old one stays until the new one is ready; an unreadable file is said and changes nothing; a late photo enters no other recipe
- **Benefit:** No photo is lost by being quick
- **Effort:** S
- **Dependencies:** none
- **Risk:** Save waits up to 20 s for a photo that never gets ready, then says so
- **Validation:** Self Test `edit_photo_ready`
- **Status:** VERIFIED

### AUD-03 — Typing is lost when the page reloads, the tab closes or the phone puts the app away

- **Category:** recipe integrity
- **Severity:** High
- **Priority:** P1
- **Evidence:** VERIFIED: notes typed in the editor were gone after a reload; nothing was kept
- **Components:** the recipe editor
- **Solution:** What stands in the form is kept on the device while it is written, offered at the next start and when the form is opened again, forgotten on save or close. It never becomes the recipe by itself; a change made meanwhile on another device is still asked about
- **Benefit:** An hour of typing survives a phone call
- **Effort:** M
- **Dependencies:** none
- **Risk:** One more question at start, once, only when something was left unsaved. Kept 14 days, for the same account only, cleared with the rest at sign-out
- **Validation:** Self Test `edit_draft_kept`; a reload in a browser
- **Status:** VERIFIED

### AUD-04 — "✅ Recipe saved!" on a full device, and the recipe is gone at the next start

- **Category:** recipe integrity
- **Severity:** High
- **Priority:** P1
- **Evidence:** VERIFIED: storage filled, a recipe added: "saved", then "freeing space…" (nothing was freed), nothing after a reload
- **Components:** `saveLocal`, `saveData`, `savePhotosToIDB`
- **Solution:** Room is made of what can be fetched again (kept AI answers, search words, linked kitchens’ copies, the log); if that is not enough it is said as it is, with 💾 Save a backup file, and nobody is told "saved"; a photo that did not fit is named
- **Benefit:** No false "saved"
- **Effort:** S
- **Dependencies:** none
- **Risk:** The first things given up cost a few cents of AI or a moment of loading
- **Validation:** Self Test `device_full_said`
- **Status:** VERIFIED

### AUD-05 — The AI is not told to leave amounts as they are, and its answer is not checked

- **Category:** import integrity
- **Severity:** High
- **Priority:** P1
- **Evidence:** VERIFIED by reading every instruction sent: none forbade adding, converting or guessing a quantity, time or temperature; nothing compared the answer with the source
- **Components:** `multiRecipePrompt`, the photo, screenshot, PDF and translation instructions; both import previews
- **Solution:** One rule in every reading ("copy as written; what is not written stays empty; [?] where it cannot be read"), and a check by the app itself: a number that is not in the text is listed above ✓ Add, to be checked. Shown, never changed, not stored
- **Benefit:** A made-up "180°C" is seen before it is cooked
- **Effort:** M
- **Dependencies:** the AI’s behaviour under the new rule could not be tried here (no access to it from this environment)
- **Risk:** A right number written in an unusual way may be listed too; it is a note, not a barrier
- **Validation:** Self Test `read_as_written` (words, fractions, Hebrew, German); the instructions asserted. Measured on the twenty sample pages of `tools/ai-compare` (eight languages) with their right answers: of 219 right lines **none** was called odd; of 129 amounts changed on purpose, **91 were noticed** (seven in ten). The others are numbers that stand elsewhere on the same page: the check says "this number is nowhere in the text", not "this number belongs to this line"
- **Status:** VERIFIED (the check); the instruction itself UNVERIFIED with the live AI

### AUD-06 — Recipes of a site that numbers them after "?" are "the same recipe"

- **Category:** import integrity
- **Severity:** High
- **Priority:** P1
- **Evidence:** VERIFIED: `…/Recipe.php?id=777` was found to be `…?id=100`, with "Update the existing one" as the first button; so was every YouTube video
- **Components:** `normUrl`, `findDuplicate`
- **Solution:** The address is compared with its question, minus what shares and adverts add
- **Benefit:** One recipe is not written over another
- **Effort:** S
- **Dependencies:** none
- **Risk:** The same page shared with an unknown addition is no longer recognised by its address (it still is by its name)
- **Validation:** Self Test `dup_by_whole_address`
- **Status:** VERIFIED

### AUD-07 — Two tabs without the cloud: what one saves erases what the other saved

- **Category:** recipe integrity
- **Severity:** Medium
- **Priority:** P2
- **Evidence:** VERIFIED in two tabs of one browser
- **Components:** `localFromOtherTab`, the `storage` event
- **Solution:** A tab takes in what another one wrote: new, newer and deleted recipes; two new ones with one number are kept both
- **Benefit:** No recipe disappears between two tabs
- **Effort:** S
- **Dependencies:** none
- **Risk:** Only without the cloud; never from another account or a running Self Test
- **Validation:** Self Test `two_tabs_one_list`; two real tabs
- **Status:** VERIFIED

### AUD-08 — The method cannot be emptied; closing after changing only 🔒 does not ask

- **Category:** editing
- **Severity:** Low
- **Priority:** P3
- **Evidence:** VERIFIED: the old steps came back without a word
- **Components:** `saveRecipe`, `editFormState`
- **Solution:** What the person erases is erased (the version before stays in 🕘 Version history); 🔒 counts as a change
- **Benefit:** The form does what it shows
- **Effort:** S
- **Dependencies:** none
- **Risk:** none known
- **Validation:** Self Test `edit_steps_and_secret`
- **Status:** VERIFIED

### AUD-09 — The nightly backup could not have been restored whole

- **Category:** reliability
- **Severity:** High
- **Priority:** P1
- **Evidence:** VERIFIED on the Firestore emulator with made-up data: the restore wrote document names as they stand and **waited for ever at the first name holding ":" and "@"** (a place kept for an e-mail address). The backups themselves are complete
- **Components:** `tools/restore-firestore.mjs`
- **Solution:** Names encoded as the backup reads them; time limits, second tries, failures named and the run marked failed; `--into <project>` for a new project or a rehearsal; a test of the whole way at every push
- **Benefit:** A backup that can be put back
- **Effort:** S
- **Dependencies:** a rehearsal with a real night’s file needs the passphrase, which only the owner has
- **Risk:** A restore still overwrites: it is run on request only
- **Validation:** `tests/backup-restore.test.mjs`, 15 checks, now in the automatic checks
- **Status:** VERIFIED (made-up data)

### AUD-10 — Half an egg is never noticed in Hebrew

- **Category:** recipe integrity
- **Severity:** Low
- **Priority:** P3
- **Evidence:** VERIFIED: the note about amounts that cannot be measured never came for ביצים, בצל, לימון … (`\b` knows no Hebrew letters)
- **Components:** `COUNTABLE_RE`
- **Solution:** The words’ edges found in Hebrew too
- **Benefit:** The same note in Hebrew as in English
- **Effort:** S
- **Dependencies:** none
- **Risk:** none known
- **Validation:** inside `scale_every_amount`
- **Status:** VERIFIED

### AUD-11 — "&frac12; cup" and "350&deg;F" of a page arrive as those letters

- **Category:** import integrity
- **Severity:** Medium
- **Priority:** P2
- **Evidence:** VERIFIED: a page’s own recipe data with such marks went into the recipe as they stand
- **Components:** `ldRecipeToApp`, `extractRecipesFromText`
- **Solution:** The marks are read as the browser reads them, in a box that runs nothing
- **Benefit:** ½ is ½
- **Effort:** S
- **Dependencies:** none
- **Risk:** none known
- **Validation:** Self Test `page_marks_read` (a hostile mark runs nothing)
- **Status:** VERIFIED

### AUD-12 — Search finds only the exact words in the exact order, accents and apostrophes included

- **Category:** usability
- **Severity:** Medium
- **Priority:** P2
- **Evidence:** VERIFIED: "lemon chicken" did not find "Chicken with lemon"; "creme brulee" not "Crème brûlée"; "shepherd's" (typed) not "Shepherd’s" (as an iPhone writes it); "קוטג'" not "קוטג׳"
- **Components:** `recipeMatchesQuery`, `searchFold`
- **Solution:** Every word in the name, meal type or ingredients, in any order; accents, vowel points, apostrophes and hyphens do not matter. What was found before is still found
- **Benefit:** A recipe is found the way it is remembered
- **Effort:** S
- **Dependencies:** none
- **Risk:** A search of several words may bring more than before
- **Validation:** Self Test `search_as_people_type`; 600 recipes in 5–11 ms a letter, as before
- **Status:** VERIFIED

### AUD-13 — On a 320 px phone the amount in 📝 Details has no room, and a longer notice runs off the screen

- **Category:** mobile
- **Severity:** Medium
- **Priority:** P2
- **Evidence:** VERIFIED on a screen of 320 px (an iPhone with larger display): the box between − and + was 9 px wide; "✅ Backup saved! 10 recipes, 0 photos, 11 langua"
- **Components:** styles of `.sh-det`, `toast`
- **Solution:** Smaller picture and keys under 380 px; a notice wraps when it must
- **Benefit:** Usable on the smallest phones
- **Effort:** S
- **Dependencies:** none
- **Risk:** none known
- **Validation:** `tests/phone-fit.js`, now also these two
- **Status:** VERIFIED

### AUD-14 — The green button that adds every import is hard to read

- **Category:** accessibility
- **Severity:** Medium
- **Priority:** P2
- **Evidence:** VERIFIED: white on #7A8C6E is 3.6 : 1 (WCAG AA asks 4.5). No check had seen it: it stands only in a finished import
- **Components:** `.save-translation-btn`, `.sug-add-btn.added`
- **Solution:** The same green, a shade deeper (#65765A, 4.9 : 1)
- **Benefit:** The main button of every import is readable
- **Effort:** S
- **Dependencies:** none
- **Risk:** none known
- **Validation:** `tests/contrast-scan.js` now opens a finished import; it fails on the old colour
- **Status:** VERIFIED

### AUD-15 — A tap on an ingredient’s ⠿ throws it to the end of the list

- **Category:** recipe integrity
- **Severity:** Medium
- **Priority:** P2
- **Evidence:** VERIFIED on a phone and a computer: onion, garlic, salt, oil → garlic, salt, oil, onion
- **Components:** `wireIngDrag`
- **Solution:** A tap moves nothing: it shows ▲ ▼
- **Benefit:** The order stays as written
- **Effort:** S
- **Dependencies:** none
- **Risk:** none known
- **Validation:** Self Test `ing_line_moves`
- **Status:** VERIFIED

### AUD-16 — A keyboard cannot leave the ingredients, nor move them

- **Category:** accessibility
- **Severity:** High
- **Priority:** P1
- **Evidence:** VERIFIED: 41 presses of Tab added 12 empty lines and never left the list (WCAG 2.1.2, level A); a line could be moved by dragging only (2.1.1, 2.5.7)
- **Components:** the ingredient table
- **Solution:** Tab from an empty last line goes on; ⠿ is a button with ↑ ↓ and ▲ ▼; ✕ has a name
- **Benefit:** The accessibility statement says "the keyboard alone" is enough: now it is, here too
- **Effort:** S
- **Dependencies:** none
- **Risk:** none known
- **Validation:** Self Test `ing_line_moves`; a real keyboard walk
- **Status:** VERIFIED

### AUD-17 — In Hebrew (and ten other languages) an indented ingredient does not look indented in the editor

- **Category:** localization
- **Severity:** Low
- **Priority:** P3
- **Evidence:** VERIFIED by reading and measuring: the style looked for the English hint "Ingredient name"
- **Components:** `.ing-row-indent`
- **Solution:** The style goes by the box, not by its words
- **Benefit:** The editor shows what the recipe will show
- **Effort:** S
- **Dependencies:** none
- **Risk:** none known
- **Validation:** inside `ing_line_moves`
- **Status:** VERIFIED

### AUD-18 — A saved translation loses the recipe’s source and diets

- **Category:** recipe integrity
- **Severity:** Low
- **Priority:** P3
- **Evidence:** VERIFIED
- **Components:** `saveTranslation`
- **Solution:** Both go with it; a number the translation changed is shown
- **Benefit:** Where a recipe came from is not lost
- **Effort:** S
- **Dependencies:** none
- **Risk:** none known
- **Validation:** Self Test `translation_keeps_source`
- **Status:** VERIFIED

### AUD-19 — The server has no check of its own on which addresses it fetches

- **Category:** security
- **Severity:** Low
- **Priority:** P3
- **Evidence:** INFERRED from the code: http(s) only, signed-in people only, but numbers of private networks are not refused in words. Cloudflare does not let a Worker reach such machines
- **Components:** `cloudflare-worker.js`: fetch-url, photo-fetch
- **Solution:** `publicAddress`, refused in words, 23 new checks
- **Benefit:** A second lock
- **Effort:** S
- **Dependencies:** **the owner’s yes: one server serves every copy, so it is live for everybody at once**
- **Risk:** none known; every existing check of the server passes with it
- **Validation:** `audit/patches/worker-v128-public-addresses.patch`, tried in a copy
- **Status:** DEFERRED (the owner, 29 Dec: with the next change of the server)

### AUD-20 — A browser short of space may clear the recipes of someone who is not signed in

- **Category:** reliability
- **Severity:** Medium
- **Priority:** P2
- **Evidence:** INFERRED from how browsers work: nothing asked them not to
- **Components:** `storageKeepAsk`
- **Solution:** The browser is asked to keep them, when this device holds the only copy; not in Firefox, which would put a question to the person
- **Benefit:** Fewer lost collections
- **Effort:** S
- **Dependencies:** none
- **Risk:** A browser may say no
- **Validation:** Self Test `storage_kept`
- **Status:** VERIFIED

### AUD-21 — `ARCHITECTURE.md` describes the app of September

- **Category:** documentation
- **Severity:** Low
- **Priority:** P3
- **Evidence:** VERIFIED: "the Worker is pasted by hand", "rules by hand", no community copy
- **Components:** `ARCHITECTURE.md`
- **Solution:** Rewritten to what runs today, and how a backup is put back
- **Benefit:** Whoever comes next is not misled
- **Effort:** S
- **Dependencies:** none
- **Risk:** none
- **Validation:** read against the workflows
- **Status:** VERIFIED

### AUD-22 — Opening a recipe takes a quarter of a second on a slow phone

- **Category:** performance
- **Severity:** Low
- **Priority:** P3
- **Evidence:** VERIFIED (lab): 248–256 ms with a processor four times slower; the target is 200. 72 ms on a computer
- **Components:** `openView`
- **Solution:** Mostly the browser laying out the window; no cheap way found
- **Benefit:** —
- **Effort:** M
- **Dependencies:** none
- **Risk:** —
- **Validation:** `audit/PERFORMANCE_BASELINE.md`
- **Status:** DEFERRED

### AUD-23 — The reader of old Word files is an old version

- **Category:** supply chain
- **Severity:** Low
- **Priority:** P3
- **Evidence:** VERIFIED: mammoth 1.6.0. The known fault of its older versions concerns files on a server; a browser has none
- **Components:** `CDN_MAMMOTH`
- **Solution:** Move to the newest, with a set of real Word files to compare
- **Benefit:** Hygiene
- **Effort:** S
- **Dependencies:** sample files
- **Risk:** A newer version may read some files otherwise
- **Validation:** —
- **Status:** DEFERRED

### AUD-24 — A long text being pasted into ✍️ Paste free-hand text is not kept

- **Category:** usability
- **Severity:** Low
- **Priority:** P3
- **Evidence:** VERIFIED by reading: only a recipe’s form has a draft
- **Components:** the free-hand window
- **Solution:** The same draft there
- **Benefit:** —
- **Effort:** S
- **Dependencies:** none
- **Risk:** —
- **Validation:** —
- **Status:** DEFERRED

## Looked at and found right

So that nobody looks again without a reason:

- **Saving to the cloud:** a recipe is written in a transaction that compares the time it was opened with the time in the cloud; an older copy is refused and both are kept; two new recipes with one number are renumbered; deletions are remembered until sent. Run on several simulated devices at every push (`tests/e2e-sync.mjs`).
- **Who may read and write what:** the database rules, 599 checks on the emulator at every push; a kitchen's recipes, photos, chats and plans are closed to everyone outside it.
- **Hostile text:** names, ingredients, steps, notes, chats, received recipes and links are written as text everywhere (26 Dec: 92 screens and windows, no script ran). The new import check and the page marks were tried the same way.
- **Uploads:** pictures are redrawn by the browser before they are kept (whatever else a file holds is dropped); the server refuses anything that is not a picture, SVG included, and anything over 12 MB.
- **Secrets:** none in the repository. The three Google keys in it are the public kind every web page with Firebase carries; what protects the data is the rules.
- **Personal data:** the backup's and the restore's own words name nobody (checked by the new test); e-mail addresses never stand in a job's log.
- **Food safety:** the Terms say that amounts, conversions, times, temperatures, diet labels and AI output may be wrong, and to check allergens and safe temperatures. The AI is now told never to fill one in, and the app points at one that was not in the text (AUD-05).
- **Units:** °C/°F, grams/cups and the rest convert only on the screen; the recipe keeps what was written.
- **Layout:** 405 screens (45 screens at nine widths, 320 to 1920 px; English and Hebrew, light and dark): none scrolls sideways, none threw an error (`MOBILE_UX_AUDIT.md`).
