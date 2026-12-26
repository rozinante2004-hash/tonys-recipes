# "Live now", as CLAUDE.md told it until 26 December 2026

Moved here whole and unchanged on 26 Dec 2026 (the audit of that day, B11: CLAUDE.md was 120 KB, about 35,000 tokens read into every session).
Releases newest first, what each version brought, the clips' progress, and the audit of 10 Nov 2026 item by item. The day-by-day record is in
`2026-10.md`, `2026-11.md`, `2026-12.md`; nothing here is updated any more. The rules it held are in CLAUDE.md, *Rules these releases left*.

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

