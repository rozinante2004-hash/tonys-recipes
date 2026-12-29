# Remediation plan

Started 29 Dec 2026 on `test`, commit 1fd9ded (v41.56). Each finding was **reproduced in a real browser or by running the code**, unless it says
otherwise. Statuses: DISCOVERED, PLANNED, IN_PROGRESS, IMPLEMENTED (in the code, tested here), VERIFIED (all suites green), BLOCKED, DEFERRED.
What the audit of 26 December settled (`AUDIT-2026-12-26.md`) is not reopened.

| ID | Finding | Category | Priority | Status |
|---|---|---|---|---|
| AUD-01 | A scaled recipe shows wrong amounts | recipe integrity | P1 | VERIFIED |
| AUD-02 | Save pressed right after choosing a photo loses the new photo and the old one | recipe integrity | P1 | VERIFIED |
| AUD-03 | Typing is lost when the page reloads, the tab closes or the phone puts the app away | recipe integrity | P1 | VERIFIED |
| AUD-04 | "✅ Recipe saved!" on a full device, and the recipe is gone at the next start | recipe integrity | P1 | VERIFIED |
| AUD-05 | The AI is not told to leave amounts as they are, and its answer is not checked | import integrity | P1 | VERIFIED (the check); the instruction itself UNVERIFIED with the live AI |
| AUD-06 | Recipes of a site that numbers them after "?" are "the same recipe" | import integrity | P1 | VERIFIED |
| AUD-07 | Two tabs without the cloud: what one saves erases what the other saved | recipe integrity | P2 | VERIFIED |
| AUD-08 | The method cannot be emptied; closing after changing only 🔒 does not ask | editing | P3 | VERIFIED |
| AUD-09 | The nightly backup could not have been restored whole | reliability | P1 | VERIFIED (made-up data) |
| AUD-10 | Half an egg is never noticed in Hebrew | recipe integrity | P3 | VERIFIED |
| AUD-11 | "&frac12; cup" and "350&deg;F" of a page arrive as those letters | import integrity | P2 | VERIFIED |
| AUD-12 | Search finds only the exact words in the exact order, accents and apostrophes included | usability | P2 | VERIFIED |
| AUD-13 | On a 320 px phone the amount in 📝 Details has no room, and a longer notice runs off the screen | mobile | P2 | VERIFIED |
| AUD-14 | The green button that adds every import is hard to read | accessibility | P2 | VERIFIED |
| AUD-15 | A tap on an ingredient’s ⠿ throws it to the end of the list | recipe integrity | P2 | VERIFIED |
| AUD-16 | A keyboard cannot leave the ingredients, nor move them | accessibility | P1 | VERIFIED |
| AUD-17 | In Hebrew (and ten other languages) an indented ingredient does not look indented in the editor | localization | P3 | VERIFIED |
| AUD-18 | A saved translation loses the recipe’s source and diets | recipe integrity | P3 | VERIFIED |
| AUD-19 | The server has no check of its own on which addresses it fetches | security | P3 | DEFERRED (the owner, 29 Dec: with the next change of the server) |
| AUD-20 | A browser short of space may clear the recipes of someone who is not signed in | reliability | P2 | VERIFIED |
| AUD-21 | `ARCHITECTURE.md` describes the app of September | documentation | P3 | VERIFIED |
| AUD-22 | Opening a recipe takes a quarter of a second on a slow phone | performance | P3 | DEFERRED |
| AUD-23 | The reader of old Word files is an old version | supply chain | P3 | DEFERRED |
| AUD-24 | A long text being pasted into ✍️ Paste free-hand text is not kept | usability | P3 | DEFERRED |

## Order of work, and why

1. What makes a recipe wrong or loses one: AUD-01 to 07, 09, 11, 15 (P1 and P2).
2. What keeps a person out: AUD-14, 16.
3. What makes it harder: AUD-12, 13, 17, 18.
4. What only the owner may switch on (the server: AUD-19) is prepared, tried in a copy, and asked about.

Every fix: the smallest change that mends it, a Self Test that fails without it, Help and the specification, the eleven other languages. Nothing was removed, no
workflow changed, no data touched. **Not done on purpose:** anything of the prompt's Category C (new features, redesign, migrations, production data, billing).
