# Speed — 29 December 2026

**Method (lab, not real people's devices):** headless Chromium on this container (4 processors); the page served compressed (Brotli) from the machine itself; median of five loads (phone), of two (computer). *Phone*: 390 × 844
with touch, the processor slowed 4 times, 9 Mbit/s down, 170 ms round trip. *Computer*: 1440 × 900 at full speed and no network limit. A first visit with nothing kept (no service worker). Interactions measured by the browser's
own Event Timing, with 200 recipes in the list. Google's sign-in and the server were out of reach here, so their time is not in it.

| Measure | Target | Phone | Computer |
|---|---|---|---|
| First thing seen (FCP) | — | 1.9 s | 0.3 s |
| Largest thing seen (LCP) | ≤ 2.5 s | **1.9 s** | 0.3 s |
| Jumping about (CLS), loading and in use | ≤ 0.1 | **0** | 0 |
| Answer to a tap: open a recipe | ≤ 200 ms | **250 ms** (AUD-22) | 72 ms |
| … ⚙️ the menu | ≤ 200 ms | 208–224 ms | 48 ms |
| … a letter in the search | ≤ 200 ms | 72 ms | 24 ms |

**Weight, once, then kept on the device:** the page 601 KB compressed in v41.56, 610 in v41.57 (2,891 → 2,927 thousand characters without its comments); Firebase 198 KB; fonts' list 25 KB.
The page as measured above still had its comments (as in the repository), so the real one is lighter than what was timed.

**What the quarter of a second is:** 0.1 s of the app's own work, the rest the browser laying out a new window over the list. Cards out of sight are already skipped (`content-visibility`). Nothing cheap was found, so nothing was changed.

**Searching** 600 recipes: 5–11 ms a letter, before and after the new way of comparing words.

## Cost

Nothing in this audit changes what is paid. Looked at: the AI's calls (each counted and limited a day, on the server), photo searches (free services), e-mail (free plan, 90 a day), Firestore (inside the free allowance, read by
listeners, photos only when missing), Cloudflare builds (500 a month, about 400 used in December; one is used for this version). Two of the changes save a little: a page's own recipe data needs no AI and is now read right
more often; a device short of space gives up the AI's kept answers only as a last resort. No figures are claimed: the bills cannot be seen from here.
