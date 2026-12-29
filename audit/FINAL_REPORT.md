# Final report — audit of 29 December 2026 (v41.56 → v41.57)

## 1. Executive summary

The app was in good order: no P0, nothing leaking, and the sync between devices is sound. But it could lose or change a person's recipe in ways that
no test had looked at. **Twenty-four findings; the eight P1 and seven P2 are all fixed, and five of the nine P3.** Three P3 are left with their
reason, one is kept for the next change of the server. What mattered most:

- **Amounts.** Doubling "½ cup" gave ½ cup, and "1½ cups" gave 2½, in the recipe, the meal plan and the shopping list.
- **Losing what was written.** A photo was lost by pressing Save quickly; an hour of typing by a phone call; a recipe on a full phone, after "✅ Recipe saved!".
- **The AI.** Nothing told it not to make up an amount or a temperature, and nothing looked. Now it is told, and the app itself points at any number that was not in the original.
- **The backup.** Every night's backup is complete, but it could not have been put back whole. Now it can, and that is tried at every change.

Live since 29 December, 16:07, as v41.57, on the owner's yes. No real recipe or account was touched, and the server is as it was.

## 2. Coverage

| Area | Depth |
|---|---|
| Saving, drafts, full device, two tabs, conflicts | faults reproduced in a browser, then mended |
| Imports: address, text, files, photos, screenshots, translation, duplicates | the app's side tried with stand-in answers; **not against live sites or the live AI** (no way to them from here) |
| Amounts, units, scaling | 69 ways of writing an amount |
| Search | 17 kinds of words, 600 recipes |
| Phones, tablets, computers | 405 screens at nine widths, English and Hebrew, light and dark (emulated, not physical devices) |
| Accessibility | contrast in both themes, axe on 50 windows, a keyboard walk of the editor; **no real screen reader** |
| Security, privacy | what changed since 26 December, untrusted text, the backups; the rules' 599 checks |
| Speed | measured in the lab (`PERFORMANCE_BASELINE.md`) |
| Reliability | backup and restore on made-up data; offline and several devices on the emulator |

## 3. Findings

All of them, with proof, risk and how each was checked: [`APPLICATION_AUDIT.md`](APPLICATION_AUDIT.md). The list with its order: [`REMEDIATION_PLAN.md`](REMEDIATION_PLAN.md).

## 4. What was improved

Eight things a person will notice: amounts right at every size · the photo always kept · "You were writing …, go on?" · an honest word when the device is full · ⚠️ *Check these lines* in an import · search in any order, accents or not · ▲ ▼ for an ingredient · room on the smallest phones.
Behind them: a restore that works, an up-to-date `ARCHITECTURE.md`, 13 new Self Tests, a new test of the backup's whole way, and two old tests that failed now and then for no fault of the app.

**Kept as it was:** every workflow, every screen's look, every button's place. One colour is a shade deeper. A saved recipe is still saved in one tap; the check in an import is a note, not a step.

## 5. The recipe functions the owner named

[`FEATURE_INVENTORY.md`](FEATURE_INVENTORY.md). Filling in by hand, a website's address, photos and screenshots, and the AI's reading are all there and work; each had at least one fault, now fixed.

## 6. Phones and computers

[`MOBILE_UX_AUDIT.md`](MOBILE_UX_AUDIT.md). No screen scrolls sideways at any of the nine widths. Two faults on the smallest phones, mended and now checked at every push.

## 7. Security and privacy

[`SECURITY_PRIVACY_AUDIT.md`](SECURITY_PRIVACY_AUDIT.md). Nothing urgent. One extra lock for the server is ready, for its next change.

## 8. Speed and cost

A first visit shows itself in 1.9 s on a slow phone (target 2.5) and nothing jumps. Opening a recipe there takes 0.25 s (target 0.2; on a computer 0.07): left, no cheap way was found. The page grew by 9 KB compressed. Nothing changes what is paid.

## 9. Testing

| Check | Result |
|---|---|
| Self Tests, a phone in English, dark, imperial | 598 passed, 0 failed, 7 skipped (they need the live network) |
| Self Tests, a phone in Hebrew | 598 passed, 0 failed, 7 skipped |
| Each new test with its fix taken out | 14 of 14 fail as they should |
| Several devices, signed in, on the emulator | 162 checks, all passed |
| Backup and restore (new) | 15 of 15 |
| The check of the AI's numbers, on twenty sample pages in eight languages | 219 right lines: no false alarm; 129 falsified amounts: 91 noticed (the rest stand elsewhere on the page) |
| Accessibility (axe), contrast in both themes | no serious violation; none under 4.5 : 1 |
| Phone fit, shopping list by touch, 405 screens | all pass |
| The three builds; every comment stripped safely; translations | all right; 18 new phrases in each of 11 languages |
| GitHub's own run of everything | **all green** on eab1be9 (v41.57), 13:33: the suite five times over (as a phone, as a computer, in a translated interface, on the built Test copy), the rules, the server, the backup and restore, several devices, the extension, contrast, axe |

**Physical devices:** none were used. **The live AI and live recipe sites:** not reached.

## 10. What is left

| ID | What | Why left |
|---|---|---|
| AUD-19 | the server's second lock | the owner, 29 Dec: kept for the next change of the server (Cloudflare, as far as is known, prevents the same thing already) |
| AUD-22 | opening a recipe in 0.25 s on a slow phone | no cheap way found |
| AUD-23 | a newer reader of Word files | needs real Word files to compare |
| AUD-24 | a draft of a long pasted text | an addition, not a fault |

## 11. Questions for the owner

[`QUESTIONS_FOR_OWNER.md`](QUESTIONS_FOR_OWNER.md): the release (answered: yes), the server's lock (answered: with the next change of the server), a rehearsal of the restore.

## 12. Next steps

1. Try v41.57 on the Test copy: double a recipe with "1½ cups"; start writing one and close the app; import a page.
2. ✅ Released on 29 December, 16:07.
3. Once, at a computer: the restore rehearsed with a real night's file.

**Protected files:** nothing uncommitted existed at the start; the two ignored folders are as they were (`PROTECTED_FILES.md`).
