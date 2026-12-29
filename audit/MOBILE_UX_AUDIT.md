# Phones, tablets and computers — 29 December 2026

**How:** `tests/screen-walk.js` opened 45 screens and windows in each of nine settings (Chromium, **emulated** phones and tablets with touch; not
physical devices), 405 in all; each was measured (sideways scroll, anything outside, errors) and the sheets were looked at.

| Width | Like | Language, theme | Opened cleanly |
|---|---|---|---|
| 320 | the smallest phones; an iPhone with larger display | English light · Hebrew light | 45 + 45 of 45 |
| 375 | iPhone SE | English light | 45 |
| 430 | iPhone Pro Max | Hebrew dark | 45 |
| 768 | iPad, upright | English light · Hebrew dark | 45 + 45 |
| 1024 | iPad, on its side | Hebrew light | 45 |
| 1440 | a laptop | English dark | 45 |
| 1920 | a wide screen | Hebrew light | 45 |

No screen scrolls sideways; none threw an error. The header's four round buttons look 28 px and answer on 44; nothing else is under the 24 px WCAG 2.2 asks.

**Found and mended:** the amount in the shopping list's 📝 Details at 320–360 px and a notice running off the screen (AUD-13); a tap on ⠿ (AUD-15); the
keyboard (AUD-16); the indents in Hebrew (AUD-17). These widths can now be walked again at any time (`w320-en` … `w1920-he`), and `phone-fit.js` holds the first two at every push.

**Without dragging (WCAG 2.2, 2.5.7):** ingredients ▲ ▼ (new) · Work Planner ▲ ▼ (new) · meal plan ⇄ · shopping list 📝 Details → Department, and ▲ ▼ for the departments · the recipe window's size: a click.

**Not covered:** physical devices, real screen readers, Safari's own engine (Apple's simulator runs only for the store shell's checks).
