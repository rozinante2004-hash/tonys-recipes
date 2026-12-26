# Tony's Recipes Collection — working notes

Read this before changing anything. It records the rules, the decisions that are easy to accidentally undo, the
conventions that keep the app deliverable, and where things stand now. **The history lives in `docs/history/`**
(split out on 11 Nov 2026, audit item H6: this file was 742 KB and was read into every session before any work):
`docs/history/traps.md` — every trap this codebase has sprung (v36–v38.27, newest first); `docs/history/2026-10.md`
— the move, the alpha, the pre-launch audit, the testers' first week; `docs/history/2026-11.md` — the beta, November;
`docs/history/2026-12.md` — the beta, December, newest first, **where new entries go**. Search those files for a bold title (the *Index* below lists them by topic).

## START HERE — where things stand (11 Nov 2026, 11:00 Israel time)

Read this section first in a new session — a new session remembers nothing but these files. Then read the rest of
this file as needed, and `docs/history/` for the long story of anything. `RECONSTRUCTION_PROMPT.md` has the app as a
specification; `AUDIT-2026-11-10.md` has the latest audit, its plan and Tony's answers; `ARCHITECTURE.md` what runs
where.

**Live now**
- Worker v126 (26 Dec 2026, from Test, live for every copy): `via` says when a Facebook text came from the reel's watch page (`watch-page`, `watch-page-data`), so a log tells which page answered.
- Worker v125 (26 Dec 2026, from Test, live for every copy): a Facebook reel whose own page asks for a sign-in is looked for once in its watch page (the other page that held the whole text on 2 Oct); `tried` says where a share link led.
- Worker v124 (25 Dec 2026, from Test, live for every copy): Facebook's "video not available" notice is no recipe; a share link the login page sends back to itself is tried once at the mobile address (v123: the post's notice, `next`, canonical).
- Worker v122 (25 Dec 2026, from Test, live for every copy): `taste` — one recipe read for a visitor, only where the owner has switched it on; limits per connection, copy and day; a connection is counted by a hash that changes daily.
- Worker v121 (25 Dec 2026, from Test, live for every copy): the key in an invitation's link (`inviteKeyOf`; accepted in place of a confirmed address, `inviteKey`), and the one reminder (`invite_waits`, hourly; off until the owner switches it on).
- Worker v120 (23 Dec 2026, from Test, live for every copy): chat notifications for the iPhone app through Apple's push service; does nothing until the secrets APNS_KEY, APNS_KEY_ID, APNS_TEAM_ID exist (health `apns`).
- Worker v119 (23 Dec 2026, from Test, live for every copy): a device's notifications may leave out what one blocked person writes to its owner alone (`words.mute` in push-subscribe) — nothing sends it before v41.01.
- Worker v118 (22 Dec 2026, from Test, live for every copy): 🤖 automatic invitations through a helper account (meter-admin `auto-invite`/`auto-invite-set`), off until the owner switches it on in each copy (on in the test copy since 22 Dec; Tony wants it on in My Kitchen Notes too, 23 Dec: "Keep it on"; `docs/history/2026-12.md`).
- Worker v117 (19 Dec 2026, from Test, live for every copy): a page that comes back empty is asked for again at a tidier address (a stray second `?` → `&`, then no query) — kitchen-reports #96, Walla's share links (`docs/history/2026-12.md`).
- Two sessions work on `test` at once (Tony, 19 Dec: "the Beta reports session is running in parallel, fixing a bug"):
  fetch and rebase before every push; choose a version number only when committing (the next free one); before a
  release, list what the other session has on Test and say so — its work reaches Family and Beta only on Tony's yes.
- **RELEASED 26 Dec 2026 on Tony's yes ("please replace what needs replacing and release to prod"): v41.33–v41.35, the 28 clips with the buttons' new names; after it the 228 Hebrew phrases (`he-plural.yml`).** What was in it:
- (Tony, 25 Dec: gather, no Cloudflare build until there is enough; the Languages job's own pushes built Test at 11de82f, so Test has it): **v41.34** — 🏠 Start my own kitchen in Family Access for who joined another's first; "Your role" in every language. Its Hebrew is Tony's (26 Dec):
  🏠 פתיחת מטבח משלי, "לכתובת עמה התחברתם" — as he wrote them; "Bring your first recipe" is שמרו את המתכון הראשון שלכם. **Every push until he says so starts with `[CF-Pages-Skip]`; the commit that is built or released must NOT have it.** Since 25 Dec, 23:06 the
  Languages job's commits start with it too (on `main`, Tony: "Yes, switch it on"), so the newest commit of `test` is often one of those: **before a release put a commit of your own, without the mark, on top.** 
  **v41.35** (coded, on no copy) — "Get it on Google Play" on Android phones (Tony: "Yes, prepare the hidden … button"): `playUrl()`, everywhere Chrome's install was offered; hidden while `playUrl` in `tools/environments.json` (beta) is empty.
  With it, in `media/`: all 27 Hebrew clips, the Hebrew witch clip and clip 10 in English with the buttons' new names, approved by Tony (26 Dec; rules: docs/how-to-clips.md, "The buttons' new names"). They go out together with the new Hebrew (`he-plural.yml` right after the release).
  Switch it on the day the closed test opens: the key's fingerprint into `android.sha256`, the tester page into `playUrl`, one build. Its Hebrew is mine too.
- In the repository, not built either: **v41.33** — a sentence drawn by `waSay` must be in `I18N_EXTRA`, or the release job takes it out of every language (one was; its translations are back, Self Test `i18n_listed_shapes_stay_narrow`).
  Release it with the next change; nothing urgent.
- **RELEASED 25 Dec 2026, 06:39 (7a8200e, Tony's "Yes, release v41.32"): v41.14–v41.32 + the rules**; after it his 23 Hebrew wordings (`he-plural.yml`, 8948b51). Family and My Kitchen Notes run v41.32, Worker v124. What is in it:
  **v41.14 — the short road into a first kitchen** (Tony, 24 Dec, chose all thirteen ideas of the first-visit audit; this is 1–10: Google first, "by invitation" said, the kitchen opened at once under a name in the person's language, "Bring your first recipe", nothing on top, the device's own language, the rules in short, one welcome, the Save button after the first recipe). **v41.15 + Worker v121 + rules** — 11 (the invitation's link is the key; the live copies get its rules with the release — a push to `test` publishes `firestore.rules` to the test copy's own project only) and 12 (one reminder; the owner's switch in 🤖 Automatic invitations, OFF until Tony turns it on). **v41.16 + Worker v122** — 13 (a taste before registering; limits; the owner's switch ⚙️ → 👑 → 👀, OFF until Tony turns it on), and "Use any e-mail address", first for an invitation to an address that is not Google's (Tony, 25 Dec: "like Proton.me for example"). Privacy Statement 1.22. How: RECONSTRUCTION_PROMPT.md "The short road"; walk it: `tools/first-visit/`; Tony tries it with `?setup=1` in a private window or ⚙️ → 👑 → 🧑‍🍳 Preview.
  **v41.17 + Worker v123** — Tony's first try of the Android app (the header's three buttons inside every phone's screen; the Share test recognised on Cloudflare, whose addresses have no ".html"; a Facebook "no longer available" is no recipe; photos missing in the cloud named in the log), and a real loss: the meal type and difficulty were saved in the app's language (`RECIPE_WORDS`) — worth releasing soon. Rules it left: an `<option>` always has a `value`; a sentence with a number in it is `waSay('… {1} …', n)`, never `+ (n === 1 ? '' : 's')`; good news is `showNote`, not `showServiceError`. **v41.18** — the Setup column in 📊 Households no longer takes the examples for a recipe of their own.
  **v41.18** — the Setup column does not take the examples for a recipe of their own. **v41.19 + Worker v124** — photos that never reached the
  cloud: asked for by the device that misses them, sent by the one that holds them, and an edit elsewhere never costs the only copy (a real loss
  before: worth releasing soon); `?lang=he` in a first visit's link. Rule: a recipe that says it has a photo is never "without one" because the
  cloud has none — ask `photoElsewhere(r)`, not `r._ph`; whoever writes a photo later than its recipe calls `cloudPhotoNote({sent})`.
  **v41.21** — "Still missing" (Tony, v41.20 on both devices): every device reads all its recipes and photos once (`photoRecheckDue`); a change saved
  while another device loads is offered to it. Lesson: a digest of a recipe matches only what an app with the same fields wrote — never the
  only way to know something about a recipe an older app may have saved; and an e2e failure that "comes and goes" is a race until shown otherwise.
  **v41.31** — the Test copy sent the uninvited to the live site (the family's door); now it has the live site's own steps. Walk a first visit on the TEST build (`tools/first-visit/`). Tony's word on
  the Hebrew (25 Dec): all of `tools/he-plural-overrides.json` is approved; אוכל כל, 🍽️ אוכלי כול and זכור אותי במכשיר הזה stay as they are. (Done after the release.)
  **Cloudflare builds: 500 a month, 355 used on 25 Dec (Test 328): every push to `test` is one.** Gather changes into one push; a push with nothing for the site (docs, tests, tools) starts its
  commit message with `[CF-Pages-Skip]` — never the commit that will be released, or the community copy would not be built.
  **v41.30** — the second gap of the same kind: a listener's first answer may come from the browser's own store (`fromCache`) and be the only one; the
  change's time decides, never where the answer comes from. **v41.29** — one sign-in page at a time on a first visit (`body:has(> #setupWiz)`).
  **v41.23** — the Hebrew welcome in Tony's words; the app's name never breaks in the middle (`brandWhole`). After the release: `he-plural.yml` (his
  two wordings, v41.24's five of the Work Planner (his סדר לי; מבערים), and what he approved on 25 Dec, are in `tools/he-plural-overrides.json`).
  **v41.20** — nine clips of the ··· More menu in the clip library and under Help (`MENU_CLIPS`, English; `MENU_HE` when Tony approves a Hebrew one).
  v41.22 adds 15, 18, 24, 27 (thirteen in the app). v41.23: 17 and 25, all fifteen in English. v41.24: Hebrew 19, 21, 27 approved and in; v41.25: 13, 14, 15, 18, 22 too; v41.26: 20, 23; v41.27: 17; v41.28: 24, 25 (thirteen), with the version he chose of four; v41.29: 16 and 26 (his C of four versions of מציינת): **all fifteen are in, in both languages** (how the voice was made to say them: docs/how-to-clips.md). When he approves one (`<n>-he`, `MENU_HE`, `CLIP_SECONDS.…he`): `tools/clips/clips2/render-list.sh <n>-en`, `media/`, `MENU_CLIPS`, `CLIP_LIBRARY`,
  `CLIP_LIBRARY_ABOUT` (11 languages), `CLIP_SECONDS`, the Help line.
- **RELEASED 24 Dec 2026, 01:04 (b2dbd00): v41.12–v41.13.** v41.13 — a newcomer's first visit (`AUDIT-2026-12-23-first-visit.md`; for Tony: https://claude.ai/artifact/UdQ7z9JfipzdSry5eTw8zk): an invited person with a password account confirms the address first instead of being told to ask for an invitation; the beta's welcome scrolls on phones; the setup in the chosen language. Its thirteen ideas: Tony chose them all (24 Dec; v41.14 on). Walk it again: `tools/first-visit/`.
- v41.12 (released with it) — translations that were in the files but never on the screen (two-paragraph questions, either/or notices), 27 phrases of 💡 Ideas and 🏡 Kitchens and people in all languages, plural Hebrew buttons, notices that could stay switched off. (The next line's v41.00–v41.11 are RELEASED: see "Released 23 Dec 2026, 23:26".) Clips 13–23 (💡 Ideas, 🗓️ Work Planner, 🏡 Kitchens and people) sketched in English and Hebrew, for Tony: https://claude.ai/artifact/NHAm3faFzRxnav6imZFdmZ (`docs/how-to-clips.md`, `tools/clips/`).
- On Test, unreleased: v41.00 (🚩 Report on messages and received recipes; `delete-account.html`; the app knows its Android app), v41.01–v41.02 (🚫 block one person in a 1-to-1 family chat), v41.03–v41.05 (the page inside the iPhone app, its chat notifications; other devices unchanged), v41.06 (closed menus and windows out of a screen reader's and the Tab key's reach, every device), v41.07 (hover looks only for a pointer that can hover: every `:hover` rule goes inside `@media (hover: hover)`), v41.08 (nothing appears behind the sign-in screen), v41.09 (deleting an account takes back Sign in with Apple; nobody has it yet), v41.11 (the reports session's — 🔐 Confirm it's you: one Google window at a time, a closed or replaced window is no error, another account said plainly and asked again; kitchen-reports #100–#101; its phrase in all eleven languages), v41.10 (a button with words is named by them, not by its title: `applyAriaLabels`; the page behind the sign-in screen is hidden, so a test that uses the page takes that screen away first; every device). A note beginning "🚩 REPORTED:" in the feedback inbox is a complaint about a person or a kitchen, for Tony to judge — not a bug report, and the Android app itself (`android/README.md`; the trial opens the test copy only; its file is android-build.yml's own — a Claude session may not touch GitHub releases, directly or through a job). Released only on Tony's typed yes.
- Hebrew clip 11 (✏️ fill in by hand, the last): APPROVED ("Clip 11 is approved", 22 Dec), under Help as v40.96 — every way in now has its Hebrew clip. The clip library (⚙️ → 💬 Help and feedback → 🎬 Clip library) is v40.97; Tony's notes on its language are v40.98 — APPROVED (22 Dec).
- STORE APPS (Tony, 22 Dec: "I would like to turn this app into an app I could upload to both Apple's app store and it's Android counterpart." — then: "I accept your proposal re android. Let's start there. Correctly the app us still in a closed beta. Invitation only for now."): Android first, as a shell around the site (`android/README.md`, what Google asks and what is ready in `docs/play-store.md`); iPhone after it — begun 23 Dec ("Please start working on the apple app store version … progress without me for as much as you can, saving questions for last"): `ios/`, a Swift app of its own (`ios/README.md`), built and tried on GitHub's Mac by ios-build.yml, nothing published; plan and Tony's steps in `docs/app-store.md` ($99 a year; TestFlight fits the closed beta). No Google or Apple account exists yet; Tony opens them (his ID, his card). The ID in both stores is `community.mykitchennotes.app` (decided by Tony, 23 Dec; permanent from the first upload). Tony's answers the same day: v41.00 and later are not released before they have tried them; the `android-trial` page stays as long as it is needed; Apple's program not yet; the Firebase step for the iPhone probably Friday 25 Dec; an Android app for the testers to be discussed after they have tried the trial.
- Tuesday list (Tony, 22 Dec: "Please add to the Tuesday list…" then "Let's start working on it"; item (1) is v40.94; for (2) Tony chose a helper account the rules let only add an invitation — not the full database key, "a security and privacy risk"): (1) in 📊 Households → ✉️ Beta invitation requests, choose several requests and send all their invitations with one tap (today each ✉️ Invite opens ✉️ Invite testers for one address; the language of each request kept; sent ones marked done, as `inviteAsksSent` does); (2) an invitation sent at once, by itself, to whoever asks, as the request lands — with an on/off switch in Settings, owner only. Note for (2): the request lands in the Worker (D1 `feedback`, `inviteAsk`), the e-mail can go from there (Resend, as v101's invitations do), but what lets the person in is Firestore `testerInvites/<hash>`, which today only the owner's app writes — the Worker has no right to write Firestore on its own (it uses each caller's sign-in). So sending at once with no device of the owner's open needs a decision from Tony first (a server credential for the Worker, or the owner's app sending the waiting ones whenever it is open).
- Released 23 Dec 2026, 23:26 Israel time, on f48d926 (Tony's "Translate it and release once CI is green", in the reports session): **v41.00–v41.11** — everything listed under "On Test" above up to v41.11 is now live; every job green (`docs/history/2026-12.md`).
- Released 23 Dec 2026, 00:47 Israel time, on 990f56d (Tony's "Yes. Please release the latest to prod."): **v40.94–v40.99 + the rules** — several invitation requests sent with one tap; 🤖 automatic invitations and the switch's own sign-in window; the Hebrew clip 11; 🎬 the clip library and its languages; every job green (`docs/history/2026-12.md`).
- Released 20 Dec 2026, 10:26 Israel time, on dc16a23 (Tony's "Yes"): **v40.93 + Worker v117** — v40.88's "{1} recipes" had swept "📥 Save a copy to my recipes" (and four stale lines) out of the shared translations; the count in the collection page's own words, the key retired, the button back in all eleven languages, Self Test `i18n_listed_shapes_stay_narrow`; every job green (`docs/history/2026-12.md`).
- Released 20 Dec 2026, 01:48 Israel time, on 71a26c3 (Tony's "Clip 10 sounds good. Approved. Please release to prod when all is well and done"): **v40.91–v40.92 + Worker v117** — v40.91 (the reports session's): a failed link import's report names the site; v40.92: the Hebrew clip 10 under Help. Its Pages deploy failed on GitHub's side, the languages publish's deploy right after went through (`docs/history/2026-12.md`).
- Released 19 Dec 2026, 03:30 Israel time, on 74332f7 (Tony's "Yes please" in the reports session): **v40.88–v40.90 + Worker v117** — v40.89/v40.90: a source address with a second `?` (Walla's share links) is opened and saved with an `&`; every job green (`docs/history/2026-12.md`).
- The family's copy (`main`, https://rozinante2004-hash.github.io/tonys-recipes/ — it forwards to the community app)
  and the community app (`beta`, https://mykitchennotes.community, Firebase project my-kitchen-notes-beta) run
  **v40.87 + Worker v117** (released 19 Dec 2026, 02:53 Israel time, on 372b1a1, on Tony's "Yes. Please release it and
  start on the next clip" — v40.86: the video-file import's lines in every language; v40.87: the Hebrew clip 9 under
  Help; with it the source of another session's Worker v117, already live from Test. The languages publish after it,
  8ee4abf, deployed and in test). Before it:
  **v40.85 + Worker v116** (released 18 Dec 2026, 12:53 Israel time, on fdb062b, on Tony's "When all is done and green
  please move to prod" — v40.84: the screenshot import's note in every language, its reading line in Hungarian and
  Portuguese; v40.85: the Hebrew clip 8 under Help. The languages publish after it, 4e4bf4c, deployed and in test).
  Before it:
  **v40.83 + Worker v116** (released 18 Dec 2026, 02:52 Israel time, on a25b9ab, on Tony's "Once done please move to
  prod" — v40.80: "Parsing recipe…" translated; v40.81 and v40.83: the Hebrew clips 6 and 7 under Help; v40.82: the photo
  scan's reading lines translated; all their phrases in all eleven languages. The languages publish after it, 88cce52,
  deployed and in test). Before it:
  **v40.79 + Worker v116** (released 16 Dec 2026, 23:48 Israel time, on f61ce9a, on Tony's "Yes please" — v40.78: the
  Hebrew clip 5 under Help; v40.79: kitchen-reports #93–#95 — a cut-off AI answer asked for once more with twice the
  room and never cached, Firebase's pause on confirmation e-mails not an error and not asked again for 15 minutes; the
  reports closed. The languages publish after it, 52b158f, deployed and merged into test). Before it:
  **v40.77 + Worker v116** (released 16 Dec 2026, 01:56 Israel time, on fe2c36b, on Tony's "Once done, please release to
  prod" — v40.70: 🕓 "Updated <date>" under a recipe's name; v40.71: older recipes dated from their versions, else the
  cloud's first save; v40.72: a busy photo site asked again after a countdown; v40.73: newcomers get the examples in an
  owner's new or empty kitchen, every setup step counted, 📊 Households' 🧭 Setup column; v40.74: the examples are
  Tony's three (מלפוף קטוגני, ביף ג'רקי, ואסיו); v40.75 and v40.77: the Hebrew clips 3, 12 and 4 under Help; v40.76:
  "This device cannot reach <the site>"; all their phrases in all eleven languages. The languages publish after it,
  774c53b, merged into test by itself; its first Pages deploy failed on GitHub's side ("Fetching artifact metadata
  failed"), a fresh dispatched run deployed it). Before it:
  **v40.69 + Worker v116** (released 12 Dec 2026, 03:29 Israel time, on d1dbefd — v40.68: the several-recipes button
  and the video note translated, in all eleven languages, the video's seconds left to right; v40.69: the Hebrew how-to
  clips 1 and 2 under Help in a Hebrew app; the languages publish after it, f8e8463, deployed by run 618). Before it:
  **v40.67** (released 11 Dec 2026, 20:17 Israel time, on 7b2c2df — a long page with one recipe whose
  method has its own headings is read whole, every step kept; the languages publish after it, db17c09, changed only the
  dates, deployed by run 615). Before it: **v40.66** (released 11 Dec 2026, 14:22 Israel time, on 549a6cd — v40.62–v40.66: 📚 Add to a
  collection scrolls and has a search box; every way in has its English how-to clip under its Help answer, in every
  language, with 🎬 beside a step's 🔍 Details; the languages publish after it, b2c10fe, deployed by run 612). Before it:
  **v40.61** (released 11 Dec 2026, 01:31 Israel time, on 9fe95ce — v40.59–v40.61: the photo fixes,
  ✅ Verify shortcuts & extensions (the new name), the check seeing the Save recipe button as it is now; the languages
  publish after it, 553ddc5, put back "בלי חיבור" in three Hebrew lines — written to the central Hebrew from
  `tools/he-plural-overrides.json` by `he-plural.yml` on 11 Dec, 12:32, and published, a7c2318). Before it: **v40.58** (released 10 Dec 2026, 17:29 Israel time,
  on 5580220 — v40.54–v40.58: ✅ Check this device under ⚙️ → 📥 Saving recipes from other apps, the Share-button test
  last, the language going with the account per kind of device). The releases
  between v40.39 and v40.69 (v40.42, v40.47, v40.49, v40.51, v40.52, v40.53, v40.58, v40.61, v40.66, v40.67, Workers v112–v116) are recorded in
  `docs/history/2026-12.md`. Before them: **v40.39 + Worker v111** (released 3 Dec 2026, 00:12 Israel time, on 7c9149f — the daily full read keeps the photos
  the device already holds, a stored photo's stamp samples its data, and the log report's errors say when and on which
  version; the languages publish after it, ce571a0, changed no phrase). Before it: **v40.38** (released 2 Dec 2026, 23:07
  Israel time, on fe77632 — the first save after opening the app no longer sends every photo again, and the line under
  the header says "☁️ Checking for changes…" at sign-in). Before it: **v40.37** (released 1 Dec 2026, 20:55 Israel
  time, on 3afd5ad — Send to Bring! on a Samsung phone: Help and the window's tip give what worked on his wife's phone,
  the app from Chrome: Chrome as the default browser, the app's icon added from Chrome). Before it: **v40.36** (released 1 Dec 2026, 16:38 Israel time, on 218920c — the
  sync log keeps an error window's reason with its first line; Worker v111, live for every copy since the push to Test at 15:33 and in `main`/`beta`
  since eec4920 at 15:54: the hourly usage check tries twice, tells a timeout from a refused token, and ends its notice
  when it reads the figures again). Before it: **v40.35** (released 30 Nov 2026, 22:50 Israel time, on a4bd05c — a
  shared recipe's message says how long the link lasts first, in Tony's wording, and ends with "What is My Kitchen
  Notes?" and the one-minute clip in the reader's phone language; the languages publish after it, d69170b, kept every
  phrase). Before it: **v40.34 + Worker
  v110** (released 28 Nov 2026, 17:38 Israel time, on 7aea20a — the invitation's closing screens end
  "That’s all — there is nothing more to do here.", every line of them translated; the hand translations the publish
  had dropped back, and in the shared translations now). Before it: **v40.33 + Worker v110** (released 28 Nov 2026,
  17:05 Israel time, on edb45db — 💬 a recipe shared on WhatsApp as a
  link to its own page with a card and photo, 🖼️ as pictures in one send; the invitation link asks first and ends on a
  closing screen, its address checked in the window; 5 invitation requests a day from one connection, said as a quota;
  the shared page's "What is My Kitchen Notes?" plays the clip in the reader's phone language, the clip's page offers the
  other language). The languages publish after it (1ad5889) dropped 10 hand translations — not deployed (its Pages run
  failed and was not repeated); v40.34 put them back. Before it: **v40.20 + Worker v109** (released 27 Nov 2026, 16:26
  Israel time, on bd529d1 — a collection tapped in "Recent:" (or with 🕐 Recent on) opens at the recipe in it you were
  at, within 12 hours, the same on all your devices; every recipe opens at its top). Before it: **v40.19 + Worker v109** (released 26 Nov 2026, 17:31 Israel time, on a7f7913 — v40.17: the translated
  documents asked for again once if a read fails, two Self Tests fixed after Tony's installed-iPhone run; v40.18: the
  timer's wheels left to right in Hebrew too; v40.19: ⏲️ timers ring with their own sound while the app is open — a
  wind-up kitchen timer by default, ⚙️ → ♿ Accessibility → ⏲️ Timer sound). Before it: **v40.16 + Worker v109** (released 26 Nov 2026, 08:14 Israel time, on 451e434 — v40.14: ⏱ a step's time read in
  Hebrew, in words and in all the app's languages, so every recipe has its timers; v40.15: ⏳ the hourglass timer (three
  wheels, up to 31 days; flip, lay down) and 🧮 the calculator under 🧰 Tools, timers that ring on a locked phone (Web
  Push from the Worker at that second, three rings; ⏰ in ♿ Accessibility; Privacy Statement 1.20); v40.16: the
  calculator as a page from a squared notebook, keys drawn by hand, figures in the same pen). Before it: **v40.13 + Worker v108** (released 22 Nov 2026, 14:04 Israel time, on 5768217 — v40.12: 📋 Run sheet: a dish's name
  opens its recipe on top of the sheet (closing returns to it; the tick box still marks the step done); v40.13: a new
  recipe never takes another device's number (the cloud's next free number taken at once; a clash at save moves it to a
  free number, "“…” was given a new number"; the full read keeps unsent new recipes), a shared link waits 20 s for the
  sign-in and asks again once — from the beta's sync log of 22 Nov). Before it: **v40.11** (released 21 Nov 2026, 20:59 Israel time, on 392b6e4 — v40.09: 🗓️ a multi-day recipe planned
  only up to its first step that waits for another day (🌙, "Then, on another day: … — not planned here."); v40.10: the
  Hebrew of the app speaking of itself in the masculine singular (⏳ קורא את המתכון…; rule 7a; the 13 lines written to
  the shared Hebrew at 19:32); v40.11: the waiting folded (≥ 20 min when nobody has work → a striped band "≈ 1:55"),
  👩‍🍳 You (all the work, one thing at a time), the dishes one after another before 🔀 Propose order, 📋 Run sheet, long
  waits read whole and written in days, storage time left out. Before it: **v40.08** (released 21 Nov 2026, 13:07 Israel time, on 36ddd78 — v40.05: 🗓️ Work Planner (··· More
  → 🧰 Tools, and 🗓️ in the select bar: AI work/quiet blocks and equipment per recipe — what a recipe needs and the
  kitchen has not listed is added —, the kitchen's equipment asked once, Propose order, 1/2 cooks, linked kitchens'
  recipes, ⠿ drag, 📌 pin, ✓ done, a tap shows a step, shared with the household; Privacy Statement 1.19;
  firestore.rules gain `planner/{doc}`); v40.06: full screen with a top bar (↩︎ Undo, ✕), 🍳 Your kitchen as a button,
  each name on its own line, Hebrew "יחידת עבודה"; v40.07: a collection's recipes chosen one by one; v40.08: a dish's
  name opens its recipe on top of the planner, Escape closes the window on top. Before it: **v40.04** (released 20 Nov 2026, 03:12 Israel time, on 49dee4b — v40.01: 📍 Take me there in Help
  answers and their Details; v40.02 + Worker v108: 🔔 chat notifications when the app is closed (Web Push; family and
  linked-kitchen chats; Privacy Statement 1.18); v40.03: 📍 in the first answer too (found by the menu item's name), its
  label in the person's language (a phrase the shared dictionary lacks is taken from the shipped file; Hebrew "📍 קח אותי
  לשם", Tony's wording), the Help and the reconstruction prompt brought up to date; v40.04: 📊 Households' copy fallback
  selects the on-screen text after a redraw. v40.00 at 01:06 on 01370e6 — 52 button labels in rarely-opened
  windows translated by hand; v39.99 at 00:11 on 3eea878: an open window holds the page behind it still; v39.98: 📊 Households' ▾ folds a household, addresses and identifiers copy on a tap; v39.97 on 19 Nov at
  00:48 on 2414b8f: the pantry's example in the reader's language, a text box's own labels translated, six hints the
  harvest never saw; v39.96 on 18 Nov at 02:41 on 8e4ac76:
  the farm sayings recorded again in
  Tony's wording, `sounds/farm-2/`, and his Hebrew ones in the 8 Hebrew voices, `sounds/farm-he-1/`; v39.95 on 17 Nov
  at 23:50 on da3f6d9: the farm sayings in other languages, a Language selector in the farm window, each language its
  own `i18n/_farm_<lang>`; v39.94 at 21:40 on db945ab: the
  network Self Tests send the sign-in; v39.93 at 19:55 on 4b688fc: each farm animal in its own recorded voice,
  `docs/farm-voices.md`; Worker v108 since 20 Nov 01:59 (from Test); the jobs are listed near the top of `docs/history/2026-11.md`).
  **Released 28 Nov (v40.21–v40.33 on edb45db, 17:05; v40.34 on 7aea20a, 17:38), 30 Nov (v40.35 on a4bd05c, 22:50) and 1 Dec (Worker v111 on eec4920, 15:54; v40.36 on 218920c, 16:38; v40.37 on 3afd5ad, 20:55):** v40.21 — 💬 Share on WhatsApp sends the recipe's own page (`<site>/r/<id>`, a Cloudflare
  Pages function, a card with its photo in WhatsApp), links kept 6 months (rules change), a line for the app with the
  invitation link; 🖼️ Send as a picture; Privacy Statement 1.21. v40.22 — after Tony's test: the invitation link asks
  first and no welcome follows it, WhatsApp opens as the app itself on a phone (no blank page left), no emoji before the
  name. v40.23 — the invitation request ends on a closing screen (not the sign-in screen); several card pictures go
  in one send, a cover first carrying the link. v40.24 — 🖼️ faster (the photo once and ahead, drawn while the link is
  made) with a turning wheel and its step; "I already have it" ends on a closing screen too. v40.25 — the closing
  screen from the tap on Send ("Sending your request…"), not the sign-in screen while the server answers. v40.26 —
  the closing words on the sign-in screen itself, in place of its card (a layer over it never showed on Tony's iPhone).
  v40.27 — the TEST copy shows the invitation's steps at the bottom of the screen (inviteTrace) to find where it stops
  on Tony's iPhone; "already asked" wording (the server keeps one request per address a day). Release (v40.21–v40.27)
  on Tony's yes — take the step panel out first or leave it (test copy only). v40.28 — the panel found it: the
  address failed the check (the iPhone's suggestions add a space) and the message went to a toast BEHIND the sign-in
  screen (toast 999 < 9999); now spaces are taken out, a wrong address keeps the window open with the words under the
  box, the box asks for the e-mail keyboard, and toasts sit above the sign-in screen (10500). v40.29 — the step panel
  off the screen (only with ?invite-debug on the test copy; the steps stay in the log); a link is reused by what it
  carries (giftSig), not the recipe's time, with a 0.7 s look; taken back = forgotten; the time each step takes is
  logged. v40.30 + Worker v110 — 5 invitation requests a day from one connection (was 3; 30 in all), and once they are
  given the app says so as its own decision: 🍀 No more invitations today, "The invitation quota for today is
  exhausted. Better luck tomorrow!", OK only (askConfirm `okOnly`). The Worker went live for every copy with the push
  to test (Tony asked for it). v40.31 — the shared recipe page's "What is My Kitchen Notes?" plays the one-minute clip
  (clip.html), not the app's address; v40.32 — in the language of the reader's phone (Accept-Language), not the
  sender's. v40.33 — the clip's page (clip.html) has ▶ צפו בעברית / ▶ Watch in English under the clip. Released
  (v40.21–v40.33) 28 Nov, 17:05. v40.34 — the invitation's closing screens end "That’s all — there is nothing more to
  do here." (not "You can close this page now.": a phone's browser has no close); the invitation's and the picture
  share's flow-only phrases in I18N_EXTRA, their hand translations back (the release's publish had dropped them —
  a phrase no harvest reaches must be in I18N_EXTRA or its hand translation never reaches the shared ones). v40.35
  (released 30 Nov, 22:50) — a shared recipe's message says how long the link lasts first ("This link is valid for 6
  months — download My Kitchen Notes and keep the recipe for good. Ask for an invitation:", Tony's Hebrew word for word),
  and ends with "What is My Kitchen Notes?" and the clip (clip.html?lang=auto: the phone's own language). v40.36
  (released 1 Dec, 16:38) — the sync log keeps an error window's reason with its first line ("On screen: The photo was
  not changed. — <why>", `serviceErrorLogText`). v40.37 (released 1 Dec, 20:55) — Send to Bring! on a Samsung phone:
  Help and the window's tip give what worked on his wife's phone (Chrome as the default browser, the app's icon added
  from Chrome), not Samsung Internet's "Open links in other apps". v40.38 (released 2 Dec, 23:07) —
  the first save after opening the app no longer sends every photo again (which photo the cloud holds is kept on the
  device, `_cloudPhotoSums` in `tonys_cloud_base`), and the line under the header says "☁️ Checking for changes…" at
  sign-in instead of "Saving to cloud…"; Help says what a save sends. v40.39 (released 3 Dec, 00:12) —
  the daily full read keeps the photos the device already holds (photo writes carry `syncedAt`; only the photos written
  since are asked for, every photo once a week: `heldPhotosPlan`, `mkn_cloud_sync_photos_<hid>`), a stored photo's stamp
  samples its data (`idbStamp`), and the log report's error lines say when and on which version ("None since vX was
  first opened here"). v40.40–v40.42 (released together 3 Dec, 20:51, on 2dd0810) — the Self Test never leaves the app nor
  waits for a tap (the fence: `selfTestFenceUp`, `leaveApp`; CI runs it `--phone`), and the audit of the suite
  (AUDIT-2026-12-03-selftest.md): 530 → 503 tests, about half the time, the knock-out check over all of it; v40.41 — the
  report says how long it took, how much asleep, and the slowest tests; the screen kept on during a run; two farm leaks;
  v40.42 — Tony's iPhone run of v40.41 (1 min 59 s, 502 of 503): a run sets the device's linked kitchens aside, and the
  search test counts only its own redraws. v40.43–v40.47 (released together 4 Dec, 00:39, on e7b68a2; Workers v112–v115 were live from `test` before) —
  📊 Households uses the whole width of the screen (it was held to 1280 px; Household, Owner and Linked with share what
  the other columns leave); no test holds the Self Test for ever (60 s, `selfTestWithin`) and Cancel is ⏹ Stop during a
  run (test 251 stood still on Tony's signed-in computer: a cloud read in the translation editor's Save); Worker v112 —
  a Gemini model Google retired is not picked again (live since the push to Test, 3 Dec 20:34: the Worker publishes
  from `test` too); v40.44 + Worker v113 — a busy new Gemini generation gives way to an older one, the wait is counted
  under the spinner and the log says what Google answered; Worker v114 — past a busy model another kind too (Flash-Lite,
  Pro), and the model kept for the next video stays the best (Google's Flash models were "experiencing high demand").
  v40.45 — Google's "high demand" is said to the user in Google's words (`videoHighDemand`), in all 11 languages.
  v40.46 + Worker v115 — a model that does not answer in 75 s is passed like a busy one (the whole read ≤ 150 s), and
  the app says Google took too long (`slow`; not asked again by itself).
  v40.47 — the video window and the reading of a video in the interface's language, every line (27 phrases, 11 languages).
  v40.48 — after an update the log's notice tells only of what happened since this version was first opened here
  (`logVersionSince`); v40.49 — a shared link's import picked up after a reload says so (`importResumedNote`). v40.48 and
  v40.49 released together 4 Dec, 01:35, on 4345967. Worker v116 (live from `test`, 5 Dec) + v40.50 — a recipe page is
  read in its own character set (foodsdictionary.co.il came in as "�": windows-1255 Hebrew read as UTF-8): the headers'
  charset, else the page's `<meta>`, else plainly windows-1255 Hebrew → that (`pageText`/`decodePage` in the Worker,
  with its own tables where the runtime lacks a decoder; `decodePageBytes` for the app's relays).
  v40.51 — ✕ stops what a window is doing (Tony: "Using the x to close the ongoing modal should
  also terminate the activities going inside it"): an import (link, collection, video, pasted text, photo, screenshots),
  🌐 Translate and ✨ Calculate stop on close (`winJobBegin`/`winJobStep`/`winJobStop` in `closeM`), a tap outside does not
  close an import or Translate while it works; 📸 Auto-fetch missing photos has ⏹ Stop; closing the 🗓️ Work Planner reads
  no further dish. v40.50 and v40.51 released together 5 Dec, 18:45, on b894cb6. v40.52 — Tony's iPhone run stood a
  minute at test 374 (`i18n_sees_unopened_screens`: the harvest's 💾 Backups made a cloud read that never answered): the
  harvest reads no cloud, a real read during a run gives up after 10 s (`selfTestReadWithin`), a late test's stand-ins
  are put back (`selfTestKeep`/`selfTestPutBack`), 📋 Copy report shows ✅ Copied. v40.52 released 7 Dec, 02:14, on 0ed5d34. v40.53 — two share tests
  stand in for the newest-app check (`newestAppThen`), which a phone's network answered too late for them; released 7 Dec, 11:44, on 4064a27.
  v40.54 — ✅ Check this device (⚙️ → 📥 Saving recipes from other apps): what THIS device needs to save recipes, line by
  line, with the fix; the iPhone's shortcut (which no web page can see) by ▶ Test it — `share-test.html`, shared back in,
  is recognised (`shareTestKind`) and told, not imported. v40.55 — the check logs every button pressed and follows a
  Share test up ("came back: it works" / "did not come back"). v40.56 — on an iPhone ▶ Test it opens the Share menu
  over the app (a page opened inside the Home Screen app had no Share button and no way back — Tony's screenshot); the
  test page has its own Share button and ← Back to the app. v40.57 — the test's result reaches the account even when
  Safari signs in a moment later (a note before sign-in used to be lost and block the read), an iPhone's "cancelled"
  Share menu counts as the test when the app was left, the test link carries the language and the language goes with
  the account per kind of device (`prefs/ui`, only a copy that never chose takes it), Safari not signed in is told,
  and every missing thing has its button (the test page's "Not in the list?" too). v40.58 — the check's design (Tony's
  five points): what the app checks by itself first, ✅ at the top, the person's Share test last; each line in turn
  with a turning ring for a second; each line says what it checks and what its result means; the test's line says to
  find the shortcut's name (this copy's: `iosShortcutName`, "(TEST)" on the test copy) and tap it, with "🚫 It's not in
  my Share menu"; Safari's extra tab closes itself once the result is on the account. v40.54–v40.58 released 10 Dec, 17:29, on
  5580220 (Tony: "Looks great. Please move it on to prod"; v40.58's phrases translated by hand in the other ten
  languages first; the languages publish after it, d9bb06a, changed only the dictionaries' stamps). v40.59 — the photo
  issues in Tony's iPhone log of 10 Dec: "Read every photo from the cloud" now says why, the periodic check every photo
  is monthly (it was weekly), and a photo document with no recipe (96 for 95 recipes) is removed by the owner or an
  admin on a full read (`photoLeftoversCheck`); on Test. v40.60 — ✅ Check this device is renamed ✅ Verify shortcuts &
  extensions (Tony: "'Check this device' is meaningless"), in the item, the window, Help and the log; Hebrew by hand, the
  other ten languages still to translate by hand before the release; on Test. v40.61 — on a computer ↻ Check again reloads the
  page (the extension's mark is fresh only in a page opened after it was added, updated or removed — Tony's "1.7.1 → 1.7.3"
  after re-adding it), and two copies are named; Hebrew "ללא רשת". v40.59–v40.61 released 11 Dec, 01:31, on 9fe95ce (the
  three phrases translated by hand in the other ten languages first); the languages publish after it (553ddc5) undid the
  Hebrew "ללא רשת" (changed in the file only) — now reviewed fixes in `tools/he-plural-overrides.json`, written to the
  central Hebrew by `he-plural.yml` ("make it plural", 11 Dec 12:32) and published (a7c2318). v40.62 — 📚 Add to a collection:
  the list scrolls (every choice window keeps within the screen and scrolls inside itself) and, with more than five
  collections, has a 🔍 Search collections… box (Tony, 11 Dec); v40.63 — 🎬 Show me how: each way's English clip under
  the Help answer about it, in every language (Tony: "attach the English clips to the correct Help entries in all
  languages"); their phrases by hand in all eleven languages; v40.64 — 🎬 beside a step's 🔍 Details for the way it
  names (Tony: "add the clip icon next to it"); v40.65 — also when the assistant words the way its own way (the step's
  emoji), and with 📍 Take me there; v40.66 — the end of an answer never repeats a step's clip (Tony: "the clip link for
  the last answer twice"). v40.62–v40.66 released 11 Dec, 14:22, on 549a6cd. v40.67 — a long page with one recipe whose method has
  sections is read whole (Tony: "Significant parts of the steps were omitted", a minestrone page); released 11 Dec,
  20:17, on 7b2c2df. The Hebrew clip text reviewed by Tony (11 Dec: `docs/clips/how-to-clips-hebrew-text.json`),
  and four Hebrew buttons made nouns in the central Hebrew (שמירת מתכון, הדבקת טקסט חופשי, פענוח וייבוא מתכון, …למילוי). v40.68 — the several-recipes
  button ("✓ Add all {1} as one collection" and its three other wordings) translated at last (Tony: "Please fix the
  bug"); Hebrew by hand, the other ten before the release; on Test. Also the video note ("▶️ Read from the
  video itself…"), never listed to translate before. The Hebrew pilot clip 1:
  https://claude.ai/artifact/A1UoVSe7vuxwaaPnegqwhZ (Tony's four voice fixes in). v40.69 — the Hebrew clips 1 and 2
  (approved) play under Help in a Hebrew app (`HOW_TO_HE`). v40.68–v40.69 released 12 Dec, 03:29, on d1dbefd.
  Hebrew clip 3 (sketch, for Tony's ear): https://claude.ai/artifact/RkFsBWxKUjyxK2T5jRjhG5. v40.70 — "🕓 Updated <date>" under each
  recipe's name (editedAt: what the recipe says changed; a ❤️ or cooking it does not count); on Test. Tony continues
  the Hebrew clips (from clip 3, his review) on Tuesday. Recipes with no saved date (imported before the app kept one) now
  show the newest date in their version history, else the cloud's first-saved date (Firestore's createTime, read once,
  kept on the device; v40.71, 15 Dec, on Test). v40.72 (15 Dec, on Test) — a picked photo whose site answers 429
  (Tony, 12 Dec: "… there is no previous photo"; "Succeeded uploading the same photo on a second try"; "please indicate
  it in a message with a countdown"): asked once more after a counted-down wait (`PHOTO_RETRY_WAIT_MS`, 4 s), busy
  again → back to the same results with a note naming the site; other failures say "no photo yet" when there was none;
  only the host in the log. Tony's "the versions are not displayed in recipes without notes": nothing in the code ties
  them to notes (the view draws 🕘 Version history for any recipe with an earlier version; checked editing one with and
  one without) — a recipe imported and never changed has none; a Self Test now guards it; asked Tony for a recipe
  where he expected versions. "Updated {1}" and v40.72's phrases are in all eleven languages (by hand). Hebrew clip 3's three notes
  (Tony, 12 Dec: אימות said "I-mot", should be "I-mut"; ובתפריט said "Ve-betafrit", should be "U-betafrit"; line 5 now
  "מאותו רגע, בכל פוסט עם מתכון…" — "Otherwise we get too many ואז in a row"): lines 1, 3 and 5 re-recorded from the word
  list (אימוּת, וּבתפריט; line 5's pauses 0.33/0.39/0.45 s), republished 15 Dec at the same link — APPROVED by Tony
  ("Clip 3 is approved", 15 Dec; its video into Help under HOW_TO_HE is next, as for clips 1–2). Hebrew clip 12 (✅ אימות
  קיצורי דרך ותוספים), first sketch 15 Dec for Tony's ear: https://claude.ai/artifact/Ugphx1zxP1u7hJPHmgDkCG (scratchpad
  clip12he/: shots12he.js, scenes12he.html, build12he.js; Tony's notes: שמעדכן for שמתקן — given as שֶׁמְּעַדְכֵּן —
  "…אייפון, אנדרואיד ומחשב." with וּמחשב, the pauses there shortened, "↻ בדיקה חוזרת" on the screens) — APPROVED with
  clip 3 ("Clips 3 and 12 look good", 15 Dec): both play under Help in a Hebrew app (v40.75, on Test; HOW_TO_HE), and
  the two spellings are in the word list. Hebrew clip 4 (📱 Share on an Android phone), first sketch 15 Dec for Tony's ear: https://claude.ai/artifact/HgXBQr95u3qWMwSyYk4arw (scratchpad clip4he/; וּפִתחו, בַּחֲרוּ, וּבַחֲרוּ approved and in the word list; Tony's two notes in — אִימוּת tried for "i-mot", line 5 "מאותו רגע, בכל פוסט…" — republished 15 Dec) — APPROVED ("It sound very good now. The clip is approved"), under Help as v40.77; אימות is given as אִימוּת from now on. Hebrew clip 5 (🧩 the Save recipe button on a computer), first sketch 16 Dec for Tony's ear: https://claude.ai/artifact/Msotqq6Lx9n4jjDceGJuDZ (scratchpad clip5he/, with clipkit-he/common.js — the shared kit with the app and the kitchen in Hebrew; לִחְצוּ and וְלִחְצוּ approved and in the word list; ואשרו was always read "a-she-ru", so line 2 now ends "ואז על הוספת התוסף" — Tony's pick, caption and reviewed text changed; "Chrome" said with a ח — the voice gets כְרוֹם, his pick, the caption keeps "Chrome") — APPROVED ("Approved", 16 Dec), under Help as v40.78. Hebrew clip 6 (✍️ Paste free-hand text), first sketch 16 Dec: https://claude.ai/artifact/76jXC3AZ8JDPFo9ur4t7Jo (scratchpad clip6he/); Tony's four notes in (מִפֶּתֶק, בְּמייל, הַעֲתִיקוּ, פִּעֲנוּחַ) — APPROVED ("Clip 6 is approved", 17 Dec), under Help as v40.81, the four spellings in the word list. Hebrew clip 7 (📷 Scan recipe — a recipe on paper), first sketch 17 Dec for Tony's ear: https://claude.ai/artifact/2G6aUbvUGzYurqUKqv8uVP (scratchpad clip7he/; Tony's notes in — וְצַלְמוּ, the list's pauses shorter) — APPROVED ("Clip 7 is approved", 18 Dec), under Help as v40.83, its spellings in the word list. Hebrew clip 8 (🖼️ screenshots), started 18 Dec on Tony's "Yes. Go ahead" (scratchpad clip8he/: post_he.html — the post drawn in Hebrew, Tony's romanesco photo; shots8he.js, scenes8he.html, build8he.js; סַמְנוּ and תַקְנוּ new, not yet approved; the last line is clip 6's approved take); its note under the recipe was English in every language — translated in v40.84. First sketch for Tony's ear: https://claude.ai/artifact/UacWrX3wp48hhJ8Jh9jGGK; his three notes in (a full stop after צילומי מסך, caption and voice; שֶׁאֵינָן for "she-ei-nam"; בִּמְקוֹם for "ba-ma-kom", only where it means "instead") — APPROVED ("Clip 8 is approved", 18 Dec), under Help as v40.85, its spellings in the word list. Hebrew clip 9 (🎬 a video file), started 18 Dec on Tony's "Yes. Start with 9" (scratchpad clip9he/: shots9he.js, scenes9he.html, build9he.js; the title with a full stop; הַקְלִיטוּ new, not yet approved); its sending line was English in every language — translated in v40.86. First sketch for Tony's ear: https://claude.ai/artifact/ApMjYgJ3FJW4GyJJDkvxFW; his notes: ובחרו read "u-va-che-ru" with the word list's וּבַחֲרוּ, then "u-ba-che-ru" with וּבַּחַרוּ — three versions of line 2 under the player for him to pick (A וּבַּחָרוּ, played in the clip; B וּבַּחָארוּ; C "…ואז סרטון. בחרו אותו." with בַּחֲרוּ, the caption changing) — voice/optA–C in clip9he/; Tony: "the clip now sounds very good" (version A; the three players had not shown on his phone) — APPROVED ("Clip 9 is approved", 19 Dec), under Help as v40.87, ובחרו → וּבַּחָרוּ in the word list. Hebrew clip 10 (📁 ייבוא מקובץ), started 19 Dec on Tony's "…start on the next clip" (scratchpad clip10he/: shots10he.js — "המתכונים של סבתא.docx", four recipes; scenes10he.html, build10he.js; the reading toast and the collection's count were English — v40.88; מִקּוֹבֶץ, שָׁמוּר, גִּרְרוּ given their vowels, not yet approved). First sketch for Tony's ear: https://claude.ai/artifact/1z2qzwvVGwAciUbqkJkAZd; his notes in (בְּמִסְמָךְ for "ba-mis-mach", read as be-; גִּרֶרוּ for "gi-ru") — APPROVED ("Clip 10 sounds good. Approved.", 20 Dec), under Help as v40.92, its spellings in the word list. Hebrew clip 11 (✏️ fill in by hand), first sketch 22 Dec for Tony's ear: https://claude.ai/artifact/2grQDVNANtKVUJvJeLkMFC (scratchpad clip11he/). The new slider: "much easier to handle now" (Tony, 19 Dec). The sketch pages' position slider was hard to move on a phone (Tony, 18 Dec: "the entire page moves with it"): the kit's engine1.js/css_tail.txt in clip8he/ now keep the finger on the slider (touch-action none, pointer events) — copy the kit from clip8he/ for the next clips. Tony's computer held at v40.58: his Surfshark VPN blocks mykitchennotes.community (fixed by letting the site through; nothing in the app) — so v40.76 says it when it happens (Tony: "Go for it… Just be sure to avoid false alarms."). Tony, 15 Dec, accepted both newcomer proposals
  ("I accept your 2 suggestions. We need better granularity to understand the problematic step."): the 5 examples added
  when someone founds their own kitchen (and once for an existing empty kitchen), and the setup steps counted per
  household and shown in 📊 Households — built as v40.73 (15 Dec, on Test): `examplesForEmptyKitchen` (owner only,
  after the first sync, claimed in state/setup.examplesAt), `setupStepCount` (setup.*, once per device; the steps before
  the kitchen go with it), manage.js SETUP_ORDER → the 🧭 Setup column, the details' path and 📈 Trends' section. His 3 recipes (מלפוף קטוגני, ביף ג׳רקי, ואסיו) as the defaults
  instead of the 5 examples: their photos came from the app's own 🔍 photo search (Pexels, Unsplash, Pixabay, Wikimedia
  Commons) — fine with the credit kept where the licence asks; asked him for a backup file to take the 3 from. The next Hebrew clip after 3: clip 12, ✅ verify shortcuts & extensions ("as it is
  being referenced by other clips"). NEXT after the
  Hebrew clips: the clip library (Tony, 12 Dec: "When we're done with the Hebrew clips, let's start on the clip library
  development. I think it will provide much needed order. Especially in view of the fact that I intend to add more
  clips in the future." — his 17 Nov idea, "a videos library with a TOC for all the clips"; APP_CLIPS is its list). Hebrew clip 2: https://claude.ai/artifact/S824vLSYa5vYX7ySoPwVu6.
  The voice's spellings Tony approved: `docs/clips/hebrew-voice-lexicon.json`. The test copy (https://tonys-recipes-test.pages.dev, its own database and rules) follows `test`.
- **The beta has had testers since Sunday 25 Oct 2026** and is **by invitation only**: the owner invites with
  ⚙️ → 👑 → ✉️ Invite testers (the congratulatory wording of v39.60); a tester's share button asks the owner for an
  invitation for someone else (v39.61: 📊 Households → ✉️ Beta invitation requests, with a red dot while one waits,
  v39.62). The menu says "Share this app with family" until the official launch (`shareAppLabels()`; Tony: "We will
  change it back once we launch officially").
- **Every release needs Tony's typed yes for that build**, with CI green on that commit. Then push the SHA to `main`
  AND `beta` (release-on-green.sh below), check every job (jobs-on.sh), record the release at the top of
  `docs/history/2026-12.md`, and update "Live now" here.
- The rules were last published on 21 Nov 2026 with the v40.08 release (deploy-rules on 36ddd78; the planner's). A push to `test` that changes
  them publishes to the test project only; a release publishes to the family's and the beta's.
- The Self Tests: **490 pass, 0 fail, 7 skipped** (the network ones) on v39.95, locally (English and Hebrew).

**The audit of 10 Nov 2026 (`AUDIT-2026-11-10.md`) — Tony's answers of 11 Nov, and where each item is.** In the
order of work; update this list as items land. Each change: Self Tests + knock-outs, the local checks, Help and
`RECONSTRUCTION_PROMPT.md`, every new phrase in all 11 languages (gaps 0), a note in `docs/history/2026-12.md`, push
to `test`; releases only on his yes. **Tony, 10 Dec 2026: "for testing on Test, we do not need to translate for all
languages, as I cannot read most of them. It may be faster to include only the English and Hebrew."** So while a
change is iterated on Test: Hebrew by hand (and I18N_EXTRA); the other ten languages by hand BEFORE its release —
keep the owed list in "where things stand" until done (the release's Translate job would otherwise fill them by AI).
1. **H6 — split CLAUDE.md: done** (this file; `docs/history/`).
2. **U1(a) — the nutrition box folded on phones: done, v39.64 on Test** (one line, "Nutrition per 100g · 245 kcal ▸",
   a tap opens the four values; a computer always shows them; screenshots sent to Tony).
3. **S1 — a verified sign-in for the page, video and photo fetches: v39.65 + Worker v105, released in v39.72 —
   STEP 2 DONE: Worker v107 (15 Nov 2026, Tony: "please go ahead") requires it; the way back is the Worker variable
   `SIGNED_FETCH = accept`. The history below is how it was staged.** The app
   sends the sign-in (`workerBodySigned`; a video file a ticket, `videoFileTicket`); the Worker checks any token sent
   (`signedCaller`, the address confirmed) but still serves a call with none (`SIGNED_FETCH_DEFAULT = 'accept'`),
   because the apps released before v39.65 send none. **Step 2 — the release is out (14 Nov, 00:39):**
   Worker v107 with `SIGNED_FETCH_DEFAULT = 'require'` (its tests already cover the 'require' mode) — it deploys
   from `test` at once. Held until about Sunday 15 Nov evening (Israel time) so devices still on v39.63 take the
   update first — Tony was told on 14 Nov and can say "now" or "hold"; then push it and tell him.
4. **C2 — a page's own recipe data, without the AI: v39.68 + Worker v106 on Test** (Tony: "Yes. YouTube" — YouTube
   goes through the Data API, title + description → AI; page data does not apply there). **The page's own photo is
   never taken** (Tony, 11 Nov: copyright — see Decisions); the Worker's `image` field is not used.
5. **H1 — the page size budget: done, v39.64** (2,000 → 2,300 KB; the built page is 1,997 KB).
6. **U6 — Hebrew in the plural: APPROVED by Tony (11 Nov, after his review; 577 phrases; 163 set by hand, his
   wording included: "מנהל/ת משק הבית" for a household's owner, "מנהל האפליקציה" for the app's, v39.70).** On
   **LIVE since 14 Nov 2026**: he-plural.yml ran on `main` right after the v39.72 release (609 central phrases
   changed; the publish after it put exactly the approved file on `main` and `test`). The prompt (rule 7a) keeps new
   phrases plural, and the app's owner "מנהל האפליקציה".
7. **C3 — Explore and Suggest on `AI_MODEL_SMALL`: done, v39.64** — Tony tries them on the test copy. ("What can I
   make" uses no AI: it matches the pantry on the device.)
8. **C4 — diet tagging in batches of 20: done, v39.64** (`DIET_TAG_BATCH`, `dietTagPrompt`).
9. **C9 — no second Self Test run: done, v39.64** (the `already-green` job; `paths-ignore: ["i18n/**"]`, so a push
   that changes ONLY translation files runs no Self Tests — check a hand translation locally with gaps.js).
10. **S3 — relays only for a site that refused the server: done, v39.67** (`RELAY_WHEN_REFUSED` = 401, 403, 429,
    451, 503 in the Worker's "Page returned …"; anything else never goes to a relay).
11. **S5 + H5 — Dependabot for the workflows, actions pinned to commit SHAs; SheetJS 0.20** (Tony, after the
    explanation: "11. Yes"). **S5 done, v39.64:** every `uses:` is a full commit with its version as a comment;
    `.github/dependabot.yml` opens one grouped pull request a month against `test`. **H5 done, v39.69 on Test:**
    SheetJS 0.20.3 from cdn.sheetjs.com (the newest; npm and GitHub stop at 0.18.5, CVE-2023-30533) in
    `vendor/libs/xlsx-0.20.3.full.min.js` + its LICENSE; `CDN_XLSX` points at it; the 0.18.5 files are gone.
12. **H3 — the empty-catch review: done, v39.68.** `tools/empty-catches.mjs` (622 dropped errors; 28 around a write,
    three of them real lost writes, now logged); CI fails when more than 25 sit around a write.
13. **H4 — keep the screen walk: done** (Tony: "Sure. Let's do that."): `tests/screen-walk.js`, in the repo since
    v39.63, passes or fails since v39.70 (*How to verify*).
- **The how-to clips (from 9 Dec 2026): `docs/how-to-clips.md`** — one short clip (26–34 s) for each way to add a
  recipe, to go under Help's answer about that way; Jon in English and Nimrod in Hebrew (Tony: "Same voice selection as
  in the 1st clip"); English first. Eleven agreed (9 Dec): square, narrated, the tagline spoken at the end; in Help, in
  each window and a clips library; ✅ Verify shortcuts & extensions (v40.54; ✅ Check this device until v40.60) the first step of clips 3–5, and Jon says why (Tony, 10 Dec). Clip 1 (Import from
  URL), the pilot: the sketch is up (10 Dec, https://claude.ai/artifact/Q6Lvg9rEkXjdtdVwFqtuFb, its sources under
  `src/`); Tony: "The clip looks very good"; the video is `media/my-kitchen-notes-how-to-import-from-url-en.mp4` (+ `.jpg`),
  not yet linked from the app. Clips 2–4 sketched (10 Dec; links in the guide); every clip now says its subject over the title card (Tony,
  10 Dec), clip 1's video made again with it. Tony, 10 Dec: "Clips 1, 2 & 4 look great" — their videos are in `media/`
  (`…-recipe-video-en`, `…-share-android-en`; clip 4's Android steps still to try on a real Android). Clips 3 (iPhone,
  reworked on his notes) and 12 (✅ Verify shortcuts & extensions, once on each device) and clip 4's shorter first line:
  "The rest I've seen and approve" (10 Dec) — their videos are in `media/` too (`…-share-iphone-en`, `…-verify-shortcuts-en`);
  3, 4 and 12 show v40.60's name, so they match once v40.60 is released (clip 12's sketch:
  https://claude.ai/artifact/PLfNQH1xTUbFPaEqUiXBsm). Five videos done (1, 2, 3, 4, 12). The sketch pages'
  player fixed the same day (it stuck when the browser's sound engine stalled — see the guide). Clips 6–11 sketched (10
  Dec; links in the guide): 11 "looks good"; 6–10 put right on his notes of 11 Dec (Jon's words matching the screens, no
  long pause before a button's name — `clipkit/clean.py` cuts any mid-sentence pause over 0.3 s — no swallowed "then",
  "From File." as its own sentence); 9 approved after a second round ("narrated", "a video" said lightly, "The app
  watches it"). Clip 5 (the extension, on a laptop) sketched 11 Dec (https://claude.ai/artifact/G6t5DoMQ5fC1B9JwXLkvvE):
  "Clip 5 looks good"; 11 too; 10 "approved" — all twelve approved, their videos in `media/`, and since
  v40.63 each under its Help answer (English in every language). The Hebrew text went to Tony as a Word file for his
  corrections; then videos, Hebrew, and only then the clips in the app (Tony: "Please wait until we have the Hebrew clips before linking to
  help").
- **The instructional clip "How to add a recipe" (16–17 Nov 2026): `docs/instructional-clip.md`** — Tony's witch idea;
  English (Bella) and Hebrew (Danit) made and approved; in the app since **v39.91–v39.92 (live, 17 Nov)** (+ Add Recipe
  ▾'s last item, the "Add your first recipe" screen, and under Help answers about adding a recipe). "החליפי": A, stressed on "לי" (Tony: "Definitely A").
- **The promotional clip (12–13 Nov 2026): `docs/promo-clip.md`** — both clips are made and approved (English: Jon;
  Hebrew: Nimrod), with how they are made and Tony's decisions. **The in-app player (v39.72, live)** plays them
  from 🎬 Watch the one-minute clip in 💬 Ask About the App (Hebrew for a Hebrew interface, English otherwise; the
  files are in `media/`). **v39.73 on Test:** `clip.html`, a public page that plays the clip without the app, linked
  from the testers' invitations in the invitation's language; both files now open on the logo (a chat shows the
  first frame). **v39.74 (live):** a recipe's video source plays in the player by default (YouTube, Vimeo,
  Instagram, Facebook, TikTok, video files — `playerSource`); ⚙️ → 🎨 How it looks → 🎬 Use external players only
  turns it off; a recipe's web page still opens in the browser. Tony tried it on Test ("It seems to be working well") — the
  sites' own players cannot be reached from this environment. **v39.75 on Test:** the same in a linked kitchen's
  collection (each recipe's own source). **v39.77 on Test:** the player opens through a camera lens in one
  second — Tony's pick of three shown on a page (origami, camera lens, clapperboard:
  https://claude.ai/artifact/1pm3g2x3d15wX2pTBBW9VY): "The Lens looks best. Let's use it".
- **Not doing** (Tony: no): U7 collapsing the help suggestions; F3 dropping `.doc`; the page's own photo for an
  import (copyright — *Decisions*).
- **Still open from earlier audits, Tony's side:** restrict the community app's browser key in two stages (APIs
  first, then websites; 🔑 Check the app's key after each); the Pushover licence (bought in the app's 30-day trial,
  ~26 Nov; else https://pushover.net/licensing); Gmail "Send mail as" contact@; the Chrome Web Store listing's
  homepage. **Ours, later:** Playwright 1.56 pinned with `ubuntu-24.04` in the workflows — unpin before GitHub
  retires 24.04; a lighter first screen; the AI models after the launch.

**Lessons that keep applying**
- A refusal is not an answer — a source that says "too many, wait N s" read as "no pictures" made every run look as
  if it had worked once. When the sandbox cannot reach a server, replay the exact run from GitHub's servers (a one-off
  workflow on `test`, removed after).
- A Self Test that drives a whole feature also writes the person's own state (the auto-fetch's undo): set it aside
  and put it back exactly. A Self Test that arms a deferred timer (a toast 10 s later, v39.62) clears it in `finally`,
  or it fires into the next test; keep one timer handle and clear it before re-arming.
- A notice can be read the opposite way — Tony read "…appear here once that address is confirmed" as "confirmed": say
  what IS, plainly. Before blaming data, check what the app on the person's screen believes (a screenshot settled it).
- Firestore raises local writes to listeners before the write's promise resolves — never also push the written
  document into the same list. A rule function erroring on a missing field on the right of `||` refused (in the
  emulator) what the left allowed — guard with `'x' in request.resource.data`.
- Web Audio: a DynamicsCompressor's defaults squash and add make-up gain — set it as a peak limiter; let the
  AudioContext rest.
- An inline style beats a stylesheet rule: a phone-only change to an inline grid needs `!important` (the Translate
  window, v39.63). A translation script must write the repo's JSON shape (indent 1, sorted keys, final newline) or
  the diff is the whole file.

**Setting up a new session** — start it in the **"My Kitchen Notes"** environment (personal; the three repositories;
today's network plus cdn.sheetjs.com). The "Default" one works too, without that host.
1. A cloud session opens in `rozinante2004-hash.github.io` (the site-root repository — nothing to do there). Attach
   `rozinante2004-hash/tonys-recipes` with push access (`add_repo`, access "push"), clone it to
   `/home/user/tonys-recipes`, then `git checkout test`. All work happens on `test`.
2. Recreate `/root/.claude/settings.json`: bypassPermissions plus the allow-list (see *Decisions*:
   "Never ask Tony for permission").
3. Tests, locally (last result, v39.63: **463 pass, 0 fail, 7 skipped** on the source in English, Hebrew and with
   preferences, AND on the built test copy):
   - Builds: `node tools/build.js live && cmp dist/index.html index.html`, then
     `SKIP_AUTH_HELPERS=1 node tools/build.js test` (writes dist/; the test and community copies are built WITHOUT
     comments — tools/strip-comments.js, proved by `ACORN_PATH=/opt/node22/lib/node_modules/eslint/node_modules/acorn
     node tools/check-strip.js index.html dist/index.html`).
   - Self tests: serve with `python3 -m http.server 8137 --bind 127.0.0.1` (the source) and, from dist/, 8139 (the
     build); then `node tests/run-self-tests.js --port <port>`. Playwright is found at
     /opt/node22/lib/node_modules/playwright; Chromium is preinstalled — never run `playwright install`.
   - `node tests/worker-cors.mjs` needs no network.
   - Rules suites on the emulator (Java is installed): in a scratch folder `npm i firebase-tools@13
     @firebase/rules-unit-testing@5 firebase@12.19.0`, copy firestore.rules and tests/firestore-households-rules.test.mjs
     there (tests/ subfolder), then `npx firebase emulators:exec --only firestore --project demo-households "node
     tests/firestore-households-rules.test.mjs"` (329 checks) — and tests/firestore-rules.test.mjs (35). Household
     identifiers in a test must avoid I, L, O, U (`MKN-[A-HJKMNP-Z2-9]{4}-…`).
   - **Never `pkill -f` a pattern that appears in your own command line** — it kills your shell (exit 144).
4. What this environment can reach:
   - `gh api` works for this repository: workflows, runs, jobs, check-runs, annotations.
   - Job LOGS cannot be read (GitHub's log redirect is blocked). The tools post their summaries as
     `::notice::` annotations; read those instead:
     `gh api repos/rozinante2004-hash/tonys-recipes/check-runs/<job id>/annotations`.
   - Listing secrets is blocked. The databases' key (FIREBASE_RULES_KEY) is only in GitHub: on 21 Oct a new read-only
     job over the community copy's link requests and accounts was **refused by the session's safety check** — do not
     try to get round it; ask Tony for a screenshot or a 🪵 log report instead (that is what found the cause).
   - workers.dev, github.io and mykitchennotes.community are NOT reachable from here, so trust the
     jobs' own live checks. googleapis.com is reachable.
5. Releasing (scripts — recreate them in the scratchpad; `gh api` must work):
   ```bash
   # release-on-green.sh <full sha>: waits for every check on the commit; all green → pushes it to main AND beta
   SHA=$1; R=repos/rozinante2004-hash/tonys-recipes; cd /home/user/tonys-recipes || exit 3; stable=0
   for i in $(seq 1 160); do
     out=$(gh api $R/commits/$SHA/check-runs --jq '.check_runs[] | [.name, .status, (.conclusion // "")] | @tsv' 2>/dev/null)
     n=$(printf '%s\n' "$out" | grep -c .); pending=$(printf '%s\n' "$out" | awk -F'\t' 'NF && $2!="completed"' | wc -l)
     if [ "$n" -gt 0 ] && [ "$pending" -eq 0 ]; then stable=$((stable+1)); [ $stable -ge 3 ] && break; else stable=0; fi
     sleep 30
   done
   echo "$out"; bad=$(printf '%s\n' "$out" | awk -F'\t' 'NF && $3!="success" && $3!="skipped" && $3!="neutral"' | wc -l)
   [ "$pending" -ne 0 ] || [ "$n" -eq 0 ] && { echo "TIMEOUT"; exit 2; }; [ "$bad" -ne 0 ] && { echo "NOT GREEN"; exit 1; }
   git fetch -q origin main beta; git merge-base --is-ancestor origin/main $SHA && git merge-base --is-ancestor origin/beta $SHA || exit 5
   git push origin $SHA:refs/heads/main $SHA:refs/heads/beta; echo "RELEASED $SHA at $(TZ=Asia/Jerusalem date '+%d %b %H:%M')"
   # jobs-on.sh <sha>: after a release, lists every workflow run on it (Pages, Worker, rules, languages, Self Tests)
   gh api "repos/rozinante2004-hash/tonys-recipes/actions/runs?head_sha=$SHA&per_page=50" \
     --jq '.workflow_runs[] | [.name, .head_branch, .status, (.conclusion // "")] | @tsv'
   ```
   Use the FULL sha (a typo in a short one waits 80 minutes for nothing). `origin/test` moves under you (the
   languages job commits translations to it): `git fetch origin test && git rebase origin/test` before pushing.


**Tony's standing rules**
- Permissions: "Please stop asking for permissions. This is slowing the work significantly. The only
  permission you need from me is to move the build to the family and Beta app. For anything else,
  assume permission is granted."
  - A release means pushing one commit to BOTH `main` and `beta`:
    `git push origin <sha>:refs/heads/main <sha>:refs/heads/beta`.
  - It needs his yes for THAT release, and CI must be green on that commit.
    **Changed 16 Oct 2026 (until the beta testers go live):** Tony: "Please feel free to move all the new versions
    to the family/beta version when they are ready until we indeed go live with the beta testers. For now, it is
    still development, as I have only now started my own Alpha testing." So: release each version once the local
    suites and CI are green, without asking; tell him after. Ask again once the testers are in.
  - Before pushing, check `git merge-base --is-ancestor origin/main <sha>`, and the same for
    `origin/beta`.
  - `origin/test` can move under you (the languages job merges into it), so
    `git pull --no-rebase origin test` before pushing.
- Secrets:
  - They live only in GitHub. Never print one, and never ask him to paste one into the chat.
  - His second address exists only in the secret `ALERT_EMAIL`, never in the repository.
  - `OWNER_SECONDARY_EMAIL` (v38.29) is the spare owner key: a second Google account with the
    owner's powers, a way back in if the first is lost. Its fingerprint is the second entry of
    `APP_CONFIG.ownerKeys`; the Self Tests job checks the two match.
- "I do not like my name appearing much": app texts name nobody.
  Tony, 20 Oct 2026 (replacing his 13 Oct exception): "Use each kitchen's name. Do not use my name unless something
  is indeed coming from me." The WhatsApp share, the printed list's title and the Word export (title and file name)
  say the kitchen's name (`kitchenTitle()`, `kitchenFileStem()`); sharing the app says the app's name.
- **Full, current URLs, always** (Tony, 20 Oct 2026: "as always (and make it a rule), provide full and updated URLs
  when asking me to connect to various sites. This applies also to the list of decisions I need to make."). Every
  step that sends him to a site gives the exact page address (https://…, with the project in it where there is one),
  in chat AND in documents (the audit's "Needs Tony" list) — never "Firebase → Settings" alone.
- **Times in Tony's local time** (13 Oct 2026: "Could you please use local time instead"): Israel — UTC+3 in
  summer time (until the last Sunday of October), UTC+2 in winter. Never quote UTC to him.
- After each release:
  - Check every job that ran: Deploy to GitHub Pages, Deploy the Worker, Publish the database rules,
    Translate new phrases, Publish languages, Self Tests on main.
  - A failed Pages deploy is fixed by dispatching a fresh run, not by re-running it.
  - Record the release here.
- No model names in commits.


## Index (v36.82)

The traps live in `docs/history/traps.md` — each entry a mistake that was made once, bullets
newest first. **Search that file for the bold title named below** (Ctrl+F) rather than
scrolling. The versions' notes and release records are in `docs/history/2026-10.md`,
`docs/history/2026-11.md` and `docs/history/2026-12.md`. Sections of this file: *What this is* · *How to verify work* ·
*Conventions* · *Decisions that must not be silently reverted* · *Traps — the standing
rules, distilled* · *Outstanding*.

- **Where everything runs:** [`ARCHITECTURE.md`](ARCHITECTURE.md) — hosting, both
  Firebase projects, the Worker, the site-root sign-in pages, CI and the test
  copy, and what breaks when each is down. **Keep it current** when a
  deployment, a dashboard setting or a test job changes.
- **Standing rules (read first):** "Nothing secret may live in `index.html`" ·
  "The Family Access list is not the permission" · the employer-managed iPhone
  (in *What this is*: never proxy GitHub through the Worker) · "NEVER send a
  custom request header to the Worker" · "The Worker is not free to call".
- **Configuration:** "AUDIT BLOCK 1" (owner-only tools, `isAppOwner`) ·
  `#appConfig` in index.html (v36.66, in the traps file) — every deployment identifier ·
  "FEATURE SWITCHES" (v36.70) · "EVERY REPORT SAYS WHICH COPY WROTE IT".
- **Two copies, branches & delivery:** "TWO COPIES: LIVE AND TEST" (the
  build, `tools/environments.json`, the orange marking, its own icons) ·
  "NEW WORK GOES THROUGH THE `test` BRANCH FIRST" · "FIREBASE SDK 12.19.0,
  STILL THE COMPAT BUILD" (and the open modular-vs-compat question).
- **Sign-in:** "ON AN iPHONE, SIGN-IN ON `<project>.firebaseapp.com` FAILS"
  (self-hosted `/__/auth/`; the family's copy depends on the
  `rozinante2004-hash.github.io` repository) · "Firebase Auth needs its own
  authDomain in the CSP" · "The app can say why sign-in failed".
- **Security & CSP:** "AUDIT BLOCK 1" · "This CSP has now caused four separate
  outages" · "The CSP must stay in step with the CONNECT hosts too" · "…with the
  script hosts" · "Firebase Auth needs its own authDomain in the CSP" ·
  "`rHtml` output is rendered in an iframe on this origin" · the build fills
  the CSP's Worker host per copy (v36.82, under "TWO COPIES") · "Escape before
  highlighting/interpolating, never after" · "A relay never sees a URL without
  the user's consent".
- **Cloud sync (Firestore):** "The 5.4 concurrency base must be PERSISTED" ·
  "The change stamp must describe the recipe you KEEP" · "An open edit form is a
  snapshot" · "A cloud document that will not parse must still yield a base" ·
  "`id` is a PER-DEVICE counter" · "Firestore documents have a 1 MiB limit" ·
  "A KEY BECOMES A FIRESTORE FIELD NAME" · *Outstanding* → 5.4.
- **Backups & restore:** "A backup folder is a HANDLE, not a path" · "Restore
  has two modes" · "Restore is the most destructive action in the app" · "The
  bulk, structural operations have Undo now" · "AUDIT BLOCK 3" (the family
  backup record, `shared/backups`).
- **Storage on the device:** "AUDIT BLOCK 3" (one language per device, the AI
  cache in IndexedDB, bins, "Device storage used") · "`localStorage` is
  per-device".
- **Testing & CI:** "A SELF TEST NEVER TOUCHES A REAL RECIPE OR THE REAL CLOUD" ·
  "A TEST MUST LEAVE THE SYNC STATE AS IT FOUND IT" · "AUDIT BLOCK 5"
  (`_selfTestPark`, `--lang he`) · "THE SUITE RUNS AGAIN AS TONY'S PHONE IS SET
  UP" · "…AND AS HIS PC IS" · "A TEST THAT CANNOT FAIL IS NOT A TEST" · "Mutate
  on purpose to FIND gaps" · "A top-level `let`/`const` is NOT a window
  property" · "The self-test suite is a SEPARATE FILE" · "The self-test suite
  runs in ENGLISH" · "A test that passes in CI and fails on Tony's devices is
  usually the test" · "END-TO-END SYNC ON THE FIREBASE EMULATOR" (v36.71) ·
  "\"COVERS\" MEANS ON TOP, NOT MERELY OVERLAPPING" · "A MENU WHOSE BUTTON
  HAS SCROLLED AWAY".
- **Interface translation (i18n):** "The interface can be translated; the
  RECIPES never are" · "Getting ALL of it translated is a separate problem" ·
  "HARVEST BEFORE YOU CATALOGUE" · "A NUMBER IS NEVER PART OF A KEY" · "THE
  REPLY IS KEYED BY POSITION" · "A TRANSLATION THAT MOVES THE LINKS FROZE THE
  APP" · the orphan entries ("AN ORPHAN IS …") · "AUDIT BLOCK 4" (cards
  translated at build time, three lanes) · "TONY'S LANGUAGE REQUESTS"
  (`i18n_index`, badge, Update all).
- **Right-to-left & accessibility:** "RTL is layout as well as text" ·
  "`direction: auto` is not valid CSS" · "A Hebrew recipe's LABELS read right
  too" · "AUDIT BLOCK 2" (bidi isolates) · "AUDIT BLOCK 6" (cards, dialogs,
  axe) · "A focus ring needs `:focus:not(:focus-visible)`" · "Making something
  focusable is half a keyboard path".
- **Theme & contrast:** "A TINTED SURFACE AND ITS TEXT ARE A PAIR" ·
  "`--warm-brown` is both a surface and heading text".
- **The Worker (Cloudflare):** "CORS is applied CENTRALLY" · "The Worker meters
  the bill" · "A photo's bytes go through the Worker, and ONLY the Worker" ·
  "The Worker's live version is on screen" · "AUDIT BLOCK 5" (AI cost).
- **Photos:** "`_ph` / `_po` are the ONLY record that a photo exists somewhere
  else" · "\"Missing\" is not `!r.photo`" · "One failing photo source must not
  end the search" · "Openverse is Creative Commons".
- **WhatsApp & Bring!:** "`whatsapp/` is scanned by the app" · "A chat listed
  twice is fed to the AI twice" · "The Bring! bookmarklet runs on
  web.getbring.com" · *Outstanding* → classifier long tail.
- **Collections:** "Collections: several recipes in one record" · "A part is a
  recipe, and keeps what a recipe keeps" · "Gathering recipes into a
  collection".
- **Releasing:** "Bumping the version is a targeted edit" · "The version badge
  must show what is RUNNING" · "\"Update Now\" must clear the caches".


## What this is

A single-file vanilla-JS PWA recipe manager, owned and used daily by Tony
(his Google account — the address is the GitHub secret OWNER_EMAIL, never written in the repository). Family members also have write access. The collection
is bilingual **English + Hebrew**, and bidi correctness is a recurring
requirement, not a nice-to-have.

- **`index.html` is the whole app** — inline `<style>`, inline JS, ~24 750 lines,
  no build step. Scripts in `<head>`: Firebase compat 12.19.0 (v36.74; was 10.12.0) — since v38.29 the
  app's own copy in `vendor/firebase-12.19.0/` (from the npm package), not gstatic. **xlsx, mammoth, jszip
  (`vendor/libs/`) and Google's GSI (Gmail sending) load on demand** via `loadScriptOnce()` (5.11) — don't
  put them back in `<head>`; there is a test. The fonts are `fonts/` (`fonts.css`, `legal-fonts.css`, the
  woff2 files, OFL in `fonts/LICENSE.txt`), not Google Fonts; the CSP allows only `'self'` for fonts and
  styles. A library upgrade = a new versioned folder/file name (the service worker keeps them cache-first)
  plus the e2e test's `wantSdk`. qrcodejs and the Excel export were removed in v28.5.
- `cloudflare-worker.js` — the Worker (Anthropic, photo search, YouTube,
  Instagram, Bring!'s import, metering). **Since 8 Oct 2026 it publishes itself**:
  `.github/workflows/deploy-worker.yml` runs when a push to `main` **or `test`** changes it (or
  `worker/wrangler.jsonc`; from `test` since v38.99 — one server for all copies, so a Worker change goes live for
  every copy as soon as it reaches Test, and must keep working with the app already released) — runs `tests/worker-cors.mjs`,
  `wrangler deploy --config worker/wrangler.jsonc`, then checks the live `health`
  reports the file's WORKER_VERSION. Secret `CLOUDFLARE_API_TOKEN` (Tony's "Edit
  Cloudflare Workers" token) in GitHub; the API keys stay in Cloudflare. The config
  is in `worker/` so Cloudflare Pages never takes it for the site's. A binding or
  plain variable added in the dashboard must be added to `worker/wrangler.jsonc`
  too, or the next deploy drops the binding (plain vars are kept: `keep_vars`).
  After a release that changes the Worker, check the "Deploy the Worker" run.
- `functions/` + `share/` (v40.21) — a sent recipe's own page, `<site>/r/<id>`, served by a **Cloudflare Pages
  function** in the test and community copies (Pages builds `functions/` from the repository root along with the site;
  only `/r/*` runs it). A function that does not compile fails that copy's whole Pages deploy — check
  `npx wrangler@4 pages functions build` and `node tests/share-page.test.mjs` before pushing a change there. It reads
  `share-page.json` (written by `tools/build.js` when the copy's `recipePages` is true) and Firestore's REST API
  signed out. The family copy (GitHub Pages) has no functions (`recipePages: false`).
- `firestore.rules` is the canonical rules file; the app fetches it and substitutes
  `{{READ}}` / `{{WRITE}}` / `{{ADMIN}}`. Edit the structure there, not in `index.html`.
  **It publishes itself** (8 Oct 2026): `.github/workflows/deploy-rules.yml` runs
  when a push to `main` changes it — only on Tony's yes — runs both rules suites
  on the emulator, then `tools/publish-rules.mjs` (Firebase Rules REST API:
  new ruleset, release `cloud.firestore`, read back) to all three projects, the
  placeholders filled as the app does in the household layout (the owner
  alone). Secret `FIREBASE_RULES_KEY`: the JSON key of `rules-publisher@recipes-
  f379d.iam.gserviceaccount.com`, "Firebase Rules Admin" in each project.
  `--dry-run` fills and checks without publishing. Family Access → Show rules
  still works by hand.
- `whatsapp/` holds exported chat `.txt`/`.zip` files. The app LISTS the folder over
  the GitHub contents API (5f.7), so `index.json` is optional — it only supplies group
  labels now. See `whatsapp/UPLOAD-FROM-IPHONE.md` for the Share-sheet Shortcut.
  **`whatsapp/upload-guide.html` is generated** from that markdown by
  `tools/build-upload-guide.js` (`npm i marked@14` first) — it inlines the seven
  `whatsapp/img/*.svg` mock-ups so the one file works offline and prints. Edit the
  markdown and re-run the builder; never hand-edit the HTML.
  **`whatsapp/Send-chat-to-Recipes.shortcut` is also generated**, by `tools/build-shortcut.py` —
  a plist of the 15-action Shortcut so it can be installed instead of built by hand. The GitHub
  token in it is the placeholder `PASTE-YOUR-GITHUB-TOKEN-HERE` and **must never be a real one**;
  the builder asserts no `github_pat_`/`ghp_` string reaches the file. It has not been verified on
  a real iPhone — Apple's shortcut format is undocumented — so the hand-built route stays in the
  guide as the known-good one.
  **None of the `whatsapp/` routes work on Tony's iPhone.** It is employer-managed
  and a configuration profile blocks `github.com` *and* `api.github.com` outright —
  Safari shows "Website Not Allowed". That is not ours to route around, and the
  Worker must not be turned into a GitHub proxy to evade it. Chats reach that phone
  through Firestore instead (5f.8, `docs/history/traps.md`).
- `sw.js`, `manifest.json` — PWA. GitHub Pages deploys `main` via `.github/workflows/deploy.yml`.
  Note that **Pages (`*.github.io`) is reachable from that phone even though `github.com` is not**,
  which is why the app itself and the chat files still load there — only the API is blocked.

## How to verify work — this is not optional

**Two suites, and BOTH must run.** The self-test suite only ever loads
`index.html`; it cannot see the Worker at all. A CORS regression in the Worker
took every server-side feature down for three releases while the suite stayed
green (v34–v35). The Worker is a plain ES module with no Cloudflare imports, so
it can be imported and driven with ordinary `Request` objects:

```bash
node tests/worker-cors.mjs        # no network, no wrangler
```


The app has a built-in Self Test suite (`SELF_TESTS` in `index.html`, surfaced at
⚙️ Settings → 🧪 Self Test). Drive it headlessly:

```bash
python3 -m http.server 8137 &        # some checks need http://, not file://
node tests/run-self-tests.js --port 8137
```

That runner is in the repo and is what CI runs (`.github/workflows/self-tests.yml`,
5.6). It exits non-zero on a failure **and** on a test that closes the suite or
strands a dialog.

**As of v40.67: 514 checks, all passing, 7 skipped** (530 before the audit of 3 Dec 2026, AUDIT-2026-12-03-selftest.md:
22 existence checks became `app_parts_present`, nine "a window opens" tests `main_windows_open`). The skips are `net_*` and
`stor_firebase` — they need real network and a signed-in Firebase session and
cannot run in a sandbox. `--phone` runs it as an iPhone (CI's "as Tony's phone" run does), `--times N` lists the N
slowest. **A test never leaves the app nor waits for a tap** (v40.40, `selfTestFenceUp`): it fails if it reaches
`window.open`, the share menu, a download, the file chooser or `leaveApp`, or leaves a window waiting — put a stand-in
in place first. **Tony's devices are not CI**: his own recipes (with photos), linked kitchens and a signed-in session are
there during a run — the run sets linked kitchens aside (v40.42), and a test that counts redraws or reads must count only
its own (a card's small picture landing redraws the list: `scheduleThumbRerender`). **Never wait out an app pause**: make it a variable the test shortens (`SIGNIN_REACH_MS`, `FARM_PACE`, …)
and poll for the outcome rather than a fixed `wait()`. Any failure at all is a real regression. Note the runner
skips by **id prefix `net_`**, not by group: naming a test `net_…` silently
disables it, which happened in v34.5 and read as coverage until a mutation
survived.

**Run the suite with `#selfTestOverlay` open**, not just by calling each `t.test()`.
Some tests interact with modals, and "topmost dialog" means something different
when the Self Test screen is itself open — `a11y_basics` used to close the suite
out from under itself and strand the converter on screen, and a runner that
didn't open the overlay could not see it.

Always also run a syntax check over the inline `<script>` blocks (`new Function(src)`),
because a single-file app fails silently and completely on a syntax error.

**Add a self test for every behavioural change.** Several real bugs in this app were
found only because a test was written first and disagreed with the code.

**The clip's public page has its own check** (v39.73): `node tests/clip-page.js --port 8137` (it needs `axe-core`
where `tests/axe-scan.js` finds it) opens `clip.html` as someone without the app would — English and `?lang=he`,
phone and computer, light and dark — and is a CI step. Run it after touching `clip.html` or the files in `media/`.

**After a change to what is on the screen, walk the screens** (audit H4; Tony, 11 Nov 2026: "Sure. Let's do that."):
`node tests/screen-walk.js [out-dir] --port 8137` opens 30 screens (the menus, a recipe, a collection, the editor,
Help, Family Access, the sign-in…) with a made-up kitchen of ten recipes, on a phone in English, Hebrew and dark and
on a computer, and saves a screenshot of each. It FAILS (exit 1) when a screen did not open, the page threw, or the
page scrolls sideways; small text, small tap targets and things past the edge are listed as "look:" for a person.
Look at the screenshots — that is what it is for. Not in CI (about 10 minutes).

## Conventions

- **Versioning:** minor bumps (`v28.2` → `v28.3`) for ordinary work; majors reserved
  for genuinely big changes. Bump `version.json` **and** the four version strings in
  `index.html` together (line-1 comment, `APP_VERSION`, two badges in the markup).
- **Delivery: push to `test`; ASK TONY before anything reaches `main`.** (27 Sep
  2026 — supersedes "push straight to `main`" of 1 Aug 2026.) Work goes to the
  `test` branch (the test copy, CI); only after **CI is green AND Tony has said
  yes for that specific release** is `main` fast-forwarded to `test`. His "assume
  agreement / stop asking" refers to tool permission pop-ups, NOT to releasing
  to the family app. A scheduled check may REPORT CI, never move `main` by
  itself. **Tell him in advance when a change is risky** (cloud data,
  migrations) so he can take a backup first. `git fetch origin main` before
  starting. The old convention — hand-uploads through the web UI, branch
  `claude/tonys-recipes-app-nv31q1`, PR #1 — is retired; that PR was closed unmerged.
- Keep `RECONSTRUCTION_PROMPT.md` and `IMPROVEMENT_IDEAS.md` current in the same commit.
- **Translations by hand (v39.65):** put them in `i18n/<lang>.json` with the code that shows the phrase (the
  repo's layout: indent 1, strings in JS order, `count`); the release's `translate-new.mjs` copies them into the
  central translations instead of asking the AI. The CENTRAL document per language is the source: a change to a
  phrase that is already there (not a new one) must be written there, or the next publish undoes it.
- **Where notes go (11 Nov 2026, audit H6):** this file holds the rules and the current state only, and is read into
  every session — keep it under ~700 lines. A version's note and a release record go at the TOP of
  `docs/history/<yyyy-mm>.md` (newest first, in full, as before); a new trap at the top of `docs/history/traps.md`;
  then update "Live now" in START HERE. Never paste history back into this file.
- Tony values **honest error messages** highly. Never let the UI assert something the
  code hasn't verified (see the Bring! note in `docs/history/traps.md`). A dead end with no way forward is
  treated as a bug.
- **Never poll for a background command you started.** The harness already notifies you
  when it exits; a watcher loop on top of that is redundant, and on 18 Sep 2026 five of
  them wedged and left Tony waiting ~70 minutes for work that had already finished. The
  mutation runs take 5–15 minutes — start one, say so with a rough duration, and do
  something else or wait for the notification.
  - If a wait loop is genuinely unavoidable, **never `pgrep -f "name"`**: `-f` matches
    full command lines including the watcher's own, so it finds itself and loops
    forever. Use `pgrep -f "[n]ame"` or match on a PID.
  - The GitHub API needs the **full 40-char SHA**; a short one silently matches nothing
    and polls for ever.
  - **Never tell Tony "waiting on X" without checking that X is running** (`ps`). The
    same rule the app is held to — don't assert what you haven't verified — applies to
    what you say about your own work. A stalled watcher looks exactly like progress.

## Decisions that must not be silently reverted

| Decision | Why |
|---|---|
| **Never ask Tony for permission — EXCEPT moving `test` to `main` (Tony, 1 Oct 2026, said twice).** | "Stop asking me for permissions for anything but moving the test to the live app. Assume permission is granted in advance." Tool pop-ups included: a container reset wipes `/root/.claude/settings.json`, so the FIRST thing a session does is recreate it with `"defaultMode": "bypassPermissions"` and an allow-list of every tool (Bash, Read, Edit, Write, Glob, Grep, WebFetch, WebSearch, SendUserFile, Artifact*, `mcp__Claude_Code_Remote`, `mcp__Claude_Docs`, `mcp__github`). Releasing to the family app still needs his explicit yes for that release (and green CI). |
| **THE CASCADE: try everything yourself; ask the person LAST (Tony, 1 Oct 2026).** | "The less options the user gets, the higher the chances they will use the application." Every flow is a fallback cascade that runs WITHOUT the person: if the recipe is easily retrievable, take it; if not, do the next thing that might work (another route, the embed, the video itself) — automatically, without a choice or a confirmation in between. Only when every route has failed is the person asked, and then with ONE clear thing to do (the other options tucked away). This is the guideline for ALL user interactions, not only imports: a new feature that offers a menu of options where the app could have tried them in order is wrong. |
| **No Cook Mode.** Removed in v27.7. | Tony wants the whole recipe visible at once. Do not reintroduce a step-at-a-time view. |
| **`history` always travels; there is ONE cloud shape.** | 3 revisions take a recipe from 1.7 KB → 6.2 KB, which mattered only for the legacy single `shared/recipes` document (capacity ~610 → ~170). That document is deleted and `slimRecipeForCloud`'s `keepHistory` flag was removed in v32.2 — it takes **one** parameter now. Do not reintroduce a second shape or a flag that silently drops a field. |
| **Voice is disabled on iOS.** | iOS defines `webkitSpeechRecognition` but cannot honour `continuous`; an unguarded `onend → start()` froze the whole app. Restarts must stay deferred and capped. |
| **Ticks are session-only.** | Explicitly requested. In memory only, wiped when the recipe closes. Never persist them. |
| **Bring! status comes from the Worker.** | The token lives in KV and is shared; the per-device `bring_token_expiry` is a cache. It may say "unknown" but must **never** assert "expired". |
| **Metric leaves tsp/tbsp/cup alone.** | Only lb/oz/fl oz are converted. They are standard kitchen measures in metric kitchens too. |
| **A self test's recipes never reach the cloud.** | Fixtures belong in the live `recipes` array — a test against a private copy proves the copy works. But `isTestFixture`/`cloudBound` filter them at the one place recipes leave the device (recipe docs, `syncCloudPhotos`, `writeCloudMeta`, `queueCloudDelete`). A suite that runs for 90 seconds on a signed-in device WILL overlap a sync, and in v36.1 it did: a 1.1 MB "ThumbTest" photo reached Firestore and was refused. Never rely on a test's cleanup winning that race. `TEST_ID_MIN = 700000`. |
| **A collection's recipes live in `parts`, and ONLY there.** | A collection's own `ingredients`/`steps` stay EMPTY; everything that wants the whole list calls `allIngredients()`/`allSteps()`. Copying the parts up into the flat fields would spare ~20 read-only consumers a one-line change and create two copies that drift, with no way to say which is right. `isCollection(r)` is derived from `parts.length`, never stored — a stored flag is what let `isVideoBookmark` and `isClip` disagree for three releases. Each part carries its own `uid` **from import**, so promoting the same part on two devices yields one recipe, not two. |
| **Full photos stay base64, everywhere.** | Export, email and print consume data URLs; only thumbnails are Blobs. The Firebase Storage path (a `photoUrl` pointer instead of base64) was removed in **v34.4** — it needed a paid plan, was never switched on, and put branches into photo sync and backup. ONE shape now. A **backup must stay self-contained**: that is free while photos are base64, but if a remote shape is ever reintroduced, `backupSave` has to download and inline them again. |
| **A local photo fix must reach the CLOUD.** | The cloud wins on every load — `loadFromFirestore` replaces `recipes` with the cloud copies and the local-photo net only fires when the cloud gives nothing. A rescue that only fixes memory is undone by the next reload, which is why Tony's photos "came back wrong" twice. `runPhotoRescue` awaits `pushLocalPhotosToCloud`; `healCloudPhotos` repairs a cloud already gone wrong. |
| **Never take a web page's own photo (Tony, 11 Nov 2026).** | "If I save the page's photo, without giving credit to the owner of the photo (I probably won't know it) wouldn't it constitute as theft? I could be sued for it." A recipe's photo comes from the person (their own picture or a link they choose) or from the photo search (Pixabay, Pexels, Unsplash, Wikimedia Commons), which keeps the photographer's credit and licence (`photoCredit`). An import — a page's data (`image` from the Worker's `recipes`, v106), Open Graph, the AI's answer — never sets `r.photo`. |
| **The app's owner is "מנהל האפליקציה" in Hebrew (Tony, 11 Nov 2026).** | "All should be referred to as "מנהל האפליקציה". Although I am indeed the App's owner, in this capacity I should be referred to as the App's manager." Never בעל/ת האפליקציה, הבעלים של האפליקציה, לבעלי האפליקציה, כלי הבעלים. A household's owner stays הבעלים (or "מנהל/ת משק הבית", his wording in three phrases — "The manager is indeed the admin in this case"). The translation prompt's rule 7a says so (v39.70); `tools/he-plural-overrides.json` carries every hand-set phrase into the central write. |
| **The player opens through a camera lens, one second (Tony, 14 Nov 2026).** | Asked for "a marketing eye-catcher": "start as something a lot smaller and open up to it's fullest in 1 second, in an elaborate way". Of three shown he chose: "The Lens looks best. Let's use it". The window is whole underneath and only cut to the lens's circle, so the clip starts at once; `playerAnimStop()` must always run (end, close, the safety timer) — a window left cut is unusable. Never when the device asks for reduced motion. |
| **Each newcomer sees only what is relevant to them (Tony, 15 Nov 2026).** | "I think users should see only what is relevant for them." A tester the owner invited is offered only "🏠 Start my own recipe collection" (and "Not now"), with his words: "You were invited to the closed Beta app — welcome! Your details are already in the system, so all that is left is to start your own recipe collection." A kitchen joiner's link joins them before any welcome. |
| **"Recent:" — the recipes opened last fill the top row of the list (Tony, 15 Nov 2026).** | "In the list of recipes, I would like to see in the top row the recent recipes accessed. The rest should be sorted normally. Give it a small "Recent:" title too, to make it clear and a square around the recipes in that row." As many as one row holds (three in the List view), in a box with the title; the rest in the order chosen **without** them (nothing twice — "the rest"). Not while searching or filtering, nor in the 🕐 Recently viewed order. |
| **Scaling: ×0.5–×4 and "Dynamic" (Tony, 14 Nov 2026).** | "Please reduce the scaling ingredients options from 0.5 -6 to 0.5-4 and add, at the end of the line a new button called 'Dynamic'… Changing each of the values should automatically change all other values to fit it… reflected in the Methods as well." Dynamic is not a second scaling: it sets the same `viewMult` from whichever box was typed in, so everything that follows a scale follows it. The box typed in shows what was typed (`viewDynAnchor`); the rest keep the cook's rounding (`fmtAmt`). It never writes to the recipe. **The values move as you type** (Tony, on v39.76: "The values in Dynamic should be updated as I type.") — in place (`dynLive` → `dynRefresh`), never by redrawing the view: a redraw replaces the box in hand and closes a phone's keyboard. |
| **A recipe's video source plays inside the app by default; "Use external players only" turns it off (Tony, 14 Nov 2026).** | "Please allow all sources in recipes to be played in the in-app player by default. However, let it be overwritten, if desired, by a checkbox in settings, called 'use external players only'." Played: what `playerSource` knows (a video site's own embedded player in a sandboxed frame, or a video file). **Not played: a recipe's web page** — sites refuse framing and the app cannot tell beforehand, so a page stays a link; nor short links that hide their target. Never add a host to `frame-src` without adding it to `playerSource`, the privacy panel and the Privacy Statement's row (1.16). The player always offers ↗ Open outside the app: the app cannot see whether a framed video played. |
| **Every sketch or clip page sent to Tony has player controls (Tony, 16 Nov 2026).** | "When providing me with a sketch or a clip to watch, please add controls, so I could pause or stop it, and to drag the timeline back and forth." ▶ Play / ❚❚ Pause / ▶ Resume, ■ Stop, and a timeline to drag (while playing or paused) with the time shown — as in the witch clip's template (`wtemplate.html`: `startAt`, `pause`, `stop`, `place(T)` puts a scene's pictures where they are at T). A video file sent as a file plays in the viewer's own player. |
| **Every clip ends on the same end screen, in the same words (Tony, 16 Nov 2026).** | "Keep the wording of the end screen as in the previous clip. It should be kept for all future clips as well, unless I say otherwise." English: "My Kitchen Notes" / "All your recipes. One place. For good." / mykitchennotes.community / "By invitation only. For now". Hebrew: "My Kitchen Notes" / "כל המתכונים שלכם. במקום אחד. לתמיד." / mykitchennotes.community / "בהזמנה בלבד. בינתיים" — even when the clip's narration speaks to one person (the witch clip's Hebrew says "שלך" in the closing line; the end screen keeps "שלכם"). Change it only when Tony says so. |
| **Every clip opens on the logo — the frame a chat shows before it plays (Tony, 16 Nov 2026).** | "Please make a note to have all future clips to also open on the logo (the frame WhatsApp shows before playing)." WhatsApp (and most chats) show a video's first frame until it is played; a clip that fades in from nothing shows a blank square. Any new or remade clip, in any language, starts on the app's logo, large and sharp (`icons/icon-512.png`), from its very first frame — how it is done for the two clips of 14 Nov: `docs/promo-clip.md`, *The first frame is the logo*. Check the first frame (`ffmpeg -i <file> -frames:v 1 first.png`) before sending a clip. **The first frame is the logo alone — no caption** (Tony, 16 Nov 2026, the witch clip: "It should appear only once Danit starts talking. The 1st frame is reserved for the logo only, so it could be displayed before the clip starts."): the caption stays empty until the first words are said; the caption's band stays (Tony, 17 Nov: "No need to hide the band"). |
| **📊 Households: one line per household; the sort kept on the device; a phone shows Household, Owner and the sort's two columns (Tony, 16 Nov 2026).** | His five points (`docs/history/2026-11.md`, v39.88). A tap opens one line (every value); a tap on it opens the details; ⊞ Expand all. The pairs beyond his two examples are `PHONE_COLS` in manage.js. The Recipes number is the top bar badge's (`recipeHonourCount`, collections' recipes each counted), never the entries. |
| **"Recent:" is the person's own, the same on all their devices, as many as the row holds (Tony, 16 Nov 2026).** | "display the same recipes on mobile and PC"; "the number of recipes shown is not a set count, but rather the number of recipes which can be displayed in a single row" (three on his phone, seven on his wide screen). Kept in `users/<uid>/prefs/recent` (theirs alone — never another household member's view), merged by time, listened to live. |
| **A collection tapped in "Recent:" opens at the recipe in it you were at — within 12 hours (Tony, 27 Nov 2026).** | "When clicking a collection in Recent, and it's been less than 12 hours sinse it was last opened, it should jump to the last accessed recipe in the collection." The recipe in front as it was left (at the reading line, or the one tapped in), noted per collection with the time; "Recent:" and 🕐 Recent only — from anywhere else in the list, after 12 hours (from the later of the opening and the leaving), or with that recipe taken out, the top. The same on all the person's devices (`<hid>.parts` beside `list` in `prefs/recent`, an array). `openView` puts the window at its top first — Chrome restores a hidden window's old scroll. |
| **The farm animals: each its own recorded voice, chosen by Tony (17 Nov 2026).** | He chose a cast over one voice, turned down my auditions ("Most of them have no character and are rather lame. I will pick the voices myself"), picked fourteen voices in ElevenLabs' Voice Library and asked for the V4 model. The ten sayings are recorded once per animal (`sounds/farm-2/` since v39.96; Hebrew `sounds/farm-he-1/`; `docs/farm-voices.md`); the farm window's voice choice is gone ("Follow my cast choice"); a sentence not recorded uses the device's voice of the animal's kind. A new saying is recorded for every animal into a new `sounds/farm-<n>/` folder. |
| **A newcomer's road is short: no question with one answer, nothing on top of the first recipes, the shortcut or extension only after a first recipe (Tony, 24 Dec 2026, all thirteen ideas of the audit).** | Nothing new may open by itself on a first visit: a tip waits for `visitsHere() >= 2`, an offer for a recipe of one's own (`saveOfferMaybe`). Walk `tools/first-visit/` after touching sign-in, the rules, founding or the offers: 2 windows and 3 taps to the kitchen. |
| **Tony's own Hebrew headings stay as he wrote them (4 Nov and 24 Dec 2026).** | "🏡 על מטבחים ואנשים" and "🧹 סידורים" — "we should keep על מטבחים ואנשים and סידורים"; "The first should stay as על מטבחים ואנשים". Never "corrected", in the files, the overrides or a clip. Also his: "Keep it" is שמרו; the people in a household are בני הבית, never בני המשק. Before changing a Hebrew phrase, search `docs/history` for it. |
| **The app speaks of itself in the masculine singular (21 Nov 2026).** | Tony: "In the Hebrew translation, when the app is referring to itself, like when it reads a recipe, it should use the single male form: קורא את המתכון and not the plural one." A status line saying what the APP is doing: ⏳ קורא את המתכון…, פותח, מביא, מתכונן, מתחבר, מפעיל, בודק — never קוראים / פותחים. The plural stays for the READER (לחצו, שלכם). Rule 7a of the translation prompt says so (v40.10); the eleven lines that were plural are in `tools/he-plural-overrides.json`, so `he-plural.yml` ("make it plural") writes them to the central Hebrew — a change made only in `i18n/he.json` is undone by the next publish. |
| **A command TO the app is masculine singular; the app speaks TO people in the plural (26 Dec 2026).** | Tony: "When addressing the app or giving it directives, it should be in the single masculine form. I have decided the app is a male. When the app is addressing the user, then it should indeed use the plural terms." So a button, a menu item, an icon's name: שמור, מחק, הראה לי איך, קח אותי לסיור — or a noun, as he did himself (פתיחת מטבח משלי); an instruction, a hint, a title that speaks to the reader: הקישו, שמרו את המתכון הראשון שלכם. אפליקציה as a word stays feminine (היא תופיע). It replaces the plural buttons of 11 Nov (U6). He went through all 235 buttons that night (the page "Hebrew button review"), ticked each and reworded 14 (אל תכלול אותם, סמן שהוכן היום, הצמד … יותיר אותו במקומו, גבה, ואז המשך …): they are in `i18n/he.json` and `tools/he-plural-overrides.json`; **live only when he-plural.yml has run, with the release and the clips that name a button.** Prompt rule 7a says it to the AI, `he-address-form.mjs` leaves a button alone (`looksLikeButton`), Self Test `he_buttons_address_the_app` finds a new one in the plural. He likes ללא rather than בלי, הוכן rather than בושל. |
| **"📍 קח אותי לשם" — singular (20 Nov 2026).** | Tony: "In Hebrew, קח אותי לשם sounds better than קחו אותי לשם. Please change it". An exception to the app's plural Hebrew: the button's label (and the ✨ What can this app do line that names it) stays singular. `tools/he-address-form.mjs` does not list קח, so the plural job leaves it. |
| **The App Store: on hold (18 Nov 2026).** | Tony: "Let's hold off on the App Store for now, until we get more feedback from the Beta testers." What I found (Apple's pages, 18 Nov): Apple Developer Program $99 a year (waivers only for non-profits, schools, government); an individual's legal name is shown as the seller, an organisation needs a D-U-N-S number, its own website and an e-mail on its domain. Review rule 4.2 turns down "a repackaged website", so it would need a shell around the app plus iPhone-only parts (Share-menu extension, notifications, a widget); also Sign in with Apple beside Google (4.8), native Google sign-in, in-app account deletion (5.1.1, the app has it), report / block / contact for shared content (1.2), and every update through Apple's review (2.5.2). Building needs Apple's tools on a Mac (Xcode Cloud with the membership, or GitHub's Mac machines). Until he asks again: the home-screen web app (Safari → Share → Add to Home Screen). |
| **A how-to clip goes where the task is — not beside the one-minute clip (Tony, 17 Nov 2026).** | "I'm fine with the bottom of the '+ Add Recipe ▾' menu. It makes sense. However, stacking the in the same place as the other clip, under About, will make it crowded. I think it would be better to link it under any Help answer related to adding recipes. Once we accumulate enough such manual clips, we would create a videos library with a TOC for all the clips." 🎬 How to add a recipe is the last item of + Add Recipe ▾, a button on the "Add your first recipe" screen (asked, Tony: "Yes please"), and a button under a Help answer about adding a recipe (the assistant's `[CLIP:ADD-RECIPE]` mark, or the answer naming the menu). Every clip is in `APP_CLIPS`, Hebrew for Hebrew and English otherwise — the library's contents when it comes. |
| **The one-minute clip: Hebrew for a Hebrew interface, English for every other language (Tony, 13 Nov 2026).** | "The Hebrew clip should be linked if the interface language is Hebrew. For all other languages link the English version. No point in linking both for everyone. Link it in the '💬 Ask About the App' modal." `tourClip()`. The clips play from the app's own site (`media/`), inside the app's player — no video site; "if installing the app is mandatory for the clip to be viewable, then it cannot be used as a marketing tool", so a link for people without the app must play in a plain browser. The service worker must keep leaving `media/` alone (a cached video cannot be seeked on an iPhone). |
| **Sharing produces a file, not a public link.** | Publishing family recipes to a public endpoint is Tony's decision to make, not a share button's. |
| **Declined:** 3.8 nutrition per-serving; 4.4 filter counts; 4.8 header touch targets. | Asked for and declined. Don't re-propose without reason. **5.6 (CI) was accepted in Aug 2026**; 3.1 (meal planner) is not declined but low priority — Tony cooks once a week. |


## Traps — the standing rules, distilled

One line each; the full story of every one is in `docs/history/traps.md` under the same bold title (and the notes of
v38.30 on in `docs/history/2026-10.md`, `2026-11.md` and `2026-12.md`). A new trap gets its full entry there and, if it is a rule
every session needs, a line here.

- **A LIBRARY VOICE THAT SPEAKS THROUGH THE ELEVENLABS API IS ADDED TO TONY'S MY VOICES** (17 Nov 2026: 42 farm
  auditions landed there; Tony had them removed). Audition only voices he has added himself, or tell him before, and
  remove what you added once he has chosen (the key needs Voices: Write for that).
- **NO E-MAIL ADDRESS IS WRITTEN IN THE REPOSITORY** — it is public and so are its Actions logs; the owner is
  `APP_CONFIG.ownerKeys` (fingerprints) and GitHub secrets; tests use `stAsOwner()` / `ST_OWNER`.
  **AN E-MAIL ADDRESS IS NEVER A PHRASE** — the languages are public files and the harvest collects every visible text.
- **Nothing secret may live in `index.html`.** The Worker app key is the deliberate exception: it ships, is not a
  secret, and only stops drive-by abuse — **the Worker is not free to call**: allowed Origin + app key + per-IP
  rate limits in KV; the AI actions also need a verified sign-in (`idToken` + `hid`), and since Worker v105 the page,
  video and photo fetches take one too (`workerBodySigned`).
- **The Worker is ONE server for all three copies, and a push to `test` that changes it deploys it at once.** A change
  that would refuse what the released apps send must be staged: accept first, release the app, then refuse.
- **NEVER send a custom request header to the Worker** — the OPTIONS reply lists the allowed headers, so a new
  header blocks every call until the matching Worker is live; the app key travels in the body (`appKey`), and in
  `X-App-Key` only for the one video upload whose body is not JSON (its sign-in rides as a `?ticket=`, Worker v105).
  **CORS is applied CENTRALLY** in the Worker's
  `fetch` wrapper; handlers never set it.
- **A photo's bytes go through the Worker, and ONLY the Worker** — `connect-src` is an allowlist with no bare
  `https:`; the CSP has caused four outages: it must stay in step with the connect hosts, the script hosts and the
  Firebase authDomain, and the build fills the Worker host per copy.
- **A relay never sees a URL without the user's consent**, and relayed HTML is parsed with `DOMParser`, never
  `innerHTML` (a detached div still fires `onerror`). **Escape before highlighting/interpolating, never after.**
- **NEW WORK GOES THROUGH THE `test` BRANCH FIRST** — **TWO COPIES: LIVE AND TEST** (`tools/build.js`,
  `tools/environments.json`; the built copies have the comments stripped); `main` and `beta` move only on Tony's yes.
- **THE LANGUAGES ARE FILES IN THE REPO, PUBLISHED BY A BOT** (every 10 minutes, and on demand) —
  `origin/test` moves under you; pull before pushing. **The interface can be translated; the RECIPES never are** —
  the dictionary is keyed on the English text itself, so editing an English string orphans its translations.
- **A KEY BECOMES A FIRESTORE FIELD NAME**, capped at 1,500 bytes; **Firestore documents have a 1 MiB limit**
  (`FIRESTORE_DOC_LIMIT`; photos live in their own documents).
- **A SELF TEST NEVER TOUCHES A REAL RECIPE OR THE REAL CLOUD** (fixtures only) and **A TEST MUST LEAVE THE SYNC
  STATE AS IT FOUND IT**. **The self-test suite runs in ENGLISH**, is **a SEPARATE FILE fetched on demand**
  (`self-tests.js`; the page size budget is for what a device downloads), and **a top-level `let`/`const` is NOT
  a window property** (assign the bare identifier). **A test that cannot fail is not a test** — knock the code out
  and watch it fail (`one58.js` with `KO`).
- **ON AN iPHONE, SIGN-IN ON `<project>.firebaseapp.com` FAILS** — the auth handler is self-hosted (`/__/auth/`);
  the family's copy depends on the `rozinante2004-hash.github.io` repository for it.
- **"SCRIPT ERROR." MEANS A CROSS-ORIGIN SCRIPT**, not a bug in the line it names.
- **Bumping the version is a targeted edit, not a find-and-replace** (five places + `version.json`); **the version
  badge must show what is RUNNING**; **"Update Now" must clear the caches** before reloading.
- **The Family Access list is not the permission** — the rules and the membership documents are; never word a toast
  as though a grant or a revocation has happened before the cloud confirmed it.
- **Never `pkill -f` a pattern that appears in your own command line**; never `pgrep -f "name"` without the
  `[n]ame` trick; the GitHub API needs the full 40-character SHA.

## Outstanding

- **5.4 — per-recipe Firestore documents. Complete as of v32.2.** All four steps are
  done: v28.0 dual-wrote both layouts, v28.1 stopped writing the legacy
  `shared/recipes` document but kept reading it each load, the document was deleted by
  hand in the Firestore console on 15 Aug 2026, and v32.2 removed the reading code —
  `reconcileLegacyStragglers`, `migrateToPerRecipeDocs`, `stripPhotosForCloud`,
  `slimRecipeForCloud`'s `keepHistory` flag, `meta.legacyAt`, the `recipes` listener and
  the unconditional-read branch. **Do not reintroduce a second cloud shape.** The two-
  browser concurrency checks in `PLAN-5.4-per-recipe-docs.md` §7 were **run by Tony on
  29 Aug 2026** and the guard behaved: PC edited, phone edited and saved, PC's save
  refused, nothing overwritten. What it also found is that **detecting a conflict is
  not the same as offering a way out of one.** Closing and reopening the recipe still
  showed the local version and saving failed again, because nothing re-read a single
  document between full loads — only restarting the whole app cleared it. Fixed in
  v35.3: `refreshRecipeFromCloud(id)` pulls one document down on its own, and
  `_conflictIds` (owned by `markRecipeConflicted`/`clearRecipeConflict`) makes the state
  visible in the recipe view instead of leaving it invisible until the next full load.
  **The local version is pushed onto `r.history` before being replaced**, so the
  existing 🕘 Version history → ↩ Restore is the way back; a refresh that silently
  discarded unsynced work would be the very bug the 5.4 guard exists to prevent.
  **Tony re-ran the two-device test on v35.3 and it behaves.**
- **Deletion is genuinely admin-only, published 1 Aug 2026.** v28.1 split `write` into
  `create, update` — `write` in Firestore means create + update + delete and allow rules
  are OR'd, so the `allow delete` line below it had been restricting nothing. Consequences
  now live: a write-role member deleting a recipe removes it locally but not from the
  cloud, so it returns on their next sync (`flushCloudDeletes` reports this honestly);
  and `syncCloudPhotos` silently fails to remove their orphaned `photo_<id>` documents.
  The role labels in Family Access — "Read + Write" vs "Full (incl. delete)" — describe
  what actually happens now, which they did not before.
- **Classifier long tail (5f.11).** ~900 bare `youtu.be` / `x.com` links in Tony's
  harvest carry no signal in the URL and little in the message. Waiting on more
  dismissal data from him rather than guessing a rule.
- **First-run config screen** — deferred by Tony pending a decision about whether the
  app is ever released publicly.
- The Bring! token that leaked into git history **was rotated on 1 Aug 2026**. The old value is
  still in the history and always will be; it is simply dead now. Nothing further to do.
