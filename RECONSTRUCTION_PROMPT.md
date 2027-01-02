# Tony's Recipes Collection — Full Reconstruction Prompt

> **Purpose of this file.** This is a Claude‑Code‑optimized specification for rebuilding
> *Tony's Recipes Collection* from scratch if the source is ever lost. Paste the whole file
> into a fresh Claude Code session and instruct: *"Build this application exactly as
> specified."* It is written to be self‑contained: every file, data shape, external service,
> secret placeholder, and UX behaviour is described so the app can be recreated to parity.
>
> **Golden rule for the rebuild:** the app is a **single, self‑contained `index.html`** (~33,000
> lines) plus a handful of supporting files. No framework, no bundler, no npm dependencies in the
> app. The family's copy IS `index.html`, served as committed; a small plain-Node build
> (`tools/build.js`) exists only to make the **test and community copies** from the same file (§1a, §1b).
> Plain ES5‑flavoured vanilla JavaScript (mostly `var`/`function`, some template literals and
> `async/await`), inline `<style>`, and plain `<script>` tags. Since v38.29 the fonts (`fonts/`) and the
> code libraries (`vendor/`) are copies served from the app's own site, not from Google or cdnjs — the
> app asks Google only for sign-in, the database and (on demand) Gmail sending. Keep it that way.

---

- **A self test never writes to the cloud OR to the log's analysis (v36.2–v36.3).**
  `isTestFixture`/`cloudBound` keep fixture recipes off Firestore; `syncLog` stamps `t:1`
  while `_selfTestRunning` and `analyseSyncLog` ignores those, because the suite fails on
  purpose and staged failures are not evidence. `tests/run-self-tests.js` must raise
  `_selfTestRunning` itself — it calls each `t.test()` directly, not `runSelfTests()`.
- **A self test never leaves the app and never waits for a tap (v40.40).** Tony's iPhone (the installed app) stood still
  on the app's own "Ready to send" and then opened WhatsApp's "Send to": on a phone the WhatsApp share takes the phone's
  way (`whatsapp://`, one more tap when the first has run out), and the tests were written on a computer. Around every
  run — `runSelfTests()` AND `tests/run-self-tests.js` — `selfTestFenceUp()`/`selfTestFenceDown()`: `waIsPhone()` and
  `shareMenuHere()` answer no unless a test says otherwise (`_waPhoneForTest`, its own `window.shareMenuHere`), so a
  phone runs what CI runs; `window.open`, `navigator.share`, a download link's click and a file chooser's click are noted
  (`selfTestEscaped`), not done; every way out to another app is `leaveApp(href)` (WhatsApp, Mail, Bring!), which notes
  instead of navigating during a run; a window waiting for a tap (`#askOverlay`) more than `SELF_TEST_TAP_WAIT_MS` (5 s)
  is answered Cancel and named. After each test `selfTestEscapesTake()`: anything noted fails it ("would have left the
  app or waited for a tap — …"). A test that means to open something puts its own stand-in in place first. CI's "as
  Tony's phone is set up" run is `--phone` (an iPhone's screen, touch, user agent, share menu, `navigator.standalone`).
- **A self test does not wait out the app's own pauses (v40.40).** A pause meant for people or servers is a variable a
  test shortens and puts back: `SIGNIN_REACH_MS`, `ID_BADGE_COPIED_MS`, `CLOUD_SAVE_DELAY_MS`, `RECENT_CLOUD_DELAY_MS`,
  `SEARCH_ALSO_PAUSE`, `FARM_PACE`, `KTM_PACE`; the auto-fetch's `PHOTO_NEXT_SOURCE_MS`/`PHOTO_NEXT_RECIPE_MS` are
  shortened by the fence for the whole run. Wait for the thing to happen (a short poll) rather than a fixed time; the
  app's runner waits one frame between tests, not 120 ms. `--times N` lists the slowest.
- **The report says where a run's time went, and the screen stays on (v40.41).** Tony's first iPhone run of v40.40 took
  13½ minutes, 11 of them in one silent stretch. The report's `took:` line gives the whole run and how much of it the
  app was out of view or the phone asleep (the page hidden, or a heartbeat that stopped for 10 s or more — on
  `performance.now()`, since tests move `Date.now()`), and `SLOWEST` lists the ten slowest tests with their own share of
  it. `selfTestKeepAwake(true)` asks for a screen wake lock at the tap on ▶ Execute (before anything waits: a phone allows
  it only then), again when the app is back in front, and gives it back at the end. A test puts back every shared setting
  it touches — the farm's `_farmCentralCfg` was left as a test's "hen only" and the next farm test began from it, and
  only the app's own runner (what a phone uses; CI calls each test directly) showed it. **A run reads nothing from the
  network on a signed-in device** where the app would: `backupLanguages()` takes only the languages the device holds while
  `_selfTestRunning` (the backup test read all eleven from the cloud on Tony's iPhone: 11 minutes at test 286).
- **A run sets the device's linked kitchens aside (v40.42).** Tony's test copy is linked to other kitchens: their cards
  were drawn under the suite's, their photos asked for through a test's stand-in database (`hhRef(hid).collection is not
  a function`, 20 unhandled rejections in his report), and their live listeners could redraw the list mid-test.
  `_selfTestPark` calls `linkLiveStop()`, empties `_household.links` and swaps `_linkCache` for `{}`; `_selfTestUnpark`
  puts both back before `_selfTestSignInBack` restarts the listeners, and redraws the list once the run is over.
  `linkedPhotoLoad` turns a read that throws into a failed read (tried again next time), never an unhandled rejection. A
  test that counts redraws counts only its own: `perf_search_debounce` holds `scheduleThumbRerender` (a card's small
  picture landing redraws the list 120 ms later — on Tony's own recipes with photos, "redrawn 2 times, not once") and names
  where any other redraw came from (the first stack frame outside self-tests.js).
- **No test holds a run for ever, and a run can be stopped (v40.43).** Tony's computer stood still at test 251 with no
  way out ("Without any way to close it or recover ... Had to reload the page"): `legal_corrections` saves through the
  translation editor, whose Save reads the newest shared translation (`i18nEdFresh` → `i18nReadCloud`), and on the
  family copy, signed in, that read went to the real cloud and never came back. `i18nReadCloud` reads nothing through
  the run's guarded connection (`_fbDb.__selfTestGuard`); a test's own database still answers. Both runners give each test
  `selfTestWithin(fn, SELF_TEST_LIMIT_MS = 60000, opts)`: not finished in a minute of the app in front (`activeMs`, and
  `justWoke` so a sleep is counted first) → it fails ("did not finish in 60 s — the run went on without it …; reload the
  app after this run") and the run goes on. During a run Cancel is **⏹ Stop** (`selfTestLockClose`, `selfTestCancelOrStop`,
  `selfTestStop`): the test running is given 3 s more (`_selfTestDeadline`), the rest are "not run", everything is put
  back as after any run, and the report says "stopped: with ⏹ Stop, before test N"; the ✕ still waits for the end.
- **Nothing in a run waits on the cloud (v40.52).** Tony's iPhone, signed in, beta copy: test 374
  (`i18n_sees_unopened_screens`) stood its whole minute — the translations' harvest draws 💾 Backups, whose
  `renderBackupPanel` read the family-backup record (`familyBackupFetch` → `cloudDoc(FAMILY_BACKUP_DOC).get()`), and that
  read never answered. The harvest now draws it with `renderBackupPanel({ harvest: true })` (no cloud read);
  `familyBackupFetch` reads nothing through the run's guarded connection; and the guard itself (`_selfTestNoCloudWrites`)
  times every real `doc.get()` and `collection.get()` out after `SELF_TEST_READ_MS` (10 s, `selfTestReadWithin`), so a
  silent cloud costs a test 10 s and an error, never the minute. The harvest's read of the app's own source
  (`i18nScrapeSource`) waits 20 s at most. A test that ran out of time never ran its `finally`, and the harvest had
  silenced `toast` — after that run 📋 Copy report showed nothing: the runner keeps `SELF_TEST_KEPT` (toast, toastAction,
  askConfirm, askChoice, askPrompt, showServiceError, fetch, aiCall, syncLog, saveData, renderGrid, extractRecipesFromText,
  proxyConsent, _fbUser, _fbDb, _household, _i18nHarvesting) before each test (`selfTestKeep`) and, on a late test
  (`err.selfTestLate`, set by `selfTestWithin`), puts them back (`selfTestPutBack`; the error ends "(put back: …)").
  📋 Copy report's button reads "✅ Copied" for `SELF_TEST_COPIED_MS` (2.5 s) after a copy. Self Test
  `selftest_waits_for_no_cloud`.
  A test of a shared link or text stands in for `newestAppThen` (v40.53): on a phone's network its `version.json` answer
  came after the test had stopped waiting, and the late import opened the real pasted-text window under the next test.

## 1. What the app is

A **personal/family recipe manager** delivered as an installable **PWA**, hosted free on
**GitHub Pages**, with **Firebase** cloud sync, and a **Cloudflare Worker** that proxies all
third‑party APIs so no secret ever ships in the client. It is bilingual‑aware (English +
Hebrew/RTL, with some Russian filenames) and heavily AI‑assisted via Claude.

**Live URL:** `https://rozinante2004-hash.github.io/tonys-recipes/`
**Test copy:** `https://tonys-recipes-test.pages.dev/` (Cloudflare Pages, own Firebase project — §1a)
**Community app ("My Kitchen Notes", the beta, later the public app):** `https://mykitchennotes.community/`
(Cloudflare Pages, Firebase project `my-kitchen-notes-beta`, branch `beta` — §1b)
**Repo:** `https://github.com/rozinante2004-hash/tonys-recipes`
**Site root repo:** `https://github.com/rozinante2004-hash/rozinante2004-hash.github.io` — serves
`/__/auth/` (the family app's Google sign-in pages) and a `404.html` that forwards to the app (§1a)
**Worker:** `https://lively-bread-273a.rozinante2004.workers.dev`
**Where everything runs and how it connects:** `ARCHITECTURE.md` — recreate it with the rest.
**Owner/brand:** "Tony Schvekher". The app recognises its owner by a salted fingerprint of his Google address
(`APP_CONFIG.ownerKeys`); the address itself is only in the GitHub secret `OWNER_EMAIL` (§1b.5).
**Current version:** `v39.95` — app. **Worker: v107**, deployed separately and versioned separately
(§4). There are **five** version strings to bump together: `version.json`, the HTML comment on line
1, `APP_VERSION`, and the two version badges in the markup. A CI step fails the build when they
disagree, and a self test (`ver_manifest`) fails in the browser before that. Both exist because
v32.2 shipped with `version.json` left a release behind, and the update banner then told every
device it was running v32.2 and that v32.1 was ready — repeatedly, since Update Now reloads the
same build and the mismatch survives (§4b).

> **Bump those five by editing those five lines — never with a find-and-replace over the file.**
> A blanket replace rewrote the *history comments* that record what each release fixed: twice,
> at v32.3 and again at v32.4, the second time touching 28 lines and corrupting the note
> describing the v32.2 incident itself. A comment naming a version is evidence about the past
> and must not be dragged forward. Afterwards, the only remaining mentions of the old version
> should be prose about history.

**The repository is PUBLIC** (GitHub reported `visibility: public` on 27 Sep 2026; notes
from 16 Aug 2026 said it had been made private — whichever it is at any moment, treat
everything ever committed as permanently disclosed, regardless of later rewriting — see §2a).
Nothing secret may ever be committed; the private go-public plan is kept OUT of the repo.

Design language: warm, editorial. Serif display font **Playfair Display** for titles, sans
**DM Sans** for body. Cream/brown/terracotta/gold palette. Rounded cards, soft shadows,
slide‑up modal animation.

---

## 1a. Two copies, two branches, and sign-in on the app's own address (v36.72–v36.83)

- **Two copies of the same `index.html`.** The **family's** (GitHub Pages, branch `main`) and a
  **test copy** (Cloudflare Pages project `tonys-recipes-test`, production branch **`test`**,
  build command `node tools/build.js test`, output `dist`, `NODE_VERSION=20`). Each has its own
  Firebase project (`recipes-f379d` / `tonys-recipes-test`), so testing never touches family
  data. The Worker serves both (`ALLOWED_ORIGINS` lists the test address).
- **`#appConfig`** (`window.APP_CONFIG = Object.freeze({...})`) holds every deployment
  identifier: `environment`, `firebase{}`, `workerUrl`, `workerAppKey`, `workerName`,
  `cloudflareAccountId`, `ownerEmail`, `githubRepo`, `siteOrigin`, `sitePath`, `liveSiteUrl`,
  `testCopy{}`, `features{whatsapp,bring,gmail}`. `tools/environments.json` lists what the
  test copy changes; `tools/build.js` rewrites the block, refuses if any live Firebase id
  survives, fills the CSP's Worker host, renames the manifest, swaps in `icons/test/*` (teal,
  orange TEST band) and recolours the favicon. The **live** build must equal the source byte
  for byte (checked in CI).
- **A non-live copy says so everywhere:** "[TEST]" in the title, a striped orange/black
  "⚠️ TEST COPY" strip as the header's first row (in the flow — never fixed over controls), a
  6 px orange frame (`pointer-events:none`), and "TEST COPY" at the top of every report.
  Bring! is switched off there (it would write to the family's real list).
- **Delivery:** new work → `test` (CI + the test copy) → Tony tries it → `main` is
  fast-forwarded. Small harmless fixes may go straight to `main`.
- **Sign-in runs on each copy's OWN address** (`authDomain` = the site's host). On an iPhone,
  Firebase's default `<project>.firebaseapp.com` sign-in fails with "missing initial state"
  (Safari keeps that site's storage apart). Firebase's sign-in files (`handler`, `handler.js`,
  `experiments.js`, `iframe`, `iframe.js`; `init.json` only exists with Firebase Hosting and is
  optional) are served at `/__/auth/`: for the test copy the build fetches them into `dist/`;
  for the family's copy the **site root repo** fetches them on every deploy and weekly. Each
  project's OAuth web client lists `https://<host>/__/auth/handler` as a redirect URI.
- **Languages** are made in the family project's `i18n/<lang>` (index `i18n/_index`, in both data
  layouts since v36.97; formerly `shared/i18n_<lang>`, copied over once) — the central copy every
  copy reads) and published as `i18n/<lang>.json` by the *Publish languages* job, which also
  keeps each language's last 12 versions in `i18n/archive/<lang>/<time>.json` (list:
  `i18n/archive/index.json`, v36.93). 🌐 → "↩️ Put back a language…" (owner only) lists the
  languages, then their kept versions by date, and puts one back (its wording wins; phrases
  added since stay) — or takes a backup / languages file. Every backup carries them (§10).
  Export languages was removed in v36.93 (the repository does its job).

## 1b. The household era, the community app and the owner's tools (v36.84 – v38.69)

Everything in this section came after the single-collection design described in the rest of the
file. Where the two disagree, **this section wins**. The working notes hold the long version of each item: `docs/history/traps.md` (the bullet
"WP-D — HOUSEHOLDS" and the traps under it) and `docs/history/2026-10.md`, `2026-11.md`, `2026-12.md`, `2027-01.md` (the release notes;
split out of `CLAUDE.md` on 11 Nov 2026 — `CLAUDE.md` keeps the rules and "where things stand").

### 1b.1 Three copies, three branches, three Firebase projects

| Copy | Branch | Address | Firebase project | Hosting |
|---|---|---|---|---|
| **Family** (`environment: 'live'`) | `main` | `https://rozinante2004-hash.github.io/tonys-recipes/` | `recipes-f379d` | GitHub Pages (`deploy.yml`) |
| **Test** | `test` | `https://tonys-recipes-test.pages.dev/` | `tonys-recipes-test` | Cloudflare Pages project `tonys-recipes-test` |
| **Community / beta** | `beta` | `https://mykitchennotes.community/` (old `my-kitchen-notes-beta.pages.dev` and `www.` forward to it) | `my-kitchen-notes-beta` | Cloudflare Pages project `my-kitchen-notes-beta` |

- One `index.html` for all three. The family copy IS the committed file (`node tools/build.js live`
  must produce a byte-identical `dist/index.html` — CI checks it with `cmp`). The other two are
  built: `SKIP_AUTH_HELPERS=1 node tools/build.js test|beta --out <dir>`. **Build live first**, then
  the others (live also writes `dist/`).
- `tools/environments.json` lists only what differs per copy: `environment`, `firebase{}`,
  `siteOrigin`, `oldOrigins` (addresses that forward), `sitePath`, `iosShortcutUrl`, `playUrl` (this copy's app in Google Play; empty = not there, v41.35), `dataLayout`,
  `extensionStores`, `features{}`, `diagnostics{}`, `signIn{}`, `manifest{name, short_name}`,
  `homeScreen{title, statusBar}` (rewrites `apple-mobile-web-app-title` and
  `apple-mobile-web-app-status-bar-style`; refuses a value it does not know), `brand` (test only:
  teal icons with an orange TEST band). Every `_why_*` key explains its neighbour — keep them.
  `tools/build.js` refuses a non-live build that still names the live project anywhere except
  inside `languageSource`, and refuses `FILL-IN` values.
- **The community copy is the public app** ("My Kitchen Notes", home-screen label "Kitchen Notes",
  normal icons, a small in-app "β BETA" strip — a gradient: the header's brown, then violet). The
  family copy keeps the name "Tony's Recipes Collection". New households are named
  "<first name>'s Kitchen Notes" (`APP_CONFIG.brandName` = "My Kitchen Notes").
- **Delivery:** all work goes to `test` (CI + the test copy). Only on the owner's explicit yes for
  that release, with CI green, are `main` AND `beta` fast-forwarded to the same commit:
  `git push origin <sha>:refs/heads/main <sha>:refs/heads/beta` (check
  `git merge-base --is-ancestor origin/main <sha>` and the same for beta first). After every release,
  check each job that ran (below) and record the release at the top of `docs/history/<yyyy-mm>.md`, then update
  "Live now" in `CLAUDE.md` → START HERE (since 11 Nov 2026; before that, everything was in `CLAUDE.md`).
- **Version strings (five places + one):** line 1 of index.html, `var APP_VERSION`, the two `>vX<`
  badges, `version.json`, and the "Current version" line of this file (which also names the Worker's
  version). Edit those lines; never find-and-replace.

**GitHub Actions jobs (`.github/workflows/`)**

| Job | When | What |
|---|---|---|
| `self-tests.yml` | every push | the in-app suite on the live, test and beta builds; `tests/worker-cors.mjs`; both rules suites and the e2e sync on the emulators; the extension in real Chromium; the family-move rehearsal (emulator); the live-build `cmp` |
| `deploy.yml` "Deploy to GitHub Pages" | push to main | the family copy. A failed deploy cannot be re-run ("Multiple artifacts") — dispatch a fresh run |
| `deploy-worker.yml` | push to main touching the Worker or `worker/wrangler.jsonc` | `tests/worker-cors.mjs`, `wrangler deploy --config worker/wrangler.jsonc`, then checks the live `health` reports the file's `WORKER_VERSION` with database and storage connected. Sets the Worker secret `ALERT_TO` from the GitHub secret `ALERT_EMAIL` |
| `deploy-rules.yml` | push to main touching `firestore.rules` | both rules suites on the emulator, then `tools/publish-rules.mjs` publishes to all three projects (placeholders filled: `{{APP_ADMINS}}` = the owner) and reads them back |
| `translate-languages.yml` "Translate new phrases" | push to main touching index.html (push-only: the Anthropic federation rule allows only push) | `tools/translate-new.mjs`: a hidden Chromium opens the app, harvests every phrase, finds each language's gaps against the central translations and translates them with the app's own code (only `aiCall` is replaced, answered by Anthropic through **Workload Identity Federation** — no API key stored). Adds new phrases only, with an update-time precondition; then starts Publish languages |
| `publish-languages.yml` | every 10 min + by hand | writes `i18n/<lang>.json` + `i18n/index.json` to main when the central translations changed, merges main into test, starts the Pages deploy; both commits start with `[CF-Pages-Skip]` (a Cloudflare build each otherwise), so a release never goes out on one of them |
| `deploy-extension.yml` | push to main touching `extension/` or its builder + by hand | Chrome Web Store (`tools/publish-extension.mjs`) and Firefox AMO (`tools/publish-extension-firefox.mjs`, also keeps the listing's homepage, support e-mail and privacy text current) |
| `backup-beta.yml` | 02:17 UTC daily + by hand | `tools/backup-firestore.mjs`: every document of the community project, gzip + AES-256-GCM (scrypt key from `BACKUP_PASSPHRASE`, ≥ 16 characters), kept 30 days as the run's artifact. `tools/restore-firestore.mjs` (`--list`, `--json`, `--restore [--only] [--write]`) |
| `move-family.yml` | by hand | the family's move (§1b.10) |
| `owner-two-step.yml` | by hand | `tools/enable-totp.mjs`: switches TOTP multi-factor on for a project (Identity Platform) |

Job summaries are posted as `::notice::` annotations (counts only — the repository is public).

**Secrets live only in GitHub** (never in the repository, never pasted into a chat):
`CLOUDFLARE_API_TOKEN`, `FIREBASE_RULES_KEY` (JSON key of `rules-publisher@recipes-f379d`; roles:
Firebase Rules Admin in each project; Cloud Datastore User on the family and community projects;
Firebase Authentication Viewer/Admin for the move; Cloud Datastore Viewer on the community project
for backups), `BACKUP_PASSPHRASE`, `ALERT_EMAIL`, `OWNER_EMAIL` (the owner's Google address — v38.27), `CWS_KEY` (Chrome store), `AMO_JWT_ISSUER` / `AMO_JWT_SECRET` (Firefox). The Anthropic
federation IDs (rule, organization, service account) are not secrets and sit in the translate
job's `env`. The Worker's own API keys (Anthropic, Gemini, YouTube, Pexels…) stay in Cloudflare.

### 1b.2 The household data model (`APP_CONFIG.dataLayout: 'households'` in every copy)

Each household is its own space; nothing is guarded by e-mails typed into the rules any more.

- `households/<hid>` — `{name, ownerUid, code, appRequests, referredBy, features{gmail?, whatsapp?},
  movedTo?, deleting?}`; `hid` matches `^[A-Za-z0-9]{1,64}$`.
  - `members/<uid>` — `{uid, email, name, role: owner|admin|editor|viewer, lastSeen, termsAt,
    termsVersion}`; a member may update only their own `lastSeen`/`termsAt`/`termsVersion`.
  - `recipes/`, `photos/`, `chats/`, `state/` (e.g. `state/move`), `requests/<uid>` (a viewer asks to
    write), `requestLog/<otherHid>` (link history: accepted|rejected|blocked|revoked), `links/<otherHid>`,
    `planner/current` (v40.05: the household's 🗓️ Work Planner — one document, below in 1b.8).
    `planner/meals` (v41.37: the household's 📅 Weekly Meal Plan — `{items: {<id>: {d,n,r,f,e,s,x,o,c?}}, by, at}`, merged by the
    dish's id; everyone in the household writes it, a reader too; at most 600 dishes, three months of history among them; no other key).
    `planner/shop` (v41.46: where the household's 🛒 Shopping list is: `{key, turn, by, at}`, written by everyone in the household; the list itself is `shopLists/<key>`, below).
- `shopLists/<key>` (v41.46) = `{hid, items: {<id>: {n,a,d,t,o,k,f,y,m,g,i}}, deps, at}`, at most 600 things, merged by the thing's id (made of its name), with `photos/<x…>` = `{d, at}` (a JPEG, at most 200,000 characters) under it: **read and changed by whoever has the key, signed in or not**; made and deleted by the household only; cannot be listed. `shopDoors/<door>` = `{hid, uid, key, at}`: opens while `uid` is in the household; each makes, lists and closes their own, owner and admins all of the household's. Both go with the household (`shopWipe`).
- Top level: `codes/<MKN-XXXX-XXXX>` = {hid, at} (identifier; 31-letter alphabet without O/0/I/1/L;
  never changes once given; anyone signed in may look one up), `homes/<uid>` = {hid} (lets a rule
  find someone's household), `linkRequests/<id>`, `linkTalk/<a>_<b>/messages`, `invites/<code>`
  (36 hex, 14 days, ALWAYS viewer), `pending/<hid>:<email>` (a place kept for an address),
  `pendingNotice/<email>`, `config/founding` {open}, `config/security` {ownerTwoStep}, `i18n/<lang>`
  + `i18n/_index` + `i18n/_farm` (app-wide; public read, owner write), `users/<uid>/prefs/{legal,
  offers, ui}`, legacy `feedback/` (notes now go to the Worker).
- **Every cloud read/write goes through `cloudDoc(name)` / `cloudRange(lo, hi)`**, which take the
  first layout's names (`recipe_12`, `photo_12`, `meta`, `chat_…`, `i18n_he`) and resolve them for
  `_cloudLayout`. Never write `collection('shared')` again; `shared` stays only as the old layout.
- `householdMemberships()` is a collection-GROUP query on `members` by `uid`: **each project needs a
  collection-group single-field exemption** (Firestore → Indexes → Automatic → `members`/`uid`,
  ascending). The emulator never asks for it.
- The rules (`firestore.rules`, HOUSEHOLDS part) and their reasoning: `tests/firestore-households-
  rules.test.mjs` (several hundred checks). Key helpers: `memberOf`, `roleIn`, `linkedReader(hid)`
  (recipes and photos only, read-only), `beingDeleted(hid)`, `foundingOpen()`, `appAdmin()`,
  `ownerTwoStepOk()`, `recentSignIn()`, `okFeatures()`. The rules NEVER let the owner read another
  household's recipes, photos or chats (except while deleting a household he marked).

### 1b.3 The household's life

- **First visit** (`householdEnter` → `householdWelcome`): an invitation (`?join=CODE`, kept across
  sign-in) → existing memberships → places kept for my confirmed address (`householdClaimKept`, at
  EVERY sign-in) → someone the owner invited: their kitchen at once, no question → otherwise ask: "Start my own
  recipe collection", "I have an invitation link", or, where founding is closed, "✉️ Ask for an invitation"
  (`inviteAskSignedIn`: for the address signed in with; an automatic invitation opens the door there and then).
  The kitchen is named by `householdDefaultName` in the app's language ("{1}’s Kitchen Notes" → "המטבח של {1}");
  no window asks for a name. Founding is refused where `config/founding.open` is false (the owner may always
  found; the family copy offers the community app). A new kitchen holds its examples and, above them, "Bring your
  first recipe" (§ "The short road, v41.14").
- **The kitchen rules** (`legalGate`, before sync): a hand-written notebook page (lined paper, Caveat /
  Patrick Hand; Playpen Sans Hebrew/Arabic and Varela Round for RTL) with the Terms; "I agree" →
  `users/<uid>/prefs/legal` {termsVersion, at} and the membership's `termsAt`; a new `TERMS_VERSION`
  asks again; "not for me" signs out.
- **Members:** Family Access lists them (owner/admin manage; others read-only). Adding an address
  keeps a Read-only place; invitations are Read only; a viewer can "✋ Ask to add and change recipes"
  (✅ Allow / Decline). A viewer's device sends nothing (v39.23, `readerHere()` / `readerKeepsChanges()`:
  `saveToFirestore` returns before writing — the rules refuse every viewer write, and every save writes `state/meta` —
  and clears `tonys_offline_queue`, which otherwise made every load a full read plus a refused save); a change of
  theirs is said once a session (kept on this device only; ✋ Ask the owner). Roles via the role menu. "👑 Hand over…" and "🗑 Delete this household…"
  (typed name; content, places, members, then the household and its code in one batch).
- **Account deletion** (⚙️ → 🗑 Delete my account…): ONE process through to Firebase's own user
  list — fresh sign-in first (pop-up, password, or an e-mailed link that resumes the delete), refuses
  while others are in a household you own (or deletes it with everyone's access if you choose and type
  DELETE), removes places and requests, then `user.delete()`. The device's log survives. An account with
  `apple.com` among its providers (v41.09) is always confirmed in Apple's window, and its answer (the
  app's authorization code, or a browser's access token; good once, five minutes) goes to Identity
  Toolkit's `v2/accounts:revokeToken` before the wipe (`appleTakeBack`); a refusal never stops the
  deletion, the person is told where to remove it by hand. Needs Apple's key in Firebase.
- **Unconfirmed addresses:** never treated as theirs (`email_verified` in the rules); told once
  (`pendingNotice`, says nothing about who); confirmation e-mails retried by themselves; the ID token
  is refreshed when its claim lags.
- **Identifiers and links between households (same copy only):** ⚙️ → 🪪 the household's
  identifier; 🤝 Connect (owner/admin) by identifier or by the e-mail of ANY member (passed on unseen
  to that person's household when they sign in), with an optional note. The other household's
  owner/admins get a pop-up and red dots: Accept / Reject / Remind me later / 🚫 Block (silent).
  ⚙️ → 🏠 My household → **📬 Link requests**: the allow/block switch, Waiting, Sent (Withdraw), Linked
  now (Revoke access), Answered (Unblock), and a **💬 conversation** per pair (`linkTalk`: household
  names only; personal details warned about, never blocked). A link shows a 🤝 chip in the filter bar;
  their recipes are read-only (`#linkedViewOverlay`) with 📥 Save a copy. A household's identifier
  means nothing in another copy: the owner is told so (`hhCodeNotHereMsg`).
- **Red dots** follow the whole path (⚙️ → section → item) for link requests, messages, answers to
  notes and (owner) new notes.
- **Extras per household** (`households/<hid>.features` {gmail, whatsapp}; only the app's owner writes
  it, with a recent sign-in) — `featureOn` honours them for gmail and whatsapp only.
- **A moved household** (`movedTo` set) shows "Your kitchen has moved" over everything and does nothing
  else in that copy.

### 1b.4 Feature switches (`APP_CONFIG.features`, per copy)

`whatsapp`, `bring` (Bring!'s official token-free import — the only Bring! route left; Worker
`bring-recipe-page`), `bringDirect` (retired: Worker answers 410), `gmail`, `feedbackButton`
(floating 💬), `selfTestForAll`, `insights` (errors and feature counts sent to the Worker),
`testerWelcome`, `testerSurvey`. Family: whatsapp + bring + gmail. Community: whatsapp, bring,
feedbackButton, selfTestForAll, insights, testerWelcome, testerSurvey (gmail per household via
Extras). Test: as the community copy. `feat_switches_off_means_off` holds every switch to
hidden / refuses / silent / privacy text.

### 1b.5 The owner (`APP_CONFIG.ownerEmail`; rules `{{APP_ADMINS}}`; Worker `OWNER_EMAILS`)

- ⚙️ is in sections: 🎨 How it looks · 🏠 My household · 📥 Saving recipes from other apps · 💾 Backups
  and photos · 💬 Help and feedback · 🔧 Troubleshooting · 👑 App owner (owner only) · then 🗑 Delete my
  account. Every "⚙️ → X" the app prints names the section (a test checks it).
- **📊 Households (management)** — `manage.js`, loaded on demand (`openManagement` →
  `mknManage.open()`), full screen, the owner only. Tabs:
  - **Households** — every household in this copy, and (in the family and community copies,
    `allCopiesHere`) the other copies' from their daily reports to the Worker: name + identifier,
    owner, members (role, last opened, terms agreed), **Recipes** (v39.17: how many it keeps — the number its
    own app sends in the daily report, `report.recipes`; the cell's tooltip says when; sortable, in the CSV with the
    date counted, and in the details for every household), AI this month against its AI cap, "AI in <the two
    months before>", links, referrals, last active; search, sort, CSV.
    **v39.88 — one line per household** (Tony: "a compressed table of 1 line per household"): `lineHtml` (every cell
    one line, `.mg-1l` with an ellipsis; the name in a `dir="auto"` box so a Hebrew name is cut at its end; no ✎,
    "3 days" without "ago"); a tap (`mknManage.lineTap(key)`, Enter/Space too) opens THAT line (`S.lines`, one at a
    time) — `lineMoreHtml`: a row under it, colspan = the columns shown, every value in full (identifier, the
    deleted/moved/left notes, 🔑 Reset password, Recipes "counted …", the AI bar); a tap on an opened line, or its
    📋 All its details, is `show(key)` (the details panel, as a tap was before). ⊞ Expand all / ⊟ Collapse all
    (`expandAll(on)`, `S.allLines`, `#mgExpandAll`). **v39.98** (Tony: "allow the collapse of an expanded household by
    clicking again the downwards arrow next to its name"): the ▾/▸ is a button of its own (`.mg-chev`,
    `mknManage.lineChev(key)`, `lineSet`) — it folds or opens that line where it is, also after ⊞ Expand all
    (`S.closed`); a tap on a folded line opens it. And ("make the email address and the identifier, in each household,
    copy to the clipboard when clicked. Same as we have the identifier behave on the main page") `copyable(text, cls)`:
    the opened line's identifier and owner's address, the details panel's identifier and every member's address are
    buttons (`.mg-cp`, `data-copy`) — `mknManage.copyText(el)` copies, "✅ Copied!" in its place for 1.8 s (kept through
    a redraw: `S.copied`); no clipboard → the text is selected and a notice says so — the button with that `data-copy`
    on the screen NOW (v40.04: the window may have been drawn again while the clipboard was asked). The closed line's owner still
    opens the line. **v40.43 — the whole width of the screen** (Tony, on a 1920-px screen: "Please expand the viewable
    area of the table to use the entire screen. I see no point in reducing the visibility while there is screen area to
    be utilized."): `.mg-wrap` has no `max-width` (it was 1280 px, centred); on a computer (`min-width:701px`) the
    Household, Owner and Linked with cells are `max-width:0;width:22%` with their `.mg-1l.mg-wide` uncapped, so they
    share what the other columns leave and are cut short only when that is not enough — no sideways scrolling from 1024
    to 1860 px (the 200-px cap stays for a phone's own layout); an opened line's grid is `minmax(min(100%,300px),1fr)`
    (240 before: an address broke onto two lines beside its label). **The sort is kept** in `localStorage['mkn_manage_sort']`
    ('month:-1'; `sortKeep()` in `sortBy`/`sortTo`, `sortSaved()` read as manage.js loads; only keys in `SORT_KEYS`);
    a Self Test run keeps it (`_selfTestPark`/`_selfTestUnpark` → `mknManage._sortBack()`). **On a phone (≤700 px)**
    the table stays a table (`table-layout:fixed`): Household and Owner always, plus `PHONE_COLS[S.sort]` — month:
    month, cap; seen: recipes, seen; recipes: recipes, seen; members: members, recipes; name/owner: members, seen;
    copy: copy, seen; links: links, members; referred: referred, seen; cap: month, cap — by `data-col` on every
    th/td, the table's class `mg-s-<sort>` and CSS built from `PHONE_COLS` (`.mg-hh [data-col]{display:none}` then
    those `{display:table-cell}`); `matchMedia('(max-width:700px)')` redraws on a change (the opened line's colspan).
    Sort by (`#mgSortBy`) shows on every screen now. **The count** (v39.88): `report.recipes` is
    `hhRecipeCount()` = `recipeHonourCount(recipes)` — the top bar badge's number, every part of a collection counted
    (it was `recipes.length`, the entries: Tony's beta household showed 76 for 141). The Worker's `list` sends each listed copy's
    daily reports with or without `all` (v100 — the test copy's own page had none, so no counts); the details'
    **What they use** is two narrow tables side by side (v39.18–v39.19; `.mg-usegrid`, one under the other below
    ~640 px): a column per month (newest first), the 📈 Use sections (`TREND_SECTIONS`, plain counts, no shares;
    "🍲 Recipes added" with each month's total), then "✨ Features — times used", the sections split so the two
    columns are about as long; every key has a name (`USE_WORDS`, `useWord`) — `farm` (once a visit: "Visits with a
    farm visitor tapped") and `farm.tap` (every tap: "Taps on a visitor (each one)") are told apart. 📈 Use lays its
    section cards out the same way (v39.20): `twoColumns(parts, months, wrap)` — two columns about as long as each
    other, in order, each as wide as a label and a column a month need (min(100%, 230 + 80 × months px)), so many
    months become one column. A refusal caused by the device's sign-in (v39.21, `ownerSignInWhy()` from the ID token's
    `firebase.sign_in_provider` / `sign_in_second_factor`: not Google, or Google without the authenticator's code while
    the owner's two-step is on) is said as such, with "sign out, sign in again with Google — the app asks for the
    code", once on the page (`refusedHint`), instead of "this copy's database rules need publishing". 🔑 Reset password beside the owner and each member (v39.22, `mknManage.resetPw`; see the sign-in notes). Extras: "📧 E-mail recipes from their own Gmail" (said what it does: that
    household's ✉️ Email sends from each member's own Gmail instead of 📨 Send) and WhatsApp groups; a details panel (allowance: Save /
    Pause AI / default; private notes; "What they use"; **Extras for this household**; 🗑 Delete this
    household — typed name; deleted ones stay listed, struck through, with who/how). Header: "New
    households in this copy: 🔒 Invitation only / 🔓 Let anyone start one", and in the community
    copy "📦 Bring the family app's allowances and AI history here" (Worker `copy-from`).
  - **💬 Feedback** — every copy's notes (Worker D1): filter, screenshot zoom, the log, 👀 Seen,
    ✅ Done, 🗑, ✉️ Reply in Gmail / 📨 E-mail app / **📲 Reply in app** (arrives in the sender's app
    like a link request, with red dots; "✓ read" shown), ☑ select + 📋 Copy reports. (v39.61: the invitation
    requests are not here — they have their own tab.)
  - **✉️ Beta invitation requests** (v39.61) — every invitation request in the inbox (`isInviteAsk`: a note opening
    "✉️ Asks for an invitation"): a tester's for someone else (Worker v103 `invite-for`: the person's address and
    name, the asker in uid/hid/household and in the words "… for someone else — asked by <name> (<kitchen>).", their
    word about the person on the next line, the invitation's language in `lang`) and someone's own from a sent
    recipe's link (v97 `invite-ask`). Each card: address, name, copy, date, "the invitation in English/Hebrew", who
    asked, the word, "invited before" (this copy's `testerInvites` fingerprints). **✉️ Invite** → `openInviteTesters({
    to, lang })` here, or the copy it came from with `#invite=<address>&lang=he|en`; **🙅 Not now** (status done;
    under All, ↩︎ Back to waiting); 🗑. Sent from the invitation window (`testerInvitesAdd` calls
    `window.inviteAsksSent(addrs)`): the request is done. The tab's badge counts the waiting ones, and (v39.62) their own
    red dot marks the way there as the notes' does — `pathDots` source `invites` on ⚙️ → 👑 App owner → 📊 Households,
    the owner's only, kept on the device (`mkn_inv_new`, `inviteAsksKnown`), counted at start-up, every 15 minutes and
    as he marks them; every copy's where the inbox is read, this copy's own elsewhere (Worker v104 `notes-new` →
    `invitesBy`). The notes' dot counts the notes only. In the copies where the inbox is not read (the test copy) the tab is there too, with that
    copy's own requests only, so it can be tried there. The owner's start-up notice says them apart: "✉️ {n} new
    invitation request(s) — … → ✉️ Beta invitation requests" (Worker `notes-new` → `invites`, `notes`).
    **v40.94 — several at once** (Tony: "select several invite requests … and send invitations to all of them in one
    click"): each waiting request of this copy (`invPickable`: not done, this copy's — another copy's invitation belongs
    in that copy's database) has a tick box; a bar above them: "Choose all (n)" and **✉️ Invite the chosen (n)**
    (`S.invPicked`; a tick changes the bar in place). It calls `window.inviteSendChosen([{ email, lang }], say)`
    (index.html): no window, no question; the addresses grouped by the request's language, each language's wording from
    `inviteText(lang)` (his edits on this device included), sent by `inviteMailOut` — the window's own sending, shared
    with Send: one `mail-recipe` with `invite` per address, `inviteSentNote`, then `testerInvitesAdd` (so the requests
    are done through `inviteAsksSent`). A refusal that would refuse the rest (sign-in, not set up, today's limit) stops
    there; the ones not sent stay ticked, and the bar's line says "✅ Sent to n … ❌ Not sent: … <why>". The log has
    counts only. And (Tony: "I would also like to know which accounts were added") each card says "🏠 With a kitchen
    now: <kitchen> (<copy>), its owner/a member · since <date>" — `invJoined(email)` over the kitchens this page reads
    (`S.rows`' members' addresses, every copy it lists) — or "No kitchen yet." once invited; a line at the top: "✅
    Invited: n of m · 🏠 With a kitchen now: k". Self Test `invite_requests_chosen`.
    **v40.95 + Worker v118 — 🤖 Automatic invitations** (Tony: "An automated way to immediately send an invitation to
    someone who requested it, once it lands … an on/off switch in settings. Admin only"). What lets an invited address
    start a kitchen is `testerInvites/<sha256>`, which only the owner wrote, and the Worker has no database key (it acts
    with each caller's sign-in); the full key was offered and turned down ("a security and privacy risk": it opens every
    kitchen in all three copies). Instead a HELPER ACCOUNT per copy: the Worker makes it (Identity Toolkit
    `accounts:signUp` with the copy's public web key, e-mail `invite-helper-<hex>@helpers.mykitchennotes.community`, a
    random password; the sign-in token is checked like any and must be this copy's) and keeps its refresh token in D1
    `owner_prefs` `auto_invite:<project>` `{ on, since, apiKey, site, helper: { uid, email, refresh }, texts: { en, he },
    last }` — never returned. The rules: `config/inviteHelper { uid, by, at }` written only by the owner (`appAdmin()`
    and `recentSignIn()`), deleted by him from any sign-in; `inviteHelper()` = that uid; and `testerInvites/{h}` gets
    `allow create: if inviteHelper()` with `{ at: int, by: 'auto' }` only — no read, update or delete, nothing else
    anywhere. meter-admin `auto-invite` → `{ on, since, helperUid, today, perDay: 40, last }`; `auto-invite-set` `{ on,
    apiKey, site, texts }`: on needs a sign-in of the last 15 minutes (`reauth`), both languages' wording and the key;
    the helper is made once (kept while the key is the same and it can still sign in); `site` (one of
    `allowedOrigins`) goes as Referer with the helper's calls (a web key limited to the app's sites); the wording alone
    may change from any sign-in. On a request (`inviteAsk`, `inviteFor`) while on (`autoInviteMaybe`): the helper's ID
    token (securetoken refresh, cached), `POST …/testerInvites?documentId=<sha256>` (409 = invited before: fine), the
    invitation through `mailOut` as the owner's (`mailInviteHtml`, the app's from-address, sub `auto-invite`, 40 a day),
    then `status 'done'`, `log '🤖 Invited automatically <ISO> (<language>)'`; the owner's alert says "invited
    automatically" (`autoInviteNote`), the answer `{ ok, invited: true }`. Anything failing: the request waits as before,
    `last.why`, the alert says it did not go. The app: ⚙️ → 👑 App owner → 🤖 Automatic invitations (`openAutoInvite`,
    data-owner-only): an askConfirm with the state (`AUTO_INVITE_TEXT` on/off/how, "Sent by itself today: n of 40.",
    "The last one did not go: …") and one tick, "Invite whoever asks, at once"; on: first a fresh
    sign-in (v40.99, `ownerFresh` — its own window when the last one is over 13 minutes old; v41.11: one window at a time — a second call waits for the open one —, a closed or replaced window is no error, and another Google account chosen is said plainly with the signed-in address and asked again), then (`autoInviteSet(true)`) the server
    first (key `APP_CONFIG.firebase.apiKey`, `site` `location.origin + '/'`, `autoInviteWords()` from `inviteText`), then
    `config/inviteHelper` with the uid it returns — refused, the server is told off again and it says why; off: the
    helper's document is deleted FIRST, then the server. While on (`mkn_auto_invite`), a change of wording in ✉️ Invite
    testers (`inviteDraftSave`) goes to the server 1.5 s later (`autoInviteWordsSoon`). The asking page (`invited`):
    "Your invitation is on its way" / "Thank you! Your invitation is on its way to <address> — look in your e-mail (in
    spam too)." / "Open it and follow its link to start your own kitchen." (a recipe's window: the same with "Keep this
    link…"); the tester's request: "📨 Sent — <address> is invited: …". 📊 Households → ✉️ Beta invitation requests:
    `invAuto(n)` reads the log — "🤖 invited automatically", "🤖 Invited automatically as the request landed · <when>",
    counted as invited, no tick; a line says whether the switch is on (`autoInviteRead`). Self Test
    `auto_invite_switch`; worker-cors "v118" (26 checks); rules tests "v40.95".
  - **⚠️ Errors** (testers' copies report their own errors) and **📈 Use** (v38.30: the trends — every
    count per copy, month by month, in sections, with shares and collection sizes), each with 📋 Copy.
  - **📝 Beta question** — the end-of-beta survey (`end-of-beta-1`): Preview, Send to testers, Stop,
    answers counted and in their words. Prepared, never sent yet.
- 👑 App owner also holds: Gmail setup (OAuth client ID, per device), Bring! connection, 🔑 Check the
  app's key (tests the page's Firebase key against Identity Toolkit, Token Service and Firestore and
  says "not on the key's API list" / "blocked for this website" apart from a normal refusal),
  🌐 language tools, 🐄 The farm visitors, the translation editor, **🔐 Two-step sign-in for the owner**.
- **The owner's powers are protected (v38.23, Worker v73)** — in the rules AND the Worker:
  1. `appAdmin()` = the verified address in APP_ADMINS **and** `sign_in_provider == 'google.com'`
     (mailbox access alone — an e-mail link or a password reset — opens nothing);
  2. `ownerTwoStepOk()`: once `config/security.ownerTwoStep` is true, the token must carry
     `sign_in_second_factor == 'totp'`; the switch can be turned ON only from such a sign-in, so it
     can never lock the owner out;
  3. `recentSignIn()` (auth_time ≤ 15 min) for deleting a household, extras, `config/founding` and
     `config/security`; the Worker answers 401 `reauth` to destructive owner operations
     (forget, mark-deleted, set-cap, survey-open/close, note-delete, error-delete, copy-from) when the
     sign-in is older than 900 s, and the app re-signs-in (`ownerFresh`) and retries once;
  4. alerts: the Worker e-mails the owner's second address (secret `ALERT_TO`, from GitHub
     `ALERT_EMAIL`; sender `alerts [at] the community domain`, `send_email` binding `ALERTS`) on the
     first use of the owner's tools on a new device (`mkn_owner_device`, table `owner_devices`) and on
     every destructive operation. The Worker reads `config/security` with the owner's own token and
     fails CLOSED (502).
  5. **No e-mail address is written out anywhere public (v38.27, Worker v74).** The repository is public
     and harvested for addresses. The app holds `ownerKeys`, a list of `'sha256:' + SHA-256('mkn-owner|' +
     lower-cased address)`; `isOwnerAddress()` compares a sign-in's address to them (`mknSha256Hex` — a
     synchronous SHA-256 in the page, checked against the browser's and Node's). The Worker reads the
     owners from its secret `OWNER_EMAIL` (a comma-separated list; or the variable `OWNER_EMAILS`) — none
     set means NOBODY is the owner; `deploy-worker.yml` sets it from the GitHub secrets `OWNER_EMAIL` and
     `OWNER_SECONDARY_EMAIL` before publishing and refuses to publish without the first.
     `tools/publish-rules.mjs` fills `{{APP_ADMINS}}` from the same secrets (and never prints them).
     **The spare owner key (v38.29, Worker v75):** `OWNER_SECONDARY_EMAIL` is a second Google account
     with the owner's powers — a way back in if the first is lost. It is the second fingerprint in
     `ownerKeys`, the second address in the Worker's `OWNER_EMAIL` and in the rules' admin list, and it
     also receives the alerts (`ALERT_TO` = `ALERT_EMAIL`, `OWNER_EMAIL`, `OWNER_SECONDARY_EMAIL`, each
     sent separately). The Self Tests workflow compares both secrets' fingerprints with `ownerKeys`
     ("The owner fingerprints") and prints only match / the fingerprint to use. The contact address is `APP_CONFIG.supportMailbox` (two halves, `appSupportEmail()` joins them
     on screen); the legal pages carry `<a class="mkn-mail" data-u data-d>contact [at] …</a>`, which
     `legal-i18n.js` turns into a real mailto: link. Self-tests fake the owner with a stand-in address
     and its fingerprint (`stAsOwner()`), never the real one; `owner_by_fingerprint` scans the page.
  App side: `mfaResolve` asks for the authenticator's 6 digits whenever Firebase says
  `auth/multi-factor-auth-required` (every Google sign-in and re-sign-in path); `openOwnerTwoStep` sets
  it up (`TotpMultiFactorGenerator.generateSecret`, an `otpauth://` link for the iPhone's Passwords
  app, the setup key for any authenticator), requires / stops requiring / removes it. TOTP must be
  enabled on the project (Identity Platform) — `owner-two-step.yml`.

### 1b.6 The Worker, v60 → v73 (`cloudflare-worker.js`, `worker/wrangler.jsonc`)

Bindings: `BRING_KV` (KV), `METER_DB` (D1), `ALERTS` (send_email); vars `ALLOWED_ORIGINS`,
`APP_SHARED_KEY` (plus `AI_CAP_BY_PROJECT` etc. when set in the dashboard: `keep_vars`). Any binding added in the
dashboard must also be added to `wrangler.jsonc` or the next deploy drops it.

- **v60 metering** — before any Anthropic call, `meterStart` verifies the Firebase ID token (RS256
  against Google's keys; `aud` in `METER_PROJECTS`) and reads the caller's membership + household
  from Firestore REST **with that token** (no service account). D1 tables `ai_spend`
  (project/hid/month, USD) and `ai_households`. Allowance: $4 in a household's first month then $2
  (test and community copies, strict: refuse when counting fails); the family copy $10 a month per
  household (`AI_CAP_BY_PROJECT`), carries on if counting fails for a proven member. Refusal
  `AI_ALLOWANCE: …` (429), never retried, never read as a bad key. `meter-me`, `meter-admin`
  (owner: list / set-cap / set-note / …). The app adds `idToken`/`hid` only when health says
  `metering`; `aiPrepare()` (health, household, fresh token) precedes every AI call.
- **v61** one inbox for notes from every copy (`feedback-send`, table `feedback`); **v62**
  `household-report` (a member's app reports its household once a day: name, code, members, links —
  never recipes; table `hh_reports`; v39.88: also within the hour when its recipe count changed — `hhReportDue`, the
  count sent kept in `mkn_hh_report_<hid>_n`; checked after the first sync as the app opens (`afterSync`, up to 30 s)
  and after each cloud read, `hhReportSoon`); **v63** deleted households kept and marked; **v64**
  `notes-import`; **v65** terms per member in reports; **v66** no AI without a verified sign-in and
  membership on ANY copy; models must start `claude-sonnet-`/`claude-haiku-`, `max_tokens` ≤ 32000;
  Bring! direct routes 410; **v67** per-project caps; **v68** replies to notes (`note-reply`,
  `feedback-replies`, table `feedback_replies`); **v69** `app-signals` (tables `app_errors`,
  `usage_counts`; owner ops errors / errors-new / error-status / error-delete); **v70** the
  community domain allowed and capped; **v71** surveys (`survey-status`, `survey-answer`, owner
  `survey-open/close/list`; tables `surveys`, `survey_answers`); **v72** `copy-from` (INSERT OR IGNORE
  of ai_households, ai_spend, hh_reports, usage_counts from another project; a household without its
  own allowance takes the source copy's); **v73** the owner protections above (`needGoogle`,
  `ownerTwoStepOn`, `OWNER_DESTRUCTIVE`, `ownerWatch`, `ownerAlert`; health `alerts`).
- Import helpers added in this era: `video-recipe` (a YouTube video read by Gemini; model found, not
  assumed; busy → next model; v112 — a model Google refuses (404, e.g. "no longer available to new users. Please
  update your code to use models/gemini-4-carbon") is remembered as refused for a week (`gemini:refused`) and never
  picked again, though Google's list still names it; the model the refusal names (`geminiSuggested`) is asked next;
  up to three refusals in a row; the model that answered is remembered (`gemini:model`), and a configured
  GEMINI_MODEL Google refuses gives way to it; v113 — after a busy model the next is of a generation not yet tried,
  the kept list read again when it has none, no new model after a minute (`GEMINI_BUSY_BUDGET_MS`), and the busy answer
  names each model asked with Google's first words (`asked`); the app counts the seconds under its spinner and logs
  them; v114 — another kind too (`geminiKind`: Flash, Flash-Lite, Pro; another generation counts more), the kept list
  holds the best of each kind, `findGeminiModel` keeps the best model (not this video's way round a busy one), and a
  model that answered is kept for the next video only after a refusal; the app, v40.45 — when the busy answer carries
  Google's "high demand" (`videoHighDemand`), the wait, the second ask and the end say so in Google's words: "Spikes in
  demand are usually temporary — press 🔍 Fetch & Import Recipe again in a few minutes", I18N_EXTRA, 11 languages; v115
  — no model is waited for more than 75 s (`GEMINI_CALL_MS`) nor the read more than 150 s (`GEMINI_TOTAL_MS`): one that
  does not answer is passed like a busy one, and when none answers `VIDEO_SLOW` (`slow`, not `busy` — the app does not ask
  again), which v40.46 says as "Google took too long to watch the video — it is probably very busy right now"; v40.47 —
  the "▶️ The recipe is in the video" window (`showVideoRecipeFallback`) and every waiting line and reason in the
  interface's language: its phrases in I18N_EXTRA, the reasons through `i18nPhrase`, and no sentence loose beside other
  elements — the translator reads an element's words, so each sentence is an element of its own), `video-file` (an uploaded recipe video, ≤ 50 MB, Gemini Files API,
  deleted afterwards; its "🎬 Sending the video (18 MB)… then watching it…" line and its too-large message in every
  language, keyed as the screen looks them up — v40.86), `video-from-url` (only fbcdn.net / cdninstagram.com), `facebook-fetch` (the
  post's whole caption from the page's own data — `probeBestText`; oEmbed and embeds as fallbacks),
  `bring-recipe-page` + `GET /bring-recipe/<code>`.
- Tests: `node tests/worker-cors.mjs` (no network; node:sqlite stands in for D1; real RS256 tokens;
  a fake Firestore with `security`).

### 1b.7 Getting recipes in (THE CASCADE)

Try every route without asking; ask the person last, with ONE action. Website → schema.org /
relays / AI; Facebook/Instagram/TikTok → caption from the page → the video → screenshots or the
extension; YouTube → description → the video itself (Gemini); screenshots several at once
(transcribed, overlaps removed, then the pasted-text reader; "Reading screenshot 1 of 3…" and the note "📷 Read from
3 screenshots… if a word is wrong, fix it…" in every language, keyed as the screen looks them up — v40.84); several recipes on one page → pick
which to keep. A link shared in runs the NEWEST app first (`newestAppThen`), and `sw.js` caches the app
under its plain path only (a `?url=` request goes network-first).

- **iPhone Share menu:** one shortcut, "Save to My Kitchen Notes" (Get URLs from Input → URL Encode →
  `<app>/?url=` + encoded → Open URLs; Show in Share Sheet), offered by its iCloud link
  (`APP_CONFIG.iosShortcutUrl`, per copy; only `https://www.icloud.com/shortcuts/…` accepted), never
  offered twice (`users/<uid>/prefs/offers`).
- **Android:** the installed app is in the Share menu itself (manifest `share_target`).
- **Browser extension** (`extension/`, MV3; `node tools/build-extension.mjs live|test|beta`, Chromium +
  Firefox packages, reproducible zips in `downloads/`): a "📘 Save recipe" button under Facebook /
  Instagram / TikTok posts, the toolbar button (Alt+Shift+S) and a right-click menu on any site
  (selection → schema.org Recipe → article text), opening the app with `#share-text=…&share-url=…`.
  The store build sends to the community app, or to the family app for whoever opened that in the
  browser (`mknFamily`). Listed on the Chrome Web Store (unlisted) and Firefox AMO; Edge, Brave, Opera
  and Vivaldi use the Chrome listing. The app offers the right install per browser (⚙️ → 📥) and a
  new version when `downloads/extension-version.json` is newer than the installed one.

### 1b.8 Other features of this era

- **The farm sayings in other languages (v39.95).** Tony: "add a languages selector in the modal, that will allow me
  to fill in the sentences for all other supported languages. Each will have it's own DB or storage. If a language is
  empty, then use English." His choices: the person's app language decides; one slot per English sentence; only the
  filled-in ones. The farm window has a Language selector (English + every language in `I18N_LANGS`); for another
  language it shows one slot per English sentence as typed in the window (`farmEnglishRows`), the English faint above
  the input (`farmSlotRow`), each slot with its own tick; drafts are kept while switching (`_farmLangDrafts`); Save for
  everyone writes `i18n/_farm` and each language that is, or was, filled in to its own `i18n/_farm_<lang>`
  (`{ lang, sayings: [{ en, t, on }], at }` — no address in it), which every copy reads publicly like `_farm`
  (`farmLoadLang`, at start and on a visit when the app's language changed; this device keeps a copy,
  `mkn_farm_cfg_<lang>`). `farmSayingsFor(lang)`: the language's filled-in, ticked slots whose English sentence is still
  there — or, with none, the ticked English ones; `farmOuch` says one in the bubble (`dir="auto"`) and `farmSay(…,
  lang)` plays its recording (`FARM_RECORDED[lang]`: Hebrew since v39.96, below) or has the device's voice for the language say it
  (`farmLangVoice`: by language, a man's or a woman's as the animal's kind). Self Test `farm_sayings_languages`.
- **🔔 Chat notifications when the app is closed (v40.02, Worker v108).** Tony: "when using the chat in "Chat with
  family members", is there a way to make notifications audible even if the app is not running?" — "Yes, build it, show
  the message text, both family and linked kitchen chats. Let's leave the Pushover for now." Web Push (VAPID, RFC 8292;
  payload encryption, RFC 8291 aes128gcm). THE APP: a `.push-slot` at the foot of 👪 Chat with family members and of 💬
  Chats with linked kitchens (outside `#famBody` / `#kcBody2`, so a redraw keeps it), shown only when health says
  `push: true`; `pushState(dev)` → 'on' | 'off' | 'blocked' | 'install' (an iPhone's browser: only the Home Screen app,
  iOS 16.4+) | 'unable'; `pushRowHtml(state)`. `pushTurnOn()` asks `Notification.requestPermission()` FIRST, on the tap
  (iOS asks only then), then `pushSignUp()`: `push-key` → `pushManager.subscribe({ userVisibleOnly, applicationServerKey })`
  (a new server key: unsubscribe and again) → `push-subscribe` { hid, sub, lang, words: { all: '(to everyone)' in the
  person's language } }; `mkn_push_on` / `mkn_push_sent` on the device. `pushRefresh()` as the household goes live
  (`linkLiveStart` → `pushAfterLive`): permission taken away in the settings → `pushForgetDevice()`; else told again
  once a day, or at once when the household, the person or the language is not what the Worker was told.
  `pushTurnOff()` / sign-out (`signOutNow`) → `pushForgetDevice()` (unsubscribe + `push-forget` { endpoint }, no
  sign-in). Sent: `famSend` → `pushAnnounce(pushFamilyBody(m))` (someone else in the household), `talkSend` →
  `pushAnnounce(pushKitchenBody(pair, other, m))` (a LINKED kitchen only) — never during a Self Test, never when the
  server cannot. A tap: sw.js `notificationclick` opens `?chat=f:all | f:<uid> | k:<hid>` (read at start into
  `_pushChatAsked`, taken out of the address) or tells the open app (`mkn-open-chat`); `pushOpenChat(chat)`. sw.js
  `push`: shows `{ title, body, tag, chat }` with `renotify` — not while the app is on the screen (it chimes itself),
  except on Apple's devices. THE WORKER: `push-key` → { key }; `push-subscribe` (verified sign-in, confirmed address,
  member of `hid` by `meterMembership`; the endpoint must be at fcm.googleapis.com, *.push.apple.com, Mozilla's or
  *.notify.windows.com; ten devices a person) → D1 `push_subs` (endpoint, project, uid, hid, p256dh, auth, lang, words,
  at, sent_at, fails); `push-forget`; `push-notify` { kind 'family', hid, id } or { kind 'kitchen', pair, id }: the
  message READ FROM FIRESTORE WITH THE SENDER'S TOKEN, `by` the caller, written in the last ten minutes; family: the
  household's other devices (one person's for a message to one person), their owners checked against the members list
  at that moment (rows of those gone are deleted); kitchen: only with `households/<from>/links/<other>`, the other
  household's devices heard from in the last 45 days. Once per message (`counters` `push:<project>:<kind>:<id>`), at most
  40 devices, payload `{ title: '👪 <name> (to everyone)' | '💬 <household>', body: ≤300 chars, tag, chat, hid, u }`,
  TTL a day, Urgency high; 404/410 deletes the row, twenty other failures too. The key: Worker secret `VAPID_JWK`, made
  by the deploy job (`tools/vapid-key.mjs`: HMAC of the Cloudflare token → a P-256 private key; the same every deploy;
  never printed). Privacy Statement 1.18 (what is kept and why — consent, by turning it on —, the notification
  services as recipients, how long); ⚙️ → What leaves this device: "Your device's notification service (Apple, Google,
  Mozilla or Microsoft)", lit only while it is on here (`privacyEntries`). HELP: the help assistant's "🔔 CHAT
  NOTIFICATIONS WHEN THE APP IS CLOSED" line (where, Allow, what a notification shows, one switch per device, family vs
  linked kitchens, never one's own, the iPhone's Home Screen app, blocked → the phone's settings, the app chimes itself
  while on the screen, the phone's own sound vs the app's kitchen sounds in ⚙️ → ♿ Accessibility → 🎵 The sound, the
  45 days, encrypted); the 👪 CHAT WITH FAMILY MEMBERS and 💬 CHATS WITH LINKED KITCHENS lines point to it (v40.03); ✨ What
  can this app do → Cook together (v40.03): "Hear of a new message even when the app is closed — 🔔 at the foot of the chat window
  (on an iPhone, in the app on the Home Screen)." KNOWN GAP (told to Tony, 20 Nov): the family chat checks each
  recipient against the members list when the message is sent; a kitchen chat cannot (the sender may not read the other
  household's members), so a person removed from a linked household who never opens the app again may still be told
  of that link's kitchen messages until their device's 45 days are up. Self Tests
  `chat_notifications_switch`, `chat_notifications_announced`, `chat_notifications_shown_and_tapped` (the real sw.js
  handlers, through `tests/sw-probe.js`); Worker checks in `tests/worker-cors.mjs` (a separate RFC 8291 decryption).
- **⏳ The hourglass timer (v40.15).** Tony, 25 Nov 2026: "I would like to add 2 tools under the Tools menu: A simple
  calculator and a timer. I would like the timer to have a very unique design, but yet be intuitive and easy to use."
  Of five working designs (a cooktop, a measuring jug, an hourglass, a pie, a rolling pin): "I like the hourglass timer.
  However, I would like it to be able to count days as well (up to 31). It's timing controls should be different." —
  and of five ways to set it (three wheels, a turning dial, scoops of sand, writing it, a ready-at time): "Please use
  Option A". ··· More → 🧰 Tools → ⏳ Timer (`openKitchenTimer`, `#ktmOverlay`, the converter's `.calc-overlay` look).
  THE GLASS (`ktmGlass(svg)`, an SVG drawn once): two bulbs from one width function, the sand as two bands clipped by
  each bulb — the top one's level from the area left (`settled(frac)`), the bottom a mound — a dashed falling stream;
  animated by requestAnimationFrame only while the window is open (`ktmLoop`; `closeM` → `ktmClosed`). FLIP (a tap,
  a swipe of 36 px up or down, or Flip): rotate 180° over 620 ms, then the sand slides down to the neck in 360 ms;
  flipped while it runs, the time left becomes what had run (`total − left`), like a real one. TAP while it runs: it lies
  on its side (90°) — paused; tap again (or Stand it up): it stands and runs on. The sand runs out: Ready, the timers' own
  sound (v40.19, `timerSoundPlay`) and the phone's vibration (`timerRingHere`), a wobble, "The sand has run out. Flip it
  for another {1}." THE WHEELS: `#ktmWd` 0–31 days, `#ktmWh` 0–23 hours, `#ktmWm` 0–59 minutes — CSS scroll-snap lists
  (44 px rows, a gold band behind the middle one), read on scroll (`ktmWheelRead`); over 31 days → 31 days and the
  others back to 0; days, hours, minutes from left to right in every language — numbers are read left to right in
  Hebrew too (v40.18, `.ktm-wheels { direction: ltr }`; the labels under them in the reader's language, without letter
  spacing right to left); each a `role="spinbutton"` (aria-valuenow kept by `ktmWheelAria`, ↑/↓ move it; aria-disabled while
  locked); locked (`.ktm-locked`) while it runs or lies down — ↺ Reset lays the sand down and frees them. KEPT
  ON THE DEVICE (`mkn_hourglass`: chosen, state off/run/pause/done, total, ends, left): counted by the clock, so a
  phone that slept is not behind and the app closed loses nothing; `ktmCheck` once a second while it runs (and on
  return to the app) finds the end. THE HEADER: `#ktmPill` (⏳ and the time left, ⏸ when lying down, Ready pulsing)
  first among `.header-actions` while it runs, lies down or rings; a tap opens it. The time left: `ktmFmt` ('3 days
  4:12:05', 'one day 0:00:00', '1:05'); words: `ktmWords` ('1 h 30 min'). The server rings it when the phone is
  locked: key `hourglass` (below). Self Test `kitchen_timer_hourglass`.
- **🧮 The calculator (v40.15).** ··· More → 🧰 Tools → 🧮 Calculator (`openCalcPad`, `#kpadOverlay`; kpad*, because
  the ⚖️ converter has had calc* since long before). The sum being typed on top (`#kpadExpr`, 1,250 × 3 ÷ 4), the answer
  under it (`#kpadRes`: grey '= …' while typing, firm after =). `kpadEval(tokens)`: × and ÷ before + and −; a % after
  + or − is of the sum before it (200 + 15% = 230), alone a hundredth (40% = 0.4); 12 significant digits; ÷ 0 → "Cannot
  divide by 0". Keys: C ⌫ % ÷ / 7 8 9 × / 4 5 6 − / 1 2 3 + / ± 0 . = (LTR in Hebrew too); after = a digit starts
  afresh, an operator goes on from the answer; a tap on the answer copies it; the keyboard types (Enter =, Esc C — Esc
  on an empty pad closes the window —, Backspace ⌫). Self Test `calc_pad`.
  THE NOTEBOOK PAGE (v40.16) — Tony: "please change the design of the calculator to look like a page from a notebook.
  The buttons should be squerish and look pen-drawn by hand. The numbers and other content on buttons and display screen
  should also look handwritten with the same pen." `.kpad-modal`: cream paper (#fdf8ec) squared every 14 px in faint
  blue, a red margin line 33 px in from the side a hand starts from (`html[dir="rtl"]`: the right), a strip of tape at
  the top; the same in the dark theme (paper is paper — literal colours, as the other notebook pages). One ballpoint
  ink, `--kp-ink` #1d3a87 (the sum being typed and the grey preview in `--kp-ink2` #475c9b). The hand: Caveat (its
  Latin file has every figure and ÷ × − + ± %), Playpen Sans Hebrew / Arabic for those letters, from
  `fonts/legal-fonts.css` (`legalFonts()` on opening). `kpadInk()` (once): each key's text goes into a `.kpad-l` span
  and an `svg.kpad-ink` (viewBox 70 × 50, preserveAspectRatio none, `vector-effect: non-scaling-stroke`, 2 px) is drawn
  behind it — `kpadInkPath(W, H, rnd, {m, a, r, b})`: four corners jittered ±a, sides bowed ±b (quadratic curves),
  corners rounded r, the line begun 38 % up the left side and carried past its start at the end, as a pen goes round;
  seeded (`kpadRnd(4021 + i·97)`), so the page is the same every time. ÷ × − + and = gone over twice (`.kp2`), =
  shaded with slanting strokes (`kpadHatch`), ⌫ and ✕ drawn (`KPAD_BACK_SVG`), the screen boxed the same way
  (300 × 110); a pressed key fills faintly with ink. The answer after = is underlined twice (`.kpad-done`). The
  window's title is "Calculator" without the coloured 🧮 (the menu keeps it). A translation parked on a key is moved to
  its span, so a language change never writes the bare word over the drawing. The page scrolls on a short screen (a
  phone on its side) with its title and ✕ held at the top (`position: sticky`, the same paper behind them, lined up
  through `--kp-sheet`); the tape above them.
- **The phone's keyboard in the log (v41.69).** On a touch screen, 0.8 s after a box is taken in hand or the visual viewport changes size, `keyboardNote` logs (kind system) "The phone’s keyboard takes K of F px" with the box's id, type, offsetTop, innerHeight and installed/tab; F is the largest height seen with that orientation; under 100 px is no keyboard; once for each box and height (8 px).
- **🔢 The small number keys (v41.68).** Tony, from his iPhone: "When adding or changing a number, the keyboard is huge and obscures half the screen. Can we create a bespoke small numeric keyboard to show up instead?" and
  "might look nicer if we use the button design from the calculator we have?" On a touch screen (`npadTouch`: pointer coarse) every input that is type=number or has inputmode numeric/decimal gets inputmode="none" before it is focused
  (`npadReady`, on pointerdown and focusin) and `#npad` at the foot of the screen: 1–5 ⌫ / 6–0 ✓, with "." (inputmode decimal, a fractional step, or `data-np="."`), "/" or "−" (`data-np`). Not autocomplete="one-time-code". A number box that takes "." or
  "−" becomes type=text while the keys are used. The keys write with execCommand insertText/delete at the cursor (else at the end) and the box hears `input`, and `change` once when it is left. The number there is tinted (`.np-fresh`): the first digit replaces it, a second tap goes on from it,
  ⌫ takes one digit, held clears. `screenBox()` subtracts `npadHeight()`, so the window in use is fitted above the keys as above a keyboard (v39.79). `aria-owns` ties the keys to the dialog, and every open `aria-modal` is "false" while they are up (iOS 18's Safari hides them from VoiceOver otherwise); a CloseWatcher lets Android's Back put them away; a browser that shows its keyboard
  all the same (over 150 px: for 1.8 s where it came up over the keys, for 6 s where it was there before them and may be on its way down; `npadOverruled`, v41.70) gets it back (`_npOff`). Drawn with `kpadInkSvg` on the calculator's paper. The converter's large line answers (`calcAnswer`).
- **Over a phone's keyboard** (v41.71): `screenFitApply` marks the window `data-low` when under 70% of the page's height is left to it (by the height alone, not by the focus: a tap on a name takes the focus, and nothing may move under the finger). In it `--bottom-safe` is 0; `.sl-foot` (slow project's form) and the meal picker's `.ml-foot` are `position: static`, so the names found are not covered; `slowSuggest` brings the name's box up under the title. A new window with a list under a text box and a sticky button needs the same rule.
- **🚒 The kitchen fire brigade (v41.72).** Tony chose it of six ideas: "One red button for when something goes wrong: too salty, the sauce split, the caramel turned hard. Short answers by hand, no typing, and it works without a connection." In `kitchen-tools.js` too. `openFire({fix}|{over:1})` (index.html) → `fireOpen`
  (`#fireOverlay`: the house, z-index 1250 over a recipe) and `firePick(id)` (`#fireOneOverlay`: the answer). `HOUSE` = seven floors; `FIX` = `id: [floor, or '' for an emergency, name, [steps], good to know]`, 39 windows and 4 emergencies (fire, gas, burn, cut); `PIC` = a pen drawing for each. Doors: `#fireItem` under 🧰 Tools; `fireBtn(r)`, the red button under
  a recipe's steps (not where there are no steps); the Help’s link `fire-brigade`. Emergencies: `CALL`, a country's fire number as `tel:` links; `fireTimer` = 20 minutes on the app's timer. "Saved!" (`fireSaved`) = a flower in the window, until the app is opened again (nothing is stored). Advice must be checked against a source before it is changed (no potato against salt, no salt against sweet).
  **Offline:** `fetchToolsAhead` fetches the file 20 s after the start, so the service worker has it before it is needed. **Languages:** `firePhrases()` are pushed to `I18N_EXTRA` as the file loads; `i18nHarvestRun` loads the file first. Names of windows use `hyphens: auto` with limits (no split under nine or ten letters). Self Test `fire_brigade`.
  **The truck's way in (v41.76).** `.fb-street` has `overflow-x: clip`, and the truck drives only where a browser knows it. In a right-to-left window what lies outside on the left can be scrolled to: the truck's first 300 points made the window 284 points wider, and Safari left the sticky title bar that far aside (Tony's iPhone). **Nothing in a tool's window may begin its movement outside it without being cut off there**: Self Test `windows_open_no_wider_than_the_screen`.
  **The kitchen's own advice (v41.73;** Tony: "add to it an option to add more such advice and allow associating it with the relevant department (or create one if none of the existing ones applies)"**).** `OWN` in `kitchen-tools.js`, the slow projects' way: `households/<hid>/planner/fire` = `{items, by, at}`, items `a…` = an advice `{n, f: floor, s: [up to 8 steps], k: good to know, p: picture, w: who, at}`, `f…` = a department `{t, c: tint, at}`; merged by id, a queue in `mkn_fire_<hid|device>` for what was written without a connection, and what was written before there was an account goes to the household. "+ Add your own advice" stands over the roof and at the foot of the house (`fireAdd({id})`, `#fireEditOverlay`: what went wrong, what to do with a line for each step, good to know, department or "+ A new department", picture out of `MORE` and `PIC`). A name of a department that is there already is that department; a department goes with its last advice; an advice whose department is gone stands in the cupboard. Its window has a pencil. Everyone changes it (also readers); its writer, the owner and admins remove it (`OWN.mayRemove`). A form closed by mistake keeps its words (`draft`). At most 120; everything written by a person goes through `escH`, but **a textarea's words are set as `.value`, never through `escH`**, which makes `<br>` of a new line. Not in the languages' list: it is said as it was written. `slowWake` sends what waits (`fireSend`), `slowForget` clears it for another account. Rules: `doc == 'fire'`, ≤ 200 items. Self Test `fire_own_advice`.
- **🐟 The fishmonger's stall and 🥚 The egg (v41.82).** Tony, of six ideas: "I like 3 and 5". Both in `kitchen-tools.js` (modules `FISH` and `EGG`), by hand (no AI, no cost, no connection needed); facts checked against sources before they were written (listed in `docs/history/2027-01.md`): check again before a change.
  - **🐟** `openFish({fish, over})` → `fishOpen` (`#fishOverlay`, an awning and three crates of ice) and `fishPick(id)` (`#fishOneOverlay`), `fishFresh()` (`#fishFreshOverlay`). `F` = 24 fish `id: {k, f: crate w|m|o, s: what it is, n: names in nine countries (empty = no source, then not shown), b: bones, how: letters of HOW, alt: what takes its place, cold: must stay cold}`; `WORDS` = how a recipe may write each, in the app's twelve languages. `find(text)` searches the names and the words; a name being typed puts the filter out. `fishIn(line, amount)`: the longest name in the line, and nothing when the line or its amount speaks of a can, flakes, sauce, roe or oil, or the word means something else there ("bar", "dorada", "sole"). It must rather say nothing than guess. Door in a recipe: `.kt-fish`, a 44-point button beside the ingredient, once for each fish.
    The stand-ins stay within the same kind: never a lean fish for a rich one. Drawings are SVG made by `draw(id)`; dots and scales are laid by a formula, not by chance, so that a fish looks the same each time.
  - **🥚** `openEgg({b, over})` → `eggOpen` (`#eggOverlay`). `b` = minutes a 57 g egg from the fridge would take; `secs(b, g, cold)` = `(b − 1.3 from the counter) × (g/57)^⅔`, to the quarter of a minute. `STAGE` = raw, runny, jammy, creamy, hard, over (the last with the green ring). Sizes by weight, European or American with the measures of the app. `localStorage mkn_egg` = `{b, g, c, r: {e: when it ends, t: how long, b, d: done}}`: the time runs by the clock, so it goes on with the window closed and the app closed; `#eggPill` in the header; `bellSet('egg')` for a locked phone; `timerRingHere('egg', …)` when it is ready; Stop offers Undo. `boils(line)` finds the lines that boil eggs in twelve languages (`.kt-egg`) and where the slider stands for them. The word about small children, the pregnant and the old stands until the egg is hard.
  - **A new window of a tool goes into `closeM`'s list** (`kitchenToolClose`): without it ✕ only hides the window. Self Tests `egg_cut_in_half`, `fishmongers_stall`, `windows_open_no_wider_than_the_screen`.
- **🧂 The spice merchant and 🦉 The wise owl (v41.75).** Tony, of six ideas: "I like 3 and 6"; the owl was a curious child in the first drawing ("Can we please change the boy's face to a wise owl instead?"). Both in `kitchen-tools.js`, by hand (no AI, no cost, no connection needed), facts checked against sources before they were written: check again before a change.
  - **🧂** `openSpice({mix, over, need})` → `spiceOpen` (`#spiceOverlay`, a stall of twenty sacks on five shelves, a donkey for a merchant) and `spicePick(id)` (`#spiceOneOverlay`, the jar). `SP` = 40 spices `id: [name, colour, what to use in its place]`; `MIX` = `id: [name, shelf, where from, {spice: parts}, what for, allergies, …]`; `NAMES` = how a recipe may write each mix, in the
    app's twelve languages. `amounts(mix, ml)` turns parts into level spoons for a jar and **rounds down** (the mix must fit; an eighth of a teaspoon is the least, under it "a pinch"); `need` = just what the recipe asks for. Jars 30/60/100/200 ml, or 1/2/4/8 fl oz with American measures, or one's own. A tap on a spice = it is not at home: what replaces it, and it alone goes to 🛒. Beside an ingredient of an open recipe that is a mix: `.sp-door`, a small sack.
  - **🦉** `openWhy({id, over})` → `whyOpen` (`#whyOverlay`, the fridge door). `ASK` = 56 questions `id: [shelf, question, answer of two short sentences, rule]`; a rule is made of words of `LEX` (word lists in the twelve languages, packed) that must all be in the step (`!` must not, `@` anywhere in the recipe). `recipeTools(modal)`, called by `recipeExtras()` after a recipe is drawn, puts the owl's face (`.wy-ask`)
    beside a step, in slices of 12 ms; one question once in a recipe. It must rather say nothing than guess: `wise_owl_reads_steps` holds 672 sample steps in twelve languages and 134 that must stay without a face; add samples with every change of a word list. The answer is `li.wy-li` under the step (not a step: `currentLineCount` reads `data-line` only). Switch on the upper door of the window: `mkn_why_off`, for this device.
  - **🦉 The kitchen's own questions (v41.76;** Tony: "As with the fire brigade, please add an option to add more questions and answers to the list"**).** The store of 🚒's own advice became a factory, `ownStore({doc, key, letter, one, draw, forget, log})`: `OWN` (`planner/fire`, `mkn_fire_`, `a…`) and the owl's `own` (`planner/why`, `mkn_why_own_`, `q…`), the same rule for both in `firestore.rules`. A question `{n: question (90), s: answer (400), f: one of the six shelves or f…, m: words of a step (120, may be empty), w: who, at}`; a department `f…` = `{t, c, at}`, gone with its last question.
    `whyAdd({id})` (`#whyEditOverlay`, 🚒's form and its styles), `whySave`, `whyRemove` (its writer, or `hhMayDelete()`), `whyRename`, `whySend`, `whyForgetHere`, `whyClosed`; the lower door is drawn again on a change from another phone with the open note and the scroll kept (`doorDraw`). **Beside a step:** `besides(m, step)`: one of the words, from the beginning of a word (`cowPlain` on both sides; Hebrew's and Arabic's joined small words allowed before it; anywhere in Japanese and Chinese; three letters at least, two there); it comes before the owl's own question for that step, one owl to a step, each question once.
    An open recipe reads `planner/why` once an hour at the most (`own.peek()`), the window listens while it is open. `find()` keeps the owl's candidates per recipe and chooses anew at each drawing, so an own question appears and goes at once. Self Test `wise_owl_own_questions`.
  - **🦉 beside one ingredient or step (v41.78;** Tony: "in addition to the "B" and the Link also an option to add a owl for a specific ingredient or step … Once the question is saved and done, it will get back to the recipe"**).** `.owl-tool-btn` beside B and 🔗 in both rows of the editor (not in Notes) → `owlTool('ings'|'steps')` → `whyAdd({id, line, done, back})`: the line at the top of the form, `done(id)` once the question is kept, `back()` when the form closes (also with ✕): the same box, the same letter, nothing scrolled. A line that has an owl opens its question.
    **Which line (v41.79):** the one touched last, an ingredient or a step, whichever of the two owls is tapped (`owlTouched`); the one under the ingredients refused a step, and Tony tapped the step "repeatedly". No line, an empty one or a sub-title: it asks "Beside which line?" with all of them (`askChoice`), never a refusal. Tried on Apple's simulator: `ios/IconTry/owl.mjs` + `OwlTry.swift`, workflow `ios-close-try.yml`, what = owl.
    The question is the kitchen's like any other (`planner/why`). The recipe, or one recipe inside a collection, keeps only where it stands: `owls: [{q: the question's id, t: the line's first 80 letters without bold, i: 1 for an ingredient (its name; the amount when it has no name), n: which of several equal lines}]`, cleaned by `recipeOwlsClean` (60 at most), passed wherever `links` pass (part ⇄ recipe, a collection down to one, the draft) and kept in an earlier version (`historySnapshot`). `rlRehome` takes them off: another kitchen has not got the questions.
    In the editor `_editOwls` = `{q, i, k: the line's place}`; `owlFollow()` compares the lines with what they were (`_owlWas`) at every keystroke, move and use: the same words, else the most alike, else the same place; a line that is gone keeps its owl for Undo until the recipe is saved. `#f-owls` lists them under the links. In the recipe, the line renderers put `data-owl` on the `li`; `find()` gives such a step its own question first, and `faces()` puts the owl beside such an ingredient too. A removed question shows nothing in the recipe, and "this question is no longer there" in the editor. Self Test `owl_beside_one_line`.
  - `say()` of this file keeps "50 °C" in one piece in Hebrew and Arabic (it came out as "C° 50"). Self Tests `spice_merchant`, `wise_owl`, `wise_owl_reads_steps`.
- **🐄 The butcher's cow and 🏺 Slow projects (v41.67).** Tony: "I like #2 and 3. Please make them happen" (of six ideas nobody else's app has). Both in `kitchen-tools.js`, loaded by `loadKitchenTools()` on first use and kept by the service worker (`toolsFile`); index.html
  holds only what is needed before that.
  - **🐄** (`#cowItem` → `openCow({cuts}|{cut})`, `#cowOverlay`). `COW_CUTS` (index.html): [id, Hebrew, English], 1–19 and `picanha`, `skirt`, `hanger`, `cheek`, `tail`. `COW_CUT` (the file): nine lists of names, a line `say`, ways of cooking `how` (g grill, r roast, s slow, k smoke, m mince, d dry). The cow is one SVG, each piece `data-cut`, in the pen of the
    farm animals; the list under it holds every cut too (an SVG alone is nothing for a screen reader). `cowFind(q)`: by name in any language, accents or not, or by number. The card: `cowPick`; ways: `cowHow` (all that suit); `cowBuy` → `shopPutOn` on the supermarket list, department meat; `cowDry` → a drying project; the kitchen's own recipes with it: `cowRecipe(i)` opens one over the cow.
  - **`cowCutsInLine(line, name)`** says which cuts an ingredient line asks for: `COW_BEEF` (what makes a line or a recipe beef) and `COW_OTHER` (pork, lamb, chicken, fish … which rules it out; short words with borders: "ente" is in "entero"). A cut's name that is also something else (neck, shank, צוואר) needs beef in the line or in the recipe's name. `cowBtn(r)` on the open recipe.
    **`cowSay(id)`**: the name in the app's language, under the key "Beef cut: …" ("Chuck" alone is a person, "Skirt" a garment).
  - **🏺** (`#slowItem` → `openSlow({id}|{make,name,rid})`): the shelf `#slowOverlay`, one project `#slowOneOverlay`, the form `#slowEditOverlay`. Records in one map `M`, by the first letter of the id: `p…` a project {n name, k kind, r recipe, b began, l days, g weight, o share to lose, z finished, m what to change, w who}, `s…` a step {p, t, d from day, v every n days or 0, z last done, o},
    `e…` a line of the diary {p, y: n note / w weight / i photo / s step done, d, t, g, i}. `tasks(p)` what is due (a missed step stays due), `isReady(p)` (days over, or the weight reached), `lost(p)`. Dates are the household's calendar days (`mealToday`, `window._mealNow` in tests).
  - **Shared** like the meal plan: `households/{hid}/planner/slow` = {items, by, at}, written with merge, one record at a time; what could not be sent waits (`Q`) and wins over an older answer. Without an account `mkn_slow_device`, given to the kitchen after signing in. At most 660 records and twenty projects at once (`room`: the oldest finished ones go). Photos: `slowPhotos/{pid}` = {d, at}, a JPEG of about 100 KB, and on the device `slowimg:<pid>`.
    Who removes: whoever started it, the owner and admins (`hhMayDelete`).
  - **Reminders** (`bellPlan`, `bells`): on this device (`mkn_slow_bell` {h, on}), one a day, the next ten days that have something due, key `slow:<day>[:<project>]`, `bellSet(…, 1)`: one ring; the Worker keeps it six hours for a phone that is off. Renewed at each opening (`slowWake`); a tap: `slowFromBell`. Another account on the device: `slowForget`.
  - Self Tests `cow_tool`, `cow_in_recipes`, `slow_project`, `slow_project_shared`, `slow_reminders`, `kitchen_tools_words` (every phrase of the file is in `I18N_EXTRA`); stage: `toolsTestStage`.
- **⏲️ The timers' own sound (v40.19).** Tony: "give timers their own in-app sound, for example a mechanical
  kitchen-timer bell, separate from the message sound. That would at least work while the app is open". While the app
  is open a timer that ends (`timerRingHere`: the hourglass, a recipe's ⏱) rings with `timerSoundPlay()` — not the
  messages' chime, and not silenced by their 🔕. `TIMER_SOUNDS` (`mkn_timer_sound`, first choice `wind`): ⏲️ A wind-up
  kitchen timer — `timerStrikeBuffer`: one blow on a small steel dome, 2380 Hz with partials ×2.09, ×3.87, ×5.52 dying
  in 0.42/0.22/0.11/0.06 s and a 4 ms noise click, made once per sample rate; struck ~23 times a second for 2.4 s,
  slowing to ~12 in the last 0.6 s as the spring runs down, each blow a little uneven; twice, 3.6 s apart —;
  📟 An oven's beeps (2730 Hz square through a 3.6 kHz low-pass, three groups of four 0.12 s beeps); 🛎️ The kitchen's
  service bell (`CHIME_VOICES.bell`, twice three). `timerSoundOut`: gain 1.4 (the bell its own level) into the
  messages' compressor; `chimeCtx`/`chimeRest` shared. ⚙️ → ♿ Accessibility → `#timerSoundItem` "⏲️ Timer sound: …"
  (`timerSoundRefreshSettings` in `settingsGroupsRefresh`) opens `openTimerSoundSettings()` (three radios, ▶ Listen).
  Go-list `timer-sound`. A locked phone still rings with the phone's own notification sound. Self Test
  `timer_own_sound` (renders each voice offline: loud enough, not clipped, as long as it says; the timer's dozens of
  blows).
- **⏰ A timer rings when the phone is locked (v40.15, Worker v109).** Tony: "Yes. Please send a notification when the
  time is up on an iPhone and whatever is needed for Android, so it makes a sound while the phone is locked or while in
  another app." A web app makes no sound while it sleeps, so each timer is also handed to the Worker, which sends it
  back as a Web Push notification at that second. THE APP (`bell*`): `bellState(dev)` → 'on' (allowed here — a device
  that already allows notifications, the chats', is not asked) | 'ask' | 'off' (Not now / switched off, `mkn_bell` =
  '0') | 'blocked' | 'install' (an iPhone's browser) | 'unable'. `bellSet(key, ms, title, body)`: `bellSubscription()`
  (the chats' push address if there is one — made with the server's key, made again if that key changed, the chats
  told then) → `push-timer` { key, inMs, title, body, sub } (signed in; health `timers: true`); handed-over keys kept
  in `mkn_bell_keys` {key: ends}. `bellCancel(keys | all)` → `push-timer-cancel` { endpoint, keys } (no sign-in; the
  device's address is enough). `bellQuietDone()` on return to the app (and on a tapped notification): the rings of
  timers that have ended are let go. `timerRingHere(key, msg)`: vibrate; on the screen the chime three times and
  `bellCancel(key)`; a toast. `bellOffer()` as a timer starts: 'ask' → the bar `#bellOffer` ("🔔 Ring when the phone is
  locked?" Allow / Not now — Allow asks `Notification.requestPermission()` ON THE TAP, then hands over the timers
  already running, `bellResendRunning`); 'install' → once, a toast that only the Home Screen app can. ⚙️ → ♿
  Accessibility → ⏰ Timers ring when the phone is locked (`#bellToggleItem`, shown where the server can;
  `bellSwitch`). The chats' 🔕 no longer drops the browser's address while timers may ring (`pushForgetDevice`). THE
  STEP TIMERS (`startCookTimer`): by the clock (`_cookTimers[key].ends`), `bellSet('step:<recipe id>:<key>', secs,
  '⏰ Time is up', '<recipe name> · <the step's text>')`; stopped, or the recipe closed or redrawn (`clearCookTimers`)
  → `bellCancel`. THE HOURGLASS: key `hourglass`, body '⏳ The hourglass: <length>'; laid down or reset → cancelled;
  stood up → handed over again with what is left. sw.js shows `kind: 'timer'` with `requireInteraction` and a
  vibration; a tap opens `?timer=<key>` or tells the open app (`mkn-timer`). THE WORKER (v109): D1 `push_timers` (id =
  endpoint#key, endpoint, project, uid, p256dh, auth, due — this server's clock: `now + inMs`, so a phone's wrong clock
  does not matter —, ring, title, body, tkey, at); a second to 31 days (+ an hour); twenty a device, forty a person;
  three rings 30 s apart (`TIMER_RINGS`, `TIMER_RING_GAP`), each CLAIMED before it is sent (moved on, or deleted after
  the last — a cancel or another run wins); `MINUTE_CRON` '* * * * *' (worker/wrangler.jsonc) → `timerSweep`: the rings
  due before the next minute, each sent at its second (the cron may wait), a ring an hour overdue dropped; a timer due
  within 28 s is rung from the request that set it (`ctx.waitUntil`); 404 / 410 → all that device's timers go; TTL
  1800 s, urgency high. Self Tests `timer_bell`, `timer_notifications_shown_and_tapped` (sw-probe); worker-cors.mjs: 25
  checks (sign-in, real push service and keys, a plain key, 1 s – 31 days, due by the server's clock, two lines tidied,
  a ring at its second read back with a separate RFC 8291 decryption, 30 s later the next, then gone, cancel, all at
  once, set again moves it, two sweeps at once ring each ring once, 410, an hour overdue, under 28 s from the request,
  twenty a device, the hourly cron rings none, the minute's runs no daily sweep, no key → 503) — five deliberate breaks
  of the Worker each caught. Privacy Statement 1.20.
- **📍 Take me there in Help (v40.01).** Tony: a "Take me there" next to a Help answer's Details "and also inside the
  modal opening in response to clicking the Details button, in the appropriate places", "not … when it is not
  applicable". `HELP_PLACES` ([id, path, the item's function or #id, 'open' | 'show' | 'menu']) names 70 places in ⚙️,
  ··· More, 📁 Files & backup, + Add Recipe, the language and sort menus; `helpPlaceItem` finds each item in the page;
  `helpPlacesAvailable()` keeps those this person has (`helpPlacesRefresh` runs the menus' own refreshers; owner-only
  items for the owner; judged up to the item's section body, `settingsItemShown`). `helpGoRule()` is added to
  `helpSystemPrompt()` (every language): the places and the mark `[GO:<id>]` for a step that leads into one.
  `helpGoSplit(line)` → { text without the mark, place if this person has it }. `askHelp` puts `helpGoButton(place)` under
  the step's 🔍 Details (`.help-acts`, stacked); `showHelpDetail(topic, q, place)` puts one beside each of its own marked
  steps (`.help-drow`), or under the text for the step's place when it has none. `helpGo(id, {fast})`: closes Help and
  Details, opens the menu (`toggleDrop`), unfolds the section (`settingsGroup` / `moreGroup`), outlines the item
  (`.help-here`), then `el.click()` after 900 ms for 'open'; 'show' (switches, one-tap actions) is never pressed.
  v40.03 (Tony: "The "Take me there" button should appear both in the initial Help list … and inside the Details
  modal", with a Hebrew answer about importing from a URL that had none): the assistant does not always add the mark,
  least of all in the short first answer — so a line WITHOUT a mark that names a menu item as the menu shows it is
  taken to lead there: `helpPlaceNames()` (once per answer) = for each place this person has, the item's on-screen text
  (in their language) and the English of its path, normalised (`helpPlaceNorm`: no ** / ▾ / variation selectors / bidi
  marks, lower case), kept only if it cannot be an ordinary word (an emoji with its words, or two words and 8 letters),
  longest first; `helpPlaceInText(text, names)`; `helpGoSplit(line, names)` uses it only when there is no mark (a mark for
  a place the person lacks is not overruled). Each place's button once per answer and once per Details window. The label
  and its title through `i18nPhrase` (in the person's language however the button is drawn).
  HELP: the help assistant's "📍 TAKE ME THERE (v40.01)" line; ✨ What can this app do → Smart help: "Its answers come
  with 📍 Take me there: one tap opens the place it describes." (v40.03). Self Test `help_take_me_there`.
- **🗓️ Work Planner (v40.05).** Tony, 20 Nov 2026: "a Work Planner, located under More... The planner will suggest the
  best order of cooking several dishes / recipes, exploiting "quiet time" in some recipes to advance others. For example,
  if a recipe has a simmering step that takes 30 minutes, then a preparation step, from another recipe, could be fitted
  in that time." His answers: the AI reads each recipe (what it found is kept and used again); Propose order aims for the
  shortest total time only; a switch for 1 or 2 cooks; the plan is shared with the household. Then, the same evening:
  "Please also consider resources like number of stoves. This should be a 1-time question, to be kept and remembered.
  Also number of sous vids and other, similar resources … please add to the Select option on the main screen the option
  to "Add to work planner" … an option, in the planner, to clear the list, remove all or specific recipes … The
  resources, like stoves and others, should not be cleared, but they should be editable … Please allow selecting recipes
  from joined kitchens as well, not only from my own kitchen."
  - **Where:** ··· More → 🧰 Tools → 🗓️ Work Planner (`openPlanner`; the Tools heading's title "The Work Planner and the
    measurement converter" — v40.15: "The Work Planner, the timer, the calculator and the measurement converter"). One window, `#planOverlay` / `#planBody`, drawn by `planRender` from `planView()`.
  - **v40.06 — the screen to itself.** Tony, 21 Nov 2026, from his iPhone screenshot: "In order to save on screen space, Please move the kitchen resources section to a pop up modal, accessible via a dedicated button. Also expand the planner's modal to full screen. Also, please add an Undo button, in case something was clicked erroneously. In portrait mode, see attached, the recipe names get truncated. Please find a better way to show them while saving on vertical space. Please change the translation from גוש עבודה to יחידת עבודה."
    The window FILLS THE SCREEN (`#planOverlay` without padding; its card 100% × 100%, no corners; on a wide screen the
    content keeps to 960 px in the middle — `padding-inline: max(14px, calc((100% - 960px) / 2))`). Its TOP BAR
    (`.pl-top`: 🗓️ Work Planner, ↩︎ Undo `#planUndo`, ✕) stays while the rest scrolls — written as
    `#planOverlay .pl-card > .pl-top`, because the windows' usual sticky title (`.modal-overlay > .ask-card >
    div:first-child:has(> .modal-close)`) is more specific and pulls it up by the card's padding (top -22px: the bar's top
    padding gone, its ✕ at the screen's edge). Under it the toolbar: + Add recipe, **🍳 Your kitchen** (`.pl-kitbtn` →
    `planResForm(false)`: the equipment window, each piece by name and number — the chips that took four lines of the
    planner are gone, `planResLineHtml` with them), 👩‍🍳 Cooks 1 2. The introduction ("Note down the dishes…") only while
    the plan is empty.
  - **🍳 The kitchen's equipment — asked once** (`planResForm(true)` the first time the planner opens, while the plan's
    `res.asked` is false; `#planResOverlay`): how many 🔥 Stove burners (4), ♨️ Ovens (1), 🌡️ Sous vide devices (0), 🍲
    Pressure or slow cookers (0), 🍟 Air fryers (0), ⚡ Microwaves (1), 🍖 Grills (0), 🥣 Stand mixers (0) — `PLAN_RES`,
    the numbers in brackets offered first — and + Add other equipment: up to six of the kitchen's own (`c1`…`c6`, a name
    ≤40 and a number). Opened from the planner's 🍳 Your kitchen button (v40.06; until then a line of chips — icon, NAME
    and number — with ✏️ Edit, which took too much room); the legend under the chart names each equipment icon drawn on
    the bars (`planResLegendHtml`). (Tony, 21 Nov: "I do not understand the icons representing resources in my kitchen.
    Could you please make them clearer by adding titles to them or adding a legend or something?" — the first version
    showed the icons and numbers alone.) Save (`planResSave`); Close (`planResClose`) keeps the numbers as they are — the question is not
    asked again either way. Kept in the plan (`res = {n, custom, asked, no}`, `planResClean` makes sure of it: 0–20, a bad
    number → the usual one), so it is the household's: someone else in it is not asked. Changed with 🍳 Your kitchen
    (`planResForm(false)`). 🗑️ Clear the list never touches it.
  - **+ Add recipe** (`planAddMenu`, its own small window `#planAddOverlay`): 📖 Add from the recipe list / ✏️ Fill in
    manually / Close. **From the recipe list** (`planPickStart`): the planner closes, the recipe list goes into select
    mode with the select bar showing only 🗓️ Add to the Work Planner (`#selectBar.plan-pick`: `.sel-plan` shown,
    `.sel-grid` hidden). While choosing (`_planPicking`), the LINKED KITCHENS' cards stay in the list (`linkedInAllOn`;
    ordinary select mode hides them, its other actions being for one's own recipes) and a tap ticks them
    (`linkedCardTap` → `_planLinkedSel`, the card `.selected`) instead of opening them; the count adds them. Then that
    button (`planPickDone`) → the planner opens again with them (a linked one: `rid` 'L<household>:<uid>', `from` its
    kitchen's name, 🤝 on its row). ✕ Cancel, or ☑ Select again, goes back to the planner (`planPickEnd(true)`, from
    `cancelSelectMode` / `toggleSelectMode`). Own recipes are looked up in `recipes` itself (`let recipes` is NOT on
    `window` — a first draft looked in `window.recipes` and would have added nothing). Nothing to choose from (no
    recipes, no linked kitchen's): "There are no recipes in the list yet. Use ✏️ Fill in manually." **From the main
    screen:** ☑ Select → tick → 🗓️ Add to the Work Planner among the select bar's actions (`#selPlanAdd` →
    `planPickDone`: nothing ticked → "No recipes selected", select mode stays). **By hand** (`planManualForm`,
    `planManualAdd`): a name and the overall time ("45", "1:30", "1 h 30 min", "2 שעות" — `planMinutes`), one block of
    work; refused with "Give the dish a name." / "How long does it take? Write it in minutes." Twelve dishes at most; the
    same recipe once. **A COLLECTION IS NEVER ONE DISH** (v40.07 — Tony, 21 Nov 2026: "When adding recipes to the planner from a collection, do not add the entire collection but rather open a list of the recipes in the collection and allow the user to select which of the recipes in the collection should be added (there may be more than 1). It makes no sense adding a collection to the planer, only individual recipes"): `planAddRecipes` takes the collections out of
    what it was given and opens **📚 Which recipes from the collection?** (`planPartsChoose`, `#planPartsOverlay`): "A
    collection is not one dish: tick the recipes from it that you are making.", then per collection its name (🤝 if a
    linked kitchen's) and one tick box per recipe (its part), none ticked at first; a recipe already in the plan is shown
    greyed, "Already in the plan", and cannot be ticked; 🗓️ Add to the Work Planner (only with one ticked —
    `planPartsSync`) brings each ticked recipe in as a dish of its own (`planPartsAdd` → `planAddRecipes` again, with
    `_planPartOf`), Cancel adds none. The other recipes chosen with it are read meanwhile. A collection's recipe has the
    `rid` '<collection uid>#<part uid>' (a linked kitchen's 'L<household>:<collection uid>#<part uid>'; parts keep their
    own uid — `normalizePart` — and a uid is a UUID, so '#' cannot be in it), and `planFindRecipe` finds the collection,
    then the part — so ↻ and reading work on it as on any recipe. (`planStepsText` still reads a whole collection's
    method, for a plan made before v40.07.) Rids are kept up to 200 characters.
  - **The AI reads a recipe once** (`planRead`; `AI_MODEL_SMALL`, `PLAN_AI_SYSTEM`, 900 tokens, `planPrompt`: the name,
    servings, the number of ingredients, the numbered method, and the equipment ids with what each is, the kitchen's own
    by name, and that equipment outside the list is `"r":"other"` with `"rn"`: its name in ≤3 words in the app's language): the method in its order as blocks `{k:'w'|'q', m, s, r?}` — WORK (the cook is busy: chopping, mixing, frying
    while stirring…) and QUIET (it cooks or waits by itself: simmering, baking, resting, rising, chilling…), and `r` the
    equipment the block occupies for its whole time (a pot simmering: stove; frying: stove too, as work; roasting: oven;
    none for counter work or resting), and `"d":1` on a quiet block that waits until ANOTHER DAY (v40.09: marinating,
    brining or curing overnight or for days, a dough rising or a dish chilling overnight, soaking beans overnight — not
    cooking that ends the same day, such as a slow cooker on low for 8 hours). `planBlocks` makes sure of the answer:
    whole minutes 1–1440 for work and 1–43200 (30 days; v40.09: a week) for quiet time, `r` only a known id, `d` kept only on a quiet block,
    neighbours of a kind on the same equipment (and the same `d`) joined, at most 20, and a dish that starts quiet starts with a minute of
    work. The reading is kept in the plan's `maps` under `planKey(r)` ('r' + a hash of uid, name and method — a changed
    method is read again; the kitchen's own equipment is no longer part of it, since a reading now adds to it), at most
    80, newest kept, so the AI is never asked twice for the same recipe. ↻ beside a recipe (`planReread`) reads it again.
  - **What a recipe needs is added to 🍳 Your kitchen** (`planResFound`, before `planBlocks`; Tony, 21 Nov 2026: "When
    scanning the recipes, do you check for the resources they require. (e.g. Food dehydrator, sous vide, stove, etc.) and
    add them to the resources list at the top (if they are not there)? If not, then please do."): a block on usual
    equipment the kitchen has 0 of → it gets 1; `"r":"other"` → its `rn` becomes one of the kitchen's own (`n` 1, the
    first free `c1`…`c6`, preferring one no dish or kept reading points to — `planResFreeId`), or the one by that name
    already there (case and spaces aside; set to 0 → 1); a name that is one of the usual ones ("stove") is that one; no
    room for a seventh → left out. The block then points to it. Said ONCE after the batch of readings (`planResTell`, from
    `planAddRecipes`, `planReadMissing`, `planReread`): "Added to your kitchen: 🌡️ Sous vide devices, 🔧 Food dehydrator.
    Change it with ✏️ Edit if it is not right." / "There is no room for more equipment of your own: {1} was left out."
    WHAT YOU TOOK AWAY YOURSELF is not added back: `res.no` (≤20) holds what ✏️ Edit took away — a usual one set from
    above 0 to 0 (its id), one of your own removed or set to 0 ('~' + its name in lower case) — `planResDeclined`; a
    number above 0 again takes it off. Such a dish shows the ⚠️ line instead. One of your own removed: the dishes stop
    pointing to it and the readings that used it are dropped, to be read afresh next time (`planResForget` — its `c` id
    may go to another piece). Adding does not count as answering the one-time question (`asked` stays as it was), and if
    the equipment window is open meanwhile — its first question, when the recipes came from ☑ Select on the main screen —
    what was added shows in it at once (`planResFormSync`), so saving it does not take it away again. If the AI cannot answer:
    one block of the recipe's `prep` time (or 30 min), marked ≈, a toast, logged. While reading: "⏳ Reading the recipe…"
    in its row, and 🔀 Propose order waits.
  - **The rows (a Gantt chart):** each dish a row of three lines (v40.06 — Tony: "In portrait mode … the recipe names get
    truncated"): (1) `.pl-head`: ⠿, the NAME with the line to itself (two lines at most — `-webkit-line-clamp: 2` — then
    …; the whole name in its `title`), ✏️ for one by hand, 🤝 for a linked kitchen's, ✓ Done, ⏱ its own time (≈ if
    guessed); (2) the bar; (3) `.pl-foot`: 📌 ✓ ↻ ✕ (`planRemove`) at the start and "Until here" at the end. Three lines
    as before (the buttons used to share the name's line and left it a few letters — "Mus…" — on a phone held upright),
    so no more height, and each row's padding is 6 px. **The name opens the recipe** (v40.08 — Tony, 21 Nov 2026: "When clicking a recipe name in the planner, open the recipe on top of the planner. Once closed, return to the planner"): for a
    dish from a recipe still there (`planFindRecipe`), `.pl-name-go` (role="button", tabindex 0, a dotted underline; tap,
    Enter or Space) → `planOpenRecipe`: one's own in the recipe window (`openView`), a linked kitchen's in its read-only
    window (`openLinkedRecipeObj`), a recipe of a collection opens the collection scrolled to that recipe
    (`[data-coll-part="i"]`); gone → "That recipe is not in the list any more."; a dish by hand is not a link. The
    planner stays open under it: `#planOverlay` is inserted just BEFORE `#viewOverlay` in the page (`openPlanner`) —
    windows of the same z-index (200) stack in page order, so the recipe windows and all the recipe opens (they come after
    it) are drawn above the planner, while the planner still covers the app's sticky header (also 200, earlier). (A first
    try gave the planner z-index 199: the header then showed over it.) Closing the recipe (✕, Escape, a tap beside it)
    leaves the planner as it was. Escape closes the window ON TOP: `closeTopModal` orders the open windows by z-index and
    then page order (`modalsOnTopOrder`) — page order alone would have closed a later-made window under a higher one.
    `closeM` closes the planner's own windows their way (`closePlanner`, `planResClose`, `planPartsClose`, removing
    `#planAddOverlay`) — Escape used to only hide them, and a hidden planner stayed hidden at the next opening (it now
    always adds `open`). The bar with WORK as solid blocks and QUIET time as a thin line, a small 🔥 / ♨️ /
    🌡️… above a block that occupies equipment, positioned with `inset-inline-start` (so it mirrors in right-to-left
    languages); a faint line under each of the axis's times (`.pl-gl`, v40.11 — the scale is not even once folded); ⚠️
    "Needs 🌡️ Sous vide devices — your kitchen has none (counted as one)." when it needs equipment the kitchen has 0 of
    (`planShort`) — since a reading adds what is missing, that is equipment you set to 0 yourself. **As written** (before proposing): v40.11 — the dishes ONE AFTER ANOTHER in the list's order (each starts where
    the one above ends; until v40.10 every dish was drawn from 0:00, and Tony asked "I see activities in different recipes
    progressing at the same time. How would it work in real life?"), the scale = their sum, "Until here" = the
    time used one after another by the end of that dish, ⏱ Everything = their sum "(one after another)". **Proposed:** the
    rows in the order they start, the scale = the total, "Until here" = when that dish is ready, ⏱ Everything = the
    total, and beside it "One after another: h:mm". A dish waiting for a free cook or equipment is a dotted segment.
    Legend: Work · Quiet time · Waiting · The second cook (green).
  - **A multi-day recipe is planned only up to its first stop for another day** (v40.09 — Tony, 21 Nov 2026: "When adding a
    multi-day recipe, do not scale all recipes according to it, as it displays the other recipes as very small chunks of
    work. Instead, only display the part of the multi-day recipe up until the first multi-day stop (marination, brining,
    etc.) and scale the other recipes according to this part only. Do indicate that there are other parts, but do not take
    them into account when planning."). A STOP (`planIsStop`): a quiet block marked `d`, or any quiet block of
    `PLAN_STOP_MIN` = 720 minutes (12 hours) or more — readings made before the mark, and a block the AI forgot to mark.
    `planToday(blocks)` = { now: the blocks before the first stop, later: the stop and all after it }. Only `now` is in
    anything planned: `planLen` (⏱ its time, the scale as written), `planSchedule`'s jobs (🔀 Propose order, the total,
    Until here, the scale proposed), the as-written chart, and `planShort` (the ⚠️ equipment line — a roast of the next day
    needing an oven the kitchen set to 0 is not warned about). The blocks themselves are kept whole (in the plan and in
    `maps`, with `d`). The row shows ⏱ h:mm 🌙, and under its chart `.pl-later` (small, muted, italic): "🌙 Then, on another
    day: {1} — not planned here." — {1} = the stop's name ("Quiet time" when it has none) · its time + the time of all that
    comes after it ("Brine · one day + 3:30"; v40.11 — `planDur`: a day or more in days, "8 days", "7 days 6 h"). Not on a
    dish being read or one done and left out (`pl-off`). A dish that begins with a stop plans its minute of work only.
    v40.11 — the AI is told a wait of days is its whole time in minutes (a week 10080, 10 days 14400) and to leave out the
    time a finished dish only keeps or is stored (Tony's hummus had "174:14" after its soak — a week in the fridge read as
    cooking; his corned beef's 10-day brine came back as 4:00; his pork belly's 8-day cure was cut to a week).
  - **The waiting folded** (v40.11 — Tony, of a soup simmering 2½ hours beside short dishes: "the other recipes' blocks
    are barely visible. We need to find a way to scale the recipes only to the work that is going to take place today";
    of three proposals he chose this one). `planFoldCuts(rows, total)`: every stretch of `PLAN_FOLD_MIN` = 20 minutes or
    more in which no dish (left-out ones aside) has WORK, including one at the end; `planScaleMap(total, cuts)`: each fold
    is drawn `band` = min(14, 36 / folds)% wide, the rest shares what is left on one even scale (`x(t)` in %); `planFold(v)`
    adds both to the view, and the axis's times (`v.ticks`): 0, the time each fold ends (`.pl-tick-end`, written from that
    point onwards so it does not cover the fold's label), and the usual steps (`planStep` of the unfolded minutes) where
    there is room (9% apart, clear of a fold). The axis writes each fold's length at its middle (`.pl-foldlab`, "≈ 1:55");
    every dish's bar draws the folds striped (`.pl-fold`) and the times' lines (`planBarBack`). Blocks are placed with
    `x(a)` and `x(b) - x(a)` (at least 0.6%). Every dish keeps its place in time, so 🔀 Propose order still shows one dish's
    work inside another's quiet time; a tap's bubble is placed from the block's own style, as before.
  - **👩‍🍳 You** (v40.11, `planLanesHtml`; from two planned dishes, not while reading): a row (`.pl-lane`, not a `.pl-row`)
    above the dishes with ALL the work on the same scale and folds — "One thing at a time"; each block (`.pl-seg pl-w`)
    carries the dish's first letter when wide enough, and a tap shows "dish · step · h:mm". With two cooks after 🔀 Propose
    order a second row, "👩‍🍳 The second cook" (`.pl-lane2`, green).
  - **📋 Run sheet** (v40.11 — Tony: "a wonderful enhancement I would like to add as an option from the planner"; the
    button beside 🔀 Propose order, greyed while a recipe is read): `planRunOpen` → `#planRunOverlay` (v40.12: at the
    planner's z-index 200, inserted right after `#planOverlay` in the page — over the planner, under `#viewOverlay` and the
    windows after it; v40.11 had 1300; Escape → `closeM` → `planRunClose`; `closePlanner` removes it): "📋 Run sheet", "Each step in
    the order to do it — tick it as you go.", "Start at" (`<input type=time>`, now rounded up to five minutes the first
    time) and "Now". `planRunFill` lists `planRunSteps(planView())` — the plan as shown (proposed, or one after another):
    each block of work at its clock time (`planClock(start, minutes)`, 24-hour) with a tick box, the dish (bold), the step
    ("Work" when it has no name), · h:mm, · its equipment, · 👩‍🍳 1/2 with two cooks; "⏳ Nothing to do until {1} ({2})"
    where nobody has work for 10 minutes or more; "✓ {1} is ready" when a dish is (a multi-day dish: "🌙 {1} — the rest on
    another day"); "✓ Everything is ready" at the total (the dish that ends last has no line of its own). Ticks and the
    start are kept on the device (`PLAN_RUN_KEY` = 'mkn_planner_run': {start, ticks} — a tick's key is the dish's id, the
    block's index and kind+length, at most 300). `planRender` fills it again when the plan changes. v40.12 (Tony: "In the
    run sheet, clicking a recipe title should open the relevant recipe, on top of the sheet. Closing it gets you back to the
    sheet. Clicking the checkbox retains the existing functionality of marking the step as done."): a step is a `<div>`
    (was a `<label>`) — the dish's name (`planRunName`: `.pl-run-name.pl-name-go`, role=button, tabindex 0, dotted
    underline; plain bold for a dish by hand or a recipe no longer there) opens the recipe with `planOpenRecipe` (tap, Enter
    or Space; `event.stopPropagation()` so it does not tick); the tick box marks the step done (`planRunTick`, its
    aria-label "Mark as done"), and a tap elsewhere on the row still ticks it (`planRunRowTap`). The names in "✓ {1} is
    ready" / "{1} — the rest on another day" are the same buttons (`planRunPhraseName`), the sentence in one `<span>` (the
    line is a flex row: loose pieces got the gap between them). `planner_run_open` checks it.
  - **↩︎ Undo** (v40.06, in the top bar; `planRemember`, `planUndo`, `planUndoBtn`): before each change made here —
    ✕, + a dish (recipes or by hand), ⠿/↑↓ a move, 📌, ✓, 👩‍🍳 cooks, 🔀 Propose order, 🗑️ Clear the list, Save in 🍳 Your
    kitchen, ↻ — the plan is remembered (`_planUndo`: JSON of the items, cooks, proposed and equipment, as `planOut` gives
    them; at most `PLAN_MAX_UNDO` = 20, the oldest dropped); ↩︎ Undo puts the last one back through `planClean`, saves,
    and says "The last change was undone." Adding recipes that were all already there takes its memory back. The kept
    readings (`maps`) are not undone — a reading is not a change. Greyed with nothing to undo, and while a recipe is
    being read. FORGOTTEN when the plan changed elsewhere: the listener taking someone else's newer copy empties it, and
    so does opening the planner when the plan's `at` is not the one this device last saved (`_planUndoAt`, set in
    `planSave`) — undoing then would throw their change away. The button's label is the app's "↩︎ Undo" (already
    translated); "Undo the last change" is its title.
  - **🔀 Propose order** (`planPropose` → `planSchedule(todo, cooks, res, { pins })`, then the list takes the order found —
    `s.order`; dishes done are left out, see "By hand" below): quiet time needs no cook; work needs one
    (of 1 or 2); a block with `r` needs one of that equipment free (the kitchen's number; 0 counts as one and is
    returned in `short`; a removed own piece limits nothing). At each moment the earliest block that can start, starts;
    of those that can start then, the dish first in the order of priority (cook and equipment units: the one free
    earliest). Every priority order is tried for up to 7 dishes (5,040 orders); more dishes: the longest first, the most
    quiet time first, as written, and 4,000 seeded shuffles. The best: the shortest total, then the least waiting, then
    the first found — so the same plan gives the same answer. Checked: A (10 work, 30 quiet, 5 work) and B (20 work),
    written B first → 45 min, B in A's quiet time; A and C (60 work): 75 min with one cook (A waits 30), 60 with two; two
    pots of 30 min simmering: 65 min with one burner (the second waits), 40 with two; frying 10 and simmering 30 on one
    burner: 42; two roasts of 60 min: 130 with one oven, 80 with two. Adding or removing a dish takes the plan back to "as
    written".
  - **By hand (21 Nov).** Tony: "1. Ability to drag and drop (reorder) the recipes 2. Ability to pin a recipe, so the planner
    would have to consider it's location in the list without being able to change it 3. A search box at the top of the
    recipe picker (seme as on the main page) 4. When clicking a section in the graph (either block or line) the name and
    duration of the relevant step will appear above it. Also, please add the ability to mark a recipe as completed." His
    answers: a pin keeps the dish's place in the order; a dish done stays in the timeline, greyed, the others' times not
    changing — and then: "If I mark a recipe as Done and also click the "Propose Order" button, the planner should not
    consider the Done recipe in the planning"; the picker stays the main list, its search box held at the top.
    - **The list's order is the order the dishes are STARTED in** (`planSchedule`: a dish begins only after the one above it
      began, and never earlier than it; `began`). Proposed, the rows are the list itself (no sorting by start time);
      `planView` times the list as it stands (`{ fixed: true }`), so after a drag the times show that order.
    - **⠿ drag** (`planDragStart`: pointer events on the handle, `touch-action: none`; the row follows the finger, the
      others make room, `planMove(id, to)` on letting go; keyboard ↑ / ↓ on the handle, `planDragKey`, focus kept). A
      plain move: the user may move a pinned dish too.
    - **📌 pin** (`planPin`, `it.pin`): 🔀 Propose order tries only orders that keep pinned dishes at their places
      (`opts.pins`; the free dishes are permuted into the free places — `place`).
    - **✓ done** (`planDone`, `it.done`): greyed and ticked (`.pl-done`), still in the timeline, everyone else's times as
      they were. 🔀 Propose order plans only the dishes not done and marks the done ones `skip`: they come last
      (`planTidy`), without a bar, handle, pin or ↻ (`.pl-off`), out of the times and the total. ✓ again clears both.
      Everything done: "✓ All done." and Propose cannot be pressed.
    - **A tap on a block or a line** (`planSegTip`): the step's name — or Work / Quiet time / Waiting — and its time (and
      its equipment, and the cook when there are two) in a bubble above it (`.pl-tip`, centred on the segment, kept inside
      the bar at the ends, mirrored in RTL); another tap, or a tap elsewhere in the window, hides it. The thin lines get a
      18 px tall invisible tap area (`::after`).
    - **Search while choosing:** `headerSlidePx()` is 0 while `_planPicking` — the header and its search box stay at the
      top of the screen (on a phone it otherwise slides away as the list scrolls); the page goes to the top when choosing
      starts; the search finds this kitchen's and the linked kitchens' recipes, ticks are kept while searching, and what was
      in the search box before choosing is put back after (`_planPickQ`).
  - **👩‍🍳 Cooks: 1 / 2** (`planCooks`): with two, two work blocks may run at once; the second cook's blocks are green.
  - **🗑️ Clear the list** (`planClear`): asks first ("Every dish is taken off the plan, for everyone in your household.
    Your kitchen’s equipment stays as it is."); the dishes go, the equipment and the kept readings stay. ✕ removes one.
  - **Shared with the household:** `households/<hid>/planner/current` = { items (≤12: {id, kind recipe|manual, name, rid,
    key, from, blocks, guess, pin, done, skip}), cooks 1|2, proposed, by (the writer's uid), at (ms), maps (≤80), res {n, custom (≤6),
    asked, no (≤20)} }; a copy on the device (`mkn_planner`). Saved at each change (`planSave`: the device first, then the
    household; a refused save says "The plan could not be shared with your household just now — it is kept on this
    device." and is logged); read at opening (`planLoad`: the newer of the two by `at`); while the window is open a
    listener (`planListen`) takes a NEWER copy from someone else and redraws (its own save coming back has the same `at`
    and is ignored); closing stops it. A copy from the cloud is made sure of (`planClean`). Signed out: on this device
    only ("Kept on this device (sign in to share it with your household)."). Rules: any member writes (readers too —
    planning is not editing recipes), only that one document, only those keys, `by` = the writer, ≤12 items, ≤80
    readings, `res` a map of only n (≤12) / custom (a list ≤6) / asked / no (a list ≤20); admins delete; deleting the household takes it
    (`householdWipe` kinds include 'planner'). Rules tests: 20 in `tests/firestore-households-rules.test.mjs`.
  - Self Tests: `planner_order` (times read, blocks and their equipment made sure of, the scheduler's plans always true —
    each dish in its own order, no cook doing two things, never more of a piece of equipment than the kitchen has, no dish
    beginning before the one above it, the total right — and shortest on the cases above, with and without equipment, the
    list as it stands, pinned dishes kept at their places, 6 and 9 made-up dishes with one pinned, the same answer twice;
    it found the two-cook case where a dish began before the one above it was waiting for a burner), `planner_window` (the equipment asked once and kept, ✏️ Edit, the window end to end on the device with a
    stand-in AI: read once with the small model and told the equipment, the marks on the blocks, scaled to the longest,
    Until here, propose, 2 cooks, ↻, the same recipe twice, kept readings, what a recipe needs added to the kitchen — a
    sous vide at 0, a food dehydrator named by the AI, the same name from two recipes once, said in one message — and what
    ✏️ Edit took away not added back, with ⚠️ on the dish, readings while the first question is open shown in it, ≈ when the AI fails,
    kept on the device, twelve at most, Clear the list asks and keeps the equipment, closing the first question),
    `planner_arrange` (a drag by real pointer events on the handle — the rows follow and make room, the order is kept and
    timed as it stands —, ↓ on the handle, 📌 kept by Propose, ✓ done keeps everyone's times, Propose leaves it out, ✓ again,
    all done, the tap bubble on a line and a block, hidden by a second tap or a tap elsewhere), `planner_pick` (the select
    bar while choosing, a linked kitchen's card ticked and brought in, the search box held at the top and searching both
    kitchens with the ticks kept, Cancel and ☑ back to the plan, 🗓️ among the ordinary select bar's actions, an empty
    list), `planner_shared` (a stand-in database: the
    household's document with the equipment, the newer copy wins, someone else's change — dishes and equipment — appears,
    a refused save, clearing keeps the equipment, the listener stops, the household wipe; someone else's change empties
    ↩︎ Undo), `planner_pick` also checks (v40.07–v40.08) a collection's recipes offered, ticked, greyed and cancelled, and a dish's name
    opening its recipe above the planner (above the header too, under the recipe's own windows) — own, a collection's at
    its recipe, a linked kitchen's — Enter on the name, closing back to the planner as it was, a dish by hand not a link,
    and the planner closed properly the way Escape closes; `planner_undo` (v40.06: the window fills the screen, its top bar with the title, ↩︎ Undo and ✕ stays when
    scrolled to the end; each name on its own line with only the handle beside it, two lines at 340 px rather than cut;
    the buttons and "Until here" under the bar; ✕ then ↩︎ — back at its place, kept, said; move, 📌, ✓, cooks, Propose
    undone one by one, newest first; Clear the list and the equipment undone; 20 at most; greyed while reading; forgotten
    when another device saved a newer copy); `planner_multiday` (v40.09: a turkey — 20 minutes of work, a brine of a day
    marked `d`, 30 of work, 3 hours in the oven — and a salad of 15: the turkey's ⏱ 0:20 🌙 with one block at 100% and the
    salad at 75%, the note under the chart naming "Brine", "24:00", "+ 3:30" and "not planned", no ⚠️ for the oven of the
    next day at 0, Until here 0:20 0:35 and Everything 0:35 as written and proposed, no note on the turkey done and left
    out, the prompt asking for `"d":1`, and a reading's `d` kept in `maps`); `planner_order` also checks `d` kept apart
    and quiet time up to a week, `planToday` with a marked stop, 12 hours unmarked (a stop) and 10 hours (not), a dish
    beginning with a stop, `planLen`, the schedule and `planShort` of the first day only, and `d` through
    `planBlocksOut`/`planClean`; `planner_fold_run` (v40.11: the fold's arithmetic — 90 minutes folded, 19 not, the end, a
    dish left out, x() on 135 minutes, four folds at 9% each, even without folds; `planDur`; the AI's storage and 14400
    rules; a pork belly, a soup simmering 150 minutes and a corned beef: one after another (0, 15, 209), the fold 33–183
    "≈ 2:30", "3:03" after it, the band 14% in each chart, 15 minutes at 15×86/89%; 👩‍🍳 You with the five blocks never
    overlapping, a tap naming the dish and step, still so after Propose, a row for the second cook; 📋 Run sheet on top of
    the planner, the start now in fives, 17:00 → the clock times of the plan's work in order, the long break with its
    times, the dishes ready and Everything, a tick kept and still there when opened again, following the plan (a dish
    taken off, a multi-day dish's "— the rest on another day"), closing back to the planner; the help line);
    `planner_run_open` (v40.12: a recipe and a dish by hand; the recipe's names are buttons, the hand dish's not; a tap on
    the name opens the recipe over the run sheet — above it as Escape sees it (page order, then z-index), the run sheet
    over the planner and the header — without ticking; closing goes back to the run sheet; Enter too; the tick box ticks,
    a tap on the row's time undoes it, on its words ticks again; the help line). Knock-out: all nine fail without their
    code.
  - HELP: the help assistant's "🗓️ WORK PLANNER (v40.05–v40.11)" line (v40.09 adds A MULTI-DAY RECIPE to THE AI READS;
    v40.11 adds FOLDED WAITING, 👩‍🍳 YOU and 📋 RUN SHEET before ↩︎ UNDO, one after another before proposing, days) — rewritten whole for v40.06 (Tony: "Please update
    the Help as well") in the order a person meets it: THE WINDOW (full screen, the top bar with ↩︎ Undo and ✕, the
    toolbar), YOUR KITCHEN'S EQUIPMENT (asked once, the 🍳 Your kitchen button, what a reading adds, what you took away),
    ADDING DISHES, THE AI READS, EACH DISH'S ROW, THE ORDER (drag, Propose, 📌, ✓, cooks, totals, Clear), ↩︎ UNDO, SHARED;
    the button labels written exactly as on screen, so `helpGlossary` gives a non-English answer the person's own labels;
    and "In Hebrew, a block of work is called 'יחידת עבודה' (never 'גוש')". `planner_undo` checks the line says each of
    these (and no longer sends anyone to ✏️ Edit for the equipment); `HELP_PLACES` 'work-planner' (📍 Take me there opens
    it); ✨ What can this app do → Cook: "Cooking several dishes at once? The 🗓️ Work Planner fits one dish’s work into
    another’s quiet time and shows when everything will be ready." Privacy Statement 1.19: the plan — dishes, readings
    and the kitchen's equipment — is household content, and a recipe's name and method (with the kitchen's own
    equipment names) go to Anthropic once to read its work, quiet time and equipment.
  - **Translating it:** 93 phrases by hand in all 11 languages (v40.11: "one day", "{1} days", "{1} h", "👩‍🍳 You",
    "👩‍🍳 The second cook", "One thing at a time", "📋 Run sheet" (Hebrew "📋 רשימת השלבים"), its hint, "Start at", "Now",
    "Nothing to do until {1} ({2})", "{1} is ready" (Hebrew "מוכן: {1}" — a dish's name may be feminine), "{1} — the rest
    on another day", "Everything is ready"; v40.09: "Then, on another day: {1} — not planned here.";
    v40.07: the three of 📚 Which recipes from the collection?; v40.06: "🍳 Your kitchen", "Undo the last change", "The
    last change was undone.", the first question's and the "Added to your kitchen" message's endings now name 🍳 Your
    kitchen; "↩︎ Undo" filled in for Hungarian and Portuguese). Hebrew: a work block is "יחידת עבודה" (Tony, 21 Nov:
    "Please change the translation from גוש עבודה to יחידת עבודה") — feminine, so "יחידת עבודה אחת"; no "גוש" is left
    in he.json. Two traps met: a ternary inside `toast(...)` or an
    `askConfirm` message makes the harvest store "{1}A{2}B" as one junk phrase — put the choice in a variable first; and
    a phrase with a clock time ("1:30") is taken for a date and never translated (`i18nLooksLikeDate`) — the examples
    say "45 or 90" instead. A placeholder or text with numbers is looked up with the numbers as slots ("e.g. {1} or
    {2}"), so that is the key to list and translate. Text built in code (the ⚠️ line, a title) goes through
    `i18nPhrase` with a `{1}` template and is marked `data-no-i18n`.
- **📅 Weekly Meal Plan (v41.37).** Tony, 26 Dec 2026, on the audit's idea C1: "OK. Put it under tools and create clips for it."
  - **Where:** ··· More → 🧰 Tools → 📅 Weekly Meal Plan (`#mealItem` → `openMeals(iso)`), first in the section; 📅 Meal plan on an open recipe, on each recipe of
    a collection and on a linked kitchen's (`mealFromRecipe(ref, linked)`: which of the next fourteen days?, with what each day already has). Three windows made when
    opened and removed when closed (`mealCloseOne` from `closeM`): `#mealOverlay` (full screen, under the recipe windows like the Work Planner, so a dish's recipe
    opens over it), `#mealPickOverlay` (+ Add a dish), `#mealShopOverlay`. All `data-no-i18n`; every word through `waSay`/`mealSay` and listed in `I18N_EXTRA`.
  - **The week:** seven days from the reader's own first day of the week (`mealFirstDay`: the browser's `Intl.Locale` week info, else the known countries; Hebrew:
    Sunday), ‹ › from three months (thirteen weeks) back to half a year on; today has a frame. A dish: photo or emoji, its name (opens the recipe), its number of servings − + (a recipe
    whose servings are a yield, "24 cookies", or has none: ×½ … ×4), ⇄ another day, ✕ with Undo. A line without a recipe ("Leftovers"). 🗓️ on a day with two dishes or more
    hands them to the Work Planner (`mealToPlanner` → `planAddRecipes`). An empty week offers 🔁 Copy the week before. At most 12 dishes a day, 150 from this week on.
  - **🗑️ Clear the list and 🕘 History (v41.40).** Tony, 27 Dec 2026: "In the weekly planner, please add a Clear list button and a way to save history for 3 months back." Two
    buttons under the week's name (`.ml-bar`). 🗑️ (`mealClear`; only on a week from this one on that has dishes) asks, then empties the week on the screen, with Undo; what it takes out is
    not deleted but goes into the history: the same dish under the same id with `h` for its `m`, and `c`, when it was cleared (an older version of the app passes over
    such ids; two people clearing at once write the same ones). 🕘 (`#mealHistOverlay`, `mealHistory`): the weeks that have passed and the cleared lists, newest first, with their dishes by day; a name opens its
    recipe; 🔁 Plan it again (`mealAgain`) puts them on the same weekdays of this week or one of the next three, nothing twice; ✕ takes one out, with Undo. Kept thirteen weeks (`MEAL_BACK`; a cleared list from the day it
    was cleared), at most 500 dishes with everything (`MEAL_ALL`, the oldest go first); `mealPrune` as the plan is opened. The rules allow 600.
  - **A dish that is not in the collection (v41.41).** Tony, 27 Dec: "Adding a meal that isn't in my collection is not supported." It was, but only as a line that came once something was typed,
    and Done threw the typed words away. In `#mealPickOverlay`, always under the search box: `#mealOwn`, ✏️ Something without a recipe (asks what; with words in the box it adds them). The button at the
    bottom (`#mealPickGo`, `mealPickDone`) says Add “…” while the box holds words that are not on the day yet, and adds them (a recipe of exactly that name: the recipe), then Done. Enter does the same when nothing or
    exactly one name fits; when several recipes fit it only puts the keyboard away. Lines without a recipe stand in the list, ticked; a tap takes them off.
  - **Open the plan** in the message after 📅 on a recipe closes the recipe windows first (`mealFromToast`): the plan stands under them, so it used to open unseen (Tony, 27 Dec).
  - **Shared:** `households/<hid>/planner/meals`. **Each change is merged by the dish's id** (`set({items:{<id>: dish | deleteField()}, by, at}, {merge:true})`), never the
    whole plan written over, so two people planning at once lose nothing. What could not be sent waits on the device (`q` in `mkn_meals_<hid>`) and goes with the next
    change or opening. Signed out: this device's alone (`mkn_meals_device`), taken into the kitchen's at the first sign-in. The local copy goes with the others when
    another account or household uses the device (`localCopyKeys`).
  - **🛒 Shopping list for the week:** the days still ahead that have dishes, as chips to switch off; every ingredient at the planned amount; the same thing added up — first by
    the device (`mealSame`: the same name; `mealAmt`/`mealSum`: weights and volumes in one unit), then, for lines that share a word (`mealAlike`), by the small AI model
    (`mealCombine`, the same instructions as the Bring! window: `bringCombinePrompt`); no connection or no AI: the device's own sum stays. A number without a measure is bought whole (`mealWhole`: 1.25 cabbages → 2, rounded up only after everything is added up); weights and volumes are written in the recipes' own letters (גרם, ק״ג). What the pantry holds is unticked
    and says so (`mealAtHome`, whole words). Each line says which dishes it is for. 📲 Open in Bring! (`bringHandOff`) or 📤 Send or copy the list.
  - Self Tests `meal_plan_week`, `meal_plan_history`, `meal_plan_no_recipe`, `meal_plan_from_recipe`, `meal_shopping_list`, `meal_plan_shared`; rules checks in `tests/firestore-households-rules.test.mjs`; two devices at once in `tests/e2e-sync.mjs`; four screens in
    `tests/screen-walk.js`. Help: 📅 WEEKLY MEAL PLAN and 🛒 SHOPPING LIST FOR THE WEEK. Privacy Statement 1.23.
- **🛒 Shopping list (v41.42).** Tony, 27 Dec 2026: "is there a way to add a shopping list app inside the Tools menu, which could be opened independently by clicking an icon on the screen?" and "Please keep large
  buttons, shopping history, items disappearing from the screen when clicked, or reappearing when clicked from history. Arranged by departments, draggable. 3D buttons with click indication and a clicking sound. Visible to all household members."
  - **Where:** ··· More → 🧰 Tools → 🛒 Shopping list, first in the section (`openShop`, `#shopOverlay`, full screen, under the recipe windows); 🛒 Shopping list among a recipe's buttons, a collection recipe's and a linked kitchen's
    (`shopFromRecipe`: its ingredients with ticks, scaled, the pantry unticked); 🛒 Put on our shopping list in the meal plan's list (`mealShopPut`). Bring! stays beside it.
  - **The screen:** what to write in (`shopAdd`; commas, `shopParse`: "2 kg flour", "milk x2"), offers while typing (`shopOffers`: bought before, then the words of this language), departments with their things as raised keys in the department's colour (`.sh-tile`,
    on a phone a third of the width × 104 px, white text at 4.5:1), two big keys at the bottom: To buy (with the count) and 🕘 History, by the day it was bought. A tap (`shopTap`): the key goes down, clicks, shows ✓ and shrinks away; the others close up only half a second after the last tap, so nothing
    moves under the finger. From the history: back on the list, with its amount — unless that came with a recipe over a day ago. ↩︎ undoes up to thirty steps.
  - **The blocks** (v41.60; Tony: "We do not use department headers. Instead we just give distinctive colors to the buttons … Buttons of the same department will clamp together in Tetris-like shapes … The entire board will constantly shift … the shape which lost a button will keep its place while the other shapes will arrange themselves around it … falling into place. No more than 1 second long"; "Always 3 across"). `.sh-board`: squares of 104 px (112 from 600 px), three across under 580 px (`shopCols`), more where there is room. No names; a `<section aria-label>` per department for screen readers. Each button carries a `.sh-sq` per square, which goes up to its neighbours of the same department (`sh-js/je/ju/jd`, a thin line between them) and keeps a gap to the others. Where a piece turns inwards (joined at two sides, another piece in the corner between them) a `.sh-in` rounds it: 21 px, the 14 px of the corner that stands in it and the 7 px of the gap, so both curves have one centre; mirrored with `scaleX` for the other side and for right to left.
    `ShopBoard` (pure logic): `at` square → department, `who` department → things, `big`, `put` thing → square(s). `pack`: the departments in their order along a path that turns at each row's end, then `rounder` exchanges squares for rounder pieces, `tidy` seats the things in their own order. `take(id, keep)`: the piece keeps its place (one of its own closes a gap that would split it); `fill` lets the empty square travel to the last row (`chain`: cheapest path; a piece takes the square with one of its own; a department of one thing can jump), `hop` moves a whole small department, `lend` lets the staying piece give one of its own if that leaves fewer empty; only with more than two empty does it give way (`gave`). `add` / `grow`: the same in reverse. A shape fits (`fits`) when it is whole and has room for its doubles (`pairs`, a matching); `seat` then moves as few things as it can.
    `shopSizesOf` tries each content once in a hidden board: fits → 0, fits smaller (`.sh-snug`) → 1, else two squares → 2 (`.sh-wide`, `.sh-tall`; `shopTrim` for the longest notes, `.sh-cut`). `shopArrange` keeps the board between drawings (`_shopBoard`; anew for another list, order or width, or more than twelve changes; the last 15 arrangements are kept, so Undo restores one). `_shopMine` = the department of the last tap. `shopSlide`: what moved slides (320 ms); `shopFalls`: on opening or changing lists, the lowest piece first, 480 ms each, under 1 s together; neither with prefers-reduced-motion.
    The colours (`SHOP_DEPS`): chosen by a search for the largest distance between any two, also as seen by red-green blind eyes, with white at 4.5 : 1. Since v41.62 there are nine more, for what is not food (kitchen, textile, electric, tools, furniture, garden, clothes, office, gifts; Tony, of a list for a new home: "None of the items in the attached was identified or assigned a category"): no room was left among the dark colours, so these are light and carry dark words (`shopTint`: `--t` the words, `--ln` the thin lines, `--ab` behind an amount). ↕️ The order of the departments (`shopOrder`) at the end of the list is the key to them: it shows those the list has things in (`shopDepsHere`), ▲ ▼ pass the next one shown, Show all the departments adds the rest. An order saved before v41.62: the new ones stand before Other things (`shopDepOrder`); `firestore.rules` takes up to forty. In 🕘 History the day stands in a bar beside its things (`.sh-side`, v41.58).
  - **📝 Details** (v41.43, `shopChange`; a long press, let go or held on for a second; a mouse held still or its right button; ✏️ and a tap): amount by − / + (`shopDetStep`; 1, kg and L by 0.5, g and ml by 50) and fourteen measures (`SHOP_MEASURES`: one / more than one in twelve languages, `shopMeasureWord` with `Intl.PluralRules`; g ↔ kg and ml ↔ L are converted), Type or brand (`y`, 60), Note for whoever is shopping (`m`, 120); folded: name and department; delete. The thing's button is drawn at the top as it will look. Save, Enter and a tap beside the window keep it, ✕ does not. On the button (`shopTileIn`): picture, name, kind, amount, note. The amount stays one text (`a`, "2 bottles", in the writer's language): `shopAmt` reads it, `shopSum` adds the same measure up in any of the languages.
  - **🖼️ Picture or photo** (v41.44, `shopLook`, from the details): another picture (`g`; the app's own first, then all the words' pictures by department, the thing's own department first, and fifty more; found by a word in any of the languages, or an emoji typed) or a photo (`i`, its name `x…`). **Drawn pictures** (v41.46, `shopArts`): over 135 things that emoji do not have (oil, red pepper, flour, sauces, spices, cleaning; v41.62: a mop, a microwave, a kettle, duvets, a wardrobe …), 64 × 64 SVG from a few shared shapes; `~oil` names one, in `SHOP_WORDS` or in `g`; always shown through `shopPicHtml`. The type written under a name counts too (v41.53, `shopKnowIt`): "pepper" with "red" is a red pepper, among the vegetables, when the two make one word of the list that neither is alone. A photo is a document of its own, `shopLists/<key>/photos/<name>` = `{d: a JPEG of at most 600 px and about 60 KB, at}`, never changed (another photo is another name): the list stays small, a device reads each once and keeps it in `tonys_kv` (`shopimg:<name>`; cleared with the account, `shopImgClear`), and draws it from a `blob:` address. Sent before the list that names it; what waits to be sent (1) or deleted (0) is in `iq` beside the list; deleted only when the list is opened or closed, so that Undo has it. Not there yet: the emoji stands in, and it is asked for again after 4, 15, 60 and 240 s.
  - **What a thing is** (`SHOP_WORDS`, `shopKnow`): 320 kinds, 10,300 words in twelve languages, each with a picture (an emoji or a drawn one, `~…`) and a department; the first row wins between equal words, so the narrower kinds stand first in their department; no AI. v41.62: ninety of them for the home, the workshop, the garden, clothes, the office and children (Self Test `shop_home_words`: every word, in its own language, must lead to its own department). The interface's language counts first, then English, then the others; a word marked `!` decides wherever it stands ("frozen peas"); one marked `?` counts only when nothing else in the name is known ("2 cups flour" is flour, "pan de horno" bread), and never in a language that is neither the reader's nor English; a Hebrew word of two letters takes only ה and ו before it (עט is not in מעט). Unknown: 📦 Other things, until someone drags it.
  - **Dragging** (`shopDown` … `shopDrop`): a thing held 0.38 s (a mouse just pulls) to another place, another department, or a department in the tray that comes up; the departments with ▲▼ in ↕️ The order of the departments. A finger that held something taps nothing when it lifts (`_shopHold`, v41.58: `touchend` prevented; what had just opened under it was pressed). Kept with the thing (`d`, `o`) and with the list (`deps`) for everyone. A swipe scrolls.
  - **The click** (`shopSound`, `shopClickInto`): a keystroke (v41.64; Tony, of the knocks made in the page before: "It sounds like a boot. I was imagining something more resembling a keyboard stroke", and before that "too loud … much more subtle"): two real strokes of a keyboard, public domain (CC0), about a tenth of a second each, 32 kHz, as text in the page; Tony chose them by ear out of three ("B", v41.65) (`SHOP_KEYS`, `shopKeyWave`), one for bought and another for put back, each time a hair faster or slower; 13 dB(A) under the first click, well under half as loud to the ear; a small shake where the phone can; 🔊 switches it off on this device (`mkn_shop_mute`).
  - **Shared:** as the meal plan: merged by id, taps in a row sent together after 0.35 s, what could not be sent waits in `mkn_shop_<hid>`. **Never send `items: {}`** (a new order of the departments goes alone): a merged empty map replaces the field, and the kitchen's list is gone. 500 things kept, the oldest of the history go first.
  - **🛒 in the header** (`#hdrShopBtn`, v41.47), beside + Add Recipe, on every width, green (`--btn-ok`) and never that button's colour, its cart drawn in white (`.cart-i`, v41.50: the phones' 🛒 is grey; the same on every coloured button, `shopCart`). `headerFit` (watched by a `ResizeObserver`): where the row would break into two lines the button says **+ Recipe ▾** (`.add-short`) instead of + Add Recipe ▾, as in German, French or Russian on a phone. While a time runs there too (`.ktm-pill`: ⏳, 🥚) and that is not enough, the buttons stand closer together (`.hdr-time`, v41.83), so that 🛒 stays in the row.
  - **Its own icon:** `?shop=1` (`SHOP_APP`): the script `#shopHead` puts `manifest-shop.json` and `icons/shop-192.png` in place (Chrome and Edge follow that); the list opens from this device's copy at once.
    **Without signing in** (v41.46; Tony: "should not require any login. It should open immediately when clicked"; an iPhone keeps an icon's storage apart, also who is signed in): `?shop=<door>`, 40 random characters, is one person's icon. `shopDoors/<door>` = `{hid, uid, key, at}` leads to the list `shopLists/<key>` = `{hid, items, deps, at}` while that person is in the household; the household's own people find the key in `planner/shop` = `{key, turn, by, at}` (`shopWatch`, `shopArrive`, `shopCreate`). Whoever has the key reads and writes this one list, signed in or not; lists and doors cannot be listed by others. When somebody is removed the list moves to a new key and the other doors are told (`shopTurnKey`, by an owner or admin; whoever leaves sets `turn`, and an admin's app does it). A closed door: the copy on that phone is deleted (`shopGone`). **The iPhone's icon is made from a page of its own, `shopping-list.html` (`?k=<door>`, v41.47; the address `shopAddress` gives):** Safari keeps the manifest the page came with, whatever a script does to it, so an icon added from the app's page is the app's. That page has `manifest-list.json` from the start, which gives neither address nor name (Safari then keeps the page's own), has the list's name (`… TEST` by `tools/build.js`) and picture, twelve languages, says what to tap, and goes on to `./?shop=<door>` when it is opened from its icon, or at once in any browser but an iPhone's; `#shopHead` sends an iPhone's Safari there (`#here`: only to look). **`scope: "./"` in that manifest is what keeps the screen free** (v41.48): without one an iPhone takes every address but the icon's own for another site and puts Safari's bars around it. Kept by `sw.js` from the start (`keepShopPage`: a copy without the redirect mark, Cloudflare sends `.html` to the bare name), filed without the address, so the icon opens without reception. **On the Cloudflare copies the server finishes that page (v41.52; `share/list-icon.mjs`, `functions/my-list.js`, `functions/my-list-app.js`):** `my-list?k=<door>` is `shopping-list.html` with `my-list-app?k=<door>` as its manifest, and that one leaves nothing for the phone to work out: `id` `/my-list` (not the app's), `start_url` `/?shop=<door>`, `scope` `/`, the name in the phone's language, the pictures; answered `private, no-store`. iOS 27 opened the app's main address from an icon made without them. `shopAddress` gives that address there (`shopServed`), `tools/build.js` switches it on in `#shopHead` (`shopServer`) and `shopping-list.html` (`served`), which then lead an iPhone's Safari there. `?shop=…` itself never carries the app's manifest: `#shopHead` writes the list's own in its place, and the app's two links behind it become the text of a script that does nothing (up to `#shopHeadEnd`). `sw.js` leaves both `my-list` addresses alone; the icon starts at `/?shop=…`, which it keeps. `tests/pages-server.mjs` answers as Cloudflare Pages does (for `tests/list-icon.test.mjs` and the simulator). The sync log's “App opened” says at which page, and only the names of what came with the address (`openedAt`). `shopping/` only forwards the icons made from v41.47 and can go. `ios/IconTry` adds the icon in Apple's simulator (iOS 18 and 26), next to the installed app, from both pages, and opens it (`ios-list-icon.yml`). `html.shop-app` hides the sign-in screen and the welcome; `#shopBar` says what there is to say. A plain `?shop=1`, nobody signed in: this device's own list and **Open my household's list**. **Not on an iPhone** (v41.51, `shopIosIcon`): its icon has no 📖 and no sign-in, and says how to make a new one (`SHOP_LOST`). It has ✕ (v41.54, `shopLeave`): the phone is asked to close the page (iOS 18 and 26 ignore that, `ios/IconTry/CloseTry.swift`), and as the list is still on the screen after 0.35 s, `shopLeaveHow` shows the way out at the bottom edge, where the finger has to go. `shopIconFill` waits in the window until the household is known (`shopIconWho`, up to 30 s) and never gives a signed-in person an address without it. `manifest.json` has it as a shortcut (Android: hold the app's icon, drag it out). `sw.js` serves `?shop=1` from the kept copy first. **Without a connection** (v41.52): after the first start `swKeepFirst` hands the worker what the page had fetched before it was there (`vendor/`, `fonts/`), so the second start has the cloud's part offline too; a list started from its icon without that part starts again by itself when there is a connection (`shopBackOnline`), never while somebody writes, drags or has a window open (`shopBusy`). 📱 An icon of its own (`shopIcon`) says what to do on each device. Icons: `tools/make-shop-icons.mjs`; the names per copy: `manifestShop` in `tools/environments.json`.
  - **Several lists (v41.56;** Tony: "keep several lists and switch between them. The existing list is for the supermarket. I may wish to create a list for the hardware store or for IKEA. When sending recipes from the app, it should indeed go to the supermarket list … a request to remove a list should go to the admin, just like removing a recipe"**).** Each further list is a `shopLists/<its key>` of its own with `of` = the first one's key; the first one (`_shopMain`, the supermarket's) names them: `lists` = `{<lid>: {n, e, k, o, c, d, s}}` (name, picture, key, since, colour, by department, a name offered by the app and said in each reader's language), `lists.main` its own name. So the household's pointer and the icons' doors stay as they were, whoever opens the first list has them all, and an app older than this shows the supermarket's only (when such an app moves it to a new key without `lists`, a newer one names them again: `shopListsTook`). `_shopLid` = the one on the screen, `_shopHid` its key; `shopKeys()` are all listened to while the window is open (`shopListen`, `shopTook`), so they are on the phone in a shop's cellar and their numbers are right; what waits for one that is not on the screen is sent by `shopFlushOthers`. Making and naming go through `_shopListsQ`/`shopListsFlush` (a batch: the new list, and its name on the first), also without a connection. `shopSwitch` flushes, forgets the Undo steps, and remembers the list for twelve hours (`shopStay`). `shopPutOn` (recipes, the meal plan) always switches to the first. Every list shows its things by department (v41.62; before, only one with `d`: that is still written, for the apps that are older); its own colour (`c`, `SHOP_TINTS`) is on its button over the lists. **v41.72, v41.73:** "+" (`#shopLAdd`) at the end of the lists line, an ordinary button after the last list that moves with them. (v41.72 held it in sight over the moving lists; Tony: "The + hides the lists bars. It should appear at the end of the lists bars as just another list bar.") Only from two lists on (with one there is no line, and the foot says "+ New list").
  - **A department of one's own (v41.73;** Tony: "add an option to add a new department name, in case the existing ones do not suffice. Suggest, but allow the user to select its icon and color as well"**).** On the first list's page, for all the lists: `own` = `{own…: {n, e: emoji, c: colour, o: since, s: 1 when the name is one the app offered, so each reads it in their own language}}` (rules: ≤ 40, never on a further list; the app stops at `SHOP_OWN_MAX` 15). `_shopOwn`, its queue `_shopOwnQ` and `_shopOwnOut` are kept in `mkn_shop_lists_<main|device>`; `shopOwnFlush`, `shopOwnTook` (an app older than this that moves the first list to a new key drops `own`: a newer one says them again), `shopTurnKey` carries them. `shopDepInfo`, `shopDepName`, `shopDepOrder` know them (before "Other things" until moved); a thing in a department that is gone is shown where the app would put it (`shopDepOf`) and keeps its id, so Undo brings it back. Three doors to `shopOwnEdit(id, from)` (`#shopOwnOverlay`): the last key of the departments in 📝 Details, the foot of ↕️, and "+" in the strip a dragged thing brings up (dropped there, it goes in). The picture is proposed from the name (`shopOwnLike`, words in twelve languages, `SHOP_OWN_WORDS`) and the colour is the first of `SHOP_OWN_TINTS` nobody has: sixteen, computed to be far from the twenty-four of the app's and readable (≥ 4.5:1); both can be changed, also to an emoji of one's own; what was chosen by hand is not proposed over. A name that is there already is that department. `shopTrayUp` makes the strip's keys smaller when it would take more than half of a small screen. Self Test `shop_own_departments`.
    Seen: the title 🛒 Shopping list ▾ (`shopListsOpen`; with one list straight to + New list), and from two lists on a row of buttons under it (`#shopLists`). Removing (`shopListRemove`): the owner and admins after a question (`shopListDrop`: name and list in one batch, then the photos); everyone else asks (`delAskSend`, `what: 'list'`); from an icon the request goes through its door, in the name of the member whose door it is (`door` in `deleteAsks/<uid>_<lid>`). **The rules hold it, not only the buttons:** a name leaves `lists`, and a list is deleted, only by an admin. When somebody leaves, every list gets a new key (`shopTurnKey`).
  - Self Tests `shop_lists`, `shop_words`, `shop_list`, `shop_details`, `shop_pictures`, `shop_no_login`, `shop_order`, `shop_board`, `shop_blocks`, `shop_shared`, `shop_from_recipe`, `shop_icon`, `shop_icon_page`, `shop_icon_waits`, `shop_header_button`; `tests/shop-touch.js` (a real finger, English and Hebrew); two devices in `tests/e2e-sync.mjs`; the rules. Help: 🛒 SHOPPING LIST and 📱 AN ICON FOR THE SHOPPING LIST. Privacy Statement 1.24.
- **♿ Accessibility statement (v41.37).** Tony: "Yes. Please translate it to all supported languages as well." `accessibility.html`, one page with all twelve languages (as
  `delete-account.html`; `?lang=`, English without a script): what is in place, what is not there yet, contact@ with an answer within 14 days, the date it was last checked. Opened
  inside the app by `openLegalDoc('accessibility')` (`legalFile`): ⚙️ → ♿ Accessibility → ♿ Accessibility statement (`#accessDocItem`), ℹ️ About (`#aboutAccessDoc`), the sign-in screen
  (`#loginAccessLink`). **Kept true:** a change to what it promises changes the page and its date in the same commit. Self Test `accessibility_page`. The window's title (all three documents) is the opening button's phrase without its sign (v41.39).
- **The farm sayings recorded again, and in Hebrew (v39.96).** Tony rewrote the first and last English sayings in the
  farm window ("Ouch! Quit it!", "Hands off, I'm free-range!!") and asked: "Please record again so all the recorded
  sentences match what is written". `FARM_SAYINGS_DEFAULT` holds his wording; `FARM_SOUNDS` is `sounds/farm-2/` (those
  two recorded again in every voice, the other eight the same files as farm-1's; farm-1 stays for copies not yet
  updated). Hebrew: his ten sentences in ElevenLabs' eight Hebrew voices ("assign male voices to male characters and
  female voices to female characters randomly" — the cast is in the comment above `FARM_RECORDED` and in
  `docs/farm-voices.md`; animals sharing a voice each have their own take and a pitch change), V4, in
  `sounds/farm-he-1/<animal>-<n>.mp3`; `FARM_RECORDED.he = { dir, sayings }` lists the sentences in file order, and
  `farmRecording(animal, text, 'he')` finds the file by the sentence. היי is said "Hey" (a vowel mark in the text the
  voice read only). A sentence he changes has none until recorded again (all of them into a new folder). `tools/build.js`
  refuses a copy without 140 files in each folder the page names. Self Test `farm_own_voices`.
- **The farm visitors' own voices (v39.93).** Tony picked one ElevenLabs voice per animal himself (17 Nov 2026, after
  turning down my auditions: "Most of them have no character … I will pick the voices myself"), and each says the ten
  default sayings in it, recorded with ElevenLabs' V4 model (`eleven_v4`; Tony: "Please use the newer model (V4)"):
  `sounds/farm-1/<animal>-<0..9>.mp3` (140 files, mono 64 kbps, loudness evened to −16 LUFS, about 2 MB), one per
  saying in `FARM_SAYINGS_DEFAULT`'s order. `FARM_CAST` names each animal's voice and its kind (male / female /
  child). `farmRecording(animal, text)` finds the file by the sentence (`farmSayingKey`: apostrophes, capitals and
  spaces do not matter), null for a sentence the owner added; `farmSay(text, pitch, voice, animalId)` plays the
  recording on one shared `<audio>` (`farmAudioEl`), unlocked by the first touch anywhere (`farmAudioUnlock` in
  `farmWarm`, a silent data: clip) because the animal speaks 180 ms after its tap; a sentence never recorded, or a
  recording that cannot play (offline before it was ever heard), is said by the device's voice of the animal's kind,
  as below. The service worker keeps `sounds/…mp3` on first use (`isVersionedAsset`: the folder's number changes when
  they are recorded again). The farm window's Male / Female / Child / Random choice is gone (Tony: "Follow my cast
  choice"); "Their voice" says each animal speaks in its own voice, then the device-voice lines below; 🔊 beside a
  sentence has a ticked animal say it (`farmHearSaying`); the saved `voice` is kept for older versions.
  `tools/build.js` refuses a copy without the 140 files. How they were made: `docs/farm-voices.md`. Self Test
  `farm_own_voices`.
- **The farm visitors** — now and then one of 14 hand-drawn farm animals walks across the app
  (three looks: 3D cartoon, Storybook, Pixel art — the pixel art sampled from the SVG at run time);
  tapped, it turns, speaks a saying in a Scottish voice where the device has one (Apple’s Fiona, eSpeak’s English (Scotland); v38.79), else a British one (Male / Female / Child / random), then
  vanishes in a puff of smoke; it can be grabbed and moved. The owner chooses the sayings, animals,
  look, voice and how often (`i18n/_farm`, read by every copy); everyone has "🐑 Farm guests?" on
  their device. Never while typing, never in a Self Test. **The voice (v39.35):** browsers can only use the device's own
  voices, and a child is the female voice raised (FARM_VOICE_TUNE). `farmVoice(kind)` reads the voices afresh each
  time and knows the common ones' sex by name (`FARM_VOICE_MALE_RE` / `FARM_VOICE_FEMALE_RE`: Apple, Windows, Edge,
  Google): Scottish first (Fiona for all three; the male deeper), then for the female and the child a voice known to be a
  woman's, else one whose sex the name does not say, and a man's only when there is nothing else — never "the first
  British voice", which was Microsoft David, Apple's Daniel or an Android default (Tony heard a man for "child").
  A device's own child voice (Edge's Maisie, Ana: `FARM_VOICE_CHILD_RE`) is the child, not raised again (`farmTune`).
  The owner's farm window names the female voice and its accent, then "Male voice: … Child’s voice: …." for this device
  (the line ends in its stop — a name at the very end of an element is left out of its phrase key by `i18nEdges`).
  **Pace and pitch (v39.36, Tony's choice "E" from five heard on his phone):** FARM_VOICE_TUNE child speed 0.8, pitch
  1.8 (the top; above it speech cracks); female 0.74 / 1.4; male 0.7 / 0.7 (only slower: he stays deep, v38.01); each
  animal adds ±0.3 × (its pitch − 1), kept within 0.55–1.8.
- **Moves, not deletions (v39.58):** gathering into a collection (`collectSelectedInto`), ✂️ Split, and ↩︎ Undo of
  either queue `queueCloudMove(id, into)`; `saveRecipeDoc` writes `gathered` (what moves into that recipe) on its
  document; `flushCloudDeletes` → `cloudMoveOut` sets `movedInto` then deletes. firestore.rules `movedOn` lets an editor
  delete such a document when its target lists it; `recipeGone` lets an editor delete a photo whose recipe is gone.
- **Recipe windows alike (v39.58):** `VIEW_WINS` — the resize grip and the 900 px width for `viewOverlay` and
  `linkedViewOverlay`; `viewSizeApply(which)`; one saved size (`VIEW_SIZE_KEY`).
- **Deletions leave the index (v39.57):** `saveToFirestore` flushes deletions, then writes the index;
  `flushCloudDeletes` returns `deleted` and `writeCloudMeta(list, nextId, db, gone)` removes those ids from the merged
  index, or other devices keep a deleted recipe (they trust the index). Checked end to end (tests/e2e-sync.mjs).
- **🧺 What the kitchen has, left out (v39.56):** `waHaveIndex(recipes)` — every source address (inside a sentence too,
  and each collection recipe's) by `waHaveKey` (normalised, m./mobile./amp. folded); `waLinksAlreadyImported` marks a
  link `imported` from it. `waTextTitle` + `waTextsAlreadyHad` mark a written-out recipe `have` (findDuplicate by its
  title, or imported from that message). `hideImported` leaves both out and the panel says how many; the written-out
  tab comes first and opens first while it has new ones (`waHarvestDefaultTab`). Self Test `wa_have_left_out`.
- **🗑️ Ask an admin to delete (v39.55):** `hhMayDelete()` (owner/admin in the household layout, or not signed in). Others
  see "🗑️ Ask an admin to delete" wherever a delete is offered, and the delete functions ask instead (`askAdminDelete`,
  `askAdminDeleteSelected` → `delAskSend` → `households/<hid>/deleteAsks/<uid>_<rid>[_<puid>]` = { by, name, what, rid,
  puid, title, at }). Owner/admins: `delAsksLoad` at household entry (toast once, the ··· More item `delAsksItem` with a
  count), `openDeleteAsks` → rows with Delete it (`deleteRecipeNow` / `removePartNow`) and Keep it (`delAskAct`), each
  deleting the request. Rules: create by a member as themselves, fixed keys; read by the asker and admins; no update.
  Self Test `delete_ask_admin`; emulator checks in tests/firestore-households-rules.test.mjs.
- **Small fixes (v39.54):** `i18nTemplateCovers(k, dict)` — a translated {n} key of the dictionary matching a line whole;
  such a line is not noted (`i18nNoteMissing`), dropped from the kept missing list (`i18nLoadMissing`), left out of the
  gaps unless the app asks for that line itself (`i18nGapList`), and taken out of the shared store by the release job
  when the app no longer asks for it. The import's screen lock refused with NotAllowedError arms one touch listener
  (`importAwakeOnTouch`/`importAwakeUntouch`) that asks once more; the progress then says to tap once.
  `withSyncWatchdog` counts only on-screen time: stopped while hidden, a fresh window when visible again, and a timer
  more than 5 s late (frozen in sleep) re-arms instead of failing.
- **🔗 Links between recipes (v39.53):** a recipe and a part carry `links: [{t, to: uid, h?: linked kitchen}]` beside
  their text (the text is never changed). `rlPrep(links, ctx)` keeps the links whose recipe exists now
  (`recipeLinkTarget`: own recipes and parts by uid; `h` → `_linkCache[h]` while that kitchen is linked) and `rlHtml`
  makes their words links in each line's text (not inside a longer Latin word; plurals count). `recipeLinkGo` opens the
  target (a part: its collection, scrolled to it; a linked kitchen's: `openLinkedRecipeObj`) and pushes where he was
  onto `_rlBack`; "← Back" (`rlBackHtml`, beside ✕) pops it; ✕ or an ordinary open clears it. Editor: 🔗 buttons and
  Ctrl+K act on the marked words of an ingredient, the Method or the Notes (`rlRemember` keeps the selection for phones);
  `rlPickOpen` lists `rlCandidates()` with a search box; `_editLinks` is shown under the Notes with ✕ and saved through
  `rlKeepUsed` (only links whose words remain). `rlRehome` points a copied linked/sent recipe's links at its kitchen.
  Self Test `recipe_links`.
- **📑 A collection's contents (v39.52):** `collectionTocHtml(parts)` at the top of every collection (own, a linked
  kitchen's, a sent one — `linkedLinesHtml`), drawn from the parts every time (nothing stored, so existing collections
  have it and it follows every change); each line a link; each part (`data-coll-part`) has "↑ Contents"
  (`collTopLinkHtml`); `collJump` scrolls within the window it was tapped in. Print (`buildPrintHtml`), the shared web page
  (`recipePageBody`) and Word (`makeDocxBlob`: `w:hyperlink w:anchor` → `w:bookmarkStart`, unique per export) give each
  part its own heading after the same contents, with working links where the format has them. Self Test `coll_toc`.
- **A page that links to its recipes (v36.2; v39.48):** the URL import passes the page's links into
  `extractRecipesFromText(…, { roundup })`; when the outline's entries are short (`slicesAreHeadings`: median under
  500 characters) the linked pages are opened first (`extractRecipesFromLinks(…, outline)`), before any entry is read.
  Links are picked by the outline's names when they match (`linkPicksByTitles`: at least two and half the names), else
  by the AI (`LINK_PICK_TOKENS` 8000, a number and a short name each). Up to `LINK_ROUNDUP_MAX` 30 pages, three at a time;
  a page refused by the Worker's per-minute cap is asked again after a minute; past 30 the preview says how many more.
  Self Test `link_roundup_many`. (v39.49) While several recipes are read (a long article's pieces, a round-up's pages)
  the screen is held on (`importAwakeHold`/`importAwakeRelease`, a Screen Wake Lock of its own, taken again on return),
  the progress says to keep the app open (`spinnerLong`), and a page download cut off by the phone's sleep
  (`importNetworkCut`: "Load failed", a TypeError) is asked for again once the app is on screen (`whenVisible`).
  Self Test `import_survives_sleep`. (v39.50) The lock is asked for at the tap that starts the import (`runUrlImport`
  wraps `runUrlImportSteps` in a hold), one request at a time (`importAwakeTake`); the log says whether the phone kept
  the screen on, refused (`NotAllowedError`…) or took it back (asked once more); refused, `spinnerLong` says to touch the
  screen now and then. Self Test `import_screen_lock_said`.
- **Data is never a phrase (v39.47):** the screens that show a recipe's or a photo's data mark it (`data-no-i18n` on a
  `<span>` — `<bdi>` is not a placeholder child): the photo search's library, search words and credits; the credit line
  ("Photo:" + who · licence · library); a collection recipe's by-line, 🍽 servings and ⏱ time; an imported collection's
  by-line. `i18nLooksLikeData` (in `i18nKeepable`) refuses another script's letters (`I18N_OTHER_SCRIPT`), a © credit
  and the old data-bearing shapes (`I18N_RETIRED`); `i18nIsKitchenData` keeps this kitchen's recipe names, by-lines and
  credits (whole, a " · " piece, or in quotes) out of the missing list and the gap sent to be translated. "Update all
  languages" toasts totals (`i18nUpdateAllSummary`), the per-language list goes to the log. On a release
  `tools/translate-new.mjs` takes out of the central store what the app does not ask for and would not collect
  (`!i18nKeepable`), old copies with a plain number whose {n} form exists, and `tools/i18n-retired.json` (names only as
  SHA-256); `tools/publish-languages.mjs` (via `tools/i18n-junk.mjs`) never writes another script's key, a © key or a
  listed one into `i18n/<lang>.json` or a kept version. Self Test `i18n_no_data_as_phrases`.
- **🌐 Search in every language (v39.46, Worker v102):** when the recipes in view (this kitchen's and the shown linked
  kitchens') are in more than one language (`recipeLangOf`: by script, Latin by everyday words), each word typed is
  also matched as recipes in those languages write it (`searchAlsoForms` inside `recipeMatchesQuery`), 750 ms after
  typing stops; the forms come from this device's `tonys_kitchen_words`, else the Worker's `search-words` — a shared D1
  kitchen dictionary (`kitchen_words`), the AI (Haiku, counted per household) only for a word new in a language, once
  for everyone; "🌐 Also searching: …" under the heading says what was added. Privacy Statement 1.14 says so.
- **How words are compared (v41.57):** `searchFold` on both sides: lower case, no accents or vowel points, œ/æ/ø/ł/ß in plain letters, no apostrophes or quotes of any kind, a hyphen or maqaf as a space; remembered per text (a map of
  30,000). The whole phrase anywhere (name, meal type, ingredients, steps), or every one of several words in the name, meal type or ingredients, in any order. Not the steps for the latter: "chocolate cake" would bring whatever goes into a cake tin.
- **✉️ Invite testers → 📨 Send (v39.38, Worker v101):** each invitation goes to the server (`mail-recipe` with
  `invite: { subject, text, rtl }`, no `hid`), which sends it through Resend (`mailInvite` → `mailOut` with options) from
  "My Kitchen Notes" <contact@ the app's domain> (MAIL_INVITE_FROM to change it), replies to the same address; the owner
  only (OWNER_EMAIL), signed in with Google and — when his two-step is on — the authenticator's code (`needGoogle` /
  `needTwoStep`, said in the window with `ownerSignInWhy`); laid out by the server from the text (escaped, https links
  made links, line breaks kept; HTML from the app never used); 40 a day on their own count (`mail:<day>:<uid>:invite`),
  inside the app's 90. No Google window. A small "📧 Backup: send with Gmail" below the buttons keeps the Gmail way.
  Privacy Statement 1.13 (11 languages): the row "Invitations to try the App" and Resend's line.
- **📧 Send with Gmail (the owner's tester invitations' backup; v39.37):** `getGmailToken` asks Google's token client with
  `prompt: ''` (Google shows its screens — account, "unverified app", the permission — only the first time or after the
  permission was withdrawn; 'consent' made it show all of them at every first send) and uses a token under 50 minutes
  old again (`_googleAccessTokenAt`; Google's last an hour), so a batch of invitations asks once. A 401 clears it.
- **Recipes:** scaling multiplies the method's amounts too; on a computer the recipe window can be
  enlarged (a corner grip); a source with words and a link opens the link.
- **About** (ℹ️, at the bottom of the ? window): version and update check, ✨ What can this app do
  (`appFeatureSections`), ✉️ Contact us (`APP_CONFIG.supportMailbox` — contact [at] mykitchennotes.community, joined only on screen),
  🔒 What leaves this device, the **Privacy Statement** and **Terms of Use** — `privacy.html` /
  `terms.html` plus 10 translations each (`privacy.<lang>.html`, `legal-i18n.js`,
  `tools/legal-keys.py`; the translation editor reads a language's passages with `legalDocBase(lang)`, which asks
  for a document again once, 0.7 s later, if it does not come — v40.17 — and logs it if it still does not). The Terms are between the user and the "My Kitchen Notes Team"; the privacy
  statement names the data controller and every service data goes to (a test checks the list).
  About says "© 2026 My Kitchen Notes".
- **Feedback:** the floating 💬 (community and test) and ⚙️ → ✉️ Send feedback open one form (note,
  optional screenshot, the log), sent to the Worker's inbox; "📨 Answers to my notes" shows replies.
  "📤 Transmit report to admin" and a failed Self Test's "Send to admin?" use the same route. The app's
  owner gets "📋 Copy log" instead (the report would go to him; `logOwnerCopies()`, decided when the
  button is pressed — v38.39, v38.43) and is never offered to send the Self Test's report.
- **The community copy's strip (v38.32):** 👑 ADMIN (green) for the app's owner; no mark for the family
  (members of a household the owner runs — the strip keeps its height); β BETA for everyone else.
- **Testers' copies only (`insights`):** errors report themselves (no addresses, e-mails masked) and
  names-and-numbers counts per household and month (how recipes arrive; which features are used);
  nothing is counted during a Self Test. **v38.30 (Worker v76) — "all kinds of stats" (the owner, to
  foresee needs):** visits (`session`, back after 30 min = a new one) with part of the day and weekday;
  per device per ISO week, days used and times opened (`week.days-N`, `week.opens-*`); how people sign in
  (`signin.*`, `signup.*` for an account under 10 minutes old, `account.*` monthly); how a device first came
  (`first.<via>`, noted at page load before ?join= / ?ref= are removed — a kind of source, never an
  address; existing devices are 'before', never counted) and how its person came into a household
  (`joined.*`); monthly per device: device, browser, installed or not, interface language, light/dark,
  the extension, the farm's look; the farm (`farm.visit`, `farm.tap`, `farm.tap-<animal>`, `farm.grab`);
  edits, favourites, notes, invitations, Gmail, backups, updates, installs. A month is sent in parts of
  ≤ 60 names. The household summary carries its number of recipes. The owner's 📈 Use tab reads the
  Worker's `trends` (sums by copy, month and name for 24 months, with how many households) and shows
  sections with months as columns, shares in %, collection sizes, and a copy-as-table button. Privacy
  statement 1.5 lists all of it.
- **Languages:** the central translations are in ONE project (`APP_CONFIG.languageSource`:
  `my-kitchen-notes-beta` `i18n/…` since the family's move, 13 Oct 2026; `recipes-f379d` before), read by every
  copy and signed-out visitors over plain REST, published as files in the repository, and new
  phrases are translated by the job after each release (it only ADDS what is missing — never replaces a
  correction). The owner edits them only in the copy that holds them (the community copy). **v39.34 — nothing typed in
  ✏️ Edit translations is lost:** what differs from the copy the editor opened (`_i18nEdBase`, `i18nEdDiff`) is kept on
  the device after every change (`tonys_i18n_ed_pending_<lang>`: changes and removals) until a Save is shared — a closed
  window, a restart, a sign-out and back keep it, and the editor puts it back on opening ("are back"); a Save writes only
  those rows onto a fresh read of the shared copy (`i18nEdFresh`), so it never undoes what came in meanwhile; a Save
  the rules refuse (`appAdmin()`: Google + the authenticator's code) says why (`ownerSignInWhy('\n\n')`, reason and
  remedy as two translated paragraphs, "Sign out now" / "Later"), shows no ✅ and changes nothing on the screen; a
  refused 🚀 publish request says why the same way. Self Test runs neither keep nor put back (`i18nEdPendingOff`). **v39.40 — 🔁 Replace… (beside the editor's search):** one wording changed in many translations at once
  (`i18nEdReplPlan(find, to)`): every translation of the language being edited holding the words, matched exactly as
  typed (Hebrew's ל/ה/ו/ב/מ/ש cling to the word — "whole words" would miss them), listed with the change drawn
  (`<del>`/`<ins>`), each ticked; untick what stays; the search box's text is offered as the words to find. A change
  that would alter the `{n}` set or empty a translation is listed with the reason and not made. 🔁 Replace in N
  changes the draft as typing would (dirty, `i18nEdKeepPending`, until 💾 Save shares it); ↩️ Undo puts back the rows
  that still say what the Replace wrote; opening the editor again shuts the panel and forgets the undo
  (`i18nEdReplReset`). The panel is inside #i18nOverlay, so it stays English like the rest of the editor. **No date or time is ever a phrase (v39.45):** `i18nLooksLikeDate` in `i18nKeepable` refuses a key holding the browser's date shapes (a short month beside a number, a clock, AM/PM, 年/月/日, another language's month beside a number); a line that shows a date puts it in a data-no-i18n span; the translate job takes stored ones out. **No e-mail address is ever a phrase** (`I18N_ADDRESS` in `i18nTranslatable`; the translate
  and publish jobs strip any): the files are public, and a member's address once reached them through a
  tooltip. **Nor a person's name (v38.90):** the status line takes the name apart (`setDriveStatus(state, text,
  who)`: translated quietly with "☁️ Shared · {1}" / "✓ Synced — {1}", marked data-no-i18n), and the translate job
  removes status-line entries whose tail the translation kept word for word and the app no longer shows.
- **What a chosen language must reach (v38.90, the beta-eve walk in Hebrew):** (1) the SHAPES ("Welcome to {1}")
  are built from the dictionary's own keys when a language is activated (`i18nPatternsFromDict` in `i18nActivate`),
  not only by a harvest — a tester's phone never harvests; (2) an ask's message, its choices, hints and Cancel, and a
  tour step sit in dir="auto" (which `i18nSkip` treats as a recipe) and are translated as they are drawn by
  `i18nAsk` — whole (its line breaks taken as single spaces, as phrases are kept, and given back by `i18nParasBack`, v41.12), then
  paragraph by paragraph; never recorded as missing; an ask's title and every notice go through it too; a key "{1}A{2}B", read from
  an either/or in the source, answers for A and for B (`i18nEitherOf`); (3) a TEXTAREA's placeholder is
  translated, never its contents (multi-line examples carry `data-i18n-skip-attrs="placeholder"`: a key makes every run of
  white space one space, so the translator would put them on one line; the Method box's three-line example is
  translated line by line in code instead — `stepsHintPhrases()` in I18N_EXTRA, `stepsHintPaint()` when the form opens
  and in `i18nActivate`, v39.90; the pantry's five-line example the same way — `pantryHintPhrases()` (olive oil, flour,
  eggs, salt in the reader's language) and a fifth line in another language, "שמן זית" in English and "olive oil"
  otherwise, `pantryHintPaint()` in `openPantry` and `i18nActivate`, v39.97); a text box's own aria-label and title are
  the app's words too — its own dir="auto" is about what is typed, so whether they are content is asked of its parent
  (`attrSkip`, v39.97); buttons in windows the harvest never opens (links sent and received, the household bar, the
  import fallbacks, the WhatsApp list and its marks, the add-on offer, sign-in by link) are listed in
  `hiddenButtonPhrases()` in I18N_EXTRA and translated by hand (v40.00; the bookmark button's changing icon is a span of
  its own, so its words are one phrase); (4) the harvest
  draws the empty kitchen's first screen and the chats with other kitchens, and lists the welcome's paragraphs
  (`HH_WELCOME`), the tour (`TOUR_STEPS`), the badge's words and the example recipes' meal types; (5) the language
  offer (`firstRunLanguageOffer`, z 10100) comes above the sign-in screen and the kitchen rules, so both are in that
  language; (6) recipe words in import previews, chat times and avatar letters are `data-no-i18n`. Check a change
  with a walk in the language, then `i18nMissingList()`: what it lists is what is still English.
- **Privacy by default (v38.26–v38.28; AUDIT-2026-10-privacy.md):** no e-mail address is written in any public
  file or job log (§1b.5); the device log shortens every address (`logMaskAddresses`); deleting an account also
  deletes `homes/<uid>` and `users/<uid>/prefs/*`; test data is made up, never copied from real chats or
  accounts; the privacy statement (1.4, 11 languages) and the in-app panel name every service that receives
  anything. v38.29: the fonts and code libraries are served by the app itself (nothing loads from Google
  Fonts, gstatic or cdnjs; the CSP allows only `'self'` for them), and Google's Gmail script loads only when
  a recipe is sent by Gmail. **Logs go, correspondence and statistics stay (Worker v75):** a daily cron
  (`23 3 * * *`, `retentionSweep`, `KEEP_DAYS` = 183) drops the device log attached to a note after six
  months (the note, its picture and its replies are kept for ever — the owner's rule: they are people's
  correspondence), deletes the owner's device records unused for six months, and, six months after a
  household's deletion or a member's leaving, removes the names and addresses from its summary (and the
  allowance row's name, identifier and note) — the dates, roles and counts stay as statistics
  (`anonymisedAt`). Error reports go 120 days after they last happened. Usage counts, AI spend and survey
  answers are never deleted: they are the statistics for finding pain points and directions.
- **Sign-in options per copy** (`APP_CONFIG.signIn`): Google (all), password + e-mail link
  (community, test); Microsoft and Apple built but off. Sign-in runs on each copy's own address
  (`authDomain` = the site; Firebase's helper files served at `/__/auth/`).

**Phrases added between releases (v39.31):** the release's "Translate new phrases" job compares the app's catalogue
with the CENTRAL store, not with i18n/*.json — so translations written into the files by hand (Tony: "They cannot be in
English only") show on the test copy at once and are still added centrally at the release, after which the publishing
job writes them from there. A hand edit moves each file's `updatedAt`/`count` and `i18n/index.json`'s `at`/`count`
forward (a device takes the file only when it is as new as its own copy: `i18nReadBest`), keeps the publisher's format
(`JSON.stringify(doc, null, 1)`, keys in JavaScript's sort order) and is checked with the app's own `i18nGapList`
against `i18nFullCatalogue()` (24 phrases × 11 languages in v39.31, 0 missing after). **v39.34:** with a publish
expected before the release (the owner correcting a translation), the hand edit leaves each file's header lines
(`updatedAt`/`count`) and `i18n/index.json` as they are — the publishing job's merge of main into test rewrites those
lines, and a change on both sides is a conflict that fails the job; a device still takes the file, its `updatedAt` being
the one it knows (`i18nReadBest` takes a file as new as its own copy). **v40.03:** not always — a device whose own
copy, or the shared one, was newer passed the file over, and a new button stayed in English on the test copy (Tony:
"this button's label need to be translated to the target language, not stay in English everywhere"). Now, whichever
copy is read, a phrase it lacks is taken from the file shipped with the build (`i18nLoadDict` → `i18nWithShipped`;
`i18nReadStatic` keeps the file in `_i18nShipped`); where both have a phrase, the copy read wins. **A path through ··· More names
its heading** (v39.33): "··· More → 🏡 Kitchens and people → 📤 Recipes I sent", in the Help and in the notices alike — the
headings are the menu since v39.30. A sentence composed with names or a date (the "A recipe for you" question, `giftAsk`)
goes into `I18N_EXTRA` as a shape (`{1} has sent you a recipe for “{2}”.`); Self Test `gift_question_translated` builds
the question and requires each paragraph to be on the list.

### 1b.9 The iPhone's top edge (iOS 26/27 "Liquid Glass")

An installed web app under a `black-translucent` status bar gets a system blur over the clock's strip
AND about 29 pt below it; nothing turns it off. `--top-safe` (`<style id="topSafeCss">`) =
`env(safe-area-inset-top)`; on iOS (`@supports (-webkit-touch-callout: none)`)
`min(inset*100, inset + 24px)`; and `html.ios-standalone` (set from `navigator.standalone` before
the first paint), in portrait, `inset + 24px`. Used by the header, the copy's ribbon, every full-screen
window and overlay, the banners, the pull hint, `safeAreaTopPx()` and `dropPlacement(…, topMin)`.
A card in a window is capped at `min(its own limit, 100%)`. Measured on an iPhone 15, iOS 27.0.1:
sharp from 88 pt down. **The bottom edge (v39.29):** `--bottom-safe` = `env(safe-area-inset-bottom)` — an iPhone
without a home button keeps its last 34 pt for the home bar — and every window's overlay pads its foot with
`calc(<its own margin> + var(--bottom-safe))` (`.modal-overlay` 8 px, the converter 1rem, progress and the import
error 20 px, the detail windows 16 px, the service error 0), so a card ends above the bar. Tony's Self Test window
(a screenshot, 3 Nov 2026) had its ▶ Execute row under it; tests/phone-fit.js stands in for both edges at 393×852
(`--top-safe: 83px; --bottom-safe: 34px`: env() is 0 in Chromium). All copies use `black-translucent` (a solid `default` bar was tried: grey,
and still blurred below). An empty household no longer stays on placeholder cards (redrawn when the
sync ends; the first-paint placeholders give way after 6 s).

### 1b.10 The family's move into the community copy (decided 11 Oct 2026; done 13 Oct 2026)

The owner chose to move the family's household into the community copy so that testers can link with
his live recipes (households link only within one copy), keeping every owner capability there.

- `tools/move-family.mjs --from recipes-f379d --to <project> --mode survey|copy|remove|unmark`:
  copies the **accounts with the same user ids** (Identity Toolkit batchGet → batchCreate, Google
  identity kept), and every document of households/ (recursively), codes/, homes/, linkRequests/,
  linkTalk/, pending/, pendingNotice/, invites/, users/<uid>/prefs/ (+ i18n/ with `--i18n`); NOT
  shared/, feedback/, config/. Every document is read back and compared. An address that already has
  an account in the target keeps it (ids remapped in paths, values and keys). `--mark-moved <url>`
  marks every family household `movedTo` first and takes the mark off again if anything fails;
  `--resume` copies again over the first copy; `unmark` (`--confirm unmark`) is the way back.
  Paths with ':' are encoded and never listed under. Rehearsed on the emulators
  (`tests/move-family.test.mjs`, a CI step). Run through `move-family.yml` (copying into the
  community project needs `confirm` = "move the family").
- The app: `APP_CONFIG.movedTo` (empty today) — set in the family copy on move day, every visit
  forwards with its path, `?url=` and `#share-text` (`appCopyMovedTo`). The owner's Feedback inbox and
  the all-copies list already work in the community copy (`feedbackInboxHere`, `allCopiesHere`).
- **Move-day checklist** — in `docs/history/traps.md` ("MOVE DAY CHECKLIST"); follow that one.
- **Done on 13 Oct 2026 (v38.31):** the family household, its accounts (same user ids) and the translations
  are in the community project; the family copy has `movedTo` = https://mykitchennotes.community/ (every
  visit forwards, never on 127.0.0.1/localhost so the suites still run) and `languageSource` =
  my-kitchen-notes-beta. The owner's 📊 page greys a family row whose household id is in the beta
  ("📦 Moved to the beta"). Nothing in the old project has been deleted yet: **step 9**, a week later and only
  with the owner's OK — `move-family.yml` mode `clear-check` (read-only counts: the same / changed since / not
  in the community copy, and shared/), then `clear-source` (`--confirm "clear the family app"`; deletes from
  recipes-f379d what the community copy holds; a household is cut to {movedTo, movedAt} so an old app still
  forwards; `--all` / `--shared` widen it; i18n/, config/, feedback/ and the accounts stay). Keep recipes-f379d
  itself: its Google Cloud OAuth client is the one the family's Gmail sending uses.

### 1b.11 Files added in this era

`manage.js` (the owner's 📊 Households) · `privacy*.html`, `terms*.html`, `legal-i18n.js`,
`privacy-extension.html` · `AUDIT-2026-10-privacy.md` · `extension/` (content.js, content.css, background.js, appmark.js, shared.js,
config.js, options.html, options.js, STORE.md, PRIVACY.md, store/) and `downloads/` (zips +
`extension-version.json`) · `worker/wrangler.jsonc` · `i18n/<lang>.json`, `i18n/index.json`,
`i18n/archive/` · `tools/`: build.js, environments.json, build-extension.mjs, publish-extension.mjs,
publish-extension-firefox.mjs, publish-rules.mjs, publish-languages.mjs, translate-new.mjs,
backup-firestore.mjs, restore-firestore.mjs, move-family.mjs, enable-totp.mjs, owner-recovery.mjs, legal-keys.py,
make-test-icons.mjs · `tests/`: firestore-households-rules.test.mjs, e2e-sync.mjs (`--layout
households`), extension.mjs, publish-languages.test.mjs, move-family.test.mjs, owner-recovery.test.mjs, phone-chrome.js,
axe-scan.js · `AUDIT-2026-10-security.md`.

**State on 13 Oct 2026 (v38.26)** (history — see §1b.12 for 16 Oct): Worker v73; the rules with the owner protections published to
all three projects; TOTP enabled on the community project; alerts on; daily encrypted backups of the
community database running. Next: the family's move (§1b.10), then the extension's update pop-up that
closes itself once the new version is installed.

### 1b.12 After the move (v38.32 – v38.45, 13–16 Oct 2026)

Each item names the function or key to look for; `docs/history/2026-10.md` has the long story of each.

- **The iPhone Safari tab (v38.34):** Firestore's IndexedDB copy breaks there ("INTERNAL ASSERTION FAILED …
  b815" by the hundred — several tabs, or a tab put away). `fsMemoryOnly()`: an iPhone/iPad Safari TAB
  (`fsAppleTab(ua, touch, installed)`) or a tab where it already broke (sessionStorage `mkn_fs_memory`) starts
  without `enablePersistence` (online only); `fsBroken(msg)` offers ONE "🔄 Reload the app". The installed app
  keeps its device copy.
- **The owner's authenticator (v38.35, v38.38):** the COMPAT auth library never registers
  `TotpMultiFactorGenerator`, so `TOTP_REST` makes the modular SDK's requests itself
  (`/v2/accounts/mfaEnrollment:start|finalize`, `/v2/accounts/mfaSignIn:finalize`) behind objects with
  `_process(auth, session)` that `user.multiFactor.enroll` and `resolver.resolveSignIn` call. The code box
  (`mfaResolve`) opens above the sign-in screen (`askConfirm({ z: 10070 })` — #loginScreen is 9999) and says a
  wrong code itself. Both owner accounts keep their codes in Ente Auth; "Require" is on.
- **Owner recovery (GitHub job, 14 Oct):** `.github/workflows/owner-recovery.yml` + `tools/owner-recovery.mjs`
  — "Require" off (`config/security.ownerTwoStep`) and/or one owner account's second steps removed
  (Identity Toolkit `accounts:update {mfa:{}}`), typed confirmation "recover the owner", nothing about the
  person in the log; tested on the emulators (`tests/owner-recovery.test.mjs`, a CI step). Needs only the
  owner's GitHub account.
- **A shared link survives the iPhone (v38.36):** `sharePendingSave` keeps the shared link (sessionStorage
  `mkn_share_pending`) until the import window closes (`closeM` of urlImportOverlay/freehandOverlay); a page
  opened with nothing in its address picks it up again (`sharePendingResume`, once, within 20 minutes) — an
  update's reload too — and **says so** (v40.49, Tony: "Is that the expected behavior?"): `importResumedNote` puts
  "↻ Picking up where you left off — the app was reloaded before this import finished." above the window's result, until
  the window closes or another import starts (`importResumedNoteClear` in `closeM` and `runUrlImport`).
  `maybeNudgeAboutLog` waits while an import window is open; the install hints hide while any window is open
  (`body:has(.modal-overlay.open)`). **One iPhone shortcut** for everyone (`iosShortcutUrl`, v38.37).
- **The first read after signing in waits (v38.39):** `householdFirstRead` asks the household list again on
  permission-denied — 1.5, 3, 6, 12, 20, 30 s, a fresh token each time (a second app tab may still be signed out
  in Firestore's multi-tab mode).
- **Whose copy this device holds (v38.40):** `mkn_local_scope` {uid, hid}; `localCopyForAccount` (auth handler,
  before the first draw; `signInCloudSync`, after `householdEnter`) clears another account's or household's copy
  (`localCopyClear`), keeps unsent changes aside for their own account (`mkn_local_setaside`,
  `localSetAsideRestore`), and asks "Add them / Leave them out" about a copy of unknown owner. Sign out clears
  the device's copy unless changes are unsent.
- **The recipe badge (v38.40):** a 20-point rosette by the household's name (#recipeBadge), the count inside (a
  collection counts as its parts; fixtures never), its metal from `RECIPE_RANKS` (First steps, Bronze 10,
  Silver 25, Gold 50, Platinum 100, Ruby 250, Diamond 500, Legendary 1000); a new rank celebrated once per
  device and household (`mkn_rank_seen`); a tap opens the ladder (#rankOverlay).
- **The phone's 🗂 Show (v38.41):** #mobileMoreBtn / #mobileMorePanel ("Show only") — Recent, Collections, No
  photo, One item away, as the computer's first row; the button names what is on; ✦ All clears it. Not "More"
  (the header has ⋯ More).
- **Google sign-in (v38.42, v38.43):** `_fbProvider.setCustomParameters({ prompt: 'select_account' })` — without
  it Google signed in the account the browser knew, and the owner's phone went straight to the owner's code. The
  code box has "Use another account" (`err.cancelled`, `err.otherAccount`); a cancelled code box is not logged
  as "Sign-in failed".
- **✉️ Invite testers (v38.42, the owner's):** ⚙️ → 👑 App owner — `INVITE_TEXTS` (English, Hebrew),
  `inviteLink()` = the copy's siteUrl + `?ref=<household code>`, edits kept per language (`mkn_invite_drafts`,
  the link stored as {link}); 📧 Send with Gmail = one e-mail per address (`sendViaGmailApi(…, {from, replyTo,
  owner})`; From "My Kitchen Notes <contact@…>", which Gmail keeps only for an account that may send as it);
  the already-invited are asked about (`mkn_invite_sent`, this device only); the log gets counts only. Also mail
  app (Bcc), WhatsApp, Copy. Gmail: owner use in any copy; `gmailClientIdFind()` reads the copy's Google client ID
  from `accounts:createAuthUri` when none is set; `error_callback` (a closed Google window no longer waits for
  ever). The copy's Google Cloud project needs the Gmail API enabled once.
- **The Method's buttons act on every selected line (v38.44):** `stepLineRange` covers the lines a selection
  touches (one ending at the very start of a line leaves it out); `_stepCaretEnd` with `_stepCaret`, also from
  `selectionchange`; `replaceStepLines` keeps several lines selected.
- **Photos from Wikimedia Commons (v38.45, Worker v77):** see §3 and the `photo-search` spec; the app's order is
  `PHOTO_SOURCES` = pexels, unsplash, pixabay, wikimedia (`PHOTO_KEYLESS`); `photoFetch` keeps one request per
  source, page and search and asks the next source while one is shown; `_photoGen` keeps an older search's answer
  from replacing a newer one; a thumbnail not arrived in 8 s gives way to the next copy. Privacy statement 1.6
  (16 Oct 2026, all 11 languages) names Wikimedia Commons (Wikimedia Foundation) instead of Openverse.

**State on 16 Oct 2026 (v38.45, Worker v77):** the family copy forwards to the community copy; the owner's
two-step is required (Ente Auth, both owner accounts; Owner recovery job ready); the browser key is restricted
(Identity Toolkit, Token Service, Firestore; the copy's addresses); the tester invitation is ready to send.

### 1b.13 Testers, allowances and the pre-launch audit (v38.46 – v38.69, 16–20 Oct 2026)

Each item names the function or key to look for; `docs/history/2026-10.md` has the long story of each, and
`AUDIT-2026-10-prelaunch.md` the audit (what was found, measured capacity for 20 testers, what is left).

**A newcomer's first minutes**
- **The welcome (v38.47, `householdWelcome`):** short and friendly; every button says what it does (🏠 Start my own
  recipe collection / 🔗 I have an invitation link / 📬 Someone added my e-mail — let me confirm it); Cancel is
  "👋 Not now — sign me out" (`askChoice` `opts.cancelLabel`, `opts.noBackdrop`); `user.reload()` first. Never "go to
  My Kitchen Notes" from inside it, nor from the Test copy, which has the live copy's own steps (`householdElsewhereUrl` is '' in every copy but
  the family's, v41.31). **A kitchen of one's own, later (v41.34):** Family Access offers 🏠 Start my own
  kitchen (`householdStartOwn`) to a member who owns none (`ownsAKitchen`): unsent changes first; `householdMayFound()`, else confirm the address
  (`hhConfirmFirst(user, { inside: true })`) or ask for an invitation (`inviteAskSignedIn`); then `householdFound`, HOUSEHOLD_KEY, `householdReopen()`. The other
  membership stays; 🔁 Switch household… moves between them. **A tester the owner invited (v39.85–v39.86;
  `testerInvited`, not the owner):** only "🏠 Start my own recipe collection" (`primary: true`) and the Cancel; the
  message is `HH_WELCOME.invited`, Tony's words: "You were invited to the closed Beta app — welcome!\nYour details are
  already in the system, so all that is left is to start your own recipe collection." (Tony: "users should see only
  what is relevant for them"; testers who got the invitation e-mail took "I have an invitation link" for theirs. A
  kitchen joiner's `?join=` link joins them in `householdEnter` before any welcome.)
- **The app's own name from the first frame (v38.61):** `tools/build.js` writes brandName into `<title>`, both
  logos (`data-no-i18n`) and description + og:type/title/description/url/image for every copy with a brandName (a
  WhatsApp/Gmail preview of the invitation runs no script). The sign-in screen comes first in the page (v38.62:
  `#loginScreen` and `#offlineBanner` before the header), keeps room for the e-mail button (an inline script after
  `#otherSignIns` reserves n×54−8 px), scrolls instead of cutting off its top on small phones (v38.59), says "Sign in"
  and has one "Trouble signing in?" (v38.64; "🪵 Copy the log" only with the check it opens, `loginLogButtonReveal`).
- **E-mail sign-in is password-first (v38.58):** the one-time link is a small fallback under "Forgot password?";
  Remember me works both ways in the e-mail form too (`rememberChoice`); the form is a real login `<form>`.
- **Change and reset a password (v39.22):** ⚙️ → 🔑 Change my password (`#changePasswordItem`, and in the account
  menu; only when `accountHasPassword(user)`): `accountChangePassword()` asks for the current password and
  re-authenticates with it (`EmailAuthProvider.credential` → `reauthenticateWithCredential`; a second factor through
  `mfaResolve`), then the new one twice (8+ characters, different), then `updatePassword`. Google accounts are sent to
  myaccount.google.com → Security; link-only accounts to "Forgot password?". The owner's 🔑 Reset password (📊
  Households, beside the owner and each member): `ownerSendPasswordReset(email)` → askConfirm →
  `sendPasswordResetEmail(email, {url: continueUrl()})`, `auth/user-not-found` silent (never tells whether an address
  has an account); a household of another copy opens that copy with `#resetpw=<address>` (`captureResetPw`, sent after
  the owner signs in there — each Firebase project has its own accounts). Help: "FORGOT YOUR PASSWORD?", "CHANGE YOUR
  PASSWORD", and the 📊 Households line.
- **Firebase's free plan sends 5 sign-in-link e-mails a day per project.** v38.68: `linkSentTell()` after each
  `sendSignInLinkToEmail` → Worker `link-sent` counts them (§4, Worker v87); a refusal (`auth/quota-exceeded` →
  `firebaseLimitHit('auth-email')` → `limit-report`) is counted and told to the owner.
- **No stray requests (v38.61):** the browser's look-ahead read text inside the 2 MB of inline code as markup and
  fetched it; Cloudflare Pages answers an unknown path with index.html (~500 KB each). Every tag with an address
  inside the code is written `<img\u0020src=…` / `<iframe\u0020…`; self-test `no_fetchable_tags_in_the_code`.
  **Write new ones the same way.**
- **A double click never acts twice (v38.48):** a window-capture guard (`_clickLayer`, `clickLayerOf`,
  `clickIsGhost`) — a click with detail ≥ 2 within 700 ms counts only in the layer of the first (the name box's
  "Let's cook!" sat on "✍️ Paste the text" behind it); `tests/double-click.js` in CI.

**The beta by invitation only (v38.69)** — Tony, 20 Oct: "The Beta testing should only be possible by
invitation-only (unless adding to the tester's household)."
- `config/founding {open}` (v37.96, 📊 Households' switch) closes a copy to newcomers; the owner's ✉️ Invite testers
  now also writes **`testerInvites/<SHA-256 of the address, lower-case, hex>` {at, by}** for each address it sends to
  (`inviteFingerprint`, `testerInvitesAdd`; the ones invited from that device before are caught up once,
  `testerInvitesCatchUp`, `mkn_invite_reg`). The address itself is never stored.
- Rules: `invitedTester()` = signed in, address confirmed, and `exists(testerInvites/$(hashing.sha256(myEmail())
  .toHexString().lower()))`; founding is allowed when `foundingOpen() || appAdmin() || invitedTester()`. Anyone may
  `get` only their own fingerprint; only the owner lists, writes and deletes. A forwarded invitation lets nobody else in.
- App: `householdMayFound()` = owner, or open, or `testerInvited(user)`. The welcome tells someone invited at
  another address to sign in with that one. Joining a tester's kitchen still works (its 14-day invitation link,
  being added by e-mail, a join request).
- The share link (`appShareUrl`, v39.63): the copy's own address from its settings (`siteUrl`) + `?ref=<identifier>`,
  never the page's path. `_headers` at the root (copied into every build): the Cloudflare copies answer with
  `X-Frame-Options: SAMEORIGIN`, `Content-Security-Policy: frame-ancestors 'self'`, `nosniff`, a referrer policy
  (v39.63; SAMEORIGIN / 'self' since v39.81 — the app shows its own privacy statement and terms in a frame, which
  DENY / 'none' refused; `tools/build.js` refuses either extreme).
- The help window's answers (`askHelp`): 🔍 Details beside numbered/bulleted steps only; an answer with no steps keeps
  one per line (v39.63). `tests/screen-walk.js` walks every screen in four variants with screenshots and measurements;
  since v39.70 it fails (exit 1) on a screen that did not open, a page error or a sideways scroll, and lists the rest
  (small text, small taps, past the edge) under "look:". Its people and kitchens are made up (example.com).
- **The page, video and photo fetches take the sign-in (v39.65 + Worker v105, audit S1).** The app's
  `workerBodySigned(payload)` adds `idToken` (from `fbSignedInUser().getIdToken()`; none when signed out or not to be
  had) to fetch-url, facebook-fetch, instagram-fetch, video-recipe / video-from-url, photo-fetch and photo-search; a
  video FILE first trades it for a five-minute ticket (`videoFileTicket()` → action `video-ticket` → `?ticket=` on
  `?action=video-file`; asked only when health says `signedFetch`). The Worker's `signedCaller`: a token that is
  there must verify (signature, a served project, not expired) with `email_verified`; refusals carry `signIn: true`
  (and `unconfirmed`), and `workerErrorText` turns them into "Sign in first…", "Confirm your e-mail address first…",
  "Your sign-in could not be checked…", "The video's sign-in has run out…". `SIGNED_FETCH_DEFAULT` is 'require'
  since Worker v107 (it was 'accept' in v105–v106, while the apps released before v39.65 sent no token): a call with
  no token is refused — so `workerSignIn` (v39.87) waits, while `window._fbAuth` exists and `_fbAuthSettled` is not
  yet set (a link shared into the app is fetched as the app opens), up to 20 s (v40.13 — `WORKER_SIGNIN_WAIT_STEPS` × 250 ms; it
  was 10 s, and Tony's iPhone signed in after 10.9 s), once only if Firebase never answers; and a page fetch refused for
  want of a sign-in (`signIn`, not `unconfirmed`) is asked again once when someone is signed in by then or within 5 s
  (`workerSignInArrived`; logged "Asked for the page again, with the sign-in that came a moment later"); the Worker variable `SIGNED_FETCH=accept` serves such calls again (the way back, no code
  change). `health` → `signedFetch: { version, required }`.
- **The app speaks of itself in the masculine singular (v40.10).** Tony: "when the app is referring to itself, like when
  it reads a recipe, it should use the single male form: קורא את המתכון and not the plural one." A status of the app
  (⏳ קורא את המתכון…, פותח, מביא, מתכונן, מתחבר, מפעיל, בודק) — never קוראים; the reader is still addressed in the
  plural. Rule 7a of `i18nPrompt` says so; the lines that were plural are reviewed fixes in
  `tools/he-plural-overrides.json`, written to the central Hebrew by he-plural.yml.
- **A button addresses the app: masculine singular (v41.35, Tony, 26 Dec 2026).** שמור, מחק, 📤 שתף, הראה לי איך, or a noun (פתיחת מטבח משלי); whatever
  speaks to the reader stays plural. 235 buttons reviewed by him one by one: `i18n/he.json`, `tools/he-plural-overrides.json`; `looksLikeButton` in
  `tools/he-address-form.mjs`; rule 7a; Self Test `he_buttons_address_the_app`.
- **Hebrew in the plural (v39.66, audit U6).** The interface's Hebrew addresses the reader in the plural (Tony's
  choice). `i18nPrompt` tells the AI so for Hebrew only (rule 7a). `tools/he-address-form.mjs` rewrites existing
  phrases from reviewed tables (slash forms anywhere; commands only at a clause's start; `שלך → שלכם` and the other
  pronoun forms), reading and writing the CENTRAL Hebrew document; `.github/workflows/he-plural.yml` runs it by hand
  with `confirm: make it plural`. The central document per language is the source of every `i18n/<lang>.json`: a
  change to an existing phrase must be made there; a NEW phrase translated by hand in the file is taken by the
  release's `translate-new.mjs` (v39.65). Phrases set by hand (Tony's review) are kept in
  `tools/he-plural-overrides.json` as {english: {from, to}}; the central write uses one only when `from` is still what
  the rules make of the central phrase. **The app's owner is "מנהל האפליקציה"** (Tony, v39.70: "in this capacity I
  should be referred to as the App's manager"), as the 👑 button says — rule 7a tells the AI so; a household's owner
  stays הבעלים.
- **A recipe never takes a web page's own photo** (Tony, 11 Nov 2026: copyright). Photos come from the person or
  from the photo search, which keeps the photographer's credit and licence; the Worker's `image` (v106) is not used.
- **The in-app player (v39.72).** One window, `#playerOverlay` (a `.modal-overlay` like Help's, z-index 900: a title row
  with the ✕, then `<video id="playerVideo" controls playsinline preload="metadata">` and a note line `#playerNote`).
  `openPlayer({ title, src, poster, aspect })` sets the title, the picture's shape (`aspect-ratio`, and a width that
  keeps the whole picture on the screen: `min(100%, (90vh − 150px) × ratio)`), the still and the file, opens the
  window and starts the clip (it was opened by a tap; where the browser refuses, the ▶ is there). `closeM` calls
  `playerStop()` for it: pause, the `src` and the still removed, `load()` — a closed player plays nothing. A clip that
  cannot be played says so in the window ("The clip needs an internet connection…" when offline, else "The clip could
  not be played here.") and in the log. **The app's own one-minute clip** is its first use: two MP4s (1080 × 1080,
  about 70 s, 10–11 MB each) and their stills in `media/` (`my-kitchen-notes-clip-en|he.mp4|.jpg`), played from the
  app's own site — `media-src 'self'`; the service worker does not touch `media/`, so the browser streams and seeks;
  `tools/build.js` refuses a copy without the four files. `tourClip(lang)`: **Hebrew when the interface is Hebrew,
  English for every other language** (Tony: "No point in linking both for everyone"). `openTourClip()` is the button
  **🎬 Watch the one-minute clip** at the top of 💬 Ask About the App (`#helpClipBtn`). It grew in v39.74 (next
  point). How the clips are made:
  `docs/promo-clip.md`. Self Test `player_plays_the_clip`; `tests/phone-fit.js` opens it on the phone sizes.
- **🎬 How to add a recipe (v39.91).** The second clip (the witch: every way to add a recipe; how it is made:
  `docs/instructional-clip.md`): `media/my-kitchen-notes-add-a-recipe-en|he.mp4|.jpg` (1080 × 1080, about 81–83 s;
  the still is the first frame, the logo). The app's clips are one list, `APP_CLIPS = { tour: {base, title},
  addRecipe: {base, title} }`; `appClip(id, lang)` → `{src, poster, title}` (Hebrew for a Hebrew interface, English
  otherwise; `tourClip(lang)` = `appClip('tour', lang)`); `openAppClip(id)` plays one square. Tony: "I'm fine with the
  bottom of the '+ Add Recipe ▾' menu … stacking [it] in the same place as the other clip … will make it crowded … link
  it under any Help answer related to adding recipes." So: the last item of + Add Recipe ▾, `#addClipItem` (class
  `drop-clip`: a line above it) → `openAddRecipeClip()`; and a button (`helpClipButton()`, class `help-clip
  help-clip-answer`, `data-clip="addRecipe"`) under a Help answer about adding a recipe, above "Ask a follow-up", and
  in its 🔍 Details (closing the Details window first — it sits above the player). Which answers: `HELP_SYSTEM_PROMPT`
  tells the assistant to end one with a line of its own, `[CLIP:ADD-RECIPE]` ("THE CLIP'S MARK"), which
  `helpClipStrip` takes out; failing the mark, `helpAboutAdding` looks for + Add Recipe ▾ or one of its four items by
  name — English, and as the menu reads in this language — standing alone ("Add recipes" to a collection is not it).
  `tools/build.js` refuses a copy without the four files. Tony's next step for clips: a videos library with a table of
  contents, built from `APP_CLIPS`, once there are enough. **v39.92:** the "Add your first recipe" screen
  (`firstRunEmptyHtml`) has the same button (`#firstRunClipBtn`) after ✏️ Type it in (Tony: "Yes please"). Self Test
  `player_how_to_add_a_recipe`.
- **A recipe's source in the player (v39.74).** Tony: "Please allow all sources in recipes to be played in the in-app
  player by default. However, let it be overwritten, if desired, by a checkbox in settings, called 'use external
  players only'." `playerSource(url)` says what plays and how: YouTube (watch / youtu.be / Shorts / live, start time
  kept) → `https://www.youtube-nocookie.com/embed/<id>?autoplay=1&playsinline=1&rel=0[&start=n]`; Vimeo →
  `https://player.vimeo.com/video/<id>?autoplay=1`; Instagram `/p|reel|reels|tv/<code>` →
  `https://www.instagram.com/<p|reel|tv>/<code>/embed/`; Facebook `/videos/<id>`, `watch?v=`, `/reel/<id>`,
  `video.php?v=` → `https://www.facebook.com/plugins/video.php?href=<the address>&show_text=false`; TikTok
  `/@user/video/<id>` → `https://www.tiktok.com/embed/v2/<id>`; an https link ending in a video or sound extension →
  the `<video>`. Shorts, reels and TikTok are 9 / 16, the rest 16 / 9. **Anything else returns null and stays an
  ordinary link** — above all a recipe's web page (sites refuse to be framed; the app cannot tell beforehand), and
  short links that hide their target (fb.watch, vm.tiktok.com, Facebook share links). The window gained
  `<iframe id="playerFrame" sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox
  allow-presentation allow-forms" allowfullscreen allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
  referrerpolicy="strict-origin-when-cross-origin">` and a row under the picture: "If the clip does not play here,
  open it outside the app." + **↗ Open outside the app** (`#playerOutside`). `openPlayer({ title, titleIsData,
  aspect, outside, src | embed })`: the title of a source is the recipe's name with `data-no-i18n`; offline, an embed
  is not loaded and the note says the clip needs a connection; `playerStop()` replaces the frame by an empty clone
  (removing `src` does not stop a frame) and restores the window's own title. `sourceHtml(src, style, play)` — the
  recipe view (`drawView`), `collectionSectionsHtml`, `openLinkedRecipeObj`, `giftLook` and — v39.75 — `linkedLinesHtml` (a
  linked kitchen's or a sent **collection**: under each recipe's name its own "Source:" line and, for a clip, the 🎬
  badge; before, only the collection's own source showed and a clip inside it was a bare name) pass `{ title }`: the link
  gets `onclick="return sourcePlay(event,this)"`, and, when playable and the setting is off, a `.src-play` ▶ and the
  tooltip "Plays here, inside the app"; `sourcePlay` leaves Ctrl/⌘/Shift/Alt/middle clicks alone. **The link's href
  is `sourceLinkHref(u)` (v40.89)**: a second `?` in the query made an `&` (a news site's app shares
  `…/item/<n>?r=1?Source=…`, which the site answers with an empty 204 — a black screen over the installed app on a
  phone); the words shown stay as written. **The source field itself is corrected too (v40.90, Tony: "Yes to both
  places")**: `tidyRecipeSources(r)` (the recipe's `source` and each part's, the address via `sourceTextTidy`, the
  words kept; `updatedAt` moves) runs on every save (`saveData` → `tidyAllSources`, so an import is saved corrected)
  and when a recipe is opened (`openView`, then `saveData`). The e-mailed
  recipe's link stays plain. **The setting:** ⚙️ → 🎨 How it looks → 🎬 Use external players only (a checkbox,
  `mkn_player_external` = '1' on this device, default off; `playerExternalOnly()`, `playerExternalSet()`,
  refreshed by `accessRefreshSettings`). CSP: `frame-src` + the five players' sites, `media-src` + `https:`. Privacy:
  an entry "Video sites (…)" in What leaves this device (on = the setting is off) and Privacy Statement **1.16**
  (14 Nov 2026), a row in all 11 pages. Self Test `player_plays_a_recipes_source`; `tests/phone-fit.js` opens a tall
  and a wide framed video.
- **The player opens through a camera lens (v39.77).** Tony asked for an eye-catcher ("start as something a lot
  smaller and open up to it's fullest in 1 second, in an elaborate way") and chose the lens of three shown. The
  overlay holds the window `#playerCard` and, after it, `<div id="playerFx" aria-hidden="true">` (`position: fixed;
  inset: 0; pointer-events: none`). `openPlayer` calls `playerOpenAnim()` right after opening: unless
  `prefers-reduced-motion: reduce`, `playerIrisBuild()` puts an `<svg class="player-iris">` on `#playerFx` exactly
  over the window (a clip circle `#playerIrisC`; a dark ground `#playerIrisBase` with an even-odd seven-sided hole;
  seven blade polygons in `#playerIrisBlades`, each a large square from one corner of the hole along its edge and its
  outward normal, filled with the browns #5C3D2E → #2C1F18; rim circles `#playerIrisRing`, `#playerIrisRim`) and
  `playerIrisFrame(g, t)` draws the moment t (0…1) over `PLAYER_OPEN_MS` = 1000 ms on `requestAnimationFrame`:
  lens radius r = lerp(0.17 × the shorter side × back-ease(t: 0–0.2), half the diagonal + 6, ease(t: 0.46–1)); hole
  radius = r × lerp(0, 1.32, ease(t: 0.16–0.74)); the hole turns from −1.1 to 0.55 rad as it opens; the rim fades over
  t 0.78–0.98; the window gets `clip-path: circle(r px at 50% 50%)`. `playerAnimStop()` empties the layer and removes
  the cut: at t = 1, from `playerStop()` (so closing is clean), and from a timer at 1600 ms in case no frame came.
  Self Test `player_opens_like_a_lens`.
- **The clip's public page and the invitation's link (v39.73).** `clip.html` at the site's root plays the clip for
  someone who has no app and no account (Tony: "if installing the app is mandatory for the clip to be viewable, then
  it cannot be used as a marketing tool"): the icon, the name, one `<video controls playsinline preload="none">`, two
  lines; **no app code, no sign-in, nothing stored, nothing from another site** — its own `<meta>` policy is
  `default-src 'none'; img-src 'self'; media-src 'self'; font-src 'self'; style-src 'self' 'unsafe-inline';
  script-src 'unsafe-inline'`; `noindex`. Its one inline script sets the clip and its still: English, or — with
  `?lang=he` — the Hebrew clip, `dir="rtl"` and the Hebrew lines ("האפליקציה בדקה אחת", "כל המתכונים שלכם. במקום אחד.
  לתמיד.", "בהזמנה בלבד. בינתיים"). The og tags name the community address; `tools/build.js` rewrites them for every
  other copy and refuses a copy without the page. The testers' invitation (`INVITE_TEXTS`, revision 4) has one line
  after its opening paragraph, "🎬 See what it does in one minute: {clip}" / "🎬 סרטון של דקה שמראה מה היא יודעת
  לעשות: {clip}"; `inviteClipLink(lang)` is the copy's site + `clip.html`, with `?lang=he` for the Hebrew invitation;
  `inviteText` fills `{clip}` then `{link}`; `inviteDraftSave` puts `{clip}` back first (the site's bare address is a
  prefix of the clip's). `tests/clip-page.js` opens the page as a stranger (two languages, three sizes, light and
  dark) and is a CI step.
- **An import brings no photo — and Help says so (v39.73).** `importParsedNow` saves `photo: ''` whatever the page
  offers (*a recipe never takes a web page's own photo*, above). The help assistant once told Tony the photo "is
  copied automatically"; no text said so, so `HELP_SYSTEM_PROMPT` now states it: "AN IMPORT NEVER BRINGS A PHOTO" —
  the words only; how to add one (📷 Add photo on the recipe's picture: upload, or search the free libraries; or
  📸 Auto-fetch missing photos); never to say an import copies, takes, saves or adds a photo. Self Test
  `help_says_an_import_brings_no_photo`.
- **Send to Bring! on a Samsung phone** (v38.71, Help v39.71, v40.37). Samsung Internet (`bringIsSamsung`: `SamsungBrowser/`)
  will not hand a web link to another app, so Bring!'s import link opened the store even with Bring! installed. There
  the link goes as an Android intent for `ch.publisheria.bring` with the web link as its fallback (`bringLinkFor`); the
  Send to Bring! window shows a tip (`#bringSamsungTip`) and stays open with the ingredients ticked. On a real Samsung
  phone neither the intent link nor Samsung Internet's "Open links in other apps" (nor Bring!'s "Open supported links")
  was enough; what worked was the app from Chrome (Tony, 1 Dec 2026). So the tip says: make Chrome the phone's default
  browser, open the app in Chrome, add it to the home screen from Chrome's ⋮ menu, open it from that icon; and the help
  assistant gives five steps (Settings → Apps → Choose default apps → Browser app → Chrome; open the app's address in
  Chrome and sign in; ⋮ → Install app (or Add to Home screen); open it from the new icon and remove the one added from
  Samsung Internet; Bring! installed, send again), says why, and says not to offer the settings that did not work. "If
  something looks wrong" points to them, and INSTALL AS APP says to add the app from Chrome on a Samsung phone (Self
  Tests `help_knows_bring_on_samsung`, `bring_official_import`).
- CI (v39.68): "No new silent catch around a write" — `tools/empty-catches.mjs index.html --max-writes 25` lists every
  error dropped without a word and fails when more than the 25 reviewed sit around a database or server write.
- CI (v39.64): `self-tests.yml` skips the suite for a commit that already passed on another branch (job
  `already-green`; a release therefore does not run it twice) and does not run on a push that changes only
  `i18n/**`. Every action in every workflow is pinned to a full commit, its version in a comment;
  `.github/dependabot.yml` proposes the updates once a month as one pull request against `test`.
- **Share This App** (`openShareAppModal`, `shareAppClosed()`): while the copy is closed, everyone but the owner (any
  role) gets **✉️ Ask for an invitation for someone else** (v39.61, `openInviteForOther` → `inviteForOtherSend`):
  their e-mail address (checked; never one's own), their name and a word about them (both "if you like"), the
  invitation's language (English / עברית, starting as the app's), 📨 Send the request → Worker v103 `invite-for`
  { idToken, hid, email, name, note, lang, byName }. Said: "📨 Sent — the app's owner decides…", "already asked",
  the day's limit, a failure; the log has counts only. The window says the family comes in through ⚙️ Settings →
  🏠 My household → 👥 Family Access, and how to open the app on one's other devices. The share button's title and
  ··· More's line say "Ask for an invitation for someone else" meanwhile (`shareAppLabels`); the owner, and an open
  copy, share the app's link as before.
- The invitation's words (`INVITE_TEXTS`, English and Hebrew, `INVITE_TEXTS_REV` 3 — v39.60, Tony's own choice):
  congratulatory, not asking a favour. Subject "Your seat at the table: the My Kitchen Notes beta 🎉" (Hebrew
  "שמרנו לכם מקום ליד השולחן: הבטא של My Kitchen Notes 🎉"); it opens "Good news: your invitation to the My Kitchen
  Notes beta is here. It is a feature-rich recipe app that keeps every recipe you love in one place, and you get it
  before everyone else." Five steps: sign in with the address the invitation came to (by invitation only, "your
  address is on the list"); a private collection; ways to add recipes; family through ⚙️ Settings → 🏠 My household →
  👥 Family Access (by e-mail or an invitation link; a forwarded invitation lets nobody else in); 💬 for notes ("what
  you tell me shapes the app"). Then the iPhone shortcut and the computer button. Wording a device saved before the
  current revision is flagged in the window (`#invOld`) until "The original words" or a new edit.

**Linked kitchens and talking to them (v38.49 – v38.53)**
- Linked households' recipes appear in the main list (`renderLinkedInAll`, `.linked-card` on `--linked-bg/
  --linked-border`, read-only), filtered by 🏠 Kitchens ▾ (`hiddenHouseholds`, `kitchenMenuHtml`); each linked
  kitchen is listened to live (`linkLiveRecipes`); requests, links and messages arrive live (`linkLiveStart/Stop/
  Talk`); 💬 Chats with linked kitchens (`openKitchenChats`); link requests by e-mail are a stepped window with
  ‹ Back that keeps what was typed (`openConnectHousehold`, askConfirm/askChoice `opts.backLabel` → `ASK_BACK`,
  defined at the top of the first script). **The app never says whether an e-mail address has an account.**
- Every ✕ stays in view in a scrolling window (sticky `.modal > .modal-close`; `tests/close-in-view.js`).

**Fewer Firestore reads (v38.56, v38.65)** — the 50,000 free reads a day are what 20 testers come nearest to.
- A linked kitchen is read once (its listener), a second device's photos once (`repairMissingPhotos(bulk)`).
- **Each device reads only what changed** (v38.65, `incrementalCloudLoad`, households layout): every recipe write
  carries `syncedAt` (server time, `saveRecipeDoc`); a load whose meta moved asks `syncedAt > newest seen` and
  `updatedAt > newest held − 15 min` (apps from before), reads one by one what meta.ids lists but nobody holds,
  removes what it no longer lists only after a get finds it gone, and must add up BEFORE anything is recorded (else
  the full read, unchanged). A full read every 24 h (`mkn_cloud_sync_<hid>`). Linked kitchens are kept on the device
  (`mkn_linked_<myHid>_<theirs>`, ≤ 1.5 MB) and merged (`linkLiveChanged`); a linked reader may read their
  `state/meta` only. Measured: a tester reopens 81 → 23 reads; another device after one edit 97 → 24.
- **The apps count their reads** as Firebase bills them (v38.63, `fsReadsCountInstall` wraps get/onSnapshot;
  `mkn_fs_reads`; sent with `insightsSend`) — Firebase's own count needs billing on (Cloud Monitoring), so this is
  the early warning (owner warned at 70%).

**Every allowance watched and told (v38.54 – v38.68, Worker v78 – v87)**
- Idle windows are quiet (`appIdleFor`, 10 min: the live poll every 30 min, at once on a touch or return) — four
  open windows had used up Cloudflare's 1,000 KV writes a day.
- `serverNoticeFrom` → a bar (#serverNoticeBar): what has stopped and when it comes back; testers see only what is
  everyone's. `serverNoticeTime` adds the day when it is not today. The owner's line starts with what has stopped
  ("⏸ Stopped until <when>: <what>.") and names the service, the figures and who counted.
- The usage watch (`tools/cf-usage.js --report`, GitHub, unreliable clock) and the Worker's own hourly cron (`17 * * *
  *`, CF_ANALYTICS_TOKEN) report Cloudflare's day; Pages builds count only real builds (`countBuilds`: not
  "queued", never built; not direct uploads) and over 500 is a WARNING unless a build was refused (Cloudflare kept
  building past 500). Both Cloudflare Pages projects build production only (previews off).
- **(Worker v111)** The hourly cron tries Cloudflare's analytics a second time 5 s later before any notice, unless
  Cloudflare refused the token (401/403, or an error about authorisation or permission: `err.refused`). A timeout is
  told as "Cloudflare's figures did not arrive in time … nothing to do"; the token (CF_ANALYTICS_TOKEN, Account
  Analytics: Read) is named only on a refusal. When a later hourly check reads the figures, `endNotice(env,
  'usage:watch')` ends the notice (its `until` set to now; `mailed_at` kept, so a new failure the same day is shown
  but not e-mailed again within the day). `serverNotices` reads the database first and skips an isolate's remembered
  copy of a notice the database holds (`inDb`), so an ended notice is over in every isolate.
- ⚙️ → 👑 App owner → **🩺 Server allowances** (`openServerAllowances`): a left-aligned table (`serverAllowanceItems`
  → `serverAllowanceHtml`; `serverAllowanceLines` is the same as text) — titles muted, values dark: Cloudflare's day,
  Pages builds per copy (`pagesCopyName` by the project name's ending — project ids live in APP_CONFIG only), server
  errors, what is running now, Firestore reads as the apps count them, sign-in-link e-mails (today, the most in a
  day, days all 5 went, days someone was turned away), when Firebase's day begins.
- **📲 WhatsApp alerts** (v38.64–v38.65): `ownerAlert` also sends through CallMeBot when the Worker secrets
  WHATSAPP_PHONE and WHATSAPP_KEY are set; each kind on or off (`ALERT_KINDS`, D1 `owner_prefs` — ten by v99: v97 added
  invitation requests, v99 recipe e-mails); a test alert.
  E-mail always comes.

**The Worker, v78 → v87 (new actions and stores; `tests/worker-cors.mjs` checks each)**
- v78: per-minute ceilings in isolate memory (`minuteCount`), AI day/month and video ceilings in D1 `counters`
  (`ceilingCount`), `tableOnce`; a refused write (`isLimitError`) → `noteServerLimit`. v79: `raiseNotice` →
  D1 `allowance_notices` (KV `notice:<what>` without D1) and `ownerAlert`; actions `limit-report`, `usage-report`
  (key = HMAC of the Cloudflare token, Worker secret USAGE_KEY); meter-admin `allowances`. v80: Firestore metrics
  (period `pacific-day`). v81: AI ceilings 1,000 a day / 10,000 a month. v82: the server's own errors (≥ 25 and ≥ 2%).
  v83: `app-signals` `reads` → `fsreads:<project>:<Firebase day>`. v84: WhatsApp via CallMeBot, `alert-test`, the
  hourly cron. v85: `alert-prefs` / `alert-prefs-set`. v86: `usageWords` (plain words, Israel time, never UTC),
  `newsToMail` (new figures written, not mailed; a turn for the worse mailed at once). v87: `link-sent`
  (`links:<project>:<day>`, ≤ 50 a day, 40 days; `linksno:` for refusals; owner warned at 4 of 5), `linkStats`.

**Smaller things**
- Kitchen names, not the owner's, in exports and shares (`kitchenTitle()`, `kitchenFileStem()`); a new recipe starts
  at Dinner; the terms say "the web app (in all its copies)".
- The Self Test window cannot be closed while running and shows a meat grinder (`selfTestGrinderHtml`); a run
  signed in for real puts the sign-in aside and back (`_selfTestPark`, `_selfTestSignInBack`). It is a flex column
  (v39.29): the list of tests (`#selfTestList`, up to 55vh, at least 96 px) takes what is left, and the title, the
  note, the select row, the summary and the ▶ Execute row stay whole — on a phone the fixed 55vh list had pushed
  ▶ Execute out of the window (Self Test `selftest_execute_in_view` squeezes the window to 480 px).
- The old family database (recipes-f379d) is cleared: move step 9 checked each document against the community copy
  first (`tools/move-family.mjs clear-check / clear-source / clear-detail`); only the household's own moved-mark
  document is left.
- The database rules are published by the "Publish the database rules" job (deploy-rules.yml) after the rules
  tests pass on the emulator; `tests/firestore-households-rules.test.mjs` covers every may and may not.

**The built copies carry no comments (v38.72):** `tools/build.js` runs `tools/strip-comments.js` (an exact lexer for
JavaScript, CSS and markup comments) on every copy but the family's, refusing a build whose scripts no longer parse;
`tools/check-strip.js` proves in CI that the comments found are exactly acorn's. The page budget (1,800 KB then; 3,200 since v41.74, `node tools/lean-size.js <built page>` before a push) is for what
a device downloads. Comments stay in the source — never let code or a test depend on one.

**Link requests, asked again (v38.70 – v38.74):** asking by e-mail offers 📨 Via My Kitchen Notes (recommended),
✉️ Via Email ▸ (my default mail app, Gmail, Outlook), 💬 Via WhatsApp and 📋 Copy message to Clipboard; the message
carries `?linkreq=<asking household>`, which opens 📬 Link requests. The request by e-mail (`<from>:<address>`) is
passed on by whoever signs in with that confirmed address, as `<from>_<to>`, under the name and identifier it was
asked with (a kitchen renamed since must not stop it). Reject is for now: asked again — by identifier or by e-mail —
a refused request is asked afresh and waits again; 🚫 Block is for good (the rules read the asked household's
requestLog), and the asking side always reads "waiting". One already waiting there makes a request by e-mail redundant:
it is let go. In rule functions, look at a field only once it is there (`'to' in request.resource.data`): an error on
the right of `||` refused, in the emulator, what the left allowed.
A request sent to an e-mail address reaches only an account whose address is CONFIRMED in that copy (each copy —
family, test, community — confirms its own accounts). The 📬 page says so plainly when it is not ("Your address … is
NOT confirmed yet — requests sent to it by e-mail cannot reach you until it is"), offers the confirmation e-mail
(Firebase is asked first: already confirmed → passed on at once), and notices on opening a confirmation done
meanwhile (fresh token, requests by e-mail passed on, the live listener started). Beside 📬 Link requests in ⚙️:
"(n)" — the requests waiting for an answer (`#linkReqCount`, a span outside the label's translation key).

**🚩 Report (v41.00):** a quiet underlined "🚩 Report" (`.msg-report`) beside the time of every message someone else wrote
— the kitchens' chat window, the family chat, the conversations on 📬 Link requests — and a button on each recipe in 📨
Recipes sent to me. `reportSend(o)`: an askChoice titled Report this message / Report this recipe, saying what the team
will see, "They are not told." and "What is wrong with it?" (Insulting or threatening · Sexual or violent · Spam or a scam
· Something else); the answer sends a note through `noteToInbox` (Worker `feedback-send`, as 💬 A note about the app)
whose English text begins "🚩 REPORTED: …" with who wrote it, when, and the words; a failure is said and nothing is lost.
For a kitchen, when the person may manage (owner, admin): "Would you like to block this kitchen too?" — a linked one loses
its link first — else a thank-you toast. After reporting a private family message: "Would you like to block this person too?"
**A refused chat listener (v41.59):** Firestore ends it for good, so all three are dropped, what is on the screen stays, and `famLiveStart` runs again after `FAM_AGAIN_MS` (5 s); refused again (no answer from the cloud itself in between; `fromCache` does not count) → one 'error' in the log, and the next start tries anew.

**🚫 Block one person (v41.01):** in a 1-to-1 family chat, a quiet "🚫 Block" beside "Only the two of you read this."
(`famBlock(uid, on)`, "Block this person?"): their messages to me alone are hidden, uncounted and unannounced; the room
says "🚫 You blocked this person…" with Unblock and no box; the list says "🚫 Blocked"; messages to everyone are untouched.
`mkn_fam_block_<me>` = { uid: ±time }, merged with `users/<me>/prefs/ui.famBlock` at sign-in (`famBlocksTake`); the list of
blocked ids goes with the device's notification sign-up (`words.mute`). **`delete-account.html`** (v41.00): the public page about deleting an account, for
Google Play's Data deletion question; twelve languages in one page (`?lang=`, else the browser's), English without a
script. **The Android app** (`android/`): `androidApp()` — the referrer `android-app://community.mykitchennotes.*`, kept in
sessionStorage — names it in the log, the report and `first.android-app`.
**Closed is closed (v41.06):** `.drop-menu`, `.calc-overlay` and `#bringOverlay` are `visibility: hidden` as well as see-through
while closed (the change delayed by the fade, at once on opening).
**Hover (v41.07):** every `:hover` rule is inside `@media (hover: hover)`; `:focus-visible` and chosen states outside it.
**The iPhone app (v41.03, `ios/`, a Swift shell of its own; `ios/README.md`):** it puts `window.mknApp` = { os: 'ios', name,
version, build, can: [...], notify, waiting, call(name, data) → Promise } in the page before its code runs, sets
`navigator.standalone`, and sends the event `mkn-app` when it comes back to the screen. `iosApp()` (null in a browser, and
while a Self Test runs unless the test gives `_iosAppForTest`), `iosCan(what)`. In it: `signInOn` offers Google / Apple only
if the app `can`; every sign-in window goes through `authWindow(provider, user?)` (the app's token → `signInWithCredential` /
`reauthenticateWithCredential`; its 'cancelled' → auth/popup-closed-by-user); timers are the phone's (`timer.set` /
`timer.cancel`, no server, no account; permission `notify.ask`); no iPhone shortcut is offered and the setup's "This
device" step is skipped; ✅ Verify shortcuts & extensions shows "This is the iPhone app" and "The app is in the Share menu".
Chat notifications (v41.04, Worker v120) only in a build that `can` 'push' and with health `apns`: `push.sub` gives
{ endpoint: https://api.push.apple.com/3/device/<token>?topic=<app>, keys } and the rest is as in a browser (`pushSubKept`,
`pushPerm`, `pushAsk`, `pushHereOn`); the Worker sends the RFC 8291 message inside Apple's (`e`, mutable-content; secrets
APNS_KEY, APNS_KEY_ID, APNS_TEAM_ID; its JWT shared through KV for 45 minutes); a tapped one comes as `mknApp.chat` / `.timer`. **📥 Shared from other apps:** what the Share menu left in the app (`inbox.list/file/drop`) —
one: imported at once (a link or text through `handleShareTarget`, pictures through `processCameraImage`); several:
"Which one do you want to add now?", the rest under + Add Recipe ▾ (`#iosInboxItem`, only while something waits).
**The AI asks first** (`aiAllowed`, in `aiPrepare` and the two video imports; the iPhone app only, Apple 5.1.2): "May the AI
read it?" names Anthropic and Google, Allow / Not now; kept in `mkn_ai_ok`; "Do not use it" in 🔒 What leaves this device.

**Who is signed in comes first (v41.66, `authAnswerFirst(firebase.auth())`, in the same breath):** on phones and in Safari the library waits for its sign-in window's helper (apis.google.com) before the first `onAuthStateChanged`; `_shouldInitProactively` is set to false on its resolver and `_initialize` is called after the first answer, so a hanging helper keeps nothing back and a tap still opens the window directly. Log: a line after 15 s without an answer; the seconds, if 5 or more.

**A sign-in that comes late (v41.59, `authWindowSignIn`):** Firebase rejects with auth/popup-closed-by-user 8 s after its window closes, though an answer in hand still signs the person in. The app waits `AUTH_LATE_MS` (10 s) more for `currentUser`, saying "Finishing your sign-in…" with the button free; pressed again, the older wait ends silently (`superseded`). Nothing came: "The sign-in did not finish. Press the button to try again." (log 'auth', not 'error'). Firebase's unhandled "Pending promise was never set" is logged, never reported, and never taken for the broken Firestore copy (`fsIsIdbBreak`). **An AI call refused for want of the household** (`e.signIn`) waits for it and is asked once more (`_aiCallUncached`); with nobody signed in the refusal is no error.

**Names of buttons, and the sign-in screen (v41.10):** `applyAriaLabels` gives a button its title for a name only where it
shows no word of two letters (a picture, "B", "0"); one with words is named by them and the title is its description. While
`#loginScreen` is shown (its style does not say `display: none`), `.header`, both filter bars, `.grid-section`, the feedback
button, the skip link and the two banners are `visibility: hidden` — CSS alone, true from the first paint.

**Chats with linked kitchens (v38.49 – v38.76):** `linkTalk/<a>_<b>/messages` (a < b), signed with the kitchen's
name, read live (onSnapshot per conversation). What is NEW is told by message ids the listener has already
delivered — never by the list's length: Firestore hands a write to the listener BEFORE add() resolves (with or
without persistence), so the sender must not push its own message into the list again, and a message from a device
whose clock is behind sorts before the last one. The listener's first answer redraws an open chat, announcing nothing.
A redraw keeps what is typed in a box; after a send, the box on the screen NOW is emptied (the redraw may have
replaced the one the send began with), and only if it still holds what was sent.

**Chat with family members (v38.78):** inside ONE household only. `households/<hid>/talk/<id>` = { by, name, text
(≤500), at, to: 'all' | a member's uid } plus `talkIds/<id>` = {} in the same batch. Everyone in the household reads
`to: 'all'` (📣 announcements); a 1-to-1 message only its writer and the person it is to — the owner neither; the owner
deletes them all, unread, through talkIds when deleting the household. Any member writes (readers too). Three live
queries (to all, to me, by me), none while alone in the household. ⋯ More → 👪 Chat with family members (above 💬 Chats
with linked kitchens) and 💬 Chat beside each person in 👥 Family Access; notices, red dots, unread per conversation.
Privacy statement 1.7 names these messages.

**The Self Test in the owner's own browser (v38.80):** while `_selfTestRunning`, `rememberPassword` offers nothing to
the browser's password keeper (only inside `_rememberOfferUnderTest`). Tests that touch device state set it aside and
give it back: the pending database-reads count (`FS_READS_KEY`, saved first with `fsReadsSave()`), the iPhone
shortcut's "used" mark, Ginger's presence, the owner's "Copy log" (`logOwnerCopies`). Reports sent to a stand-in
server are picked by what they carry, not by order. `viewSizeSet` measures the overlay's client size (a scrollbar).

**Auto-fetch and a busy photo library (v38.81):** the Worker has a key for Pixabay only (Pexels and Unsplash answer
`notConfigured`), and Pixabay refuses after a search or two ("too many searches in the last minute", 429, a few
seconds). `photoSearchOnce` marks an empty answer `rateLimited`/`retryAfter`/`notConfigured`; the run waits
`photoPauseSecs` (asked + 1 s, 2–30 s) and asks again up to 3 times, skips a no-key source for the rest of the run,
sends the broader attempts to every source, and names a source that stayed busy. The manual search waits once (≤ 10 s).

**Arrival sounds (v38.82):** Web Audio, no files. `chimePlay('message'|'request')` — two taps or three — of the chosen
sound (`mkn_chime`: glass = a spoon on a wine glass, the default; bell = the kitchen's service bell; pot = a wooden spoon
on a pot), unless muted (`mkn_chime_mute`), during a Self Test, within 1.5 s of the last, or on a page never touched.
Heard for a family-chat or linked-kitchen message from someone else, a link request that arrives while the app is open
(`linkRequestsHeard`: what waits on opening is only noted), a link accepted, an answer to one's note, a tester's note
(owner). ⚙️ → ♿ Accessibility: 🔔 Sound for messages and requests (the mute) and 🎵 The sound (the window, ▶ each).
The first touch wakes the audio; it rests a few seconds after each sound. The undo of the last auto-fetch is the
person's own: tests that empty or write it put it back exactly.

**⚙️ → ♿ Accessibility (v38.83):** after 🎨 How it looks; per device. 🎨 Colours for red–green colour blindness
(`mkn_cvd`='rg' → `<html data-cvd="rg">`): the signal tokens (--danger, --green, --bad-*, --ok-*, --dot-new, --sig-*,
--btn-*) become orange for a problem and blue for all right, light and dark; Easy/Medium/Hard apart by lightness too.
🟡 A yellow ring round the notification dots (box-shadow in --dot-ring; on unless `mkn_dot_ring`='off'). 🌗 Theme and the
arrival sound live here too. Colours that say something are tokens, never literals — the self-test measures that none
is left red or green in the colour-blind set.
The same setting colour-corrects the recipe PHOTOS (v38.84): `filter:url(#mknCvdFilter)`, an SVG feColorMatrix in
<body> — daltonisation for deuteranopia (C = I + M(I − S), linear RGB); not the whole screen (it greyed the app's own
buttons). Phones' own filters are named in Help for the whole phone.

**Phone layouts (v38.84):** 👥 Family Access rows wrap below 600 px (name first, buttons under, ✕ in the card's corner);
the 👑 📊 Households table is cards below 700 px (cells with data-label) with a Sort-by menu; the tabs wrap — v39.88:
one line per household instead, Household, Owner and the sort's two columns on a phone (above). CI
tests/phone-fit.js measures both at 390/360/1280 px (and v39.88: a line opened, every line opened).
**Every window fits the phone's screen (v39.24).** Three causes of windows opening "too big, or to the side" and of
tiny text in Chrome: (1) below ~375 px (an iPhone with Display Zoom is 320) the header's kitchen name (`.logo`,
`white-space: nowrap`) made the page wider than the screen — Chrome showed everything smaller, Safari slid sideways and
centred windows on the wider page; below 600 px the name wraps, below 375 it is 17 px and the row's padding 12 px;
text boxes in a row may shrink (`min-width: 0`). (2) A phone zooms into a text box under 16 px and stays zoomed: on
`(pointer: coarse)` every text box, select and textarea is 16 px (`!important`, over inline sizes), menu items 15 px.
(3) `screenFit` (beside `toggleDrop`): a MutationObserver on body's children; a layer over the whole page that opens
while its box differs from the visual viewport (`screenBox()`: offset, size, scale — zoomed, or the layout viewport
wider than the screen) is laid over the visual viewport — left/top at its offset, width/height × scale,
`transform: scale(1/scale)` from its corner — so it shows at its normal size on what the screen shows; it follows
visualViewport resize/scroll (keyboard, bars, pan), is let go on a pinch inside it (scale changes) or when it closes
(inline styles restored); a line in the log each time. **The keyboard (v39.79; Tony: "I can['t] see the "x" until I
close it")**: a phone's keyboard shrinks only the visual viewport and slides the page under it, so a window that
opened on an ordinary screen lost its top (and ✕) while typing. `screenFitOnScreen` (also on `focusin`, at once and
350/700 ms later, and `focusout` + 350 ms) runs `screenFitFollow()` + `screenFitKeyboard()` once a frame:
when the focused element is a text box (not checkbox/radio/button/range/file/colour) inside a window that is a child of
body, the zoom is 1 (a pinch-zoomed window keeps zooming with the page) and the screen shows less than that window's
box, the window is fitted quietly (no log line), flagged `keyboard`
with its own box kept (`own`), and `screenFitBringIn` scrolls each scrolling ancestor inside the window (nearest first)
so the box is in its middle — never the page. `screenFitFollow` lets a keyboard fit go when `screenBox()` equals `own`
again. `screenFitApply` sets `--fit-h` (the window's height in its own px); while fitted, the ≥1000 px ingredients
column is `calc(var(--fit-h) * 0.72)` tall instead of 72vh and a `.view-sized` card `max-height: 100%`. Self Test
`keyboard_keeps_the_close_in_sight`. **An open window holds the page behind it still (v39.99; Tony: "sometimes, for
example in the "Invite testers" modal, instead of scrolling the modal, it scrolls the page behind it")**: CSS only —
`html:has(> body .modal-overlay.open:not(#selfTestOverlay))`, a `.modal-overlay` shown by its style (display:flex),
`#askOverlay`, `.calc-overlay.open`, `.prog-overlay.open`, `#serviceErrorOverlay`, `#importErrorModal`, `#termsGate`,
`#setupWiz`, `#tourOverlay` (never while `body.i18n-harvesting`) → html and body `overflow: hidden` (html also
`overscroll-behavior: none`); every overlay and its card `overscroll-behavior: contain`. The page's scrollbar goes while
held: the body takes its width as `padding-right: var(--mkn-sbw)` (right in Hebrew too — Chrome and Edge keep the root
scrollbar on the right), measured by `scrollbarRoomNote()` (load, resize) while the page may scroll; not
`scrollbar-gutter`, which leaves a strip beside the window's shade (and `screenWindow` then took it for no window).
Self Test `windows_hold_the_page`. `toggleDrop` places a menu the same way when zoomed or too
wide. The viewport meta has `shrink-to-fit=no` (WebKit). tests/phone-fit.js also opens ten windows and menus with a
signed-in kitchen at 320, 390 and 390 zoomed 1.25 (CDP `Emulation.setPageScaleFactor`) and requires each inside the
visual viewport; Self Test `windows_fit_the_screen` stands in for the screen with a stubbed `screenBox`.
**Touch screens (v39.25):** under `(pointer: coarse)` the small buttons keep their look and get an invisible
`::after` margin that takes the tap (`inset: -8px -3px` for `.help-icon-btn`, `.fav-btn`, `.tick-box`, `.serv-step`;
`-5px -2px` for chips and buttons in rows ~11 px apart, so two rows never overlap); labels, pills, Family Access text
and the header's status line are at least 12 px (`!important`, over inline sizes; category badges 11). A notice
(`.toast`) is `width: max-content` up to the screen less 24 px — centred with `left: 50%` it had half the screen to
lay out in, and a notice with a button stood one word to a line. Cards off the screen are not laid out until near
(`.recipe-card`/`.recipe-list-item { content-visibility: auto; contain-intrinsic-height: auto 250px / 52px }`): with
600 recipes on a phone's speed a category tap went 410 → 85 ms. **The backup reminder** (`checkBackupOverdue`) comes
once a day at most at every level (`backupNaggedToday`/`markBackupNagged`), waits until no window is open
(`backupNagWhenFree`, up to ten minutes, the Self Test window aside) — nor a menu (v39.26: it came up over ··· More) —
and `toastAction(…, 0)` stays until dismissed (the 60-day level; `|| 9000` had made it 9 s). Its words are composed
(a choice and a place), so they are listed in `I18N_EXTRA` (v39.26; English in the Hebrew walk until then).
··· More's headings and 📁 Files & backup's two hints are 12 px on a touch screen (`.drop-head`, `.drop-hint`; 11 and 10
elsewhere).
A place kept for an address that nobody has signed in with yet says "⏳ hasn’t signed in yet" under it (v38.85): it
has no 💬 Chat, because there is nobody to chat with until they sign in with that address.

**A toast that takes you there (v38.86):** `toast(msg, go)` / `toast(msg, ms, go)` / `toastAction(…, ms, go)` — with
`go` the whole toast is a button with a › (CSS ::after, ‹ in RTL), up ≥ 6 s, click/Enter runs `go`; the place is
marked by `toastLand` (a moment's yellow ring). Destinations: goRecipe, goSettings(group, selector), goKitchen,
goFamilyAccess, goFeedback, and the existing window openers. Arrivals, links, saves, imports and backups are wired;
toasts about what is already on the screen are not. The translation scan accepts a toast with a `go` argument.

**Bold in a recipe (v38.87):** a bold word is `**…**` in the line's text; B (above the Method, beside + Add
ingredient) or Ctrl+B/⌘B toggles it on the selection or the word at the cursor (several Method lines: line by line).
`escB` shows it bold wherever a recipe is drawn (view, linked view, print, Word runs, e-mail, shared page, previews);
`noBold` for search, pantry, Bring!, AI; WhatsApp text gets `*bold*`. **Save / Update Recipe** floats in a sticky bar
at the bottom of the editor.

**Delete selected (v38.88, Worker v88):** 👑 → 📊 Households → 💬 Feedback and ⚠️ Errors: a Select box on each report,
Select all shown / Clear, and 🗑 Delete selected (n) once anything is ticked — sent in batches of up to 100
(meter-admin `notes-delete` / `errors-delete` with `ids`): one fresh sign-in and one owner alert per batch, not per report.
Beside it (v38.89, Worker v89): 👀 Seen / ✅ Done for the ticked notes and ✅ Done for the ticked error reports —
`notes-status` / `errors-status` with `ids` (up to 99, plus the status) in one request; no alert (it can be undone).

**Testers' reports reach Claude (Worker v90):** with the secret REPORTS_GITHUB_TOKEN (a fine-grained token for
the PRIVATE repository REPORTS_REPO, rozinante2004-hash/kitchen-reports: Contents, Issues, Pull requests), each new
note (not done) and each new kind of error report (project, kind, version, place, wording) becomes an issue there.
Screenshot and log go in as files beside it. A failed link import's report ends " — site: <host>" (v40.91,
`importSiteNote`: the site's name only, never the page's path or query). Sent after each note or error report (waitUntil) and hourly, at most 6 a
run, each claimed first in `report_links`. Nothing personal goes: a fingerprint instead of the sender, the tester's
words in a fence, @ never live. A comment on the open "📥" pull request wakes the Claude session subscribed to it. That
session prepares fixes on `test` and releases only on the owner's yes typed in that session. Privacy Statement 1.8
says so.

**Reports retention and ntfy (Worker v91):** the daily sweep deletes reports closed 90 days ago or filed 180 days
ago — screenshot and log, then the issue (GraphQL `deleteIssue`; without admin rights the issue is emptied and 🩺
says which permission is missing). Screenshots and logs live on the branch `files`, rewritten once a month as one
commit so deleted files leave the history. Every owner alert also rings in ntfy (https://ntfy.sh/, topic from the
secret NTFY_TOPIC): subject and first line only, addresses masked. Privacy Statement 1.9. v38.93 removed the owner's
"Bring the family app's allowances" button, and the service worker's update check fails quietly when offline.

**Linked photos, the wizard, secret recipes (v38.94–v38.96):** a linked kitchen's photo read is shared by every card
drawn meanwhile and lands in the card on the page; 🔄 Reload beside 💬 Chat reads that kitchen again. A device nobody has
used greets with a one-time setup on the rules' notebook page (welcome → account → this device's Save button → rules →
tour). 🔒 Secret recipes live in `secretRecipes`/`secretPhotos` (members-only), listed in `state/secretIndex`, never in
`state/meta`; marking moves a recipe and its photo in its save's transaction.

**A new kitchen's first hour (v38.90):** 📡 Sync Health says "new — nothing saved to the cloud yet" for a kitchen
with no index and no recipes in the cloud (an empty read counts as a sync; a save that wrote sets the schema);
`boldTidy` drops an empty `****` before saving, only outside bold words and line by line; `metaVal` hides a "-"
prep or servings; `emojiFor(name, category)` picks an imported recipe's emoji from its name (English and Hebrew
words), then its meal type. A family-chat message is signed with the member list's name (`famPersonName`), not
one typed into the message.

**State on 23 Oct 2026 (v38.84, Worker v87):** testers are invited from Sunday 25 Oct; from then on every
release waits for the owner's yes. The community app is by invitation only; "Share this App with family" goes back
to "Share this App" at the official launch. Open: WhatsApp (CallMeBot was full), the AI models after the launch, the testing
tools' update (Playwright, Ubuntu 26.04) after launch week, a lighter first screen.

### 1b.14 The testers' first days (v38.97 – v39.06, Worker v91 – v96, 25–28 Oct 2026)

**The test copy behaves as the beta will.** A push to `test` that changes `firestore.rules` publishes them to the test
project only (`deploy-rules.yml`, `tools/publish-rules.mjs --only=test`); a release to `main` publishes to the family's
and the beta's (`--not-test`), so an older build never replaces the test copy's newer rules. A push to `test` that
changes the Worker deploys it (`deploy-worker.yml`) — there is ONE Worker for all three copies, so every server
change must keep working with the apps already released, and the deploy reads the live version first and never puts
an older one over it. `tools/environments.json` `test` has the beta's features, diagnostics, store links and
home-screen settings; it differs only in who it is. Before this, the test project's rules were months behind: the
household chat and 🔒 secret recipes were refused there (beta reports #32–#34) while the beta had both.

**The owner's phone alerts: Pushover** (Worker v95). ntfy.sh limits senders by address and a Worker sends from
Cloudflare's shared ones, so its daily quota was gone before ours was sent — even with an account token (v93/v94).
With the secrets PUSHOVER_TOKEN and PUSHOVER_USER each owner alert's title and first line, addresses masked, go to
https://api.pushover.net/1/messages.json; "📲 Send me a test alert" says sent / not delivered — why. Privacy Statement
1.10 names Pushover.

**The short road (v41.14).** The owner chose all thirteen ideas of the first-visit audit (`AUDIT-2026-12-23-first-visit.md`); these are 1–10.
*Welcome* (`setupWelcome(err)`, `#setupWiz`): every way in on one page — `#swGoogle` first (Google's own look; inside Facebook's,
Instagram's, TikTok's or LINE's browser, `inAppBrowser()`, the e-mail first: Google refuses to sign anyone in there), `#swApple`/`#swMicrosoft`
where on, `#swGo` → `setupAccount` (e-mail + new password, ‹ Back), Remember me, `#swAsk` "No invitation yet? Ask for one", `#swHave`,
`#swOffline`. `joinByInvitation()` = `APP_CONFIG.joining` ('invitation' | 'open', from `tools/environments.json`) until `config/founding` is
readable (signed in only; it names its owner). `setupProvider` closes the page before the provider's window opens (it must open from the
tap) and brings it back, with the reason, if nobody signed in. *Language*: `firstRunLanguageOffer` switches a new device to its own language
at once (`i18nSetLanguage(code, {adopted: true})`: not recorded as a choice), "🌐 English" on the welcome. *Rules*: `legalShowGate` shows only
the text's own "In short" box (`#tgTerms.tg-short`), "Read all the rules" opens the rest; the tick and the button are a sticky foot; the
beta's disclosure (counts and error messages) stands there since its welcome no longer opens by itself. *Kitchen*: `firstRunAfterFounding`
opens nothing; `firstRecipeCard()` draws `#firstRecipeCard` above the grid while `ownRecipesN()` is 0 (examples have uid `sample-…`).
*Save button*: `insightAdded` → `saveOfferOnRecipe(how)` → `saveOfferMaybe('first')` → `setupDeviceStep` (the page "Your first recipe is
in!") once the screen is quiet (`quietScreen`); after "Not now" once more when a link was pasted by hand; `maybeOfferDeviceShortcut` on a
further device, at its second visit, with a recipe in the kitchen. State: `mkn_save_offer {at, act, again}`; counts `setup.save-offer`,
`setup.save-offer-act`, `setup.ask`. *Google Play (v41.35)*: with `APP_CONFIG.playUrl` set, `playUrl()` (Android, not in the app itself) puts "Get it on
Google Play" in place of Chrome's install in `setupDeviceStep`, `deviceOfferDialog` and whatever leads there (`pwaInstall`, `androidShareInstall`, `?mkn-install=1`); a `/apps/testing/` address adds the tester step
(`playIsTest`); after a tap (`playTap`, `mkn_play_tapped`) nothing offers it by itself again. `tools/build.js` checks the address and the key; Self Test `google_play_button`. *Visits*: `visitsHere()` (`mkn_visits`; half an hour apart; `window._deviceUsedAtOpen`, asked in the
same script before the count) — install banners (`pwaBannerMay`), the 💬 tip and a further device's offer wait for the second. *Tips*
(`TIPS`, `tipHtml`): servings in the first recipe opened, 💬 on the second visit, sharing after a third recipe; each once, only where the
setup ran. *Help for a newcomer (v41.85; Tony, 2 Jan 2027: "they should confide in Help for anything they may wish to know")*: `FIRST_CARD_TEXT.help` + `helpWhere` as a button (`.fr-help`) on the first-recipe card, `#firstRunHelpBtn` on the empty kitchen's
page, and where there is neither `tipHelpLine()` → `#helpTipHost` above the grid (in the page, never over it; `mkn_tip_help`; `openHelp` ends it; not together with the 💬 tip). Self Test `newcomer_finds_help`. `tests/phone-fit.js` checks every page on seven screens; Self Tests `first_contact_wizard`, `first_contact_wizard_preview`,
`save_button_after_first_recipe`, `first_visit_nothing_on_top`, `bring_your_first_recipe`, `device_language_at_once`, `welcome_invited_tester`.

**The invitation's link is the key; one friendly reminder (v41.15, Worker v121; ideas 11 and 12).** The link in an invitation's
e-mail ends in `#invited=<K>&to=<address>` (after the #: no server sees it). K = the first 24 bytes, base64url, of
HMAC-SHA256(SHA-256('mkn-invite-key|' + GEMINI_API_KEY), project + '|' + address) — `inviteKeyOf` in the Worker: kept nowhere, the same
however often an invitation is sent. `mail-recipe` `invite.key: true` puts it into this app's own link (`inviteKeyed`; the HTML shows the
link without it) and answers `keyHash`; the owner's app records `testerInvites/<h> {at, by, key: sha256(K)}` (`testerInvitesAdd(addrs,
keys)`), the helper account records it itself; rules that do not know `key` yet refuse, and both record without it (and the helper's e-mail
then carries the plain link). App: `captureInvited` → `mkn_invited {k, to, at}` (60 days, or until the address is confirmed); the welcome
names the address, the e-mail page has it filled in, Google's window gets `login_hint`. An unconfirmed account of that address writes
`inviteUse/<uid> {k, h, at}` (`invitedKeyUse`, from `testerInvited`); the rules compare sha256(k) with the invitation of the account's own
address, and `invitedTester()` = invited && (confirmed || that document names this address). It opens founding alone. The Worker's
`signedCaller` accepts `inviteKey` in place of a confirmed address (`inviteKeyOk`), so a first recipe reads at once; `emailVerifyNudge`
waits for the second visit. Refused anywhere: `hhConfirmFirst`, as before. Deleted with the account.
*The reminder:* `auto-invite-set {remind, remindTexts}` (the owner's window, 🤖 Automatic invitations; OFF until he switches it on). While on,
every invitation's e-mail leaves `invite_waits (project, h, address, lang, at, reminded, used)` in D1; `inviteReminders` (hourly clock,
9–19 in Israel) sends one e-mail after 3 days, marks it before sending and wipes the address; `invite-used` (app, once per account and
device, `inviteUsedTell`) wipes it when a kitchen opens; h stays, so never a second. Off: the waiting rows are deleted. Older than 14 days:
the address is wiped unsent. Tests: Self Tests `invited_by_the_link`, `auto_invite_switch`; `tests/worker-cors.mjs` v121;
`tests/firestore-households-rules.test.mjs` v41.15; the road `link` in `tools/first-visit/walk.mjs`.

**Words kept in English, sentences said whole (v41.17).** A recipe's `category` (one of `CATS`) and `difficulty` (Easy, Medium, Hard) are
stored in English whatever the interface language: every `<option>` has a `value`, and `normalizeRecipe` → `recipeWordsHeal` turns a stored
translation back (`RECIPE_WORDS`, the words of `i18n/*.json`; collections' recipes too). `waSay(template, …)` = `i18nPhrase` of the whole sentence,
then `{1}`, `{2}` filled in (the caller escapes; the element carries `data-no-i18n`); `i18nMatchPattern` drops an English ending put back into a
translation (`i18nEnglishEnding`; kept for "s" after a Latin letter in es, fr, pt). `showNote(icon, title, message)` is news in the question
window with one button; `showServiceError` sends a message beginning with ✅ there.
**The phone's header (v41.17).** Up to 600 px the three buttons (··· More, 📁 Files, + Add Recipe) share the line (`flex: 1 1 auto`, wrapping; no
sideways strip); up to 480 px the short label. **The Share test's page** is known by `share-test(.html)?mkn-share-test=1`: Cloudflare Pages drops
the ".html". **Facebook (Worker v123):** `fbNotice` (its "not available" words are no text → `unavailable`), `fbNextOfLogin` and the page's
canonical address resolve a share link; the app asks once more after 3 s, then says so with 🔄 Try again.

**The name in one piece (v41.23).** `brandWhole(escapedHtml)` wraps "My Kitchen Notes" with up to four characters before it (ל-), its "!" and its 👋 — and a
hyphenated Hebrew word — in `.brand-whole` (`white-space: nowrap`); used by the welcome's title and the line under it.

**The menu's clips (v41.20).** `MENU_CLIPS` [id, slug, the menu's name for the item] → `APP_CLIPS[id]` (files `media/my-kitchen-notes-how-to-<slug>-en|he`),
`MENU_HE` the ids whose Hebrew clip exists (fifteen since v41.29, `mealPlan` since v41.38; an id without one plays, and is listed, in English: `shoppingList` and `shoppingIcon`, v41.55, until their Hebrew clips are made). `shopClip(id)`/`shopClipBtn(id)`: 🎬 Show me how on an empty shopping list, and in the icon's window on an iPhone; `openPlayer({above:true})` puts the player over that window (z-index 1400, back to 900 at the next clip); sections of `CLIP_LIBRARY` named as the menu's. `helpMenuClips(text)`: the items an answer names (in
English or the app's language), at most two, used by `helpEndClips` only when the answer is about no way of adding a recipe. Self Test `menu_clips`.

**Photos that never reached the cloud (v41.19, households layout).** `_photoAwaited` (id → true; `wait` in `tonys_cloud_base`): the recipe says it
has a photo and the cloud has no document for it (`attachCloudPhotos`; or `photosAwaitedFromStamps`, from the digest of the version last read).
`photoElsewhere(r)` = `_ph` or awaited: used by `slimRecipeForCloud`, `recipeContentKey`, `recipesWithNoPhoto`, `autoFetchVerifyTargets`.
`photoStays(r, held)`: the photo held here stays unless a newer version of a recipe whose photo was in the cloud says it has none.
1.5 s after a load, and when the index's listener fires with its time unmoved and `photoWanted` in it: `photosAfterLoad(meta)` →
`photosAskAndAnswer`: (1) `cloudPhotoNote({ask})` adds the ids to `photoWanted` in state/meta (not `updatedAt`; never a secret one; 200 at most) and
says so once; (2) for each recipe held with a photo that is asked for, or whose photo is not the one recorded as in the cloud, one read of its
document: none, or still the one last seen here → `pushLocalPhotosToCloud`; the same → recorded; another → left. `cloudPhotoNote({sent})` (also after
a save that sent photos) takes the ids off and moves `updatedAt`; `writeCloudMeta` keeps `photoWanted`. `incrementalCloudLoad` ends with
`readChangedPhotoDocs(mark.at)` → `takeChangedPhotos`. Viewers neither ask nor send. Self Test `photo_missing_from_cloud`; `tests/e2e-sync.mjs`.
*Once per device and household (v41.21):* `photoRecheckDue()` (localStorage `mkn_photos_rechecked_<hid>` ≠ `PHOTO_RECHECK`) makes `_loadFromFirestoreInner`
send its unsent photos, then read every recipe and photo (no skip, no partial read; `heldPhotosPlan` why `recheck`); recorded once a complete photo read
is done. `takeChangedPhotos(list, byId, justRead)`: a late photo is taken unless the recipe was read by the same load and says it has none. The load
first waits for `_photosBack` (8 s at most). The index listener's first answer is skipped only when its `updatedAt` is `_lastCloudMetaAt`.
`photoReportLines()` in the copied sync log.
**The language in a link (v41.19).** `?lang=xx` (`langInAddress`, `firstRunLanguageOfLink`): the first visit in that language, only where none was
chosen or with `?setup=1`. **Facebook (Worker v124):** the video embed's notice; `unfollowed` (a share link not followed: a short embed text is a notice);
one try at m.facebook.com. **(Worker v125):** a reel whose own page gives nothing (a login page, no caption) is read once from `https://www.facebook.com/watch/?v=<id>`; `tried` names the post a share link led to; `via` is then `watch-page` or `watch-page-data` (v126), and the app logs `tried` on every success (v41.35).

**The audit of 26 Dec 2026 (v41.36, Worker v127).** *Server:* an AI call goes through `aiCounted(request)` and is counted against the day and the
month only after `meterStart` has proven the sign-in and the kitchen (an unsigned one is refused and costs nothing); only `AI_FIELDS` go on to the API
(never `stream`); `fetch-url` takes a real http(s) address, waits `PAGE_WAIT_MS` (25 s) and reads `PAGE_MAX_BYTES` (6 MB, `bodyUpTo`; more → used as far
as read); `bring-recipe-page` 60 per connection and 700 a day; `feedback-send` 20 a person and 300 a day; `household-report` calls `pushLeft`: devices in
`push_subs` whose person is not in the reported list (which must hold its sender) are deleted, `gone` → the household's, `left` → that person's; three
automatic invitations to one address in 30 days (counter by hash), then the request waits; prices per model may have a second card (`over`, `long`).
*App:* `householdRemoveMember` sends that report at once (`hhReport({now:true})`). The small jobs' model is `AI_MODEL_SMALL`: `claude-haiku-5-5` where
`APP_CONFIG.environment === 'test'`, else `claude-haiku-4-5`; the new one is sent `output_config: {effort:'low'}` and `max_tokens` × 1.35 + 1,500
(`aiRoomFor`), its thinking blocks are left out of the answer, and a 400, a 404, a refusal or no words hand the same call to `AI_MODEL_SMALL_WAS`.
*Look:* every "chosen" look needs its own dark rule (`:root[data-theme="dark"] .x` beats `.x.active`); `--hint` colours every placeholder (opacity 1); a
recipe without a photo is a deep tone in dark. *Languages:* a label the code gives goes through `i18nLabel(el, english)`; `i18nAsWritten` finds a phrase
kept with its own numbers. Filling the ingredient rows moves no cursor (`_ingsFilling`). `_headers`: Strict-Transport-Security, Permissions-Policy.
*Filters:* each meal type and diet button (and line of the phone's panels) ends with the number of recipes it would show (`filterCounts`: your own and the
linked kitchens' shown now, a collection once, by its own type or any of its recipes'; Omnivore = all; no numbers in an empty kitchen).

**A taste before registering (v41.16, Worker v122; idea 13).** Health `taste: true` (D1 `owner_prefs` `taste:<project>`, the owner's switch
`openTasteSwitch` → meter-admin `taste` / `taste-set`) shows `#swTaste` on the welcome: `setupTaste` (paste a link) → `setupTasteRead` →
Worker `taste {url, project}` → `setupTasteShow`; kept in localStorage `mkn_taste {recipe, url, image, at}` (30 days, one a device), named on
the welcome, and added by `tasteToKitchen` (from `householdUse`, after the examples; `importParsedNow`, counted `added.taste`). The Worker
reads the page by asking itself (`handleRequest` with `env.__taste === TASTE_INSIDE`, an object no caller can send; `signedCaller` lets
only that through) with `fetch-url` / `facebook-fetch` / `instagram-fetch`; a page's own recipe data is returned as it is (no AI), else
`tasteRead` asks TASTE_MODEL for the same shape from at most 24,000 characters. Answers `{ok, by, recipes:[one]}` or `{ok:false, why:
none | video | unread | later}`; never the page's words. A day: 3 a connection (counted by sha256(day|address)), 40 a copy, 10 AI readings in
all copies. Sign-in: the e-mail button says "Use any e-mail address"; an invitation to an address that is not gmail.com puts it before Google.

**Three shorter ways in (v41.84, Worker v129; 1 Jan 2027, ideas 1, 4 and 7 of seven; 5, "tap the invitation and you are in", refused: a forwarded link would let its holder in).**
*The recipe is the invitation.* `giftSignedOutMaybe` asks the Worker `gift-invite {gift, look: true, project}` → `{open}` beside reading the recipe (4 s at most; `giftDoorOpen`,
true at once on an open copy). Open: `giftLook(g, true, true)` shows "This recipe is your invitation" + 📥 Save this recipe (`giftKeepIt`) above the recipe and under it; else the
request for an invitation as before. The recipe's own page (`/r/<id>`) and the message's line for the app (`appPitchLine(true, id)`, where health says `giftInvite`) link to `?recipe=<id>&keep=1`:
`mkn_gift_go`, straight to the welcome. `giftKeep` keeps `{id, name, open, at}` in localStorage `mkn_gift_keep` (a week); the welcome names it (`SETUP_TEXT.giftWaits`) in place of "by
invitation" and "Ask for one". Door: `householdMayFoundHere(user)` = `householdMayFound()`, else `giftLetsIn` (a confirmed address, `gift-invite {gift, idToken}` → `{invited}`) and the question again. In the
kitchen `giftFromUrl` saves it without a question, after the first sync and the examples, and opens it. Worker: open while `auto_invite` is on for the copy and the recipe is live (`recipeGifts`, read by the key's
own rules); `autoInviteRecord` by the helper account; 10 a link, 40 a day, 3 a person in 30 days; the owner is told without the address. The rules are unchanged.
*A code by e-mail.* `swGo` → `setupMail`: `codesMay()` (health `codes` and `signInOn('emailLink')`) → `setupCode` (address) → `codeSend` → Worker `code-send {project, email, lang}` → `{ticket, minutes}` → `codePage`
(`#swCode`, `autocomplete="one-time-code"`, the sixth digit submits) → `code-check {project, email, ticket, code}` → `{link}` | `{wrong, left}` | `{over}` → `signInWithEmailLink(email, link)`, `mfaResolve` if asked. Otherwise
`setupAccount` (password). The sign-in screen's "one-time sign-in link" becomes "six-digit code" with it. Worker: `SIGNIN_KEY` (a service account with `firebaseauth.users.sendEmail` only; `docs/signin-code.md`) makes
Firebase's own link (`accounts:sendOobCode`, `returnOobLink`); D1 `signin_codes(ticket, who, code, at, until, tries, used)`, fingerprints only; 10 minutes, 5 tries, 25 s apart, 6 an address, 10 wrong an address, 10 a connection, 50 in all a day; the e-mail's words are the server's (`CODE_MAIL`, 12 languages).
*Google's card.* `googleCard()` from `setupWelcome` where `'IdentityCredential' in window` (FedCM): `google.accounts.id.initialize({use_fedcm_for_prompt, auto_select: false})` + `prompt()`; its tap → `setupProvider('google', idToken)` → `startGoogleSignIn(idToken)` → `signInWithCredential`; `googleCardGone()` with the page. Not in a preview, a Self Test, an
in-app browser, the iPhone app. CSP `style-src https://accounts.google.com/gsi/style`. The copy's address must be an authorised JavaScript origin of its OAuth client. Counts: `setup.gift`, `gift-in`, `code`, `code-in`, `card`; `signin.code`. Self Tests `gift_is_the_invitation`, `sign_in_with_a_code`, `google_card_on_the_welcome`; `tests/worker-cors.mjs`. Privacy Statement 1.29.

**A first visit, walked for real (v41.13).** The setup's words come from `setupTextNow()` (each line is `dir="auto"`, which the page's
translator leaves alone). While founding is closed (`config/founding.open === false`), an account whose address is not confirmed
(any made with a password) meets `hhConfirmFirst(user)` before the kitchen question: "One last step: confirm your e-mail", `user.reload()`
every 4 s (30 s after ten minutes; at once when the page comes back to the front), and it goes on by itself; then `getIdToken(true)`
(the rules read the token), `householdClaimKept`, and only then whether the address is invited. Counted: `setup.confirm`,
`setup.confirmed`. `emailVerifyNudge` says nothing once confirmed or signed out. Notebook windows (`.ask-card.nb-page`) scroll inside
themselves like every ask window, their lines with them (`background-attachment: local`), and the beta welcome's buttons stay at its
bottom (sticky). A name that is an address breaks (`#dsText`, `#saveStatusBar`: `overflow-wrap: anywhere`).
`tests/phone-fit.js` checks that every button of these windows can be reached on seven screens.

**The first-contact wizard, finished (v38.97 – v39.04).** `?setup=1` shows it on a browser already used (a browser
keeps one private session for all its private windows, and a browser holding recipes opens on them offline).
⚙️ → 👑 → 🧑‍🍳 Preview the first-visit setup walks every page (since v41.14 the short road's) and records nothing. `html.setup-first` (an inline
script before `#loginScreen`) hides the old sign-in card from the first paint, for 15 seconds at most (a net for a welcome that never comes);
while a page of the welcome is open, CSS keeps it hidden (`body:has(> #setupWiz)`, v41.29), and behind "Ask for one" too (`html.setup-ask`); the service worker's first
`controllerchange` does not reload; `setupCreate` closes only the account page and a waiting device page goes on
(`_setupDeviceGoOn`); the older device offer never shows over the wizard or the rules. Every window after it — the
kitchen's welcome, "Name your kitchen", "Your collection is ready", the e-mail confirmation windows, the beta's
welcome, the tour — is on the same notebook page (`askChoice`/`askConfirm` `notebook: true` → `.ask-card.nb-page`).
Words in Patrick Hand (Hebrew: Varela Round), only big titles in Caveat — the owner found Caveat hard to read. In Hebrew, Caveat's "?" and "!" come from the Hebrew hand (`handMarks`, v41.77): its own lean onto the letter before.
A refused secret save (rules not yet there) returns `secret-not-ready`: nothing moves, the rest keeps saving.

**Every translated language is offered (v39.05 – v39.06; taken at once since v41.14).** The first visit starts in the device's own
language (`i18nDeviceLangOffer`: the first language the device lists that is published, unless English comes
first) — a Hungarian phone starts in Magyar, with 🌐 English beside it, never in Hebrew. `I18N_LANGS` is the built-in list, and
`i18nEnsureLang(code)` adds any other published code at run time, named by the browser (`Intl.DisplayNames`, itself
and in English; right to left from `I18N_RTL`); it runs wherever languages come from outside (both indexes, the
first-visit offer, choosing, the saved choice at start-up, export/import, Put back). The first visit also asks the
central list (2.5 s at most, only when the device's own first language was not found), because the beta gets the
language files only with a release; `i18nCentralIndex` keeps its read as a promise, so a second caller waits for it.
`tools/translate-new.mjs` (after each release to `main`) translates in full any built-in language not yet published
(Portuguese, 2,174 phrases, 28 Oct), at most 2 a run; Publish languages then writes `i18n/<lang>.json` to `main`
and `test` — **not `beta`**, which gets them with the next release.

**Reports that are not errors.** The phrase collection (`i18nHarvest`) opens the import-error and service-error
windows with "·" in them; while it runs (`window._i18nHarvesting`) nothing is reported (`insQuiet`). Kept in the
device's log but never sent (`INS_NOT_SENT`): a bare "Script error." from another site's script, and "Sign-in
failed — auth/network-request-failed" (a report is only sent after that device signed in after all). The log's
"Saves without a load" counts recipe writes only — a new kitchen agreeing to the terms is not one.

**The owner's tools when the database is slow (Worker v96).** The two-step switch (`config/security`) is read only
for a sign-in WITHOUT the authenticator's code (with it, the owner passes either way). `fsFetch` asks a Firestore read
twice, 5 s each (the household checks too). The last setting read is kept in D1 `owner_prefs` (`two_step:<project>`,
written on change or once a day) and decides when Firestore cannot be reached: "on" asks for the code, "off" counts
only if read in the last 30 days, nothing kept shuts the tools — never "off" by mistake.

**Sending a recipe to another kitchen (v39.10, Worker v97).** A COPY, not a link to the original (the rules cannot
check a secret link on a kitchen's own recipes, whose ids are short numbers): `recipeGifts/<24 random characters>` —
the id is the key; anyone with it may read it, signed out too, until `expireAt` (4 weeks; a link 6 months since v40.21, whose page is `<site>/r/<id>`); only the two kitchens may list
theirs — and `recipeGiftPhotos/<id>`. Recipe → 📤 Share → 📨 Send to another kitchen: by identifier through the app (a
listener on `to`, the request chime, a red dot, one pop-up at a time: Save / Look at it first / Not now / Block), or as a
link by e-mail, WhatsApp or copied (`?recipe=<id>`, saved by any number of kitchens). Save makes a new recipe — no AI.
⋯ More → 📨 Recipes sent to me and 📤 Recipes I sent (saved / not saved / waiting; copy the link; send again; take it
back — each, or several ticked at once, v39.13). The
sending kitchen's app deletes its expired ones, and a nightly job (clear-sent-recipes.yml) deletes every expired one
in the beta's database — Firestore's own TTL needs billing. 📤 Share → ✉️ Email is ordinary sharing, sent by the server
(v39.15, Worker v98 `mail-recipe` through Resend): their address and 📨 Send — the Worker lays the recipe out itself
(never HTML from the app), the photo inline, from "<kitchen> via My Kitchen Notes", replies to the sender; 15 a day per
person; on phones also 📤 Share menu (the photo as a file); 📋 Copy;
📨 Send to another kitchen → ✉️ Via Email is sent by the server too (v39.16, Worker v99: `mail-recipe` with `gift`
and `site` — the Worker reads the sent recipe and its photo from Firestore with the sender's sign-in, checks it is
theirs, a link and not expired, builds the link on one of its own app addresses, and e-mails the photo, the name, the
note and an "Open the recipe" button); their address is needed; only if the server cannot send it are the sender's own
mail app, Gmail or Outlook offered, with the link. The link holds the recipient's address
after # (`#for=`), which fills in their invitation request; it is listed in 📊 Households → ✉️ Beta invitation requests
(v39.61; before, in 💬 Feedback) with ✉️ Invite (Invite testers with the address and language, in the copy the request
came from). Signed out during the closed beta: the recipe, read-only, and "✉️ Ask for
an invitation" (Worker `invite-ask`: a note to the owner + an alert, rate-limited). Privacy Statement 1.11.
**Worker v103 `invite-for`** (a tester asks for someone else): signed in, the address confirmed, a member of the kitchen
(`meterMembership`); a note in `feedback` (email/name the person's, uid/hid/household the asker's, lang the
invitation's); an owner alert (kind `invite-ask`); 10 a day per tester, 60 in all; the same address for the same copy
within 30 days kept once (`already`); one's own address refused. Invitation requests (`INVITE_ASK_SQL`, both kinds) are
never forwarded to the reports repository; `notes-new` also returns `notes` and `invites`. Privacy Statement 1.15 (11
languages): the row "Invitation requests for someone else"; What leaves this device: "The app's owner (through the
app's own server) — only when you ask for an invitation for someone else".

**The recipe e-mails and their warnings (Resend; Worker v98–v99).** Resend sends for the Worker (`POST
https://api.resend.com/emails`, key RESEND_API_KEY — a GitHub secret passed on by deploy-worker.yml; MAIL_FROM optional,
default "recipes" at the community domain, assembled in the code). The domain mykitchennotes.community is verified in
Resend (its DNS records on `send.` and `resend._domainkey`; the root's Email Routing MX untouched). Limits: 15 a day per
person and 90 a day in all (D1 `counters`, credited only when sent), under Resend's free 100 a day / 3,000 a month
(received e-mails count too; RESEND_DAILY_QUOTA / RESEND_MONTHLY_QUOTA if the plan changes). The owner is warned (a
notice for the owner: the app's bar, an e-mail and the phone once, then once a day; alert kind `mail-service`) at 70% of
the 90, when they are all used, when someone uses all 15, when Resend's own count (headers `x-resend-daily-quota`,
`x-resend-monthly-quota`, kept in D1 `owner_prefs`) passes 70%, and whenever Resend refuses — a quota (paused until it
returns), the key, the sending domain, a security hold, anything else — or does not answer; too many at once is retried
once a second later. Addresses in Resend's words are masked. ⚙️ → 👑 → 🩺 Server allowances shows today's count and
Resend's day and month; 🚀 Deployments has a "✉️ Resend — recipe e-mails" group (what it is, the quotas, the key, links
to Resend's Sent e-mails, Domain, API keys, Usage, Plan & billing, the GitHub secrets and the Deploy the Worker run).

**The identifier on the main screen (v39.16).** The household's identifier (🪪 MKN-XXXX-XXXX) sits at the end of the
header's status line (`#idBadge`), which stays in view when the header slides away on a phone; its tooltip says it is
your personal identifier and that a click copies it; a click copies it and the chip says "✅ Copied!" for a moment.
Shown only while signed in to a household that has one; ⚙️ → 🏠 My household → 🪪 Display my personal identifier still
shows it large, with Copy and Share (and is what a click opens where the clipboard is refused).

**The phone's share menu (v39.16).** "Via another app" / "Another app…" / the ✉️ Email window's 📤 Share menu are
offered on phones and tablets only (`shareMenuHere()`: `navigator.share` and not a computer — iPhone and iPad, iPadOS
reporting itself as a Mac included, Android, "Mobile"), as 📲 Share via… always was: on a computer the browser's menu
is rarely what anyone wants, and there it did nothing. `shareMenu` behind every `shareDo('share')`: a link is made first
(a database write, with the photo), so the tap may have expired — the browser's NotAllowedError asks for one more tap
("📤 Open the share menu") and tries again; the menu closed by the person is "Not sent" (the link kept, in 📤 Recipes I
sent); any other failure copies the message and says so. Never swallowed silently.

**State on 28 Oct 2026 (v39.06, Worker v96):** testers since 25 Oct; every release on the owner's yes. Their notes
and error reports reach the private repository and a Claude session that triages them daily at 19:30 Israel time.
Open: a server of its own for the test copy (needs the AI keys in GitHub), the language question itself on the
notebook page, a Hebrew invitation link that opens the app in Hebrew.
---

## 2. File inventory (recreate all of these)

| File | Purpose |
|---|---|
| `index.html` | The entire app — HTML + CSS + JS in one file. ~33,000 lines. |
| `self-tests.js` | The Self Test suite (§13), loaded on first use so everyday visits do not download it. |
| `kitchen-tools.js` | 🐄 The butcher's cow, 🏺 Slow projects, 🚒 The kitchen fire brigade, 🧂 The spice merchant and 🦉 The wise owl; loaded when first opened, by an opened recipe, or 20 s after the start. |
| `ARCHITECTURE.md` | Deployments and connections: every component, where it lives, who deploys it, what depends on what. |
| `manifest.json` | PWA manifest. `start_url`/`scope` = `/tonys-recipes/`. Includes a `share_target`. |
| `sw.js` | Service worker. Stale‑while‑revalidate for **the app document only**, cache‑first for the pre‑cached assets, everything else straight to the network (see 2.3 — it used to claim every html page in scope). Since v40.02 also `push` and `notificationclick`: the chat notifications when the app is closed (2.3). |
| `tools/vapid-key.mjs` | v40.02 — the chat notifications' VAPID key pair as a JWK, made from `CLOUDFLARE_API_TOKEN` (HMAC → a P-256 private key; the same on every run), written to stdout for `wrangler secret put VAPID_JWK` in `deploy-worker.yml`. Never printed into a log. |
| `version.json` | `{"version": "v36.93"}` — polled to detect new deployments. Must never be cached, and must be bumped in the same commit as `index.html`. |
| `cloudflare-worker.js` | The API proxy (deployed to Cloudflare, not served to browsers). |
| ~~`bring-relay.html`~~ | Removed in v37.95: sending straight to a Bring! list was retired (Worker v66 answers 410); Bring!'s official import remains. |
| `firestore.rules` | **Canonical** Firestore security rules (5.5) — see §4d for the full file and the reasoning. The app fetches this and substitutes `{{READ}}`/`{{WRITE}}`/`{{ADMIN}}` from the member list; edit the structure here, not in `index.html`. Published to all three projects by `deploy-rules.yml` when it reaches `main` (§1b.1). |
| `tests/worker-cors.mjs` | The **Worker's** test suite. Imports `cloudflare-worker.js` as an ES module and drives it with ordinary `Request` objects — no wrangler, no network. It exists because the Worker had zero tests until v36 and a CORS regression in it took every server-side feature down for two releases (§4). 24 checks. **CORS-only tests could not see the v37 outage** — see §4a1. |
| `whatsapp/` | Folder the app **lists** over the GitHub contents API (5f.7); `index.json` holds group labels only. **It must contain no chat exports — see §2a.** `index.json` is `[]`. `UPLOAD-FROM-IPHONE.md` documents the Share-sheet Shortcut, `upload.html` is the no-Shortcut alternative, `upload-guide.html` is the offline/printable guide (generated — see `tools/`). Everything here needs GitHub to be reachable; where it is not, chats travel through Firestore instead (5f.8). |
| `filename-test.html` | Standalone bench for the four non‑ASCII‑filename download routes (2.6). Not part of the app; not linked from it. Carries a `PAGE_BUILD` stamp, shown in the header and the results box — bump it on every edit, because this page has no update banner of its own. |
| `logo.svg` | Brand mark (brown disc, gold ring, fork + terracotta/gold flame). |
| `icons/icon-192.png`, `icons/icon-512.png` | PWA icons. `icon-512.png` also duplicated at repo root. `icons/test/` — the test copy's (drawn by `tools/make-test-icons.mjs`). |
| `.gitignore` | Blocks `whatsapp/*.txt` and `whatsapp/*.zip`. Not tidiness — see §2a. |
| `.github/workflows/deploy.yml` | GitHub Actions → GitHub Pages deploy on push to `main`. |
| `.github/workflows/self-tests.yml` | Runs the Self Test suite headlessly on every push (5.6). Skips `net_*`/`stor_firebase`, and also fails the build on a test that closes the suite or strands a dialog. |
| `tests/fixtures/multi-recipe-article.json` | A faithful sample of a real multi‑recipe article (ynet's chestnut round‑up) plus the AI answer it should produce. The messiness is the point — run‑on ingredients, per‑recipe sub‑headings, bylines — and it makes the whole collection pipeline testable without the network. |
| `tests/sw-probe.js` | Loads the real `sw.js` in a dedicated worker with `addEventListener` stubbed, so `sw_serves_only_the_app_shell` can drive its fetch handler (and, since v40.02, `chat_notifications_shown_and_tapped` — v40.15 also `timer_notifications_shown_and_tapped` — its `push` and `notificationclick` handlers: `{ pushCases }`, with stand-in windows, registration and clients). Needed because the CSP has no `'unsafe-eval'` and a second service worker cannot be installed mid‑suite. |
| `tests/firestore-rules.test.mjs` | The published rules, checked on the Firestore emulator (`demo-rules`). |
| `tests/e2e-sync.mjs` | End-to-end sync: owner, writer and reader devices signed in against the Firestore + Auth emulators, served by its own local server (emulator hosts added to the CSP), SDK from npm at the version the page loads. Only uses the emulator from localhost with a `demo-` project. |
| `tests/axe-scan.js`, `tests/contrast-scan.js`, `tests/phone-chrome.js` | Accessibility (axe over the page and every dialog), colour contrast at phone width in both themes, and the phone header budget. |
| `tools/build.js`, `tools/environments.json` | Build a copy (§1a). |
| `tests/run-self-tests.js` | The headless driver for `SELF_TESTS`. Opens `#selfTestOverlay` first — see the note in its header for why that is not optional. |
| `tools/build-upload-guide.js` | Renders `whatsapp/UPLOAD-FROM-IPHONE.md` into `whatsapp/upload-guide.html`, inlining the mock-up SVGs so the one file works offline and prints. Needs `npm i marked@14`. **Never hand-edit the generated HTML.** |
| `tools/build-guide-mockups.py` | Draws `whatsapp/img/*.svg` — diagrams of each Shortcuts action, so the guide can be compared against at a glance. |
| `tools/build-shortcut.py` | Emits `whatsapp/Send-chat-to-Recipes.shortcut` (an Apple plist) so the 33-step Shortcut can be installed instead of built. The token in it is the placeholder `PASTE-YOUR-GITHUB-TOKEN-HERE`; the builder asserts no real token string reaches the file. Untested on a real device — Apple's format is undocumented. |

### 2.1 `.github/workflows/deploy.yml`
Standard GitHub Pages deploy: triggers on push to `main` and `workflow_dispatch`;
permissions `contents: read`, `pages: write`, `id-token: write`; concurrency group `pages`;
uses `actions/checkout@v4`, `actions/configure-pages@v5`, `actions/upload-pages-artifact@v3`
(path `.`), `actions/deploy-pages@v4`.

### 2.2 `manifest.json`
```json
{
  "_version": "v2.0",
  "name": "Tony's Recipes Collection",
  "short_name": "Tony's Recipes",
  "start_url": "/tonys-recipes/",
  "scope": "/tonys-recipes/",
  "display": "standalone",
  "theme_color": "#5C3D2E",
  "background_color": "#FAF7F2",
  "icons": [
    {"src": "/tonys-recipes/icons/icon-192.png", "sizes": "192x192", "type": "image/png"},
    {"src": "/tonys-recipes/icons/icon-512.png", "sizes": "512x512", "type": "image/png"}
  ],
  "share_target": {
    "action": "/tonys-recipes/",
    "method": "GET",
    "params": {"title": "title", "text": "text", "url": "url"},
    "enctype": "application/x-www-form-urlencoded"
  }
}
```
The `share_target` lets Android/iOS "Share to app" send a URL/text; the app reads
`?url=&text=&title=` on load and opens the URL‑import modal (`handleShareTarget()`).

### 2.3 `sw.js` (service worker, "v4", `CACHE_NAME = 'tonys-recipes-v8'`)
- On `install`: `skipWaiting()` + pre‑cache core files
  (`/tonys-recipes/`, `index.html`, `manifest.json`, both icons).
- On `activate`: `clients.claim()` + delete any cache whose name ≠ `CACHE_NAME`.
- On `fetch`: ignore requests whose URL doesn't include `/tonys-recipes/`.
  `version.json` → always `fetch` with `cache: 'no-store'`. **The app document only**
  (`isAppDocument()`: pathname is exactly `/tonys-recipes/` or `/tonys-recipes/index.html`) →
  **stale‑while‑revalidate** (5.12): serve the cached copy immediately, refresh the cache in
  the background. Safe only because the in‑app version banner tells the user when a newer
  version has landed. The **pre‑cached assets only** (`isPrecachedAsset()`) → cache‑first,
  then network. **Everything else returns without `respondWith`** and goes straight to the
  network.
- **Firebase's pause on confirmation e-mails (v40.79, kitchen-reports #95).** "auth/too-many-requests — We have blocked
  all requests from this device due to unusual activity" is Firebase's own pause after several sends, not a fault:
  `confirmFailLog` logs it as `auth` (any other failure stays an `error`) and keeps `mkn_confirm_paused_until` for
  `CONFIRM_PAUSE_MS` (15 minutes); while it lasts, `resendConfirmation` (⚙️ → ✉️ Confirm my e-mail address, 📨 Send it
  again, the Link requests page) does not ask Firebase again — another ask only lengthens the pause — and says until
  when, and that the app tries by itself when `confirmationRetryLater` (1, 3, 10 minutes, v37.12) is still waiting.
  Self Test `confirmation_paused_not_asked_again`.
- **This device cannot reach the app's own site (v40.76).** The stored app keeps opening when its site is blocked, so a
  device can stay on an old version for days with nothing visibly wrong (Tony, 15 Dec 2026: a computer on v40.58 for five
  days — his VPN, Surfshark, blocked mykitchennotes.community; opening version.json in a tab gave ERR_FAILED, because the
  worker answers for every address on the site and hides the browser's own reason; checked that the worker serves
  version.json in a tab when the site answers). Tony: "Go for it. It may be an important indicator. Just be sure to avoid
  false alarms." `checkAppVersion` and the device check record each answer in `mkn_site_reach` (`siteReachNote`: a failure
  only while `navigator.onLine`; an answer starts the count again; nothing during a Self Test run or on localhost unless a
  test sets `_siteReachProbeForTest`). `siteReachPersistent`: ≥ 3 failures in a row (`SITE_REACH_FAILS`), the first
  ≥ 15 minutes ago, the last < 2 hours ago, and `_lastSyncOkAt` after the first (the account syncs). `siteReachConfirmed`
  then asks once more (`siteReachProbe`: version.json and `https://firestore.googleapis.com/` with `mode: 'no-cors'`,
  8 s each): only "the site fails while Google answers" confirms. `siteReachMaybeTell` (after a failed version check):
  at most once a day (`toldAt`), never over another window on the screen (`siteReachOtherWindow`), a sync-log line, and
  ⚠️ "This device cannot reach {1}" — the recipes still sync, the app stays on its version, usually a VPN, an ad blocker
  or a network filter: let the site through, or turn it off for a moment. ✅ Verify shortcuts & extensions' App version
  line says the same (`env.siteBlocked`, ⚠️) instead of "Could not check for a newer version". Self Test
  `site_unreachable_said` checks each condition (15 knock-outs caught).
- **This worker caches the app shell and nothing else, and that is load‑bearing (v34.9).**
  It used to match the document branch on `event.request.destination === 'document'`, which
  is true of *every* html page in scope — so `filename-test.html` was served stale‑while‑
  revalidate and the first copy a browser ever fetched was pinned for ever. Only `index.html`
  polls `version.json`, so a standalone page went silently stale and two fixes to it never
  reached Tony; he ran the same broken test twice. The cache‑first fall‑through was the same
  trap for any other file fetched once under that path. `sw_serves_only_the_app_shell` guards
  it by driving the real handler in a dedicated worker (`tests/sw-probe.js`) — including that
  the app document is *revalidated* rather than merely served, since cache‑first there would
  pin a device on its first‑downloaded version for ever.
- Listens for `postMessage({type:'SKIP_WAITING'})` and calls `skipWaiting()`.
- **`push` (v40.02, the chat notifications):** `event.data.json()` is `{ title, body, tag, chat, hid, u }` (made and
  encrypted by the Worker, opened by the browser). Shown with `showNotification(title, { body, tag, renotify: true,
  dir: 'auto', icon, data: { chat, hid } })` — the device's own sound — UNLESS a window of the app is visible (the app
  chimes and shows it itself); on Apple's devices it is shown even then, because Safari takes the permission away
  from a site whose push showed nothing.
- **`notificationclick`:** closes it; an open window of the app gets `postMessage({ type: 'mkn-open-chat', chat })`
  and `focus()`; otherwise `openWindow(BASE + '?chat=' + chat)` — only a `chat` of the form `f:<id>` / `k:<id>` goes
  into the address. The app reads `?chat=` at start (and takes it out of the address) and opens that conversation
  once the household is there (`pushOpenChat`).
- **`push` kind 'timer' (v40.15, Worker v109):** `{ kind: 'timer', title, body, tag: 'mkn-timer-<key>', timer, ring, of }`
  — shown with `requireInteraction: true`, `vibrate`, `renotify`, `data: { timer }` (not while the app is on the screen,
  which rings itself — except on Apple's devices); a tap opens `?timer=<key>` or tells the open app
  `{ type: 'mkn-timer', timer }`: its remaining rings are let go (`bellQuietDone`) and, for `hourglass`, the timer opens.

---

## 2a. Never commit a WhatsApp chat export

A real group export — `whatsapp/Meat_Whatsapp.txt`, 693 KB, a ZIP despite the `.txt` name — sat
in this repository while it was **public**, from 1 to 16 Aug 2026. Hundreds of senders, their
phone numbers, and two weeks of their conversation. None of those people had any idea, and none
of them could have consented. It was purged with `git filter-repo` and force-pushed on 16 Aug
2026, after making the repository private and taking a backup; the repo had zero forks, stars
and watchers, which is the only reason the exposure was bounded.

**The app never needed it committed.** The folder is *listed* at runtime over the GitHub contents
API (5f.7), and where GitHub is unreachable chats travel through Firestore instead (5f.8). A
committed export is pure exposure with no benefit whatsoever.

Rules for a rebuild:

1. `.gitignore` blocks `whatsapp/*.txt` and `whatsapp/*.zip`. Keep it, and keep the comment
   explaining why, or someone will "tidy it up".
2. `whatsapp/index.json` stays tracked, because it holds only group **labels** — no messages.
3. Chat content belongs in IndexedDB (local), Firestore (cloud), or a folder served at runtime.
   Never in git.
4. Rewriting history does not undo publication. Anything that was public must be treated as
   permanently disclosed and **rotated**, not merely deleted — as the Bring! secret was (§3).

---

## 3. External services & secrets (all proxied through the Worker)

| Service | Role | Where the secret lives |
|---|---|---|
| **Anthropic Claude API** | All AI (import/extract, translate, suggest, explore, nutrition, help, diet auto‑tag) | Worker secret `ANTHROPIC_API_KEY` |
| **Firebase** (Auth + Firestore) | Google sign‑in + shared cloud recipe doc | Public web config (safe to ship) |
| **Cloudflare Worker** | Single POST endpoint proxying everything | The Worker itself |
| **Pexels / Unsplash / Pixabay** | Food photo search / auto‑fetch, asked in that order (the app cycles sources via "See more") | Worker secrets `PEXELS_API_KEY`, `UNSPLASH_ACCESS_KEY`, `PIXABAY_API_KEY` (any subset; unset sources are skipped) |
| **Wikimedia Commons** | Food photo search — the **last** source, and needs **NO key** (v38.45, Worker v77). It replaced **Openverse**, which was first until then: measured 16 Oct 2026, Openverse's search took 12.6–27.8 s every time; Commons answers in 0.3–0.6 s, thumbnails ~0.1 s, the same openly licensed works (CC0 / BY / BY‑SA — the creator and licence are stored with the photo). | none (a User‑Agent naming the app's address) |
| **YouTube Data API** | Fetch video description for recipe extraction | Worker secret `YOUTUBE_API_KEY` |
| **Bring!** | Push ingredients to a shopping list | Worker KV `BRING_KV` (key `accessToken`), else env `BRING_TOKEN`; plus env `BRING_API_KEY`, `BRING_LIST_UUID`, `BRING_USER_UUID` — **no Bring! values in source** |
| **GitHub Pages** | Hosting — the family's copy (`tonys-recipes`) and the site root with the sign-in pages (`rozinante2004-hash.github.io`) | n/a |
| **Cloudflare Pages** | Hosting — the test copy (`tonys-recipes-test`) | n/a |
| **Web Push services** (Apple `*.push.apple.com`, Google `fcm.googleapis.com`, Mozilla, Microsoft `*.notify.windows.com`) | v40.02 — deliver the chat notifications, encrypted for each device (RFC 8291), so the service cannot read them | Worker secret `VAPID_JWK` (the signing key, RFC 8292), set by `deploy-worker.yml` from `tools/vapid-key.mjs` — nothing to keep: it is made from the Cloudflare token |

> **SECURITY — never put secrets in this file.** Worker v30 removed the previously hard-coded
> Bring! bearer token, `X-BRING-API-KEY` and UUIDs; they now come from Worker env/KV only, so
> `cloudflare-worker.js` is safe to commit. The old token is still in git history — it always will
> be — but it **was rotated on 1 Aug 2026**, so the leaked value is dead. The Firebase web config
> below is *designed* to be public and is fine to ship.

**Firebase web config (public, safe to embed):**
```js
{
  apiKey:            "AIzaSyCZ6nFqUgUYP48fx7ngFbgym95Gy5bsfd4",
  authDomain:        "rozinante2004-hash.github.io",   // v36.81 — the site's own address (§1a)
  projectId:         "recipes-f379d",
  storageBucket:     "recipes-f379d.firebasestorage.app",
  messagingSenderId: "313792199018",
  appId:             "1:313792199018:web:9e5fe1df28b94bb031cd13"
}
```

---

## 4. `cloudflare-worker.js` — the API proxy

> ⚠️ **The repo copy of this file can lag the LIVE deployment.** The Worker is edited/deployed
> directly in the Cloudflare dashboard, so the version in git may be behind what's actually
> running (e.g. the repo held v22 while production was v29). Before changing the Worker, always
> start from the **currently‑deployed** code (export/paste it), apply the change onto that, and
> bump the `// … Worker vNN` header — never assume the repo copy is current. Live‑only additions
> to watch for: the **GET file‑download handler** + **`download-store`** action (KV one‑time
> download links), and the **`instagram-fetch`** action.
>
> **Current repo version: v37.** v32 rebuilt `instagram-fetch` on Meta's tokenless oEmbed; v33
> added the keyless **Openverse** photo source and made `photo-search` report a 429 as a rate
> limit instead of "invalid JSON". A provider that rate-limits answers with a plain-text notice,
> so `JSON.parse` throws and the naive catch blames JSON parsing — hiding the only fact that
> matters, which is that waiting fixes it. `photoFail(source, name, resp, raw)` handles that
> centrally and passes `retryAfter` back. **v34–v37 are the access-control releases and the three
> outages they caused — see §4a1, which is the part a rebuild is most likely to get wrong.**
>
> **v37 specifically:** the Anthropic path builds an explicit `forwarded` object, copying every
> body key **except** `appKey` and `action`, because Anthropic rejects unknown top-level fields
> and the verbatim forward broke every AI feature. And `DEFAULT_ORIGINS` includes
> **`https://web.getbring.com`**, because the Bring! bookmarklet calls the Worker from Bring!'s
> own page. Neither is optional; both were outages.
>
> **`photo-search` returns per-image `license` and `sourceLabel`.** (Since v38.45 the open‑licence source is
> Wikimedia Commons, not Openverse — the same rule applies.) Openverse serves Creative
> Commons work where CC-BY makes attribution a licence *condition*, so the app stores
> `r.photoCredit` and renders it — a picker that shows credit and then discards it on apply
> puts every recipe using one in breach.

A single ES‑module Worker (`export default { async fetch(request, env) }`). Rejects non‑POST
with 405, parses a JSON body, and dispatches on `body.action`. If **no** `action` is present,
the body is forwarded verbatim to the **Anthropic Messages API** (this is the AI path).

**CORS is applied centrally, in the `fetch` wrapper — never per handler.** This is not a style
preference; see §4a1. The shape to copy:

```js
async function handleRequest(request, env) { /* every action; returns a Response */ }

export default {
  async fetch(request, env) {
    const cors = corsFor(request, env);
    let resp;
    try { resp = await handleRequest(request, env); }
    catch (err) { resp = jsonResp({ error: 'Worker error: ' + (err && err.message) }, 500); }
    const h = new Headers(resp.headers);
    Object.keys(cors).forEach(k => h.set(k, cors[k]));
    return new Response(resp.body, { status: resp.status, statusText: resp.statusText, headers: h });
  }
};
```

**Constants / env used:**
- Bring: `BRING_LIST_UUID`, `BRING_USER_UUID`, `BRING_API_V2 = 'https://api.getbring.com/rest/v2'`,
  `BRING_HEADERS` (`X-BRING-CLIENT: WebApp`, `X-BRING-CLIENT-SOURCE: webApp`,
  `X-BRING-COUNTRY: IL`, `X-BRING-API-KEY: <secret>`, `Origin`/`Referer: web.getbring.com`).
- `getToken(env)` reads `env.BRING_KV.get('accessToken')`, else `env.BRING_TOKEN` (no hard-coded fallback). `bringHeaders(env)` builds the Bring! headers from env; missing config returns a clear `BRING_CONFIG` 503 rather than a confusing 401.
- Env secrets: `ANTHROPIC_API_KEY`, `PIXABAY_API_KEY`, `PEXELS_API_KEY`, `UNSPLASH_ACCESS_KEY`,
  `YOUTUBE_API_KEY`, `BRING_SETTOKEN_SECRET`, `APP_SHARED_KEY`, optional `ALLOWED_ORIGINS` and
  `RATE_LIMIT`, KV binding `BRING_KV`.

### Access control (v34) — three controls, because no one of them is sufficient

The Worker forwards to the Anthropic API on Tony's key, and its URL ships in `index.html`, which
is a **public** repo. With `Access-Control-Allow-Origin: *`, no auth and no rate limit, anyone who
found the URL could spend his credits.

1. **Origin allowlist.** `DEFAULT_ORIGINS` = the Pages origin plus `localhost:8137`/`127.0.0.1:8137`
   for the test runner, extended by a comma-separated `ALLOWED_ORIGINS`. `corsFor()` echoes the
   request's origin only when it is on the list and otherwise emits the literal `'null'` — **never**
   `'*'`, and never an origin it did not allow. Always set `Vary: Origin`. A request with **no**
   `Origin` header (curl, server-side) is not refused here; that is what control 2 is for.
2. **Shared app key.** `appKeyOk(request, env, body)` compares `body.appKey` — falling back to an
   `X-App-Key` header — against `env.APP_SHARED_KEY`. Unset means **fail open**, and `health`
   reports that honestly. State the limitation plainly in the code: *the key ships in the client,
   so anyone reading the page source can copy it.* It raises the bar; it is not a secret. Do not
   describe it as one.
3. **Rate limit.** `rateLimited()` — a KV-backed sliding window keyed on `CF-Connecting-IP`,
   60-second buckets, 40/min for the costly paths (the AI path and `instagram-fetch`) and 150/min
   for the cheap ones. **Fails open when no KV is bound**: breaking the family's app to punish a
   hypothetical abuser is the wrong trade. KV is eventually consistent so the count is approximate,
   which is fine — the job is to bound a runaway, not to meter precisely. This is the only one of
   the three that works against someone who has read the source, and therefore the one that
   actually matters.

Also in v34: the hard-coded `bring-settoken` fallback secret was removed. An **unset**
`BRING_SETTOKEN_SECRET` must **close** the endpoint (503), never fall back to a default — the old
default was committed to a public repo, so it was never a secret.

**Actions:**
1. **`fetch-url`** `{url}` — if URL is YouTube (`extractYouTubeId` matches `watch?v=`,
   `youtu.be/`, `shorts/`), call YouTube Data API v3 (`videos?part=snippet`) and return
   `{text: "Title:… Channel:… Description:…", isYouTube, title, videoId}` — with rich error
   objects for `quotaExceeded`/`keyInvalid`. Otherwise fetch the page with a browser‑ish
   User‑Agent — **at the address as given first, and only when that comes back EMPTY (204 No Content, or under 100
   characters of text and no recipe data) at a tidier one (v117, `pageUrlTries`)**: a stray second `?` in the query
   made an `&` (a news site's app shares `…/item/<n>?r=1?Source=…` and answers it with an empty 204), then without the
   query; `readFrom` names the address that gave the page; a refusal of the first address is answered as before (the
   app's relay decision rests on it), and empty everywhere stays an empty text — then **read it in its own character set (v116, `pageText`)** — never `r.text()`, which reads every
   page as UTF-8 and turned a windows-1255 Hebrew page (foodsdictionary.co.il, Tony, 5 Dec 2026) into a "�" per
   letter: the bytes (`arrayBuffer`), a UTF-8 BOM first, else the Content-Type's `charset`, else the page's own
   `<meta charset>` / `http-equiv` in its first 4 KB (read as Latin-1); aliases normalised (`charsetName`: cp1255 →
   windows-1255, iso-8859-8(-i), hebrew → iso-8859-8, iso-8859-1 / latin1 / us-ascii → windows-1252, as browsers do);
   `new TextDecoder(cs)`, and where the runtime does not know it, the Worker's own 128-character tables for
   windows-1255, ISO-8859-8 and windows-1252 (`LEGACY_HIGH`, the WHATWG Encoding standard's). A page that names
   nothing (or UTF-8), yet has ≥ 8 broken UTF-8 sequences and > 60 % of its high bytes 0xE0–0xFA (the windows-1255
   Hebrew letters; real UTF-8 Hebrew is 0xD7 0x90–0xAA) is read as windows-1255. Then strip `<script|style|nav|header|footer|aside>`, then **turn BLOCK tags into
   `\n` and inline tags into nothing**, decode a few entities, collapse whitespace,
   `slice(0,60000)`, return `{text, truncated}`.
   **Both of those are load‑bearing and were wrong until v36.0.** Replacing every tag with a
   space collapsed a `<li>` ingredient list into one run‑on line — the page's own structure is
   the strongest signal for where one ingredient ends, and it was destroyed before the AI saw
   it. Inline tags must still vanish, or a bolded amount splits its own ingredient. The old
   `slice(0,10000)` cut a ten‑recipe round‑up short and said nothing, so an import returned
   six of ten and looked like it had worked; `truncated` is what lets the app say so.
   `tests/worker-cors.mjs` covers both.
2. **`bring-add`** `{items:[{name,spec}], listUuid?}` — PUT each item to
   `/bringlists/{uuid}` as form‑encoded `purchase`/`specification`. On any `401` return
   `{success:false, tokenExpired:true}` (status 401). Else `{success, results, listUuid}`.
3. **`bring-lists`** — GET `/bringlists/{BRING_USER_UUID}`; return `{status, ok, lists:[{name,uuid}]}`.
4. **`bring-settoken`** `{token, secret}` — require `secret === env.BRING_SETTOKEN_SECRET` with
   **NO fallback default** (the old hard-coded one was committed in a public repo, so it was no
   secret at all; unset must mean the endpoint is CLOSED). Validate
   the JWT has 3 segments, store in `BRING_KV` under `accessToken`.
5. **`photo-search`** `{query, source?, page?}` — multi‑source (`source` = `pixabay` |
   `pexels` | `unsplash`, default `pixabay`; 9 per page). Pixabay
   `?image_type=photo&per_page=9&safesearch=true&order=popular`; Pexels `/v1/search`
   (Authorization: key); Unsplash `/search/photos` (Authorization: `Client-ID key`,
   `content_filter=high`). A source with no key returns `{notConfigured:true}`; per‑source
   failures return HTTP 200 with an `{error}` field so one bad source never breaks the others.
   The app cycles sources via a **"See more"** button (`PHOTO_SOURCES`/`photoSearchMore`).
   Each source returns `{source, page, images:[{url,thumb,credit,creditUrl}], total}`.
   **`wikimedia` (Worker v77):** `commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6`
   `&gsrsearch=filetype:bitmap <query>&gsrlimit=9&gsroffset=(page-1)*9&prop=imageinfo&iiprop=url|size|mime|extmetadata`
   `&iiextmetadatafilter=LicenseShortName|Artist&iiurlwidth=330`; jpeg/png/webp only, in the search's order
   (`index`); `thumb` = the 330px thumburl, `url` = the 960px copy of an original wider than 960 (else the
   original), `credit` = Artist as plain text (or "Wikimedia Commons"), `license` = LicenseShortName,
   `creditUrl` = the file page, `sourceLabel` "Wikimedia Commons". `openverse` is still answered, for apps not
   yet updated; the app no longer asks it.
6. **(default, no action)** — forward the whole body to
   `https://api.anthropic.com/v1/messages` with headers `x-api-key: env.ANTHROPIC_API_KEY`,
   `anthropic-version: 2023-06-01`; return the JSON response with `Access-Control-Allow-Origin: *`.
7. **`health`** — deliberately **open**: it works without the app key, because its whole job is to
   let the app distinguish *"the Worker is down"* from *"the Worker is refusing me"*. Returns
   `{ok, version, originAllowed, appKeyRequired, appKeyAccepted, rateLimiting, configured:{…}}`,
   where `configured` is a per-service boolean map derived from which env vars are set. Keep the
   reported `version` in step with the file header — it drifted to `v34` on a v36 Worker, which is
   exactly the kind of small lie §4b exists to forbid.
8. **`push-timer`, `push-timer-cancel` (Worker v109, a timer rings when the phone is locked)** — see the v40.15 entry in
   §1b.8: one timer of one device kept in D1 `push_timers` and rung at its second by `MINUTE_CRON` (or from the request,
   under 28 s), three rings 30 s apart unless let go; `health` says `timers: true`.
8. **`push-key`, `push-subscribe`, `push-notify`, `push-forget` (Worker v108, the chat notifications)** — see the
   v40.02 entry in §1b.8: the device's push address kept per member of a household (D1 `push_subs`),
   a message read from Firestore with the SENDER's token and sent, encrypted, to those who may read it. `health`
   says `push: true` when `VAPID_JWK` and the database are there; the app offers 🔔 only then.
8. **`instagram-fetch`** `{shortcode}` — Meta made oEmbed **tokenless again on 15 Jun 2026**, so
   this calls `graph.facebook.com/v23.0/instagram_oembed` with no token. oEmbed returns the embed
   HTML, author and thumbnail — **not reliably the caption**, which is where the recipe is; a
   caption fragment is mined out of the `<blockquote>` when present. Returns
   `{title, author, text, thumbnail, partial}` where `partial: true` means what came back is too
   short to be a recipe, so the app must not feed it to Claude. 404 when nothing usable, never 500.

**Client‑side AI contract:** `aiCall(prompt, maxTokens=2000, tools=null)` POSTs
`{model:'claude-sonnet-4-5-20250929', max_tokens, messages:[{role:'user', content:prompt}], tools?}`
to the Worker, retries up to 4× with exponential backoff on `429/529`, maps `402/billing_error`
→ friendly "credits exhausted" error, `403/permission_error` → "API key invalid", and returns
the concatenated `content[].text`. (Some self‑tests reference model id `claude-sonnet-4-6`; the
production `aiCall` uses `claude-sonnet-4-5-20250929`. Keep the Worker model‑agnostic — it
forwards whatever the client sends.)

---

## 4a1. The three Worker outages — read before touching the Worker

Adding access control to a working Worker took the whole app down **three times**, across five
releases. Not one of the bugs was in the security logic itself; every one was in what the
hardening did to the request or the response on its way past. A rebuild that adds auth to a CORS
proxy will hit all three unless it is told.

**Outage 1 — the custom header that could not be sent (v31.1 → v31.8).** The app was changed to
send the app key as an `X-App-Key` request header. A custom header makes the request
*non-simple*, so the browser sends a `OPTIONS` **preflight** first, and only a Worker whose
preflight reply lists `X-App-Key` in `Access-Control-Allow-Headers` will accept it. The deployed
Worker was older than that. Every Worker-backed feature — photo search, AI import, URL fetch,
translate, nutrition — was dead for two releases, and the app could only report that the Worker
"could not be reached from this device."

> **The rule this bought:** *put the key in the request BODY, not in a header.* A body field
> changes nothing about preflight, so **old app + new Worker** and **new app + old Worker** both
> work. Two independently-deployed components must never require a synchronised release. Accept
> the header too, for compatibility — but never require it.

**Outage 2 — the default that was applied 8 times out of 51 (v34 → v36).** v34 changed
`jsonResp`'s default CORS header from `'*'` to `'null'`, then threaded the real headers through
**8** of its **51** call sites. The other 43 returned `Access-Control-Allow-Origin: null`, the
browser rejected every one of those responses, and the app reported the same
"could not be reached" message. Tony found it. The self-test suite could not, because it only
ever tested `index.html`.

> **The rules this bought:** (a) **apply CORS centrally in the `fetch` wrapper**, so no individual
> `return` can forget it — see the wrapper in §4. (b) **The Worker gets its own tests.** It is a
> plain ES module with no Cloudflare-specific imports, so it can be imported and driven with
> ordinary `Request` objects: no wrangler, no network. `tests/worker-cors.mjs` asserts that *every*
> response from *every* path — including errors, refusals, the 403, the malformed-body 400 and the
> preflight — carries CORS for an allowed origin, and never echoes one that is not allowed. It runs
> with a deliberately **empty** `env`, because the "not configured" early returns were exactly the
> call sites v34 left bare.

**Outage 3 — the auth field that was forwarded to the upstream API (v35 → v37).** Outage 1's fix
moved the app key into the request **body**, which was right. But the Anthropic path then
forwarded that body to `api.anthropic.com` **verbatim**, `appKey` and all — and Anthropic
rejects unknown top-level fields. Every AI feature (import, translate, nutrition, Ask my
WhatsApp groups) returned `400 … appKey: Extra inputs are not permitted`. Tony found it.

The Worker's own tests could not have caught it: they asserted CORS headers, and this response
*had* perfect CORS. It was a 400 with a correct `Access-Control-Allow-Origin`.

> **The rules this bought:** (a) **a proxy must strip its own fields before forwarding.** Build
> an explicit forwarded object — copy every key except the Worker's own (`appKey`, `action`) —
> rather than passing the parsed body through. (b) **Test the proxy's payload, not just its
> envelope.** `tests/worker-cors.mjs` now stubs `globalThis.fetch`, calls the AI path, and
> asserts on what the Worker *sent upstream*: `appKey` absent, everything else intact. A test
> suite scoped to one property (CORS) will keep passing through every bug in the other
> properties, and its green tick reads as if the whole component were covered.

**Also v37 — `web.getbring.com` was missing from the v34 origin allowlist**, so the Bring!
bookmarklet, which runs *on Bring!'s own page*, got "Failed to fetch". When an allowlist is
introduced, enumerate every origin that legitimately calls the Worker, including pages that are
not yours but run your code.

**A fourth trap, from the same period:** the repo copy of `cloudflare-worker.js` can lag the live
deployment, since the Worker is edited in the Cloudflare dashboard. Once, the repo held v22 while
production ran v29. Always start from the deployed code, apply the change to that, and bump the
header.

---

## 4a. Security invariants (a rebuild WILL reintroduce these unless told)

Every one of these was a real defect found in the v31.0 audit, in shipped code that looked fine.

**A recipe is untrusted input.** It arrives from AI extraction, a restored backup file, a shared
URL, or another family member with write access. Treat every field as hostile in every renderer.

1. **Escape before interpolating, never after.** `escH()` for text (null-safe, `\n` → `<br>`),
   `escA()` for attribute values (also escapes both quote characters, never emits `<br>`).
   `hlMatch`, `aiFailPane`, `buildRecipePage`, `rHtml` and `buildPrintHtml` all have tests
   pinning this. The audit found `rHtml` putting `r.name` straight into `alt="…"`, plus `photo`,
   `bg`, `emoji`, diet tags and the meta row — a recipe named `" onerror="…` was script execution.
2. **`safeUrl()` for anything reaching `href` or `src`.** Escaping does not stop `javascript:` —
   the quotes are never broken, the scheme *is* the payload. Allow only `http:`, `https:`,
   `mailto:` and `data:image/`; return `''` for any other scheme so the link is inert. Strip
   control characters first, because `java\tscript:` is a real bypass.
3. **The email preview iframe carries `sandbox=""`.** It is a static preview and needs no
   scripts, forms or navigation. The empty sandbox also denies it this origin, so a future
   escaping slip cannot reach localStorage or the Firebase session. **Never** add `allow-scripts`
   or `allow-same-origin`.
4. **Untrusted HTML *files* are parsed with `DOMParser`** (inert), never assigned to `innerHTML`.
5. **No secrets in the client.** Every third-party key lives in Worker env/KV. The Firebase web
   config is public by design and is the only credential that ships. The Worker's `APP_SHARED_KEY`
   is the deliberate exception and must be documented as a speed bump, not a secret (§4a1). The
   Bring! set-token secret is per-device `localStorage`, never `index.html`.
6. **A `Content-Security-Policy` meta tag (v31.1)** — escaping is the first line, this is the
   second, and it would have contained the email-builder XSS the v31.0 audit found. Four traps,
   each of which caused a real outage:
   - **`script-src 'unsafe-inline'` is unavoidable** while the whole app is one inline `<script>`
     with inline handlers. Removing it means a build step, which this project will not have. What
     the policy still buys: `object-src 'none'`, `base-uri 'none'` (a `<base>` tag cannot repoint
     every relative URL), `form-action 'none'` (injected markup cannot POST anywhere),
     `frame-ancestors 'none'` (no clickjacking), and pinned `connect-src`/`script-src`.
   - **Keep `script-src` in step with the `<script src>` tags *and* every `loadScriptOnce()` host**,
     or a lazily loaded library silently stops working — long after the change that broke it.
   - **`connect-src` must list the Worker, the three CORS-proxy fallback hosts, and
     `*.firebaseapp.com` / `*.googleapis.com`.** Omitting the proxies killed URL import and blamed
     the recipe site; omitting `*.firebaseapp.com` killed Google sign-in. `frame-src` needs
     `accounts.google.com`, `content.googleapis.com` and `*.firebaseapp.com`/`*.web.app` for the
     sign-in popup.
   - **`connect-src` includes a bare `https:` and that is deliberate.** Applying a chosen photo
     downloads its bytes with `fetch()`, and the host is whatever the photo source returned —
     Openverse federates Flickr, Wikimedia, NASA and museum collections, so the set is genuinely
     unbounded. **`img-src` governs rendering; `connect-src` governs `fetch()`** — confusing the
     two is what broke "Use this Photo" in v31.9. Tightening this back means proxying image
     downloads through the Worker first.

---

## 4b. Honesty invariants (the app's defining quality)

Tony judges this app on whether it tells the truth. Each of these was a real bug where the UI
asserted something that had not happened.

- **Never claim an action succeeded without verifying it.** A clipboard write can be refused; a
  `document.execCommand('copy')` returns a boolean; a share can be cancelled. Handle the rejection
  and show the text to copy by hand rather than announcing success.
- **The Family Access list is not the permission.** The rules embed member addresses literally and
  are published **by hand** in the Firebase console, so adding or removing a member changes
  nothing until they are republished. Word those messages as "on the list — not granted yet" and,
  for removal, "they KEEP their access until you publish the rules". The removal direction is the
  dangerous one: it reads as a revocation that has not occurred.
- **The version badge must state what is RUNNING**, never what the server has. Showing
  `serverVersion` made a device on an old build look current and turned three separate stale-cache
  incidents into hunts for bugs that did not exist. Record `tonys_last_version` only once
  `APP_VERSION === serverVersion`, or the update banner shows once and then goes quiet forever.
- **Compare versions by ORDER, never by `!==`** (v32.3). An inequality cannot distinguish *"the
  server is ahead"* from *"the server is behind"*, so when `version.json` was left a release
  behind, the banner read **"You are running v32.2. v32.1 is ready"** — and said it again on every
  check, because Update Now reloads the same build and the mismatch survives the reload. The
  banner must fire only when the server version is **strictly newer**. Parse and compare
  **numerically**: as strings `'v32.9' > 'v32.10'`, so a lexicographic compare breaks on its own at
  the next `.10` release. An unparseable version on either side returns `false` — a version we
  cannot read is not grounds for claiming an update exists. When the server is *behind*, say so in
  the badge tooltip (a deploy in flight, or a missed bump) rather than either nagging or hiding it.
- **"Update Now" must clear the caches before reloading**, guarded on `navigator.onLine`. With no
  *waiting* service worker — the usual case, since `sw.js` rarely changes — a plain reload is
  answered from the stale-while-revalidate cache and the button does nothing visible.
- **A failure that is refused must be reported, not swallowed.** Deletion is admin-only, so a
  write-role member's recipe and photo deletions fail; `flushCloudDeletes` and `syncCloudPhotos`
  must keep the record and surface it in Sync Health rather than forgetting a document they failed
  to remove.
- **Distinguish "nothing there" from "the read failed."** Treating a failed cloud read as absence
  is what made a transient network blip permanently lose a photo (§5a).
- **A dead end with no way forward is a bug.** Every AI failure pane offers paste / open / bookmark.

---

## 4c. Destructive actions must confirm first

- **Restore replaces the entire collection AND pushes it to every other device.** It must parse
  and validate the file, *then* ask — stating the counts, that it is not a merge, that there is no
  undo, and whether other devices are affected — and only then apply. It shipped for months with
  no confirmation at all.
- A cloud failure *after* a successful local restore is its own outcome, not a failed restore.
- Never read a backup field unguarded during the apply. `backup.exportedAt.slice(0,10)` threw
  after the collection had already been replaced and synced, then reported "Restore failed" for a
  restore that had in fact succeeded destructively.
- `Math.max.apply(null, ids)` returns `-Infinity` for an empty list and can overflow the argument
  limit on a large one. Use `reduce`.
- Deleting a synced WhatsApp chat removes it for everybody, so it asks; deleting recipes offers
  undo.

---

## 4d. The security rules (Firestore + Storage)

Both files live in the repo and were published **by hand** in the Firebase console, because **a bad
rules push locks every device out at once**. (Since the household era the "Publish the database rules"
job, deploy-rules.yml, publishes `firestore.rules` to each copy on a push to `main` — only after the
emulator rules tests pass in the same job. Keep that order: tests first, publish second.)

`firestore.rules` is the **canonical** copy. The app fetches it at runtime
(⚙️ Settings → 👥 Family Access → Show rules) and substitutes three placeholders — `READ`, `WRITE`,
`ADMIN`, each written in double braces in the file — with the current member list before showing
you what to paste. **Edit the structure here, not in `index.html`.** The placeholders are named
without braces in the file's own comments on purpose: substitution is a blind text replace, so a
literal token inside a comment would be swapped too. The owner is always in all three lists, so
you cannot lock yourself out.

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Shared recipe collection — family access. Holds:
    //   recipe_<id>  one photo-free document per recipe          (5.4, v28.0+)
    //   meta         { nextId, ids, schema } for the above       (5.4, v28.0+)
    //   photo_<id>   one document per recipe photo
    //   chat_<slug>, chatpart_<slug>_<n>   synced WhatsApp exports (5f.8)
    //   access       the member list itself
    // The {document=**} wildcard already covers all of these, so 5.4 needed no
    // rules change. Verified rather than assumed, per PLAN-5.4 §5.
    match /shared/{document=**} {
      allow read: if request.auth != null &&
        request.auth.token.email in [{{READ}}];

      allow create, update: if request.auth != null &&
        request.auth.token.email in [{{WRITE}}];

      allow delete: if request.auth != null &&
        request.auth.token.email in [{{ADMIN}}];
    }

    // Legacy per-user documents (owner only). Kept for data written before the
    // collection became shared; nothing writes here any more.
    match /users/{userId}/{document=**} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

**The one thing to get right, and the reason this file is worth a chapter:** the write rule says
`allow create, update`, **not** `allow write`. In Firestore, `write` expands to *create + update +
delete*, and allow rules are **OR'd** — so granting `write` here would hand every write-role member
deletion as well, and make the `allow delete` line below it purely decorative. It was decorative
for months. Spelling out `create, update` is what makes the delete rule mean anything.

The consequence is real and the app must not hide it: a write-role member deleting a recipe
removes it from their own device but **cannot** remove the cloud documents, so it reappears on
their next sync. `flushCloudDeletes` reports the refusal into Sync Health rather than letting it
look like a bug (§4b).

**Since v39.55 the app does not offer them deleting at all** (`hhMayDelete()`: the owner and admins, as the rule):
every 🗑️ reads "🗑️ Ask an admin to delete" and writes a request, `households/<hid>/deleteAsks/<uid>_<id>[_<part>]` =
{ by, name, what: recipe | collection | part, rid, puid, title, at } — created by a member in their own name with
exactly those keys, read by the asker and the owner/admins, never updated, deleted by the asker or the owner/admins
(who answer in ··· More → 🏡 Kitchens and people → 🗑️ Requests to delete: one tap deletes, or keep it).
**And moving is theirs (v39.58):** `movedOn(hid, id)` — an editor may delete `recipes/{id}` (or `secretRecipes/{id}`)
whose `movedInto` names another recipe document that lists `id` in `gathered` (`existsAfter` guards each look-up);
`recipeGone(hid, id)` — an editor may delete `photos/{id}` (or `secretPhotos/{id}`) once no recipe document `id` is
left. Both are checked on the emulator (tests/firestore-households-rules.test.mjs) and end to end
(tests/e2e-sync.mjs: a writer asks to delete; a writer gathers two recipes and splits them again).

### Firebase Storage — considered, built, and REMOVED in v34.4

Storage requires the paid **Blaze** plan, which needs a billing account and offers only budget
*alerts*, not a hard spending cap. For a family recipe collection that is a poor trade, so it was
never switched on — `storageReady()` returned false on every device, every branch fell through to
base64, and the feature did nothing for anyone for its entire life. **Do not rebuild it.** Photos
are base64 in `shared/photo_<id>`, one shape, no branches, and `storage.rules` is deleted.

What went with it: `storageReady`, `markStorageUnavailable`, the Storage SDK loader,
`photoStoragePath`, `uploadPhotoToStorageBucket`, `deletePhotoFromStorageBucket`,
`dataUrlToBlobForUpload`, `migratePhotosToStorage`, `storageMigrationPending`,
`refreshStorageMigrateBox` and its ⚙️ box, the `isRemote`/`useStorage` branches in
`syncCloudPhotos`, and the backup re-inlining (`inlineRemotePhoto`, `inlinePhotosForBackup`,
`clearBackupInlines`, `_backup_photo`) — which existed only because a photo could be a URL. A
backup is still self-contained; it is simply self-contained for free now.

**What must NOT be removed with it:** `compressPhotoToDataUrl` (called `uploadPhotoToStorage`
until v34.4). It uploads nothing — it resizes a picked file to 600px and steps JPEG quality down
until it fits, returning a data URL, and it sits on the path of every photo added. The old name
read like part of the Storage feature, which is precisely the kind of misreading that deletes a
working code path; it was renamed at the same time for that reason.

**The trap this feature taught, worth keeping after it:** `storageReady()` originally called
`firebase.storage()` and treated a successful construction as proof Storage worked. But
`storageBucket` is present in the Firebase config, so the SDK constructs happily on a project with
**no bucket provisioned** — every photo save then attempted a doomed upload before falling back.
**A client library constructing is not evidence the service exists.** Prove a service by using it,
and latch it off on the first genuine failure, never on a constructor.

**If Storage is ever wanted again**, the invariant that made it hard is the one to rebuild first:
a backup must stay self-contained, so any photo held as a URL has to be downloaded and inlined
before the file is written, and a photo that cannot be downloaded must be *named* in the report
rather than silently omitted.

---

## 4e. Two traps that pass every happy-path test

Both of these shipped. Both were invisible to a full green suite. A rebuild will reproduce them
exactly unless it is told, because in each case the *obvious* code is the broken code.

**0b. The auto-fetch must be REVERSIBLE, and must check its own answer (v34.3).** A guard was
added after the first incident and a test after the second; both were necessary and neither was
sufficient, because a filter only has to be wrong once. Three things now stand between it and your
photographs. (1) A **second opinion**: after the filter picks its targets, IndexedDB is re-read
independently and any target that actually has a photo **aborts the entire run**, naming them —
a partial success is not worth having here, and being unable to verify is not permission to
proceed. (2) The confirmation lists the affected recipes **by name**, because "Fetch photos for 30
recipes?" is easy to agree to when you expect 14. (3) Every change is **snapshotted first**, into
the photo store under a reserved string key (the numeric-id sweep in `savePhotosToIDB` cannot
touch it), and ⚙️ → *Undo last auto-fetch* puts them all back — restoring an empty "before" too,
so undoing a correct run blanks the recipes again rather than leaving stock pictures behind. The
snapshot's size is proportional to the damage: a correct run stores only empty values.

**0a. "Missing a photo" is NOT `!r.photo` — and getting this wrong DESTROYS photos.**
Photos live in IndexedDB; `r.photo` is empty in memory until `hydratePhotosFromIDB` resolves,
which is the normal state for a second or two after every load and permanent for any recipe
hydration cannot reach (`_ph`/`_po` is then the only record that a photo exists at all). The
auto-fetch tested `!r.photo`, so it judged un-hydrated recipes "missing" and overwrote real
photographs — reported by Tony after it replaced an entire collection's photos. Await hydration,
then require ALL THREE of `r.photo`, `r._ph`/`r._po` and the IDB row to be absent; re-check
again immediately before assigning, because hydration can land mid-run; and if IndexedDB cannot
be read, do NOTHING rather than guess. Ship a **photos-only restore from a backup**
(`rescuePlan`) as well: restoring a whole backup is not an acceptable recovery, because it
discards every recipe added since. Match on `uid` first, then `id`, then name — and report
name matches separately, since they are the only ones that can be wrong.
Note how this arrived: the filter was wrong for many releases and harmless, because the search
always returned nothing. Fixing the search (v33.2) armed it. **When fixing "X never works", ask
what happens downstream once it does.**

**0. Auto-fetching photos must search for the DISH, in English (v33.2).** Every photo
source is English-only, so a Hebrew name returns nothing — but translation alone was not
enough, and the code already had it. Four other things were wrong at the same time, and any
one of them was sufficient to return zero results for the whole collection: it searched only
the Worker's DEFAULT source (so an unset `PIXABAY_API_KEY` read as "no pictures exist", while
the keyless Openverse was never tried); it appended `" food recipe"` to an already-specific
dish name, which stock libraries match on tags and so find nothing; it never validated the AI's
reply, so a refusal or a truncated answer went into the query; and a failed translation left
the query in Hebrew. It also made one AI call per recipe against a rate-limited Worker and then
`continue`d silently, ending on "Fetched 0/20" with no reason given.
**BOTH photo searches translate, through the same function (v33.7).** The bulk auto-fetch was
fixed in v33.2; the manual "Add photo" search went on sending the raw recipe name for another
five releases, so opening it on a Hebrew recipe searched the libraries for a string none of them
read. `photoQueryForSearch` wraps `photoSearchTerms` and is called from `searchPhotos`, which is
the single route every entry point uses — the Search button, the Enter key, and the auto-search
when the panel opens from a recipe. Two rules come with it: the query box is updated to what was
ACTUALLY sent (leaving Hebrew on screen while querying English is the UI stating something untrue
about its own search, and makes a bad translation indistinguishable from a bad library), and a
translation that fails is *reported* — the search still runs on the cleaned name, but the status
line says no English term was found rather than showing a result count that implies otherwise.
`searchPhotos` returns its `doPhotoSearch()` promise; fire-and-forget resolved while the request
was still in flight and swallowed anything it threw.

**Photo attribution goes through ONE builder** (`photoCreditOf`). Every source returns
`credit`/`creditUrl`; a second consumer written from memory used `author`/`sourceUrl`, which
exist nowhere, so every auto-fetched photo carried a credit naming nobody. For Openverse that
is worse than no credit at all: CC-BY makes attribution a licence CONDITION, and an empty name
asserts compliance falsely. Write nothing when there is no named creator.

The shape that works: strip what an image library cannot photograph (`photoQueryFromName` —
possessives, family attributions, "best"/"homemade"/"recipe") **before** the AI; ask ONE batched
call for the 1–3 word dish; validate every answer (`photoTermIsUsable`) and fall back to the
cleaned name; then walk **every** source, keyless first, with a broader retry
(`photoAttemptPlan`). Report which recipes found nothing **and what was searched for**, so the
user can retry by hand.

**1. `\b` does not work in Hebrew, and this app is half Hebrew.** JavaScript's word boundary is
defined against `\w`, which is ASCII-only — a Hebrew letter is a *non*-word character, so
`/כפית\b/` never matches. The in-text recipe scorer (§11c) ended every alternation with `\b`, so
**no Hebrew unit or verb ever matched** and the feature scored 0 on every Hebrew recipe. The
English test passed perfectly the whole time, which is why it shipped.

Use an explicit lookahead instead, and share it:

```js
var WA_WORD_END = '(?![\\w\\u0590-\\u05FF])';   // "not followed by another letter", both scripts
```

It does the job `\b` does for ASCII (`g` must not match inside `gram`) *and* the job `\b` cannot
do at all (`מל` must not match inside `מלחמות`). **Any regex written against user text must be
exercised with a Hebrew fixture**, not only an English one — an English-only test of a bilingual
matcher proves nothing about the half the users actually write in.

**2. `''.indexOf('')` is `0`, so a "trim the last character" loop never terminates on an empty
string.** `waTrimUrlPunctuation` asked *"is the last character punctuation?"* with
`'.,;:!?…'.indexOf(last) > -1`. On `''`, `slice(-1)` is `''` and `indexOf('')` is `0` — the
answer is yes, for ever. It ran over every recipe's `source`, and a hand-typed recipe has none,
so the harvest panel **froze the tab solid** for anyone with such a recipe: no error, no console
output, just the browser offering to kill the page.

```js
while (s) { … }        // NOT for (;;) — an empty string must exit the loop, not satisfy it
```

Test the inputs that trim away to **nothing** (`''`, `undefined`, `null`, `'...'`, `')))'`), not
only well-formed URLs. The general rule: any loop that shortens a string until a predicate fails
must be checked against the empty string, because most character-class predicates accept it.

> **Debugging note, because this one is different in kind.** A hang is not a failure. The suite
> produced *no output at all* rather than a red line, and it killed the mutation harness mid-run,
> leaving the mutation applied on disk. When a suite goes silent: determine whether the page is
> **blocked** (an in-page `setTimeout` that never fires proves it) or has **crashed** (Playwright
> reports the target closed), then bisect by running the suspect function's statements one at a
> time. Always restore mutations in a `finally`, and count a timeout as *caught*.

---

## 5. Data model

**localStorage keys:**
- `tonys_recipes_v1` → JSON array of recipe objects (`STORAGE_KEY`) — **photo‑free** when
  IndexedDB is available (see local photo storage below); each recipe carries `_ph`/`_po` flags
  marking that a photo/originalPhoto lives elsewhere. **`_ph` is the single name for this, local
  and cloud alike** (5.8) — the cloud used to spell it `hp`, which made every photo bug read
  twice as hard. Reads still accept `hp` for documents written by older versions; writes never
  emit it
- `tonys_nextId_v1` → the next integer id (`NEXTID_KEY`)
- `recent_views` → array of recently viewed recipe ids (max 8, most‑recent first); `recent_views_at` → { id: when opened } (v39.89)
- `scale_<id>` → remembered serving multiplier per recipe
- `tonys_view_mode` → `'grid'` | `'list'` — remembered grid/list toggle (phones default to `grid`)
- `tonys_mobile_cols` → `1`–`5`, recipe cubes per row on phone‑width screens (Settings → Grid Layout; default `3`, drives the `--mobile-cols` CSS variable)
- `tonys_offline_queue` → `'1'` when there are unsynced offline edits
- `tonys_access_members` → family access list (also mirrored to Firestore `shared/access`)
- `bring_token_expiry` → unix seconds when the Bring token expires. **A cache, never the
  authority** — see §11; the token lives in the Worker's KV and is shared by all devices, so this
  per-device copy goes stale the moment the token is refreshed anywhere else
- `pwa_install_dismissed`, `pwa_install_dismissed_ios` → PWA banner dismissal
- `tonys_gmail_client_id` → user‑supplied Google OAuth client id for Gmail send
- `tonys_debug_mode` → `'1'`/`'0'` — Debug mode (⚙️ Settings → Debug mode, off by default); all debug tracing goes through `dlog()`, silent unless enabled
- `tonys_ai_cache` → AI response cache (5.7): `{ <key>: {v, at} }`, keyed on a digest of
  model + max_tokens + prompt. 7-day TTL, 40 entries, oldest evicted first. Tool-using calls and
  failed calls are never cached. On a quota error the **cache** is dropped, never the recipes
- `tonys_theme` → `'light'` | `'dark'` | `'auto'` — ⚙️ Settings → Theme. `applyTheme()` stamps
  `data-theme` on `<html>`; `auto` follows `prefers-color-scheme` and re-applies live on change
- `tonys_wa_base` → base URL of the shared WhatsApp export folder (default the repo's
  `whatsapp/`); `tonys_wa_index` → small JSON index of loaded chats (`{id, group, source, file,
  slug, parts, size, count, first, last, updatedAt}`) — the chat **text** never goes in
  localStorage; since 5f.8 it MAY go to Firestore, in its own documents (§11c)
- `tonys_wa_cloud_sync` → `'1'`/`'0'` — whether an imported chat is also synced to the cloud
- `tonys_photo_probed` → recipe ids already checked for a cloud photo and found genuinely
  photoless, so `repairMissingPhotos` costs reads once per recipe rather than on every load
- `tonys_last_version` → the version this device is actually RUNNING. Written only once
  `APP_VERSION === serverVersion`; writing the server's value on sight made the update banner
  appear exactly once and then go quiet forever on a stale device

> **One flag per idea.** `isClip` is the only clip/video marker (2.3); `normalizeRecipe` folds a
> legacy `isVideoBookmark` into it and deletes the old field. The edit form's ingredient table is
> the ingredient data (2.2) — `readIngsTable()` reads the rows; there is no hidden textarea
> mirroring it, and no "amount — name" flatten/reparse step to mangle names containing dashes.

> **Dialogs.** `askConfirm()` / `askPrompt()` (promise-based, styled) replace `confirm()`/`prompt()`
> everywhere. The single remaining native `confirm()` is the fallback inside `showUnsavedChanges()`
> for when the modal element is missing — without it a dirty edit form could not be closed at all.

**Recipe object shape:**
```js
{
  id: Number,                 // unique, from nextId++
  name: String,               // may be Hebrew (RTL auto-detected)
  emoji: String,              // fallback tile glyph when no photo
  photo: String,              // '' or a data: URL (compressed) 
  originalPhoto: String,      // '' or a data: URL — a scan of before v41.80, not yet moved to its own store
  scan: String,               // v41.80 — the NAME of the picture it was read from (`s` + 9–20 of [0-9a-z]), absent when none; a part has it too
  source: String,             // URL, "AI generated", or ''
  category: String,           // one of CATS
  difficulty: 'Easy'|'Medium'|'Hard',
  prep: String,               // e.g. '25 min' or '—'
  servings: String,           // e.g. '4' or '—'
  bg: String,                 // pastel hex from BGS, used behind emoji tiles
  fav: Boolean,
  ingredients: [{ a: String, n: String }],  // a=amount, n=name
  steps: [String],
  diets: [String],            // subset of DIETS
  notes: String,
  nutrition: null | { calories, protein, carbs, fat },  // per 100g
  cookCount: Number,          // times "Cooked!" tapped
  lastCooked: Number,         // ms timestamp
  cookLog: [{ id, at, rating, note }],  // 3.5 — one entry per cook, capped at 50
  history: [{...}],           // 3.4 — last 3 revisions. Travels in recipe_<id> (5.4), never in the legacy doc
  isClip: Boolean,            // "clip"/bookmark (no full recipe). The ONLY clip flag (2.3)
  links: [{ t, to, h }],      // v39.53 — words of this recipe that lead to another recipe: t the words, to its uid,
                              // h a linked kitchen's id when it is theirs. Only present when there are some; a
                              // collection's parts carry their own. The text itself never changes (see §8).
  photoCredit: null | { name, url, license, source },  // v30.3 — REQUIRED for open-licence photos (Wikimedia Commons; Openverse before v38.45)
                              // photos: CC-BY makes attribution a licence condition, not a
                              // courtesy. Rendered under the hero by photoCreditHtml().
  updatedAt: Number           // ms timestamp — used for offline-merge conflict resolution
}
```

**`normalizeRecipe(r)` (required — not optional hardening):** render code reads
`r.difficulty.toLowerCase()`, `r.ingredients.some(...)`, `r.steps.map(...)` etc. **without guards**,
so a single malformed recipe throws and blanks the ENTIRE grid. `normalizeRecipe` coerces one
recipe into the assumed shape — backfilling name/emoji/category/difficulty/prep/servings/bg/fav,
forcing `ingredients` to `[{a:String,n:String}]` (AI imports sometimes return plain strings like
`"200g flour"`, which it splits into `{a,n}`), forcing `steps` to non‑empty strings, and setting
`updatedAt` (a fresh import without it would lose every cloud‑merge tie‑break). Apply it in
`migrateRecipes` (every load/restore/remote‑update) **and** on every import path
(`confirmImportParsed`, `addSuggestion`, import previews). `renderGrid`'s search/sort are ALSO
written defensively, so bad data degrades instead of crashing.

**Constants (in the DATA section):**
```js
const EMOJIS = ['🍝','🍕','🥗','🍛','🥘','🍲','🥩','🍗','🐟','🥚','🍜','🫕','🥞','🍰','🎂','🫙','🥦','🥑','🫔','🌮','🍣','🍤','🥨','🧆','🫛'];
const CATS   = ['Breakfast','Lunch','Dinner','Snack','Dessert','Soup'];
const DIETS  = ['Keto','Carnivore','Vegetarian','Vegan','Omnivore'];
const BGS    = ['#FFF0E8','#EAF5E9','#E8F0FF','#FFF8E8','#F5E8FF','#E8FFF5','#FFE8F0','#F0F8FF'];
```
Ship with **5 seed recipes** (Spaghetti Carbonara, Greek Salad, Chicken Tikka Masala, Avocado
Toast, Chocolate Lava Cake) so a fresh install isn't empty; `nextId` starts at `10`. Auto‑login
logic only pushes local recipes to the cloud if the user has **more than 5** (i.e. beyond seeds).

**`migrateRecipes(list)`** — drops non‑objects and maps `normalizeRecipe` over the rest, which is
what backfills the missing fields (`diets=[]`, `cookCount=0`, `notes=''`, `source=''`,
`nutrition=null`, `originalPhoto=''`, `updatedAt=0`, `history`/`cookLog` sanitised and capped) and
folds a legacy `isVideoBookmark` into `isClip` before deleting it. Run on every
load/restore/remote‑update.

**Firestore layout (5.4, v28.0):** one document per recipe.

| Document | Contents |
|---|---|
| `shared/recipe_<id>` | `{ r: <JSON of one photo‑free recipe>, updatedAt, id }`. Carries `history`. |
| `shared/meta` | `{ nextId, ids: [...], schema: 2, updatedAt }` |
| `shared/photo_<id>` | `{ photo: <base64>, updatedAt }` — unchanged, photos were already split |
| `shared/access` | `{ members, updatedAt }` |

Legacy `users/{uid}/…` rules kept for safety.

**Why per‑recipe:** the single document was overwritten whole by every save, so two people
editing inside the same window meant the second save replaced the first person's work
silently. It also capped the collection at ~610 recipes and re‑uploaded everything to record
one favourite.

**Reading:** `shared/meta` first, then the per‑recipe documents — **unconditionally**. Build
this the simple way: there is one layout and `schema` is a label on it, not a branch. (A
migration from a pre‑v28 single document existed through v32.1 and made the read conditional
on `meta.schema >= 2`; that document has since been deleted and the branch with it. Reading
unconditionally is also the safer failure mode — a `meta` with a missing or stale `schema`
loads the collection instead of reporting an empty cloud.)

The documents are fetched with a `documentId()` range query over `['recipe_', 'recipe` ')` —
the upper bound is `'_' + 1`, which excludes every other document sharing the collection
(`meta`, `access`, `photo_*`, `chat*`) — falling back to fetching `meta.ids` one at a time if
the range query is unavailable.

**Writing:** only recipes whose serialised form changed (`cloudDirtyIds`). Each write is a
transaction that compares the cloud document's `updatedAt` against the base we last read
(`cloudWriteAllowed`) and **refuses** if another device wrote in between, telling the user
plainly. Deliberately not a field‑by‑field merge: a wrong silent merge is worse than an
honest refusal. `nextId` is merged upward, never lowered, or two devices mint the same id.

**A new recipe never takes another device's number (v40.13 — the beta's log of 22 Nov 2026).** A phone last synced two
days before opened with a shared link; the import made a recipe while the first cloud read (46 s) was still going, so it
got the phone's next number, 445 — which another device had used since. The save was refused as "changed on another
device" and the full read a moment later replaced the list with the cloud's, the new recipe with it. Three changes:
(1) `loadFromFirestore` takes `cloudNextFree(meta)` (the index's `nextId`, or one past the highest id it lists) the moment
the index is read, not after every document; (2) `saveRecipeDoc` returns `{skipped:'collision', other}` when the cloud
document at its number holds ANOTHER recipe (a different `uid` in its `r` JSON — never written over, whatever the base),
and `saveToFirestore` gives it a free number (`renumberCollidedRecipe`: past the index's next free number, this device's
`nextId` and every local id; its photo goes with it in memory; `viewId`/`editingId`/`recent_views` follow) and saves it
again, three tries at most, then says so once (`tellRenumbered`: "“{1}” was given a new number — another device had used
its number for another recipe. Both are kept."); the same recipe (same uid) edited elsewhere is still a conflict;
(3) the normal full read keeps this device's unsent recipes (`keepUnsentRecipes`: no base before the read, changed since
the cloud was last seen, not a sample or a test fixture, its uid not in the cloud) beside the cloud's through
`mergeRecipeLists`, logs each "Kept …", says any move, and sends them (the offline mark, a save 1.5 s later). Self Test
`sync_new_number_free`.

**A refused write must come with a way out (v35.3).** Refusing is only half the job: before
v35.3 the recipe stayed diverged with no route back, because nothing re‑read a single document
between full loads — reopening it showed the local copy and the next save failed identically,
and only restarting the whole app cleared it. So: `_conflictIds` (set by
`markRecipeConflicted`, cleared by `clearRecipeConflict` on a successful write, on a refresh,
and wholesale by `clearAllRecipeConflicts` after a full read) records which recipes are stuck;
`conflictBannerHtml` puts that on the recipe view so reopening it says so; and
`refreshRecipeFromCloud(id)` pulls **one** document down on its own, updating
`_cloudRecipeBase`/`_cloudRecipeStamp` so the next save is accepted. Two rules it must keep:
it **mutates the recipe object in place** (`viewId` and any open dialog hold that exact
reference), and it **pushes the local version onto `r.history` first**, so 🕘 Version history →
↩ Restore is the way back — a refresh that silently discarded unsynced work would be the very
bug the refusal exists to prevent. Every failure — signed out, offline, read failed, not in the
cloud, unreadable — has its own sentence and changes nothing (`refreshRecipeReason`).

**Deleting:** propagated **explicitly** (`queueCloudDelete`, persisted in
`tonys_cloud_deletes`, flushed by `flushCloudDeletes`), never inferred by diffing the cloud
against memory — a partial read would otherwise look exactly like a mass deletion. Undo takes
the id back off the queue. Deleting removes `recipe_<id>` *and* `photo_<id>`.
**The index must drop what was deleted (v39.57):** the save flushes deletions BEFORE it writes the index
(`writeCloudMeta`, which merges the cloud's own `ids`), and the flush takes each id off the queue as it goes — so
`flushCloudDeletes` returns `deleted` and `writeCloudMeta(list, nextId, db, gone)` removes those ids. Without it the
deleted id stayed listed and every OTHER device kept its copy for ever (found end to end, v39.57).
**Moving is not deleting (v39.58):** a recipe gathered into a collection (and a collection split or a gathering
undone) leaves the cloud by `queueCloudMove(id, into)` — `_pendingCloudMoves`, localStorage `tonys_cloud_moves`. The
document it moved into is written with `gathered: [ids]` (by `saveRecipeDoc`, earlier in the same save); the flush
(`cloudMoveOut`) sets `movedInto: '<into>'` on the original, then deletes it. The rules let anyone who edits do that
for a document so marked and so listed (§4d) — so a member who may not delete can still make collections, with no
request and no refusal.

**Sync event log (v35.4):** an **opt-in, off-by-default** record of what sync did — loads,
saves, refused writes, refreshes, photo sync, sign-in, errors — in `localStorage` under
`tonys_sync_log`, surfaced at ⚙️ Settings → 🪵 **Logging & debugging** (which also holds Debug
mode). Bounded **twice**: by a retention window (`tonys_log_days`, default **7**, clamped 1–365)
and by a 500-entry ceiling, applied on every write as well as by `pruneSyncLog()` — which runs
at app start, when the panel opens, and when the retention is changed. There is no timer,
because one cannot run while the app is closed. It records recipe ids and names, **never recipe
contents**; it is never synced and never reaches a backup. `analyseSyncLog(list, now)` is a pure
function turning entries into findings that each carry a **fix** (v39.44: `LOG_NOISE` — the translation harvest's stand-in
"On screen: ·" and Chrome's "ResizeObserver loop…" notice — stays in the log but is never a finding; the harvest logs
nothing (`logQuietForHarvest`), and the global error handler drops the ResizeObserver notice); `syncLogReportText()` is the
plain-text Copy payload; under its Browser line an **Account** line (v39.23, `syncLogAccountLine`: how it signs in, the role in the household, changes waiting yes/no, installed app or browser tab — never an address). Every `showServiceError` is logged ("On screen: …"; v40.36, `serviceErrorLogText`: its first line, then " — " and the line under it, which says why — "The photo was not changed. — The photo could not be downloaded from <host>…"; the advice after those two is not logged), every refused save says what it was writing (`_cloudSaveStep`) and the role, and each start logs "App opened — <version>, <installed app / browser tab>"; the Firebase console link in a refusal is for the app's owner only. **The errors finding says when (v40.39):** Tony sent a report whose "[BAD] 3 errors recorded" were the day before's, made by v40.35 and already reported. Each error line ends " — <when>, on <versions>" (`logWhen`: this device's clock with its offset, "1 Dec 2026, 15:53–15:54 (UTC+2)"; the version from the nearest "App opened — vX" at or before it, `logOpenings`/`logVersionAt`; none when the log does not reach back to one), and a last line "None since <APP_VERSION> was first opened here, <when>." when every error came before the running version's first opening. The title is unchanged: it is translated, and `logNudgeSignature` is made of titles. The detail stays `raw` (never a phrase). Self Test `log_errors_say_when`. Because it shares `localStorage` with the recipes, **a logging failure
must never break a save**: every path is wrapped, and on a quota error the log halves and then
deletes itself rather than letting the error reach the caller. **Log an outcome where the outcome
happens** — v35.4 logged a successful write inside `saveRecipeDoc` and the refusal one level up,
which every unit test passed and an end‑to‑end browser run caught immediately; both halves live in
`saveRecipeDoc` now (v35.5), and the caller keeps only `markRecipeConflicted`, which is UI state.

**The nudge (v35.6):** the log only helps if someone looks, so the app mentions it — rather than
uploading itself anywhere, which was the alternative and is worse (nothing it could send reaches a
person who is not already looking, and it would park recipe names and family identities on a third
party). `maybeNudgeAboutLog()` shows a dismissible card with **Copy report** / **Look** / ✕ about
4s after start. **Off by default and per device** (`tonys_log_nudge`), so the desk can have it and
the phone need not. It fires at most **once per session** and **never twice for the same problems**
(`logNudgeSignature` hashes the `bad` findings' titles, which carry counts — a fourth refusal is
news, the same three are not). Every path returns a **named reason**, so "stayed quiet correctly"
is distinguishable from "silently broken". **v40.48 — only this version's problems** (Tony: "each time I update to a
newer version, I get a notification that there are errors in the log. These are Old errors"): the findings are made from
the entries since the version now running was first opened on this device (`logVersionSince`: its first "App opened —
vX", kept in `tonys_log_version_since` once found, so it outlives the log's 7 days); with only older ones it returns
`only-before-this-version`. The log and its report still show every error, with when and on which version.

**Change notification:** one `onSnapshot` listener, on `shared/meta`, which every save
touches. The snapshot does **not** carry the recipes — with per‑recipe documents the only
honest way to apply an update is to re‑read, so `applyRemoteUpdate()` calls
`loadFromFirestore()`. Keep the subscribe/unsubscribe list shape even with a single listener:
it is what guarantees nothing is left dangling across a re‑sign‑in.

**A note on retiring a storage layout**, because this app got it right and it is worth
copying. Moving off the old single document took **four** releases, never fewer: v28.0 wrote
both layouts; v28.1 stopped writing the old one but still *read* it each load, so a device on
the previous version could not lose edits; the document was then deleted by hand in the
console once every device had moved; and only *then* did v32.2 delete the reading code. Do
not collapse those steps. The cost of the slow version is one wasted read per load; the cost
of the fast version is somebody's recipes.

**Photo display (`photoSrc`)**: stored photos are base64 data URLs (needed for backup/export/
sync), but rendering them inline makes every grid render build multi‑MB markup. `photoSrc(r)`
converts each photo to a **cached `blob:` URL** for display only (revoked when the photo changes;
`prunePhotoUrlCache()` releases URLs for deleted recipes). Exports/backup/sync must keep using the
original data URL — a `blob:` URL is dead outside the page.

**Cloud photo storage (critical — Firestore's 1 MiB/doc limit):** photos are base64 and must
NOT live inline in a recipe's document, or a single photo blows the 1 MiB limit and that recipe
can never be saved again. Instead `saveToFirestore` writes each recipe through
`slimRecipeForCloud` — the **one and only** cloud shape: `photo` blanked, `_ph:1` set when a
photo exists elsewhere, `originalPhoto` omitted entirely, `history` kept. Give this function a
single parameter. It briefly had a `keepHistory` flag so the old single document could get a
history‑free copy, and a second shape that silently drops a field is exactly the kind of thing
that is called by accident. Then `syncCloudPhotos` writes each recipe's display photo to
its **own** doc `shared/photo_<id>` = `{ photo:<base64>, updatedAt }` (only when changed; deletes
docs for removed/deleted photos). These per‑photo docs sit in the `shared` collection so the
existing `match /shared/{document=**}` rule already permits them — no rules change needed.
**"Only when changed" has to survive closing the app (v40.38).** Tony, 2 Dec 2026: "After logging in, the save takes a
very long time. Even if there were no updates since the last time. What are we saving? All recipes? Delta?" The recipes
were the delta (`_cloudRecipeStamp`, persisted since v29.2); the photos were not: `_cloudPhotoStamps`/`_cloudPhotoIds`
lived in memory and only a FULL read filled them, so after an opening that read one document (nothing changed) or only
what changed, the first save of the session — a ❤ — sent every photo again, one awaited write after another (12 of 12
measured; some 4 MB for a 60-recipe kitchen), and wrote this device's copy over a photo another device had changed.
Now `_cloudPhotoSums` (id → `photoSum(photo)` = length + `hashStr`, never the photo) is kept in `tonys_cloud_base` beside
`base` and `stamp` (`saveCloudBase`: after a save's photos, after a full read, after `pushLocalPhotosToCloud`); every
write/read of a photo goes through `notePhotoInCloud`, every removal through `forgetPhotoInCloud`; and
`photoStampsFromSums()` (from `loadCloudBase` and at the end of `hydratePhotosFromIDB`, and after a full read's merge)
marks a HELD recipe whose photo matches its digest as already in the cloud — held only, or the next save would delete
the photo documents of recipes it does not hold. A photo changed or removed while the app was closed still goes, and
one removed and put back goes again. Cleared with the base (`localCopyClear`, Reset this device), kept by the Self
Test snapshot. `syncCloudPhotos` logs `Sent N photo(s) to the cloud` (kb), so a 🪵 report shows a save that sent many.
Self Test `photos_not_resent_after_reopening`. **The status line (v40.38):** `setDriveStatus('syncing', text)` shows
`text` in the bar under the header — "Saving to cloud…" only for the save's own `'☁️ Saving...'`; sign-in says
`'☁️ Checking for changes…'` (I18N_EXTRA), offline says so. It read "Saving to cloud…" for anything in progress, which is
why a sign-in that only READ looked like a slow save. Self Tests `status_bar_says_what_happens`,
`help_knows_what_a_save_sends`.
**The daily full read keeps the photos this device already holds (v40.39).** Tony, 2 Dec 2026, on his iPhone's report (all
86 recipes read a day and a half after the last time): "Please do both" — the offer: "make the daily full read skip
photos the phone already has". The incremental read (v38.65) falls back to a full read when a day has passed since the
last one and something changed, and the full read read EVERY photo document (`readCloudPhotoDocs`, ~60 KB each). Now:
every photo write carries `syncedAt`, the server's time (`photoDocData(r)` in `syncCloudPhotos` and
`pushLocalPhotosToCloud`; the photos have their own collections, so the recipes' `syncedAt` query never sees them). A
full read hands `attachCloudPhotos` the photos held before it (`_localPhoto`) and the recipes' versions held then
(`basesBefore`); `heldPhotosPlan` asks for the photos written after the mark (`photos` and `secretPhotos`,
`where('syncedAt','>',…)`, `readChangedPhotoDocs`) and keeps each photo held here whose `photoSum` is the recorded
`_cloudPhotoSums` AND whose recipe document did not change (an app from before v40.39 writes no `syncedAt`, but its
photo change changes the recipe); any other photo is read by itself. Every photo is read, as before, when there is no
mark, the mark is a week old (`PHOTO_FULL_EVERY_MS` — catches an old app's photo rescue, which leaves the recipe
alone), the question is refused, the layout is the first one, or more than `PHOTO_ONE_BY_ONE_MAX` (20) are unknown.
The mark (`mkn_cloud_sync_photos_<hid>`: `{ at: newest syncedAt seen, fullAt: when every photo was last read }`) is
written by the caller only AFTER `saveCloudBase()` — a read cut short asks again, and a held photo that is not the one
the digest names is read again. Cleared with the device's copy (`localCopyClear`'s `mkn_cloud_sync_` prefix,
`forgetPhotoSyncMarks` in Reset this device). Logged: "Kept N photo(s) already on this device, read M from the cloud" /
"Read every photo from the cloud". Measured (12 recipes, a stand-in cloud kept across reloads; another device edited one
recipe and put a new photo on another without changing it): 18 reads / 123 KB, both changes arrived (every photo read:
28 reads / 710 KB). **The stored photo's stamp (`idbStamp`, v40.39)** includes a sample of the photo's own data
(`idbPhotoSample`: length, 40 characters from the middle, the last 40): it was the length and the recipe's version, so a
photo replaced by another of the same length, the recipe unchanged, was never written to IndexedDB — the next opening
showed the old one (found by the same measurement). Self Tests `full_read_keeps_held_photos`,
`stored_photo_replaced_same_length`.
**Why every photo was read, monthly, and the photos left without a recipe (v40.59).** Tony, 10 Dec 2026, on his
iPhone's report ("Please address the issues with the photo in the log"): two days of "Kept 89 photo(s) already on this
device, read 1", then the first opening of v40.58 said "Read every photo from the cloud {docs:96}" — no reason given,
and 96 photo documents for 95 recipes. Now `heldPhotosPlan(list, held, basesBefore, db, why)` tells `why.why`:
'first' (no mark), 'clock' (the mark is from the future), 'month' (+ `why.days`), 'many' (+ `why.n`), 'asked' (the
question refused); `attachCloudPhotos` adds 'error' when the plan throws, and logs "Read every photo from the cloud —
<photoFullReadWhy(why)>" with `{docs, why, noRecipe}` (the first layout: no reason, the bare line). The periodic check
`PHOTO_FULL_EVERY_MS` is 30 days (a week until v40.59): since v40.39 every photo written carries the server's time, and
an app opened from before then updates itself within seconds, so it is only the last safety net. The "recipe document
changed → read its photo by itself" rule stays (an old app's photo change). **Photos left without a recipe:** a full read
lists in `out.leftovers` the photo documents (ordinary or 🔒, `{id, secret}`) whose id is not in the list read. The
sweeps (`syncCloudPhotos`' gone ids, `sweepOrphanPhotos`) only know the photos this device itself recorded
(`_cloudPhotoIds`), so one whose recipe was deleted elsewhere was read on every full read and never removed.
`photoLeftoversCheck(left, db)` (at most `PHOTO_LEFTOVER_MAX` 10) reads `recipes/<id>` and `secretRecipes/<id>`: only
when neither exists is the photo a leftover (a refused or failed read is not proof — left alone; a leftover test
recipe's photo, whose recipe document is still there, is not one). The owner or an admin (`hhMayDelete`) deletes it
where it is (`photos` or `secretPhotos`) and logs "Removed N photo(s) left in the cloud without their recipe"; anyone
else logs "N photo(s) are in the cloud without their recipe — only the household's owner or an admin can remove them".
The full read starts it after `setPhotoSyncMark`, not awaited (`window._photoLeftoversRun`), and not while a Self Test
runs (`_selfTestRunning`: its made-up clouds would be looked at after the real one was put back). Help's "WHAT OPENING
THE APP READS" says so. Self Test `full_read_keeps_held_photos` (10 knock-outs, each caught).
`loadFromFirestore`/`applyRemoteUpdate` re‑attach photos via `attachCloudPhotos` (fetch
`shared/photo_<id>` for `_ph` recipes — reads also accept the pre‑5.8 spelling `hp`, writes never
emit it; legacy inline photos are kept and migrated on next save).
**That name has ONE builder, `photoDocId(id)` (v33.8),** exactly as recipes have `recipeDocId`.
It was spelled `'photo_' + id` by hand in ten places, and v33.6 added an eleventh copy as the
range‑query bound. `PHOTO_DOC_LO`/`PHOTO_DOC_HI` are **derived** from the builder — the upper
bound is the prefix with its last character stepped up by one — so a rename moves the range with
it. That coupling is otherwise invisible and unforgiving: a writer whose prefix drifted from the
bounds would produce documents the bulk read cannot see, and the read would still report
`complete: true` and clear `_ph` — permanent photo loss, no error anywhere. Pin the wire format
(`photo_7`) with a **literal** in the test; asserting it through `photoDocId` would follow a
rename instead of catching one, and a rename does not migrate the existing documents, it orphans
them.
**Fetch them in ONE query, not one per recipe (v33.6).** `readCloudPhotoDocs` runs a
`documentId()` range query over `['photo_', 'photo` ')` — the same trick the recipe documents
use — and returns `{ byId, complete }`. The first version awaited a separate
`doc('photo_'+id).get()` per recipe inside a `for` loop: at 44 recipes of ~60 KB apiece that
is 44 consecutive round trips, which stopped finishing inside the sign-in watchdog, and Tony
signed in to a stuck "☁️ Syncing…" with 9 of his 44 photos attached. `complete` is the half
that matters for safety: when the query *failed* we do not know what the cloud holds, so
nothing clears `_ph`, and the code falls back to per-document reads rather than concluding
"no photos". A read helper that answers failure with an empty collection hands every
destructive branch downstream a confident, wrong "empty".
Photos remain inline in memory + localStorage, so rendering/backup/export are unchanged.
**`originalPhoto` (the scan as kept until v41.80, potentially many MB) is never in a recipe's document**;
it is captured before a cloud load and re‑attached afterward so a load doesn't drop it, and moves over as below.

**📸 The picture a recipe was read from (v41.80; "THE PICTURE A RECIPE WAS READ FROM" in index.html).** The recipe, or the
part of a collection, carries only a name (`scan`), which goes wherever the recipe goes: `recipeToPart`, `selectionAsParts`
(a scanned page of several recipes is the source of each), `recipeFromPart`, `collapseCollectionIfThin`, version history;
never in `giftPayload` or `rlRehome` (another kitchen). The picture lies still: on the device in `tonys_kv`, `scan:<name>`,
as it was taken; in the cloud `households/{hid}/scans/{name}` = `{d, at}`, a JPEG of at most 600,000 characters
(`scanShrink`: 1800 px downwards). Rules: read by members only (no linked kitchen), written and deleted by editors, shape checked.
`mkn_scan_q` is what this device still has to do: 1 = send, a negative time = not wanted since then; `scanFlush` (after each read and save,
`scanSoon`) sends, and deletes one an hour old that no recipe, part or earlier version names. `scanGet` reads the device's, else the cloud's
once. `scansTake` moves old `originalPhoto`s over (the old copy goes once the new one is stored). `scansSeen`/`scansCarry`: after a cloud
read, a scan only this device holds follows its recipe (by `uid`) into a collection made on another device. Backups carry `scans`.
The heading over the picture is "Original scan" (capitals by style, so that it is translated: v41.81); 🗑️ Remove Original asks first and
says that the recipe stays and the picture goes for everyone in the kitchen.
`idbClearAll` clears them with the photos. Until v41.80 the scan was kept under the recipe's number on the scanning device alone, and gathering
the recipe into a collection lost it.
Save errors are classified honestly (`handleFirestoreSaveError`/`isSizeError`): size vs.
`permission-denied` vs. quota vs. genuine `unavailable`/offline — only real network errors get the
auto‑retry; oversized photos are named and skipped while the rest sync.

**Photo‑loss safety net (`loadFromFirestore`/`applyRemoteUpdate`):** a normal cloud load fully
replaces the in‑memory `recipes` array, so if a photo never made it to the cloud (e.g. an old save
failed before this fix existed, or another device hasn't synced yet), a plain load would silently
erase it locally too. Both functions snapshot local photos (`id → {photo, updatedAt}`) *before*
overwriting `recipes`; afterward, any incoming recipe with no photo whose local `updatedAt` is
**not older** than the incoming one gets its local photo restored (and the recovery is pushed back
to Firestore so other devices pick it up). Only a cloud copy that is **strictly newer** and
genuinely has no photo is treated as an intentional deletion and left alone. A toast reports how
many photos were recovered.

**Local photo storage (IndexedDB — same reasoning as the cloud, for `localStorage`'s ~5 MB cap):**
`localStorage` stores strings as UTF‑16, so inline base64 photos overflow it fast and saves then
fail silently. Photos are therefore kept in **IndexedDB** (`db tonys_recipes_db`, store `photos`,
keyed by recipe id, `{ id, photo, originalPhoto }`), while `localStorage` holds only photo‑free
recipe text (`saveLocal` → `stripPhotosLocal`, setting `_ph`/`_po` flags). `savePhotosToIDB`
writes only changed photos and prunes deleted ones; `loadLocal` renders text immediately and
`hydratePhotosFromIDB` re‑attaches photos asynchronously, then re‑renders. Photos stay inline in
the in‑memory `recipes` array (so rendering/backup/export are unchanged). Legacy inline‑in‑
**Thumbnails (5.3):** each recipe also gets a ~320 px JPEG thumbnail, generated once by
`makeThumbBlob()` and stored in the same IDB row as a real **Blob** (5.2) — no base64 in that
path at all. The grid renders `thumbSrc(r)`, which returns the thumbnail's object URL, falls back
to the full photo until one exists, and re-renders once (debounced) when a batch lands. Changing
a photo drops the old thumbnail; deleting a recipe revokes its object URL. Measured on a
photo-like 1600×1200 image: 252 KB → 10.8 KB, and a 12-tile re-render 288 ms → 1 ms.
**Full photos deliberately remain base64** in memory and in IDB, because export, backup, cloud
sync, email and print all consume data URLs.

`localStorage` photos are detected on load and migrated to IndexedDB on the next save. If
IndexedDB is unavailable (e.g. private mode) it falls back to the old inline‑in‑`localStorage`
behaviour. The `_ph`/`_po` flags also guard the cloud path so a not‑yet‑hydrated recipe never
wipes its cloud photo.

---

## 5a. Photo storage, and the flag that makes it recoverable

Photos are the app's largest data and its most fragile path. Three stores are involved:

| Where | What | Why |
|---|---|---|
| `localStorage` | recipes **without** photos, each carrying `_ph` / `_po` | photo-free text is tiny and never hits quota |
| IndexedDB (`tonys_recipes_db`, store `photos`) | `{id, photo, originalPhoto, thumb}` | the device's copy; `thumb` is a Blob, the rest data URLs |
| Firestore `shared/photo_<id>` | `{photo, updatedAt}` | the copy every device can reach |

**`_ph` / `_po` are the ONLY record that a photo exists somewhere else.** Clear one when the photo
did not actually arrive and that photo is lost on that device *permanently* — `attachCloudPhotos`
will skip the recipe forever, and no reload, restart or re-sync recovers it. This is not
hypothetical: Chrome evicts IndexedDB under storage pressure (localStorage, being tiny, survives),
and every photo vanished on one Android phone while two other devices were fine.

Rules that follow from that:

- **THE CLOUD WINS ON EVERY LOAD, so a local photo fix that does not reach it does not last
  (v34.6).** `loadFromFirestore` replaces `recipes` with the cloud copies and `attachCloudPhotos`
  fills them from the photo documents; the `_localPhoto` safety net only fires when the cloud
  supplies **nothing**. A wrong cloud photo therefore beats a right local one, silently, on every
  device, for ever. `runPhotoRescue` used to fix memory, call `saveData()` — whose cloud write is
  **debounced and fire-and-forget** — and immediately report "✅ Restored N photos". When that
  write did not land, the cloud handed the bad copies straight back and the user fixed the same
  photos again days later, twice. The rescue now **awaits** `pushLocalPhotosToCloud` and reports
  what actually reached the cloud, including "not signed in, so these will come back".
  `healCloudPhotos` (⚙️ → "Send my photos to the cloud") repairs a cloud that has already gone
  wrong, and Sync Health reports **"photos differing from the cloud"**, which says *not checked
  yet* until it has genuinely been compared. `pushLocalPhotosToCloud` deliberately **ignores**
  `_cloudPhotoStamps`: the only-if-changed optimisation is right for ordinary saves and exactly
  wrong when the point is to overwrite what the cloud believes.
- Clear the flag **only** when the photo actually arrived, or when the cloud states there is
  genuinely no photo document. A **failed read is neither** — keep the flag and try again.
- **`idbGetAll` must REJECT on a failed read, never resolve `[]` (v34.3).** It used to resolve an
  empty array, which made `recipesWithNoPhoto`'s "IndexedDB unreadable — refusing to guess" branch
  **dead code**: that branch can only run on a rejection, and nothing ever rejected. With the store
  unreadable, its most authoritative check silently became inert, every recipe whose photo lives
  only there read as photoless, and the auto-fetch overwrote it — which is how Tony lost his photos
  a *second* time, a week after the first fix. `hydratePhotosFromIDB` swallows the rejection and
  changes nothing, keeping every `_ph`/`_po`, and must not inflate `_idbPhotosMissing` either: a
  transient read failure reported as missing photos is an alarm about loss that has not happened.
- Clearing on a failed read also arms the delete branch in `syncCloudPhotos`, which would remove
  the photo for *every* device.
- `repairMissingPhotos()` rescues a device whose flags were already cleared by an older build —
  the only route back for one that has gone wrong. Bound it (60 reads per run) and remember which
  recipes are genuinely photoless in `tonys_photo_probed`, because photoless recipes are normal
  (there is a "No photo" filter for them) and re-probing every load would cost reads forever.
  **All four of its properties need tests** (`photo_repair_bounds`, added v34.0 after every one of
  them survived a mutation — it had no test at all, despite being the last line of defence):
  the 60-read bound, skipping any recipe that already has `photo`/`_ph`/`hp`, remembering a
  *genuine* absence, and — the one that matters — **never** recording a **failed** read as an
  absence. That last mistake makes a network blip permanent: the recipe is marked probed and
  never asked about again.
- Blob URL hygiene: `photoSrc` keys its cache on a content signature and revokes the previous URL
  when a photo changes; `prunePhotoUrlCache` releases URLs for deleted recipes;
  `savePhotosToIDB` calls `releaseThumb` when a photo changes so the grid cannot show a stale
  thumbnail.
- **Full photos stay base64.** Export, backup, cloud sync, email and print all consume data URLs.
  Only thumbnails are Blobs.

---

## 6. Firebase auth & sync behaviour (subtle — match carefully)

- Firebase **compat** SDK v12.19.0 (v36.74) — since v38.29 a copy served by the app itself
  (`vendor/firebase-12.19.0/firebase-{app,auth,firestore}-compat.js`, from the npm package; the e2e
  test reads the version from that path) — app + auth + firestore. Google Identity Services
  (`accounts.google.com/gsi/client`) is loaded only by `getGmailToken()`, via `loadScriptOnce()`. Init on `DOMContentLoaded` with a
  retry loop (up to 30×500ms) in case the SDK is slow/offline; a `loadFirebaseDynamically()`
  path re‑loads it on demand at sign‑in.
- Auth persistence = `LOCAL`; Firestore `enablePersistence({synchronizeTabs:true})`.
- Provider = Google, **with Gmail send scope** (`https://www.googleapis.com/auth/gmail.send`) so
  the app can send recipe emails via the Gmail API.
- `onAuthStateChanged`: on auto‑login (not a fresh click) show an "auto‑login" notice and wait
  ~3s before syncing (gives the user a chance to cancel); on explicit sign‑in, sync immediately.
  Then `loadFromFirestore()`, render, and set drive status to `☁️ Shared · <name/email>`.
- **That sign‑in work lives in a named function, `signInCloudSync()`, not inline in the auth
  handler** — so a test can *call* it. It was inline, and the only way to check the watchdog
  below was still wired was to grep the page source; because the tests live in the same inline
  script, the assertion matched **its own text** and passed with the wiring deleted (v33.6,
  found by mutation testing). Wiring is behaviour: exercise it.
- **Every cloud await on that path is wrapped in `withSyncWatchdog(promise, phase)`**
  (`SYNC_WATCHDOG_MS = 90000`). A Firestore call that never settles used to leave the pill
  saying "☁️ Syncing…" for ever — the UI asserting something nothing had verified. The
  watchdog rejects with `_syncTimeout` / `_syncPhase` set so the caller reports `SYNC_TIMEOUT`
  honestly and names the phase. It passes a normal resolve or reject straight through
  unchanged — a real error must never be relabelled a timeout. **Be honest about the trade:
  this converts "slow but would finish" into "gives up at 90s", and is only justified when the
  slowness has a cause you have actually found and fixed** (here, the per‑recipe photo read).
- **`loadFromFirestore()`**: one‑time `get()`, then an `onSnapshot` listener on the index that **skips its
  first snapshot only when that carries the index's time just read** (v41.21), ignores `hasPendingWrites` and its own writes
  settling (by their time), but **never passes over an answer because it is `fromCache`** (v41.30: a change received during the
  load waits in the browser's store, is told once from there, and the server then says nothing more), and for a
  genuine remote change shows a "refresh" banner (`#refreshBanner`, `window._pendingRemoteData`,
  auto‑hide 30s). `applyRemoteUpdate()` applies it. On `permission-denied` it unsubscribes.
  Because that banner is transient and easy to miss (phone locked/backgrounded when the change
  lands), a **`visibilitychange` listener re‑runs `loadFromFirestore()` whenever the app returns
  to the foreground** while signed in (throttled to once per 20s via `_lastVisibleRefresh`) — this
  reuses the same merge + photo‑recovery logic as a normal load, so returning to the app always
  catches up with the cloud even if the banner was never seen or tapped.
- **Offline‑merge:** if `tonys_offline_queue==='1'`, merge local into remote by keeping the
  higher `updatedAt` per id and unshifting local‑only recipes, then push merged back.
- **`mergeRecipeLists` has four separately-testable properties, and only two were covered until
  v34.0** (`sync_merge_precedence`). It starts from the **cloud** list and unions the local one,
  so a local-only recipe survives a load and a partial read can never look like a mass deletion —
  that is why nothing was actually lost when Tony feared it had been. On a shared id it keeps the
  **newer** `updatedAt` **in both directions**: always-prefer-local silently reverts an edit made
  on another device, always-prefer-cloud discards what was just typed here, and neither says a
  word — the recipe is simply wrong afterwards. Undated data must not read as newest. And when a
  collision forces a renumber (two *different* recipes sharing an id — identity is decided by
  `uid`, so a fixture without uids exercises the wrong branch entirely), the moved recipe must
  **lose `_ph`/`_po`**: those say "a photo for this id lives elsewhere", which after renumbering
  is a claim about a different recipe's photo, and would arm the delete branch against it.
- **`saveData()`** = `saveLocal()` + debounced (1.5s) `saveToFirestore()` when signed in &
  online; when offline it sets the offline queue and retries every 30s. Quota errors surface a
  detailed `showServiceError(...)` modal.

---

## 7. UI structure (top to bottom)

**Header** (`.header`, sticky, brown): SVG logo + "Tony's *Recipes* Collection" + version
badge; right side: sync‑status pill with Sign in/out, a `?` help button, and a ⚙️ **Settings**
dropdown (Family Access, Gmail Setup, Self Test, 🪵 Logging & debugging, Payments, Deployments, plus the photo tools —
Send photos to the cloud, Photo rescue, Undo auto-fetch, Clean up orphaned photos). Second header row: **search input**
(filters live via `renderGrid()`), plus three dropdown button‑groups:
- **··· More** (v39.30: its five headings ARE the menu — Tony: "the titles … to become the only menu items under More.
  Clicking any of them will open a sub menu … in the same menu, expanding downwards, pushing the next title down") →
  💡 *Ideas* (Explore meal ideas, Suggest recipes, What can I make), 🧰 *Tools* (Measurement converter), 🏡 *Kitchens and
  people* (Connect with another household, Chat with family members, Chats with linked kitchens, Recipes sent to me,
  Recipes I sent, Share this app), 📱 *WhatsApp* (Ask my WhatsApp groups, Recipes hiding in my chats), 🧹 *Tidy up*
  (Auto‑tag diet types, Auto‑fetch missing photos). Each `.more-sec` is a `.set-group` (`.set-head` button + `.set-body`)
  styled and toggled as ⚙️'s: `dropGroupToggle(menuId, button, id)` behind `settingsGroup` and `moreGroup` — one open at
  a time, a second tap closes, the menu placed again for its new height. `moreSectionsRefresh()` (called by `toggleDrop`
  as ··· More opens) closes them all and hides a heading whose items are all hidden (`settingsItemShown` up to its body).
- **📁 Files & backup** (v39.26; was "⇅ Imp/Exp", which repeated three of + Add Recipe's items) → From File
  `.docx/.xlsx/.pdf/.html`, Drop File Here | All to Word | Backup — Save, Backup — Restore. Its label is one `<span>` (in
  the flex button, loose words lose their spaces) holding `.lbl-long` "Files & backup" and `.lbl-short` "Files", which
  replaces it below 375 px so + Add Recipe stays on the row at 320 px. Backup — Save and Restore are on every device
  (v39.28: a rule older than the project's history hid them on phones — "I do not see an option to save a backup",
  Tony). Drop File Here is `.drop-computer-only`: hidden under `(hover: none) and (pointer: coarse)` — a file cannot be
  dragged into a phone's browser (v39.27).
- **+ Add Recipe** → Fill in manually, Paste free‑hand text, Import from URL, Scan (camera); then, set apart by a line,
  🎬 How to add a recipe (v39.91: the clip, in the in-app player).

A thin save‑status bar with a **Reset** (clear all data) link sits under the header.

**Filters** (`#filterBar`, sticky under header) — desktop shows **three "frames"**:
1. All · ❤ Favourites · 🕐 Recent (only if there is view history) · Clips
2. Meal categories with icons (Breakfast🌅 Lunch☀️ Dinner🌙 Snack🍿 Dessert🍰 Soup🍜)
3. Diets (Keto⚡ Carnivore🥩 Vegetarian🥦 Vegan🌱 Omnivore🍽️). Selecting Omnivore clears the
   others; selecting any specific diet clears Omnivore.

A separate **mobile filter bar** (`#mobileFilterBar`) collapses categories/diets into ▾ dropdown
panels (`toggleMobilePanel`, `mobileCatChange`, etc.) shown only on narrow screens.

**Sort (v39.41):** the list starts newest first every time the app opens (`SORT_DEFAULT = 'added'`, highest id
first); ⇅ Sort changes it for the visit (Recently added, Recently viewed, A–Z, Prep time, Difficulty, Most cooked,
📋 Saved order — the array's own order), not remembered. The button's word for each (`SORT_LABELS`, put on it by
`sortPaint`, also at load: "🆕 Newest") is in I18N_EXTRA so it is translated.
**Recent: (v39.80; Tony: "In the list of recipes, I would like to see in the top row the recent recipes accessed. The
rest should be sorted normally. Give it a small "Recent:" title too … and a square around the recipes in that row.")**
The first thing in `#recipeGrid` is `.recent-row` (role group, labelled by its `.recent-title` "Recent:", which goes
through `i18nPhrase` and is in I18N_EXTRA; `data-ids` = the ids shown): the recipes of `recent_views` that exist, in
that order, as many as one row holds — `recentRowCols(g)`: the count of laid-out tracks in the grid's computed
`grid-template-columns` (px values only), else `getMobileCols()` under 700 px, else ⌊(width+16)/236⌋; 3 in the List
view. In the grid the box spans all columns (`grid-column: 1 / -1`) and is a grid of its own with
`repeat(cols, minmax(0,1fr))` and the parent's gap; in the list it is a flex column. Border 1.5 px
`--recent-border`, radius 14, background `--recent-bg`, title 12 px bold `--recent-title` (light #FFF4EC / #DE9A74 /
#A63A0C; dark #2A1D15 / #8C4E2E / #FF9A6E). The rest of the list follows in the ⇅ order without those recipes. No
row (`recentRowWanted(q)` false) while there is a search query, any filter (❤, Clips, Collections, No photo, 🕐 Recent,
One item away, a meal type, a diet), the own kitchen unticked, or `sortMode === 'recent'`. `recentRowRefresh()` (on
closing the recipe view, and 250 ms after a resize) redraws the grid only when the ids the row would hold differ from
its `data-ids`. (v39.83) `openView` drops ids of recipes no longer in `recipes` as it records one; a Self Test run
keeps `recent_views` aside (`selfTestRecentKeep` in `_selfTestPark`, `selfTestRecentPutBack` in `_selfTestUnpark`). Each card is built by one function (`cardHtml` / `itemHtml` in `renderGrid`) for the box and the
rest.
**(v39.89) The same list on every device** (Tony: "display the same recipes on mobile and PC", and "the number of
recipes shown is not a set count, but rather the number of recipes which can be displayed in a single row"). The row is
drawn as above (as many as one row holds); only the list behind it is shared. Each device keeps `recent_views` (now
twelve, `RECENT_KEEP`, for wide screens) and `recent_views_at` ({id: ms}, `recentNoteOpened(id)` in `openView`; entries
from before have no time: `RECENT_KEEP - index`, older than any timed one). The person's own record
is `users/<uid>/prefs/recent` = `{ <hid>: { list: [{ id, at }], at } }` (firestore.rules: `prefs/recent` allowed beside
legal/offers/ui — theirs alone; deleted with the account). `recentCloudStart()` (2.5 s after the household opens,
not during a Self Test run) listens to it: `recentCloudTake(entry)` merges by time (`recentMerge`: per id the newest
`at`, newest first, eight), stores, and `recentRowRefresh()`; it asks for a write when this device knows of openings
the cloud does not. `openView` → `recentCloudSoon()` (1.5 s, once) → `recentCloudPush()`: `set({ <hid>: … }, { merge:
true })`, nothing written when unchanged (`_recentCloud.sent`) — two devices do not echo each other. `signOutNow` →
`recentCloudStop()`. A refused read or write before the rules are published goes to `hhRulesBehind`. Privacy
Statement **1.17** (all 11 pages, re-keyed): "the recipes you opened last (only you see them, on all your devices)" in
Your content; What leaves this device, Firebase: "And which recipes you opened last, so “Recent:” is the same on all
your devices — for you alone." A Self Test run also keeps `recent_views_at` (`_selfTestRecentAt`).
**(v40.20) A collection tapped in "Recent:" opens at the recipe in it you were at** (Tony: "When clicking a collection
in Recent, and it's been less than 12 hours sinse it was last opened, it should jump to the last accessed recipe in the
collection."). The cards of the list open through `openCard(event, id)`: a card inside `.recent-row`, or any card while
🕐 Recent is on (`showRecentOnly`), goes to `recentResumeOpen(id)` — `recentResumePart(id)` read BEFORE `openView` (which
makes "last opened" now), then `openView`, then `viewGoToPart(pi)`; every other card calls `openView` as before.
`recentResumePart`: −1 unless the recipe is a collection of two or more, it has a record `{ id, p: the part's uid, at }`
in `recent_parts` (localStorage, an array), `Date.now() − max(record.at, recent_views_at[id]) < RECENT_RESUME_MS` (12 h)
and a part of it still has that uid (taken out since: −1). `viewGoToPart(pi)`: `scrollIntoView({ block: 'start' })` on
`.collection-part[data-coll-part=pi]` (its 72 px scroll-margin, as 📑 Contents' lines), `focusQuietly` it, and once more
120 ms later unless a wheel / touchstart / pointerdown / keydown reached the window meanwhile (a translated page puts its
words in place a frame later). WHICH PART: while a collection is in the window, `recentPartBind()` (once, from
`openView`) listens on `#viewModal`: a scroll settles 300 ms → `recentPartSettle` → `viewPartInSight()` = the last
`.collection-part` whose top is above the reading line (the window's visible top + min(160 px, a third of its visible
height)) and that has not been scrolled past (bottom ≥ top + 24), else −1 — written (`recentPartSet` →
`recentPartNote`) only when it differs from the one at the last settle (`_recentPart.sight`), so a click inside a part
(capture listener: a tick, the line marker, a timer, its buttons — `_recentPart.cur`) stands until a scroll brings
another part to the reading line. `recentPartLeave()` — in `closeM('viewOverlay')` before the window is hidden, at the
start of `openView` (another recipe in its place), on `visibilitychange` → hidden and `pagehide` — reads the reading line
once more and writes the part in front with the time. `recentPartNote(id, uid)`: replaces the collection's record, at =
now (or the record's at + 1 when that is ahead by under 10 minutes — another device's clock), kept only for ids among
the recipes opened last (`recentPartsMerge(…, list)`: per id the newest at), then `recentCloudSoon()` (not during a Self
Test run). In the cloud: `<hid>.parts = [{ id, p, at }]` beside `list` in `users/<uid>/prefs/recent` — an array, so a
write replaces it whole; a device on an older version writes `list` and `at` with merge and leaves `parts` alone.
`recentCloudTake` merges the cloud's parts in (and asks for a write when this device knows newer ones);
`recentCloudPush` writes `parts` and compares them in its signature (`recentPartsSig`). `renumberCollidedRecipe` moves
a record to the new number. A Self Test run keeps `recent_parts` aside (`recentPartsWas` in `_selfTestPark` /
`_selfTestUnpark`). The Privacy Statement's "the recipes you opened last" covers it (a part is a recipe). **And every
recipe opens at its top now**: `openView` sets `#viewModal.scrollTop = 0` after `drawView` — Chrome shows a window
again at the scroll it had when hidden, so a recipe opened after one read halfway down came up halfway down.
**(v40.21) 💬 Share on WhatsApp sends the recipe's own page; 🖼️ Send as a picture** (Tony: "When sending a recipe via
WhatsApp, it is sent as text. However, I would like to be able to send it fuller and richer, like the web page …";
of the two ways, "Option 2 seems safer"; "6 months should suffice"; "also send the sales pitch line and link. (While in
Beta, the link should open an invitation request)"; "Family too"; "Add the picture of the recipe card too").
THE PAGE: `<site>/r/<id>` — `functions/r/[[path]].js` (a Cloudflare Pages function; Pages reads `functions/` from the
repository, so `tools/build.js` leaves `functions/` and `share/` out of the copy) hands every `/r/…` request to
`handleShare` in `share/recipe-page.mjs`. It reads `share-page.json` from the copy itself (`env.ASSETS`; written by
`tools/build.js` only when the copy's `recipePages` is true — the test and community copies in `tools/environments.json`;
the family copy on GitHub Pages has `recipePages: false` and its people live in the community copy since move day),
then `recipeGifts/<id>` from Firestore's REST API WITHOUT a sign-in (the rules let anyone holding the long id read it
until `expireAt`; 403 = expired → 410 page, 404 = never sent or taken back → 404 page, other → 503 "try again"). It
draws the page on the server — WhatsApp's preview runs no script, so a link to the app shows no photo — with
`og:title` (emoji + name), `og:description` (the sender's note and kitchen, or "A recipe from <kitchen>", prep,
ingredient count when more than one, servings), `og:image` = `/r/<id>/card` (or the copy's `icons/icon-512.png`),
`twitter:card`, `robots noindex,nofollow` (+ `X-Robots-Tag`), a CSP with no script at all, `Cache-Control` 5 minutes.
The body is "Save as a web page" grown up: photo (`/r/<id>/photo`), name, category · difficulty · prep · serves, "Sent
by <kitchen>" and the note, Ingredients (sub-headings, indented lines, **bold**), Method (numbering carried across
headings), a collection's contents and parts with ↑ Contents, Notes, Source as a link, and a box: "Keep it for good in
My Kitchen Notes — …", 📥 Save to my recipes (→ `<site>?recipe=<id>`, the app's own gift flow: signed in, save;
signed out, 📥 Save this recipe or the closed beta's ✉️ Ask for an invitation: v41.84; the link carries `&keep=1`), "This link keeps until <date>", What is My Kitchen Notes?.
The page's own words in 12 languages (WORDS, the app's own terms: he מרכיבים / אופן ההכנה, plural address); the
language is `?l=` (the sender's) else the browser's `Accept-Language` else English; the page's chrome follows that
language's direction while the recipe follows its own (`recipeDir`: Hebrew/Arabic letters against Latin/Cyrillic).
`/card` serves `recipeGiftPhotos/<id>.thumb` (else the photo), `/photo` the photo; a data: address is decoded to bytes
(1 hour cache), a web address is a 302 to it, anything else 404. The service worker leaves `/r/` alone (it is neither
the app document nor a pre-cached file). Tested by `tests/share-page.test.mjs` (58 checks, in CI) and once in
Cloudflare's own runtime (`wrangler pages dev dist` with a stand-in database).
THE LINK: links keep **6 months** (`GIFT_LINK_DAYS` 183; `giftKeepsMs(via)`: 'app' 28 days, any link 183); the rules'
`giftExpiryOk(e, via)` allows 29 / 184 days. `giftSend` adds `thumb` (`giftThumbOf`: the photo made ≤ 600 px, ≤ 190 KB,
through `cardLoadImage`, which gives up on a picture that does not load — `resizeImageForVision` never does) to the
photo document (rules: optional string ≤ 200 000), and on `permission-denied` (a database whose rules are older) sends
it again as before: 4 weeks, no thumb. It returns `page: giftShareUrl(id)` — `<site>r/<id>` (+ `?l=<language>` when
not English) where `APP_CONFIG.recipePages`, else `giftUrl(id)`. Every message that carries a link (📨 Send to another
kitchen by WhatsApp / another app / copy, 📤 Recipes I sent's Copy the link(s) and Send again) uses `giftShareUrl`;
e-mails keep `giftUrl` with `#for=<address>`. THE WHATSAPP BUTTON: `doWhatsApp(id)` → `recipeShareText(r, id,
'whatsapp')`: signed in, in a household (`giftCanSend`) → a 🔒 secret recipe asks first → `giftForShare` (the same
recipe within 7 days, unchanged since, more than 150 days left and still on the server → the same link;
`mkn_gift_reuse<hid>`) → "<emoji> <name>\n<page>\n\n<appPitchLine(true)>"; signed out or the link refused → `rText(r)` +
`appPitchLine(false)` and a toast. `appPitchLine`: "📲 Download My Kitchen Notes and keep the recipe for good — this
link lasts 6 months. Ask for an invitation: <home>?invite-me" while `hhFoundingOpen()` is false (newcomers by invitation
only; unknown counts as closed; the home is `APP_CONFIG.movedTo` or the site), else "…6 months: <home>"; without a link
"📲 Download My Kitchen Notes and keep your recipes in one place…". During a Self Test run it never reads the copy's
setting (`_pitchOpenForTest`). `waOpen(url)`: `window.open`, and when the browser refused it (the tap ran out while the
link was made) "Ready to send — 💬 Open WhatsApp" for one more tap. The button says "Making the link…" meanwhile.
…/?invite-me: `captureInviteMe` keeps it for the visit (sessionStorage `mkn_invite_me`) and takes it out of the address;
`inviteMeMaybe` (1.7 s after start) waits for the sign-in to settle — signed in: "You already have My Kitchen Notes 🙂";
signed out: after any recipe window, `giftAskInvitation()` (no recipe: "Thank you! The app’s owner will write to …").
THE PICTURE: 📤 Share → 🖼️ Send as a picture (`#sharePicBtn`, `shareAsPicture`): `recipeCardPages(r, o)` draws pages
1080 px wide, each at most 1920 (`CARD_MAXH`; WhatsApp shrinks taller ones unreadably), in the app's fonts
(`'Playfair Display','Frank Ruhl Libre'` for titles, `'DM Sans','Heebo'` for text; `document.fonts.load` first): a
brown band "My Kitchen Notes" with "n / m", the photo (560 px, cover) or the emoji, the name, category · difficulty ·
prep · Servings (each bit isolated with U+2068/U+2069 so a Hebrew "3 שעות" stays whole), Ingredients (amount on the far
side, an amount wider than 42 % on its own line), Method (numbered circles; a step taller than 800 px goes line by line),
Notes, Source, a footer "<kitchen> · My Kitchen Notes"; right to left for a Hebrew/Arabic recipe (`recipeIsRTL`).
Blocks never split except those lines; a heading stays with the next block; later pages start with the name, small.
`cardWrap` breaks by words and a word wider than the line by characters (Japanese, Chinese). `recipeCardFiles` →
JPEG files "<name>.jpg" or "<name> 1.jpg"…. A phone (`shareMenuHere` and `canShare({files})`): the share menu with the
pictures and the caption (name, page link where one can be made, the line for the app); refused for want of a tap →
"📤 Open the share menu"; any other failure → saved. A computer: saved (`downloadBlob`). Self Tests
`share_whatsapp_link` and `recipe_card_picture`; `sent_recipes` checks 6 months for a link and the line. Privacy
Statement **1.21** (all 11 pages, re-keyed): Recipes you send (the smaller copy of the photo; seen as a web page), Whoever
you send a recipe to (the page anyone with the link can read, which WhatsApp reads for its preview; search engines asked
not to list it), and how long (4 weeks through the App, 6 months as a link).
**(v40.21) 🌐 Save as a web page in a recipe's own direction** (Tony: "When creating the web page, the Hebrew is a bit
messed up. The amounts are on the right, the step numbers are overwritten bu the text"): `buildRecipePage` writes
`<html lang dir>` from `recipePageDir(r)` (Hebrew/Arabic letters in the name, 12 ingredients and 6 steps against
Latin/Cyrillic) — never `<body dir="auto">`, which took whatever text came first; ingredients `pageIngredientsHtml`
(`ul.ing`, a flex row: the name `<span dir="auto">` at the start, the amount `<b dir="auto">` at the far side); steps
`pageStepHtml(n, html)` in `ol.steps` (no list markers: a terracotta badge `.n` and the text `.t dir="auto"` beside it,
numbered across a collection's part); the line under the name each bit in `<bdi>`, category, difficulty and "Servings"
through `i18nPhrase`; headings and Contents translated. `bidiFrac(s)` wraps a number with a vulgar fraction
(`\d+([.,]\d+)?\s?[¼-¾⅐-⅞]`) in LRI…PDI — beside Hebrew "1½" otherwise shows "½1"; used by the page, the card (every
`fillText` of `recipeCardPages`, whose direction is `recipePageDir` too) and `share/recipe-page.mjs` (its own copy).
The `/r/` page draws its steps the same way and reads category/difficulty from `i18n/<lang>.json` through
`env.ASSETS` (cached per language). Self Test `feat_share_page` lays both a 12-step Hebrew page and an English one out
in a 390 px frame and measures them; `recipe_card_picture` finds the step circles at the right (Hebrew) or left.
**(v40.22) After Tony's test of v40.21.** The invitation link `…/?invite-me` asks first (`inviteMeMaybe`: "New kitchens
join by invitation", ✉️ Ask for an invitation / I already have it — WhatsApp opens links in its own browser, where
nobody is signed in); `window._inviteMeVisit` (set by `captureInviteMe`) keeps the first-visit welcome away from such a
visit (`setupWizMaybeNow`, unless `?setup=1`); the thank-you ends "That’s all — there is nothing more to do here." (v40.34; was "You can close this page now.") `waOpen(url)` on a phone
(`waIsPhone`) opens the WhatsApp app itself (`waAppUrl`: `https://wa.me/?` → `whatsapp://send?`; one more tap first
when `navigator.userActivation` says the tap ran out; the web address when the page stays 2.5 s with no blur/hidden —
`waAppOpened`); a computer the web address, a refused window one more tap. Every WhatsApp opener goes through it
(`doWhatsApp`, `shareDo('wa')`, `shareAppWhatsApp`, the testers' invitation). The message, the picture's caption and the
`/r/` page's og:title start with the name — no emoji. Several card pictures are shared without words, then
`shareCaptionAfter(caption)` ("🔗 Now the link", 📤 Send the link → `navigator.share({ text })`; refused → copied) —
a share menu gives the words to the first picture. Self Tests `share_whatsapp_link`, `recipe_card_picture`,
`invite_me_asks_first` (test hooks `_waPhoneForTest`, `_waTapForTest`, `_waGoForTest`, `_waWaitForTest`).
**(v40.23)** That second share is gone (Tony found it cumbersome): for the share menu `recipeCardPages(r, { cover: true })`
puts a **cover** first when the recipe needs several pictures (the photo 760 px or the emoji, the name in 72 px, what it
is, "The recipe follows, in N pictures ↓"; `pages[0].cover`), the pages after it without the photo, numbered 1 / N; the
caption goes with the cover in ONE `navigator.share({ files, text })`; files `Name.jpg`, `Name 1.jpg`…; one picture or
a computer: no cover. After the request from `…/?invite-me`, `inviteDoneScreen(em)` — a closing screen above the
sign-in screen (✉️ Request sent, the thank-you, "That’s all — there is nothing more to do here." (v40.34; was "You can close this page now."), I already have an account — sign in).
**(v40.24)** "I already have it" ends on `inviteHaveScreen()` (📲 You already have My Kitchen Notes 🙂, open it as always,
"That’s all — there is nothing more to do here." (v40.34; was "You can close this page now."), Sign in on this page, ✉️ Ask for an invitation). Faster pictures: `giftPhotoOnce(r)` (one
load of the photo per recipe and edit, 5 minutes, for the card and the link); `cardWarm(r)` from `toggleShare` starts the
photo and the fonts; `shareAsPicture` asks the secret question first, then starts `giftForShare` and draws
(`cardFilesFor`, kept 10 minutes per recipe/edit/cover/language/kitchen) at the same time; `shareBusy(btn, step)` /
`shareBusyEnd` — a turning wheel (`.share-spin`) and the step (Drawing the card… / Making the link… / Opening the share
menu…), also on 💬's "Making the link…".
**(v40.25)** `giftAskInvitation` shows `inviteDoneScreen(em, 'sending')` (a turning wheel, "Sending your request…", "It
takes a few seconds.") from the tap on Send until the server answers — the server writes to the owner and takes some
seconds, and the sign-in screen behind looked like the end; the answer replaces it with Request sent, a refusal removes
it before "Not sent", and from a recipe's own window it goes before "Sent".
**(v40.26)** With the sign-in screen up, `inviteDoneScreen` puts its card ON the sign-in screen in place of `.login-card`
(hidden with `data-invite-hid`; class `invite-done-in`) — a layer over the sign-in screen never showed on Tony's iPhone in
WhatsApp's browser; `inviteDoneGone()` removes it and shows the sign-in card again. Without the sign-in screen: a layer
(z 10300) as before.
**(v40.27)** `inviteTrace(step)` notes each step of the invitation in the log and, on the TEST copy only (a visit from
…/?invite-me or ?invite-debug, never in a Self Test), in a small panel at the bottom of the screen (`#inviteTrace`), with
script errors and refused promises during such a visit. The server keeps one request per address a day (`already: true`);
the closing card then reads "Thank you! Your request is already with the app’s owner, who will write to … with an
invitation." (`inviteDoneScreen(em, false, already)`).
**(v40.28)** `askConfirm` takes `validate(value)` (what is wrong → `.ask-error` under the box, `role="alert"`, the window
stays open) and, for `inputType: 'email'`, gives the box `type="email" inputmode="email" autocomplete="email"
autocapitalize="off" autocorrect="off" spellcheck="false"`. `giftAskInvitation` cleans the address first
(`inviteEmailClean`: spaces, direction marks and capitals out — the iPhone's suggestions add a space) and checks it
(`inviteEmailOk`) in the window. The toast (`.toast`) is at z-index 10500, above the sign-in screen (9999) — at 999 every
message on the sign-in screen stayed behind it.
**(v40.29)** `giftForShare` reuses a link (same recipe key, within 7 days, more than 150 days left) when `giftSig(r)` —
a djb2 sum of `JSON.stringify(giftPayload(r))` and the photo's size — matches, after a look at the server raced against
0.7 s (a slow answer = still there); `giftDelete` calls `giftReuseForget(id)`. `giftSend` notes how long the photo, the
small copy and the server took (`made.took`, in the log). The invitation step panel shows only with `?invite-debug` on
the test copy.
**(v40.30, Worker v110)** The server takes 5 invitation requests a day from one network address (`INVITE_ASK_PER_IP`; 30
in all, one per address a day) and refuses more with 429 `{ rateLimited: true }`. The app then shows 🍀 No more
invitations today — "The invitation quota for today is exhausted. Better luck tomorrow!" — as its own decision, not a
fault, with OK only (`askConfirm({ okOnly: true })`: no Cancel button). "Not sent" drops the server's "INVITE:" label.
**(v40.31, v40.32)** On a sent recipe's own page (`share/recipe-page.mjs`), "What is My Kitchen Notes?" links to
`clip.html` on the copy's address — the one-minute clip, not the app (whose address opens the sign-in screen or the
first-visit welcome). The clip follows the READER's phone, not the page (which follows the sender's `?l=`):
`phoneLang(request)` = the first language in `Accept-Language` (`iw` = Hebrew; none = English); `?lang=he` when it is
Hebrew, English otherwise. The page answers `Vary: Accept-Language`.
**(v40.33)** `clip.html` has, right under the video, a link to the clip in the other language, in that language's own
words: "▶ צפו בעברית" → `clip.html?lang=he` on the English page, "▶ Watch in English" → `clip.html` on the Hebrew one.
**(v40.35)** `appPitchLine(true)` = "This link is valid for 6 months — download My Kitchen Notes and keep the recipe for
good. Ask for an invitation: <home>?invite-me" (without "Ask for an invitation" and `?invite-me` when anyone may join),
then a new line "What is My Kitchen Notes? " + `appClipLink()` (`<home>/clip.html?lang=auto`). `clip.html?lang=auto` plays
the Hebrew clip when the phone's first language (`navigator.languages[0]`) is `he` or `iw`, the English one otherwise.
**Grid** (`#recipeGrid`): a `list` or `grid` view (`setView`). The choice is remembered in
`tonys_view_mode`; desktop defaults to `list`, **phones default to `grid`** so the layout
resembles the desktop cube grid. Cards show photo or emoji tile, a category **pill badge**
(`.card-category-badge`, bottom‑left over the image), title (right‑aligned for Hebrew),
prep/servings (**desktop only** — hidden in the phone grid, where the card is barely wider than a thumb and both are one tap away inside the recipe; list view keeps them at every width), difficulty pill, favourite heart, a 🔥 badge when `cookCount ≥ 3`, and a
`.clip-badge` 🎬 circle for `r.isClip` (4.10 — one shared component, not the two hand‑rolled
inline SVGs it replaced; `.clip-badge-sm` in list view). `isClip` is the only flag read here:
`isVideoBookmark` was folded into it in 2.3.
**A clip can carry a photo like any other recipe (v33.9).** Both card templates have always
rendered `r.photo` for clips — there is no `isClip` condition on the `<img>`, the badge simply
sits on top — but the photo *plumbing* excluded them in four places: the auto‑fetch candidate
list, the "No photo (n)" chip count, the No‑photo grid filter, and Sync Health's `photoless`.
The effect was that a clip was the one kind of recipe you could not obtain a picture for, and
the panel disagreed with the chip about how many were missing. All four exclusions are gone;
`missingFromPantry`'s clip exclusion is unrelated (it is about ingredients) and stays. In list
view the badge moves to the bottom‑right corner when a photo is present, since centred it
covered the picture. On phone‑width screens the grid uses a configurable column count
(`--mobile-cols`, 1–5, default 3) with square (`aspect-ratio:1/1`) cubes — see **Settings → Grid
Layout** (`openGridSettings`, stored in `tonys_mobile_cols`). Desktop grid uses
`repeat(auto-fill, minmax(220px, 1fr))`. There is a **sort** control (`setSort`): default /
recent / alpha (A–Z) / prep time / difficulty / popular (by cookCount). Search matches name,
category, ingredient names, and step text. Empty states are context‑aware (no favourites / no
search results / no recipes yet + Add button).

**Select mode** (`toggleSelectMode`): checkboxes on cards + a bottom action bar to bulk delete,
export (Excel/Word), share, or print selected recipes.

---

## 8. View / Add‑Edit modals

**View modal (`openView`/`drawView`)**: hero (photo or emoji on `bg`), category, RTL‑aware title,
meta (prep/servings/difficulty), an editable **Source** row (inline edit/save), a **Nutrition
per 100g** panel (shows values or a "✨ Calculate" button → `calcNutrition` via AI — the prompt asks per 100 g
of the finished dish, v39.64; on a phone, `max-width: 600px`, the panel with values is one line — the title,
the calories and a ▸ — `data-folded` on the panel, `toggleNutrition(id, open)` flips it and the head button's
`aria-expanded`; a computer always shows the four values), **Scale**
buttons ×0.5 ×1–×4 and **Dynamic** (persisted per recipe in `scale_<id>` and `scale_dyn_<id>`; §11b), **Metric/Imperial** unit toggle
(`cvtIng`/`M2I`/`I2M` conversion + `scaleAmt`/`parseFraction`), diet tags, cook‑count line, a
NOTES callout, **Ingredients** list, **Method** (per‑step RTL detection for Hebrew), and an
action bar: ✏️ Edit · 🍳 Cooked! · 🌐 Translate · 📊 Excel · 📄 Word · 🖨️ Print · 📤 Share ·
🛒 Send to Bring! · (📸 Show/🗑️ Remove Original when it has a `scan`: `scanBtns`, `scanBox`; also under each recipe of a collection). Opening a recipe
records it in `recent_views` and requests a **screen wake lock** (re‑acquired on visibility).

**A collection (v39.52)** opens with 📑 Contents (`collectionTocHtml`: each line a link that jumps to its recipe,
`collJump`) and each recipe has "↑ Contents"; drawn from the parts every time; the same in print, the shared web page
and Word (internal hyperlinks to bookmarks). **Links between recipes (v39.53):** the words of a recipe's `links` are
drawn as links (`rlPrep` once per recipe, `rlHtml` per line — only links whose recipe exists now, so a deleted one
reads as plain words and Undo revives it); a tap (`recipeLinkGo`) opens the recipe it leads to — one inside a
collection: the collection, at it; a linked kitchen's: in its window — with "← Back" beside ✕ (`_rlBack`).
**A linked kitchen's recipe (`linkedViewOverlay`, also a sent one) (v39.58)** opens exactly as wide (900 px with two
columns) and with the same corner grip as one's own (`VIEW_WINS`, `viewSizeApply('linked')`, one saved size).
**Whoever may not delete (v39.55)** sees "🗑️ Ask an admin to delete" in place of 🗑️ Delete.

**Add/Edit modal (`openAddModal`/`saveRecipe`)** — since v39.53 with 🔗 (beside B in both toolbars and beside Notes)
and Ctrl+K / ⌘K: the marked words → a searchable list of every recipe (own, inside collections, linked kitchens';
`rlCandidates`) → one pick makes a link; the recipe's links are listed under the Notes with ✕, and saving keeps only
those whose words are still there (`rlKeepUsed`). name, emoji picker (first 14 of `EMOJIS`),
photo upload (compressed via `compressPhotoToDataUrl`), category, difficulty, prep, servings, an
**ingredient table** (`addIngRow`/`syncIngsTextarea`/`loadIngsTable` — amount + name rows kept in
sync with a hidden textarea), a steps textarea (one step per line; its example "Boil the pasta / Mix eggs and
cheese / Serve hot" in the interface language, each line a phrase, and the box at least `calc(4.5em + 22px)` high —
class `method-box` — so all three lines show, v39.90), diet tag buttons
(`renderDietButtons`/`getSelectedDiets`), source, notes, and an "is clip" checkbox. Ingredient
lines accept `amount — name` / `amount - name` separators. Editing preserves `fav`, `bg`,
`originalPhoto`, and clears stale `nutrition` when ingredients/steps change.

---

### 8a. Nothing written is lost, nothing is said to be saved that is not (v41.57, the audit in `audit/`)

- **The photo of the form** (`onPhotoFile`, `photoSettled`): choosing one starts a job (`_photoJob`); the photo there was stays in `pendingPhoto` until the new one is ready; Save waits for it (20 s at most, the button says
  "Preparing the photo…"); a file the browser cannot show is said and changes nothing; a result whose job is no longer the current one is dropped, so it never enters another recipe's form.
- **The draft** (`editDraft…`): 0.7 s after a change, and as the page is hidden, the whole form goes to `mkn_edit_draft` (its photo to IndexedDB `editdraft:photo`). Offered once at the start when nothing else is open, and
  again by the form of the same recipe (a new recipe's draft by any new form). It is put back into the FORM, never into the recipe; `base` is the recipe's time when the form was opened, so a change made elsewhere is still
  asked about. Gone on Save, on closing without saving, after 14 days, for another account; one of `localCopyKeys()`. A Self Test never touches a person's draft (`editDraftOff`).
- **A full device** (`localWrite`): on a quota error give up, in this order, the AI's kept answers, the search words, the linked kitchens' copies, the log, trying again after each. `saveLocal()` returns whether it was kept,
  `saveData()` whether it is anywhere (this device, or a cloud that can be reached); **every "✅ saved" waits for that answer**. Nowhere: a window that says so, with 💾 Save a backup file (`backupSave`); at most once a minute.
- **Two tabs without the cloud** (`localFromOtherTab`, the `storage` event): take in what is new or newer there, drop what stood in its old list and not in its new one, renumber a new recipe whose number both gave. Not while a
  Self Test runs in the other tab (`mkn_selftest_at`), nor when the account differs.
- **The only copy** (`storageKeepAsk`): nobody signed in and recipes here → `navigator.storage.persist()`, not in Firefox (it asks the person).
- **The ingredient rows:** ⠿ is a button: dragged after 5 px; a tap shows ▲ ▼ (`moveSteps`, also in the Work Planner); ↑ ↓ on a keyboard. Tab from the last row's name makes a new row unless that row is empty: then it leaves
  the table. Styles by class (`.ing-amt`, `.ing-nm`), never by the hint's words: they are translated.
- **Emptied steps stay empty** when the form had steps to begin with; 🔒 alone makes the form changed.

### 8b. Amounts are numbers (v41.57)

`amtAt(s, at)` reads the number that begins there: ½, 1½, 1 ½, 1/2, 1 1/2, 1-1/2, 1 and 1/2, 1,5, 1.5, 1,000 and 1.000 (thousands when grams or millilitres follow, or two groups), .5, words in English and Hebrew ("half a", חצי, שלושת
רבעי, and "וחצי" after a number or a unit), Arabic and full-width digits; `amtRead` takes an amount apart (a sign or "about" before it, a range and what joins it, the rest); `amtMore` finds a second amount ("1 cup + 2 tbsp",
"200 g / 7 oz"); `amtSay` says a number the way it was written (fractions stay fractions, a comma a comma). `scaleAmt`, `cvtIng`, Dynamic, the meal plan, the shopping list and Bring! all use them. What cannot be read is left as it stands.

## 9. AI features (all via `aiCall` → Worker → Claude)

- **✅ Verify shortcuts & extensions (v40.54, Tony: an "Installation verification" button "based on the device it was
  pressed on"; called "✅ Check this device" until v40.60 — Tony: "'Check this device' is meaningless, as it does not convey
  what sort of checking it is. Better modify the item menu to something along the lines of 'Verify shortcuts &
  extensions'" — the item, the window's title `#dcTitle`, Help's answer and the log all use the new name; Hebrew
  "✅ אימות קיצורי דרך ותוספים"; the id `#deviceCheckItem`, `openDeviceCheck` and the rest keep their names).**
  ⚙️ → 📥 Saving recipes from other apps → ✅ Verify shortcuts & extensions (`#deviceCheckItem`, first in that group; `openDeviceCheck`,
  a dynamic `#deviceCheckOverlay`). `deviceCheckEnv()` (a test gives `_deviceCheckEnvForTest`): `deviceKind()`, the
  sign-in and `emailVerified`, `version.json` against `APP_VERSION` (6 s), the service worker controlling the page,
  `pushState()` when the server has push, `appInstalled()`, the iPhone shortcut (`iosShortcutUrl`, `iosShortcutUsed`,
  `iosShortcutUsedAt` — the account's `prefs/offers.iosUsed` read afresh), the Share test (`shareTestedAt`: this device's
  `mkn_share_tested`, the account's `shareTestIos`/`shareTestAndroid`), and on a computer the extension
  (`extInstalledVersion`, `_extLatest`, `extInstalledFrom`, `extOfferable`). `deviceCheckRows(env)` → `{id, st, title,
  detail, acts}` (st ok ✅ / warn ⚠️ / bad ❌ / unknown ❓ / opt ➖; acts test-ios, test-android, add-ios, install, ext,
  signin, confirm, update, push, again → `deviceCheckAct`); `deviceCheckSummary` counts warn, bad and unknown. Order: the
  device's own lines (iPhone: home, share; Android: install, share; computer: ext), then account, version, offline, push.
  ▶ Test it: `window.open(shareTestUrl(kind))` → `share-test.html?mkn-share-test=1&d=<ios|android>&lang=<ui>` (a plain
  page, its words in twelve languages; `tools/build.js` requires it). Shared back in, `handleShareTarget` checks
  `shareTestKind(url + text + title)` before anything else (after the resume branch): the address cleaned, then
  `shareTestPassed(kind)` — kept (not during a Self Test unless `_shareTestForTest`), told to the account, the iPhone's
  shortcut noted as used, and `askConfirm({ title: 'Your Share button works', okOnly, z: 10001 })` (above the sign-in
  screen). The window checks again when the page becomes visible with it open. 60 phrases in I18N_EXTRA, by hand in
  all 11 languages. Self Test `device_check` (since v40.60 it also checks the item's and the title's name, in English or
  the suite's language). **The log (v40.55; v40.60's words):** each run logs "Verified shortcuts & extensions" with every
  line's `id:st`; `deviceCheckAct` logs every button as "Verify shortcuts & extensions: <what it is for>" (`deviceCheckActWords`, English,
  the update's version from `_deviceCheckEnvLast`); ▶ Test it writes `mkn_share_test_pending` ({kind, at}),
  `shareTestPassed` clears it, and `shareTestFollowUp(env)` after each run logs "The Share button’s test came back: it
  works" (seen: iPhone `shortcutAt`, Android `tested` ≥ the note's time) or, after `SHARE_TEST_GRACE_MS` (20 s), "The
  Share button’s test did not come back" — once, the note then cleared. **The iPhone's test (v40.56):** a page opened
  from the Home Screen app stays INSIDE it (no Safari bar: no Share button, no way back), so on an iPhone
  `deviceCheckTest('ios')` calls `navigator.share({ url: shareTestUrl('ios') })` straight from the tap (no title, no
  text) — resolved: logs "The Share menu closed after a choice — the test is under way"; AbortError: the note cleared,
  "… was closed without a choice — no test"; any other error: the note cleared, "The Share menu did not open for the
  test" and the toast "⚠️ The Share menu did not open — please try again."; no `navigator.share`: the page, as Android.
  The iPhone's share line adds "The test opens the Share menu: choose “Save to My Kitchen Notes” there." The page has
  `#share` (shown only with `navigator.share`; shares `location.href`; the step becomes "Tap Share below, then choose
  “{1}”" with the name in non-breaking spaces) and `#back` (href "./"; with `window.opener`: `window.close()`, then
  the app after 300 ms), worded in all twelve (`below`, `share`, `back`); RTL turns its arrow to →.
  **v40.57:** `deviceOffersCloudNote(fields)` with no account (`offersDoc()` null) keeps them in `_offersUnsent` and
  does NOT touch `_offersCloud`; `deviceOffersCloud()` (at sign-in) reads, then sends `_offersUnsent` + the local
  `iosUsed` / `mkn_share_tested` values newer than the account's (logged "Told the account what this device learned
  before signing in"). `deviceCheckTest('ios')`: an AbortError counts as a choice when the page went hidden during the
  menu or within `SHARE_TEST_LEFT_MS` (3000) after it ("…closed and the app was left — the test is under way"),
  otherwise no test + `toastAction('Was “Save to My Kitchen Notes” not in the list? …', '➕ Add it' → add-ios)`.
  `shareTestUrl` adds `&add=<the copy's iOS shortcut link>` (ios); `shareTestInfo(blob)` → {kind, lang};
  `shareTestPassed(kind, lang)` (async): `shareTestTakeLanguage(lang)` → `i18nSetLanguage(lang, { adopted: 'test' })`
  (≤ 5 s) before the ✅; message `shareTestPassedMessage({ios, standalone, signedIn})` — iPhone Safari not signed in:
  "Recipes you share this way open here, in Safari. Sign in here too, with the same account, to save them." (waits
  ≤ 4 s for `_fbAuthSettled`). Follow-up: 'lost' only `SHARE_TEST_GRACE_MS` after `max(test start, _deviceCheckBackAt)`
  (set on visibilitychange → visible), kept in `mkn_share_test_lost` ({kind, at}; cleared on back/pass) →
  `env.lostAt` → the iPhone's ❓ line adds "The last test did not reach your account. If Safari showed “Your Share
  button works”, sign in there with the same account — recipes you share open in Safari."; while 'waiting' the open
  window re-runs every `SHARE_TEST_RECHECK_MS` (4000) quietly (logs "Verified shortcuts & extensions" only when lines change).
  Buttons: 'home-ios' "📲 How to add it" (iPhone Safari's home line and push 'install') → askConfirm "Add the app to
  your Home Screen" with the Safari steps; 'reload' "↻ Reload the app" (offline warn) → `deviceCheckReload()`. The
  page: `#add` (iPhone, only `^https://www.icloud.com/shortcuts/[0-9a-f]{32}$` from `?add=`) and `#install`
  (Android, `./?mkn-install=1` → `deviceInstallFromLink` → `openDeviceOffer(deviceKind())` after 2.5 s), words
  `missIos`, `addIos`, `missAndroid`, `install` in twelve. **The language goes with the account:** a choice
  (`i18nSetLanguage` without `opts.adopted`, not in a Self Test) sets `tonys_ui_lang_at` and writes
  `users/<uid>/prefs/ui` {`lang_<deviceKind>`, `langAt_<deviceKind>`}; at sign-in `uiLangSync()` applies
  `uiLangPlan(local {lang, at}, cloud {lang, langAt})`: no local choice → adopt the account's (`adopted: 'account'`,
  logged "The interface language was taken from the account: he"; both writes go through `uiLangWrite`, which logs a
  failure — no silent catch around a write); a local choice newer (or the account has none;
  a pre-v40.57 choice counts as at 1) → keep it on the account; otherwise nothing — never overriding a device's choice.
  **v40.58 (the design):** each row is {id, st, sub (what is checked), title, detail (what it means), acts, manual};
  `deviceCheckOrder`: automatic rows with st 'ok' first, then the other automatic rows, then manual (the Share test,
  `.dc-manual`: dashed top border). `deviceCheckRun(opts)`: on open / ↻ Check again it adds each row as
  `deviceCheckRowCheckingHtml` (`.dc-checking`: `.dc-s` heading, "Checking…", `.dc-spin` ring, a sweeping gradient),
  waits `DEVICE_CHECK_STEP_MS` (1000; in a Self Test `_deviceCheckStepForTest`, default 0), then replaces it by
  `deviceCheckRowHtml(r, true)` (`.dc-in`: the icon pops, the text fades in); `{instant:true}` (visibility, after a
  button, after the test came in) and `{quiet:true}` (the 4 s re-check) draw at once, popping changed rows. The test's
  detail: "Tap ▶ Test it. The Share menu opens: scroll down to its list of actions, find “{1}” and tap it." with
  `iosShortcutName()` (`APP_CONFIG.iosShortcutName`, default "Save to My Kitchen Notes"; test copy "(TEST)"); acts
  test-ios / test-android and `missing-ios` / `missing-android` ("🚫 It’s not in my Share menu", ghost) →
  `openDeviceOffer`. `shareTestUrl` adds `&from=home` from the Home Screen app; `shareTestPassed(kind, lang, from)` on
  an iPhone's Safari, signed in (≤ 6 s for `_fbAuthSettled`): `shareTestTellAccount({shareTestIos, iosUsed})`
  (awaits the set, ≤ 8 s, logs either way) then `shareTestCloseTab(from)`: askConfirm ✅ "Your result is saved to your
  account. This extra Safari tab closes now[ — go back to My Kitchen Notes on your Home Screen]." (okLabel "Close this
  tab"), `shareTestCloseWindow()` (window.close) after `SHARE_TEST_CLOSE_MS` (3500) or on the tap; still visible 700 ms
  later → "Safari did not let the app close this tab. Close it yourself, then go back to My Kitchen Notes." A test
  come back ('back') also toasts "✅ Your Share button works" in the app where it began.
- **The Save recipe button seen as it is now (v40.61).** Tony removed the extension, added it again and pressed ↻ Check
  again: still "needs an update: 1.7.1 → 1.7.3". The extension's `appmark.js` writes `data-mkn-extension-<tag>` (and
  `-from`) once per page load, and a browser shows an extension added, updated or removed only to pages opened after it.
  `_extMarks` ({v, f}): a `MutationObserver` (attributeOldValue) set up at parse time keeps every value the two marks take,
  in order (`mine[i+1].oldValue`, the last one the attribute itself — so a batch of changes loses none); a removal starts
  it again; nothing is kept while `_selfTestRunning` unless `_extMarksForTest`. `extInstalledCopies()` → [{v, from}] each
  once (Firefox's 'folder' is the store's). `deviceCheckEnv` on a computer: two copies → `ext.have`/`from` of the newer,
  `ext.copies` newest first; `deviceCheckRows`: 'warn' "Two copies of the Save recipe button are installed: {1} and {2}"
  (older, newer) / "Open {1} and remove the one with the older number — a page cannot do that for you. Then ↻ Check
  again." (`chrome://extensions`, `edge://…`, Firefox `about:addons`). On a computer (`deviceCheckOnComputer`: the test env's
  kind, the last run's, `deviceKind()`), ↻ Check again → `deviceCheckReopenAfterReload()`: sessionStorage
  `mkn_device_check_reopen` = now, the log "Verify shortcuts & extensions: the page reloaded, to see the Save recipe button
  as it is now", `deviceCheckReload()`; at parse `deviceCheckReopenIfAsked()` (the mark under 2 minutes old, removed) opens
  the check after `load`, the sign-in known (≤ 4 s) and 0.5 s. `deviceCheckAct('ext')` sets `_extActedAt`; the window's
  visibilitychange, within 30 minutes of it on a computer, reloads the same way. The Self Tests reload nothing unless
  `_deviceCheckReopenForTest` (`deviceCheckMayReload`). Hebrew "Working offline" and its two lines: "ללא רשת" (Tony).
- **When a recipe was last edited (v40.70).** Tony, 12 Dec 2026: "in each recipe, somewhere at the top, please indicate
  the last update date". `updatedAt` also moves for a ❤️, a cooking note or a sync, so the view shows `editedAt`: under
  the name and details, "🕓 Updated {1}" (`recipeEditedLine`, the date in the app's language, long month). `saveData`
  first calls `stampEdits()`: a fingerprint of what the recipe says (`recipeContentKey`: name, category, prep,
  servings, difficulty, source, notes, ingredients, steps, parts, having a photo) is compared with the one this device
  saw last (`tonys_edit_keys` in localStorage — nothing extra is written to the cloud); changed → `editedAt` = the
  `updatedAt` the change came with, unless the recipe arrived carrying a newer `editedAt` of its own (another device
  stamped it). The fingerprint keeps the date it stands for, so a recipe not edited since v40.70 shows its last save as
  first seen, and a ❤️ afterwards does not move it. Tony then: "Please consider reloading (from source) of a recipe as
  an update date as well — And, of course, the initial creation of the recipe": `applyParsedOntoRecipe` (importing a
  link again → Update the existing one) sets `editedAt` itself, word for word the same or not; a recipe first seen by
  this device and saved in the last 10 minutes (`EDIT_NEW_MS`) was just made — it carries its creation as `editedAt`
  and `createdAt`, to every device; an older one arriving from the cloud gets nothing written. Tony: "I cannot see the last updated date in test on
  already existing recipes" (v40.71) — recipes imported before the app kept a date have `updatedAt` 0 (`normalizeRecipe`). Then
  "Perhaps, for older recipes, we can also use the version history?": `recipeOlderDate` = the newest `history[].at`
  (`recipeHistoryAt`), else the day the cloud first stored the recipe — Firestore's `createTime`, read by
  `cloudBornFetch` with one REST `documents:batchGet` (the sign-in's ID token as Bearer, field mask `id`, 100 names a
  request; households layout only) for the recipes with no date at all, the first time one of them is opened
  (`cloudBornSoon`, once a session; the recipe is drawn again), kept in `tonys_cloud_born` (uid → ms) and never written
  into a recipe. Self Test `view_shows_last_edit`.
- **The examples are Tony's three (v40.74).** Tony, 14 Dec 2026: "Please add these recipes to the app as default
  recipes everyone gets: מלפוף קטוגני, ביף ג׳רקי, ואסיו — Together with their photos"; 15 Dec: their photos came from
  the app's photo search ("Are these fine to include?" — yes, with the credit the licences ask for), "share these 3
  recipes instead of the ones you've provided", and a backup to take them from. `EXAMPLE_RECIPES` = { he: his own
  words (one typo mended, "1 hour" → שעה), en: the same three in English }, `EXAMPLE_PHOTOS` (files beside the app,
  media/my-kitchen-notes-example-{malfuf,jerky,vacio}.jpg, 560 px, ~110 KB together; `photoIx` points at one) — fetched
  by `examplePhotosFill` only when the examples are added (inside the page they took every device's download past the
  2,500 KB budget, `selftests_are_a_separate_download`), turned into the data a recipe photo always is, then saved and
  sent like any photo; offline, the recipe stays without one, `photoCredit` kept (Wikimedia Commons CC BY 2.0; Openverse/Flickr CC BY-SA 2.0;
  Pixabay); source left empty. `exampleRecipesNow()`: the Hebrew ones while the app shows Hebrew (`_i18nLang`),
  the English otherwise. `addSampleRecipes` adds those (with the photo); the empty kitchen's link counts them ("Or look
  around with 3 example recipes" — the translations already hold the number as {1}). `SAMPLE_RECIPES` — the demo list a
  device with nothing starts on, and `exampleTwinsRemove`'s — is unchanged.
- **Newcomers: the examples given, and every setup step counted (v40.73).** Tony, 14 Dec 2026: "I see people are
  connecting but never adding recipes … I think we should provide them with some good recipes to awaken their taste
  buds", then "why I cannot see the 5 default recipes in many of the newcomers' accounts … Is it because they are all
  quiting the installation? If so, in which step?"; 15 Dec: "I accept your 2 suggestions. We need better granularity to
  understand the problematic step." (1) `examplesForEmptyKitchen` (started 1.5 s into `householdUse`): the OWNER of an
  empty kitchen (households layout, not a reader), once the first sync has said what it holds (`_lastSyncOkAt`, up to
  30 s), claims `households/<hid>/state/setup.examplesAt` in a transaction (`examplesClaim`; state/* is writable by
  editors and above under the existing rules) and only then calls `addSampleRecipes({ auto: true })` — once per kitchen,
  ever: never on two devices, never again after the examples are deleted. `examplesWhy`: 'founded' (made in the last 15
  minutes) or 'empty'. (2) `setupStepCount(step)`: `insightCount('setup.' + step)` once per device
  (`mkn_setup_steps`) — welcome, account, offline, signedin, device, device-act, rules, choose, choose-out, name,
  founded, tour, tour-no, opened, empty, examples, examples-link, recipe. A count made before there is a household
  waits on the device and `insightsSend` sends it as the household then open — so a kitchen carries the steps before it
  existed. **Before a kitchen (v41.85, Worker v130):** whoever stopped earlier never sent those counts, so `setupStepCount` also calls `setupDayCount(step)`: from the welcome page on, each step's name goes at once as `setup-day
  {project, steps}` (no sign-in, nothing about who; `mkn_setup_day {wait, done}` keeps what could not go and is removed once a kitchen opened). Worker: D1 `setup_days(project, day, step, n)`, known steps only, 2000 a step a day, 20 requests a minute a
  connection, kept two years; `trends` answers `setupDays [{project, month, step, n, d7, d30}]`; manage.js `doorHtml` (📈 Use, 🚪 Before they have a kitchen: 7 days, 30 days, stopped here, months). Self Test `setup_days_without_names`. Privacy Statement 1.30. manage.js `SETUP_ORDER` (with the older names: joined.* = made or joined, open/session = opened, added.* or
  recipes = a recipe of their own) gives each household its furthest step: the 🧭 Setup column (sortable, its own phone
  columns), the details' path (`setupPathHtml`: ✓ reached, – passed without a count, the next step not taken, the steps
  aside), and 📈 Trends' 🧭 Setting up section. Self Tests `setup_steps_counted`, `examples_for_empty_kitchen`,
  `households_setup_column`.
- **A busy photo site (v40.72).** Tony, 12 Dec 2026, a photo picked in 🔍 photo search for a new recipe: "The photo was
  not changed. PHOTO_FETCH: the image host answered 429 … The recipe still has its previous photo" — "Since this is a
  newly uploaded recipe, there is no previous photo"; then "Succeeded uploading the same photo on a second try", and
  "If a retry is going to happen, please indicate it in a message with a countdown, if it to happen in more than 1
  second." `fetchPhotoBlob` keeps the Worker's HTTP status on its error; `photoBusy(e)` is a 429 from the Worker itself
  or the Worker's "PHOTO_FETCH: the image host answered 429". `useSelectedSearchPhoto` then waits
  `PHOTO_RETRY_WAIT_MS` (4 s) — `photoRetryCountdown` toasts "⏳ The photo site is busy — trying again in {1}
  seconds…" each second ("…in a second…" for the last), only when the wait is over 1 s — and fetches once more. Busy
  again: `photoBackToResults(host)` reopens 🔍 Search Photo with its results and choice as they were and a note in
  its status line naming the site. Any other failure: two whole messages ("The recipe still has its previous photo." /
  "The recipe has no photo yet." — each scraped and translated as one). The sync log gets the host only, never the full
  address. Self Test `photo_pick_busy_retry`.
- **Version history with or without notes (v40.72).** Tony, 13 Dec 2026: "the versions are not displayed in recipes
  without notes." Nothing ties them: the view draws 🕘 Version history for any `r.history` entry, and every edit path
  (`saveRecipe`, `applyParsedOntoRecipe`, `restoreVersion`, the collection edits, a kept conflict) calls `pushHistory`
  whatever the notes. A recipe imported and never changed has none. Self Test `view_versions_without_notes` edits one
  with notes and one without through the editor and looks.
- **🎬 The clip library (v40.97).** Tony, 17 Nov 2026: "we would create a videos library with a TOC for all the clips"; 22
  Dec: "please start on the clip library". ⚙️ → 💬 Help and feedback → 🎬 Clip library (`openClipLibrary(lang)`, everyone;
  Help's place `clip-library`): one window (`#clipLibOverlay`, `.cl-card`, 20px padding — the pinned title row counts on
  it) listing every `APP_CLIPS` clip once, in the parts of `CLIP_LIBRARY`: "Start here" (tour, addRecipe), "Add a recipe
  in the app" (importFromUrl, recipeVideo, pasteText, scanPaper, screenshots, videoFile, fromFile, fillIn), "Save from
  other apps" (shareIphone, shareAndroid, saveButton, verifyShortcuts). A line: the still (72px; `appClip().still` — the
  poster, or the clip's own `still` base: addRecipe's `…-add-a-recipe-list-en|he.jpg`, 6 s in, its poster being the logo
  alone), the clip's title (the app's own label), `CLIP_LIBRARY_ABOUT[id]`, and its length (`CLIP_SECONDS[id]` = { en, he
  … }). The language (`clipLibBody`, v40.98 — Tony: the switch "should only be available in apps set to Hebrew"; in every
  other language "only English clips … and no language selection"; for later languages "only app's language and English
  should be available. If there is no clip in the app's language, then only English"): `clipLibLangs()` = the app's
  language when any clip of the list is made in it, English, and — for the owner (`isAppOwner`; "In the Admin's account,
  though, I should be able to select clips in any available language") — every other language with clips; one alone, no
  switch (`APP_CLIPS[id].langs`; the ways' from `HOW_TO_LANGS` = { he:
  HOW_TO_HE } — a new language is one line there, its files and its lengths). With one — a Hebrew app — the library opens
  on its clips (one not made in it yet plays in English) and has "Clips in" עברית / English, which changes the list in place — a language that is not the app's has it whole: names,
  lines, headings, its direction (`#clBody` data-no-i18n; the words of a language other than English from its shipped
  file, `clipLibWords`), and the clip's title in the player too; any other app lists the English clips under
  its own language's names, with no switch. A tap:
  `openAppClip(id, lang)` in the player (z-index 900, over the library's 200): closing it comes back to the list. Under
  the app's own clips the player shows 🎬 All the clips (`#playerLibRow`, `openPlayer({ library: true })`,
  `playerToLibrary`), never under a recipe's video; the player's first focus stays on ✕, the library's is its title. The
  words are registered for translation from the lists themselves (`i18nRegisterExtra`). Self Test `clip_library`.
- **The Hebrew how-to clips in Help (v40.69).** Tony, 12 Dec 2026: "please add these clips to the relevant places in
  Help, replacing the English ones in Hebrew-based systems". `HOW_TO_HE` lists the ways whose Hebrew clip is made
  (`importFromUrl`, `recipeVideo`; v40.75, 15 Dec: `shareIphone`, `verifyShortcuts` — clips 3 and 12, "Clips 3 and 12 look good"; v40.77: `shareAndroid` — clip 4, "The clip is approved"; v40.78: `saveButton` — clip 5, "Approved" (16 Dec); v40.81: `pasteText` — clip 6, "Clip 6 is approved" (17 Dec); v40.83: `scanPaper` — clip 7, "Clip 7 is approved" (18 Dec); v40.85: `screenshots` — clip 8, "Clip 8 is approved" (18 Dec); v40.87: `videoFile` — clip 9, "Clip 9 is approved" (19 Dec); v40.92: `fromFile` — clip 10, "Clip 10 sounds good. Approved." (20 Dec); v40.96: `fillIn` — clip 11, "Clip 11 is approved" (22 Dec), the last: every way has its Hebrew clip (its title's בעל פה is line 2's recording, joined — the voice stresses על at a statement's end); `media/my-kitchen-notes-how-to-<slug>-he.mp4` and `.jpg`, the still at 2.0 s);
  those get `langs: ['en','he']`, so `appClip` gives a Hebrew app the Hebrew file — under the Help answer, beside a step's
  🔍 Details, in the end-of-answer button — and every other language the English. A Hebrew clip joins the list once Tony
  approves its sketch. Self Test `help_way_clips` checks each way's file per language and that both files exist.
- **The several-recipes button is translated (v40.68).** Found on the Hebrew clip's screen (Tony: "Yes. Please fix the
  bug."): under several recipes found at once, the button ("✓ Add all 3 as one collection", "✓ Add the 2 selected as one
  collection", "✓ Add the selected recipe", "Tick the recipes to keep") was put together around the number, so no phrase
  in the translations matched it and it stayed English in every language. `collAddLabel(n, all)` gives each wording as
  one phrase through `i18nPhrase`, the number in its {1}; the four are in I18N_EXTRA (the source scrape reads toasts,
  prompts and labels, not `i18nPhrase(...)`). Self Test `import_pick_from_several` also checks the button in a translated
  interface.
  Also in I18N_EXTRA since v40.68: the note under a recipe read from a video ("▶️ Read from the video itself (what is said
  and shown). Check the amounts before you add it."), which had never been listed.
- **One recipe with a sectioned method is read whole (v40.67).** Tony (a long Hebrew article with one minestrone recipe
  whose method has four headed sections — cooking the beans, preparing the vegetables, cooking, serving and storing):
  "Significant parts of the steps were omitted". Above `MULTI_SPLIT_OVER` the reading first asks for an outline and cuts
  the text at its titles (`sliceByTitles`); a section listed as a recipe split the method between readings, and the text
  before the first title was never read. `mergeRecipeParts(slices)`: a slice whose title ends with a colon, or with no
  short line (≤ 90 characters) holding a number — no ingredient list of its own — goes back into the slice before it
  (`sliceLooksLikeRecipe`); if one slice is left, or the first is not a recipe, the whole text (to 24,000 characters) is
  read in one call. Merging never loses words: the reading asks for every recipe in its text. `multiOutlinePrompt`: a
  recipe's own sections and variations mentioned in passing are not recipes. `multiRecipePrompt`: every step in full and
  in order, never shortened or left out; a method's sub-headings kept as {"sub": …} steps. Self Tests
  `import_one_recipe_with_method_sections`, `ai_chunked_extract`.
- **🎬 Show me how — each way in has its own clip under Help (v40.63).** Tony: "please attach the English clips to the
  correct Help entries in all languages. Once we'll have the Hebrew clips ready, we'll replace them accordingly."
  `HOW_TO_CLIPS` = [mark, id, file name, the way's own app label, what it is] for twelve ways (URL, VIDEO-LINK,
  SHARE-IPHONE, SHARE-ANDROID, SAVE-BUTTON, PASTE, SCAN, SCREENSHOTS, VIDEO-FILE, FILE, MANUAL, VERIFY); each becomes an
  `APP_CLIPS` entry (`media/my-kitchen-notes-how-to-<file>-<lang>.mp4/.jpg`, square) with `langs: ['en']` — `appClip`
  falls back to the first of `langs`, so every language plays the English clip until a Hebrew one is made and 'he' added.
  `HELP_SYSTEM_PROMPT` ("THE WAYS' OWN CLIPS") tells the assistant to end an answer about one or two ways with their marks
  ([CLIP:SCAN] …), and a general one with [CLIP:ADD-RECIPE] alone. `helpWayClips(text)`: the marks, or — if missing — the
  ways' own labels in the text (English, or this language's), two at most (three or more → none: the general clip).
  `helpClipStrip` takes out any [CLIP:…] mark (`HELP_ANY_CLIP_MARK`). Under the answer and in 🔍 Details:
  `helpClipButton(before, way)` → "🎬 Show me how: {1}" with the way's translated label, playing its clip in the player;
  without a way, 🎬 How to add a recipe as before. v40.64 (Tony: "add the clip icon at a higher stage - shorten the
  details button and add the clip icon next to it"): a step whose line names exactly one way (`helpWayClips(line)`) has
  `helpClipIcon(way)` — a small 🎬 (`.help-clipicon`, its full name as title and aria-label) — beside its 🔍 Details in
  `.help-dpair` (Details narrowed, the two sharing the width 📍 Take me there takes under them). v40.65 (Tony: "Where did
  the Take me there and the clip icon go?" — the assistant had reworded the ways, "📷 סריקה", and left out the marks):
  `helpStepWay(line)` — the line's own mark or name, else the way's emoji at the very START of the step (`HOW_TO_EMOJI`:
  📷 scan, 🔗 URL, ✍️ paste, ✏️ by hand, 📁/📂 file, 📘/🧩 Save recipe button, 🖼️ screenshots, ✅ verify, 📱 this device's
  Share — on a computer by the words); each line's way is read before the marks are taken out, so a step may carry its
  own [CLIP:…]; with no [GO:] mark, the way's place (`HOW_TO_PLACE`) gives the step its 📍 Take me there. The assistant
  is told to start such a step with the way's emoji and end its line with its marks. v40.66 (Tony: "Why am I getting the
  clip link for the last answer twice?"): the end of the answer is `helpEndClips(answer, iconWays, aboutAdding)` — the
  ways of the steps that got a 🎬 and those the whole answer names (`helpWayClipsAll`, marks and names) together; three or
  more → 🎬 How to add a recipe; one or two → a big "Show me how" only for a way no step carries; none → 🎬 How to add a
  recipe if the answer is about adding. 🔍 Details uses the same rule with no step icons. Self Tests `help_way_clips`,
  `player_how_to_add_a_recipe`.
- **A tall choice window scrolls; 📚 Add to a collection can be searched (v40.62).** Tony (iPhone, with some twenty
  collections): "When adding to a collection, the list of collections is not scrolling, so I can't see all of them. Also,
  please add a search box for this list". `askChoice`'s card grew past the screen's bottom and the page behind is held
  still while a window is open, so nothing scrolled. `.ask-card:not(.nb-page) { max-height: 100%; overflow-y: auto;
  overscroll-behavior: contain }` — never taller than the overlay (whose padding keeps the safe areas), it scrolls inside
  itself (the notebook pages are left out: their tape sits above the card's edge). The title goes through `askTitleHtml` (the app's name in one piece), the message
  through `bidiBlank` (a right-to-left mark on a blank line, or Chrome turns the brackets of the next paragraph round; v41.31). `askChoice(message, options,
  { search })`: a sticky `.ask-search` box (`#askSearch`, its placeholder `opts.search`) above `#askChoices`; typing keeps
  the buttons whose text contains it, compared by `askSearchFold` (NFD, no Latin accents or Hebrew points, lower case,
  one space), hides their hints with them, and shows `.ask-none` "Nothing matches." when none is left; Enter takes the
  first shown; on a computer the box has the focus, on a phone (`hover: none`) it waits for a tap so the list shows first.
  `addSelectedToCollection` asks with `search: '🔍 Search collections…'` when there are more than five collections. Self
  Test `add_to_collection_scrolls_and_searches`.
- **✕ stops what a window is doing (v40.51, Tony: "Using the x to close the ongoing modal should also terminate the
  activities going inside it").** A window's job: `winJobBegin(window, name, kind)` when it starts — a job already going in
  that window is stopped ("another was started in its window") — and `winJobEnd(job)` when it ends; `closeM` stops the
  window's job (`winJobStop`: `job.stopped`, its screen-awake holds given back, the log says "The import was stopped — its
  window was closed"). Every step the job waits for goes through `winJobStep(job, promise)`, which for a stopped job
  returns a promise that never settles: the job simply goes no further — no error for its catch blocks to show, nothing
  written into the window, no more pages, AI calls or videos asked for (what was already sent finishes on the server; its
  answer is dropped). `winJobFetch(job)` is a fetch whose answer and body reads are steps (`var fetch = winJobFetch(run)`
  at the top of `runUrlImportSteps`, `extractRecipesFromLinks`, `youtubeRecipeFromVideo`, the photo, screenshot and
  video-file readers); `extractRecipesFromText(…, { job })` gates its AI calls; `winJobHold`/`winJobRelease` keep the
  screen on for a job. Jobs: `urlImportOverlay` (a link, a collection, a video, a video file), `freehandOverlay` (pasted
  text), `cameraResultOverlay` (a photo, screenshots — ended before handing on to the pasted-text import),
  `translateOverlay` (🌐 Translate), `viewOverlay` (✨ Calculate: nothing saved into a closed recipe, nor when another
  recipe was opened). `WINJOB_TAP_HELD`: while the import windows or Translate work, a tap outside does not close them
  (`bgClose`). Without a window: 📸 Auto-fetch missing photos shows ⏹ Stop on its notices (`toastAction`; no further
  recipe searched, the fetched kept, saved and undoable, the summary says how many were not searched); the 🗓️ Work
  Planner's `closePlanner` bumps `_planOpenGen`, and `planReadMissing` reads no further dish (the one in flight is kept and
  saved; the rest are read when it opens again). Self Tests `closing_stops_the_import`, `closing_stops_long_jobs`.
- **Import from URL** (`runUrlImport`): YouTube → Worker YouTube API; Instagram → Worker
  `instagram-fetch`; else Worker `fetch-url`, then **fallback CORS proxies**
  (`allorigins.win`, `corsproxy.io`, `codetabs.com`) ONLY when the site refused the Worker (its answer
  "Page returned 401/403/429/451/503", `RELAY_WHEN_REFUSED`; v39.67, audit S3 — a page with no readable text, a
  missing page or an unreachable Worker never goes to a relay), after `proxyConsent`. A relay that hands the page
  back as it is (not JSON) has it read in its own character set too (v40.50, `relayPageText` → `decodePageBytes`: the
  headers' charset, else the page's `<meta>`, else plainly windows-1255 Hebrew → that — the browser's TextDecoder
  knows every label). **A page that publishes
  its recipe (v39.68 + Worker v106, audit C2):** `fetch-url` also returns `recipes` — the schema.org Recipe
  objects of its `application/ld+json` scripts (`ldRecipes`: @graph / ItemList / mainEntity followed, HowToStep
  and HowToSection, ISO durations, entities decoded, a raw line break escaped; only with a name, two ingredients
  and a step; at most 30) — and the app builds from them WITHOUT the AI (`ldToParsed` → `buildImportFromParsed`;
  `ldIngredient` splits "2 tbsp olive oil" / "1 כוס עדשים" into amount and name; `ldCategory` maps the
  category and keywords, English and Hebrew; the preview says "📄 Taken as the site itself publishes it"; a
  round-up becomes a collection). Too thin, or none: the AI reads the page. Otherwise ask
  Claude to return strict recipe JSON *in the original language* (`{name,category,difficulty,
  prep,servings,ingredients:[{a,n}],steps:[]}` or `{error:"no recipe found"}`). No recipe →
  offer **Save as video/link bookmark** (`showSaveAsVideoBookmark`).
- **Free‑hand text import** (`runFreehandImport`): same JSON extraction from pasted text.
- **Camera/photo scan** (`openCameraImport`/`processCameraImage`): downscale image
  (`resizeImageForVision`) and send to Claude vision to extract the recipe; keeps the original
  photo as its `scan` (v41.80).
- **Translate** (`openTranslate`/`runTranslate`/`applyTranslation`): translate name/ingredients/
  steps/notes to a chosen language and optionally apply back to the recipe.
- **Explore** (`runExplore`) and **Suggest** (`runSuggest`): brainstorm meal ideas / generate new
  recipes from chosen diet/meal/cuisine chips and counts, with one‑tap add. Both ask `AI_MODEL_SMALL`
  since v39.64 (audit C3: a list of ideas is a small job).
- **Nutrition** (`calcNutrition`): estimate the macros per 100 g of the finished dish (the panel's own label;
  the prompt asked per serving until v39.64), store as `nutrition`.
- **Diet auto‑tag** (`aiTagAllDiets`): tags untagged recipes with diet labels — since v39.64 twenty recipes per call
  (`DIET_TAG_BATCH`, `dietTagPrompt`: a numbered list, the answer a JSON object keyed by the number; tags outside
  `DIETS` dropped; a batch that fails leaves its recipes untagged, the run goes on; the small model).
- **Auto‑fetch photos** (`autoFetchMissingPhotos`): for photoless recipes, translate Hebrew names
  to English if needed, Pixabay‑search, download + compress the top hit into `photo`.
- **Help assistant** (`openHelp`/`askHelp`): in‑app Q&A bot with a big `HELP_SYSTEM_PROMPT`
  describing every feature; quick‑question chips; can surface detail cards.
  **v39.91:** an answer about adding a recipe ends with the assistant's `[CLIP:ADD-RECIPE]` line, which the app turns
  into the 🎬 How to add a recipe button (above).
  **v39.42:** it must name each feature by the words on its own buttons — a WhatsApp import ("upload to the server")
  and how to use 💬 Ask my WhatsApp groups were missing, and five settings; Self Test `help_knows_whatsapp_import`
  reads those buttons' labels and the Ask window's lines and fails when the prompt does not say them.
  **v39.43:** `help_names_every_menu_item` — every item of ⚙️ / ··· More / + Add Recipe / 📁 Files & backup and every
  button under an open recipe must be named in the prompt (read off the app), so a new feature cannot go unexplained.
- **🗓️ Work Planner reading** (`planRead`, v40.05): a recipe's method split into work and quiet blocks, with the
  equipment each occupies, once per recipe (kept in the household's plan), `AI_MODEL_SMALL` — see 1b.8.
- **`extractJSON(raw)`**: robustly pulls JSON out of a possibly chatty AI reply (strips code
  fences, finds the first balanced `[...]`/`{...}`).

---

## 10. Import / Export / Backup

> **Backups carry the languages (v36.83).** `backupPayloadWithLanguages()` — used by
> "Backup — Save" and the automatic folder backup — adds `languages`
> (`{kind:'tonys-recipes-languages', v:1, from, langs:{code: {strings,…}}}`), read from the cloud
> when signed in and online (a device keeps only one language), else the device's own. Restore
> offers them after the recipes (full access only); 🌐 → Put back a language → "From a backup or a
> languages file" accepts a backup, an old exported file or a published `i18n/<lang>.json`. `backupJson()` stays synchronous and without them.

- **Excel EXPORT was removed in v28.5** along with the QR code — both were unused and cost a
  CDN library each. Do **not** rebuild them. Excel *import* remains (`.xlsx` via SheetJS).
- **`xlsx` and `mammoth` load ON DEMAND** via `loadScriptOnce()` (5.11), never from `<head>` —
  there is a test pinning this. Only Firebase compat 12.19.0 and GSI are in `<head>`.
- **Collections (v36.0)** — a new kind of recipe alongside the ordinary one and the clip.
  A themed round‑up ("10 recipes with chestnuts") imports as ONE record whose **`parts`**
  array holds the individual recipes: `{uid, name, by, servings, prep, notes,
  ingredients:[{a,n,g}], steps:[]}`. `g` is the article's own ingredient sub‑heading inside
  one recipe ("for the sauce"). **`parts` is the single source of truth** — a collection's
  own `ingredients`/`steps` stay EMPTY and `allIngredients(r)`/`allSteps(r)` are how every
  read‑only consumer (search, pantry, one‑away, nutrition, Word, print, share, Bring!) sees
  the whole thing. `isCollection(r)` is **derived from `parts.length`**, never stored.
  Each part's `uid` is minted at import, so "⤴ Make its own" produces the same recipe
  identity on every device. All four import paths share `multiRecipePrompt` +
  `buildImportFromParsed`; one recipe in the array is an ordinary single import.
  `splitCollection` turns the whole thing into separate recipes;
  `promotePartToRecipe` lifts one out, and collapses the collection back to an ordinary
  recipe when only one part is left. Ticks are namespaced per part (`ing-p0-3`). A
  collection shows neither a prep/servings/difficulty line nor a nutrition panel, because
  it has no single value for either.
- **Long articles are extracted IN PIECES, never in one call (v36.1).** v36.0 asked for a
  whole ten‑recipe round‑up in one answer of up to 16,000 tokens. Nothing streams through
  the Worker (it does `await r.json()`), so that is minutes of a connection with no bytes
  on it — the thing Anthropic's docs say not to do without streaming — behind one
  unchanging spinner. `extractRecipesFromText(text, hint, onProgress)` is the single entry
  point all import paths use. Over `MULTI_SPLIT_OVER` (7,000 chars) it runs a cheap
  outline pass (`multiOutlinePrompt`, 1,500 tokens) for the recipe titles, cuts the
  article at them with `sliceByTitles`, and extracts each slice separately at
  `MULTI_CONCURRENCY` 3 via `mapLimited`. **A title the AI paraphrased is not in the text:
  it is skipped, never given a guessed position** — its recipe stays inside its
  neighbour's slice, where it is still read. Fewer than two locatable titles falls back to
  one call capped at 8,000 tokens over 24,000 chars of text. **A failed slice costs one
  recipe, not the import**; `_partial`/`_expected` carry the count and the preview says it
  out loud, because 8 recipes that should have been 10 look exactly like 8 recipes. Below
  the threshold it is still ONE call — do not make a single recipe pay for three round
  trips.
- **Link round-ups (v36.2).** Some pages hold no recipes at all — ten names, ten ratings,
  ten photo credits and ten links reading "to the recipe". Every heading is correctly
  refused for having no content, so the import came back empty. When the ordinary
  extraction yields `kind:'none'` AND the page had links, `runUrlImport` falls through to
  `extractRecipesFromLinks`: one cheap call asks which links are individual recipes, then
  each is opened through `fetch-url` and imported as the ordinary single recipe it is,
  `MULTI_CONCURRENCY` at a time, capped at `LINK_ROUNDUP_MAX` (12). Picks are
  **de-duplicated by href** — a real round-up links each recipe three or four times (its
  rating, its prep time, its button). The round-up's own wording wins for the name; each
  recipe's `source` is ITS page, not the round-up's.
  - **The Worker returns `links[]` or none of this is possible** — the text pipeline turns
    every `<a>` into its label and discards the href. Collected from the STRIPPED html
    (raw html returns the whole site navigation). **This list is what the app then
    fetches**, so: http(s) only, SAME HOST, no fragments, no duplicates, no self-link,
    capped at 80. It must never become a way to make the Worker fetch anywhere on
    anybody's behalf. The host check alone stops `javascript:` and `mailto:` (no
    hostname); the scheme check is what stops `ftp://same-host/…`.
- **What was read, as it was written (v41.57).** Every reading (page, text, file, photo, screenshots, translation) carries `AI_AS_WRITTEN`: copy amounts, units, times and temperatures as they are, leave empty what is not
  written, `[?]` where it cannot be read. And the app checks: `readNotThere(recipes, text)` compares every number of the answer (each way it can be meant: "1,500" is 1500 and 1.5) with the numbers of the text, words included
  (`NUM_WORDS`, twelve languages; 1 is never asked about). What is not there is listed above ✓ Add (`readCheckHtml`): shown, never changed, never stored (`_check` is taken off before the recipe is made).
  `unEntities` reads "&frac12;", "&#189;", "&deg;" of a page through a `<textarea>` (nothing in it runs), for the page's own data and for what the AI is given.
- **`normUrl` keeps the address's question** minus what shares and adverts add (`NORM_URL_NOISE`): `Recipe.php?id=7` is not `?id=8`.
- **Collections and the duplicate check (v36.2).** `confirmImportParsed` routes a
  collection to `confirmImportCollection` and **returns a promise** so a test can await
  the real entry point. `applyParsedOntoRecipe(r, parsed)` is the one place a parse is
  written over an existing recipe; it handles parts and flat content in both directions
  and **returns false when there was nothing to write**, which every caller must treat as
  a refusal — v36.1 treated it as success and discarded a ten-recipe parse. A collection
  is duplicate-checked PART BY PART (`collectionDuplicates`), one dialog for all matches,
  and two parts can never replace the same recipe. `historySnapshot`/`restoreVersion`
  carry `parts`, or version history is empty for every collection.
  `removePartFromCollection` drops a part without creating a card;
  `collapseCollectionIfThin` is the shared one-part rule and takes the remaining part's
  NAME.
- **Every AI call is bounded and failures are classified (v36.1).** `aiTimeoutMs(maxTokens)`
  → a finite `AbortSignal.timeout` on the fetch: 30s + 25ms a token (`AI_MS_PER_TOKEN`, v39.82 — an answer at 40
  tokens a second still arrives), capped at 180s; before this there was no
  signal at all and a stalled connection hung the app forever. `aiRetryable(e)` retries
  **only** 408/409/425/5xx and bare network errors — **never a 4xx, never an abort/timeout,
  never a rate limit**. Retrying what cannot succeed is what turned a permanent failure into
  "stuck, possibly in a loop": five attempts with 2/4/8/16s of backoff. A
  `stop_reason: 'max_tokens'` reply is rejected as `TRUNCATED:` rather than handed on as
  half a JSON document — and **`TRUNCATED:` is NOT retryable** (v36.3): same prompt, same
  `max_tokens`, so retrying it is five paid calls that cannot succeed. v40.79 (kitchen-reports #93, a URL import's
  outline cut off at 1,500 tokens): a cut-off answer is asked for ONCE more with twice the ceiling (up to `AI_GROW_MAX`,
  8,000; the time budget grows with it; logged as `ai`), and only if that is cut off too is it `TRUNCATED:`. Only the
  words written are billed, so the larger ceiling costs nothing unless the answer is that long. And a cut-off answer is
  never put in the AI cache (it used to be, before the check, so the same question got the half answer back). Everything thrown
  from inside that `try` must be classified by `aiRetryable`, including new guards. `ai` and `import` are `LOG_KINDS`, and the import path logs — it
  logged **nothing** before v36.1, so turning logging on during the hang showed an empty
  panel.
- **Word** (`.docx`): **built by hand** as an OOXML zip — `makeDocxBlob` + a tiny `buildZip`
  (store‑only, CRC32) — no library for export. Import `.docx` via **mammoth** 1.6.0 (`vendor/libs/`)
  (`parseWordText`). Three things here are load‑bearing and were all wrong before **v35.1**:
  - **Photos are embedded for real**, not noted. `dataUrlToBytes` decodes the data URL and
    `imagePixelSize` reads the intrinsic size straight out of the JPEG SOF marker or PNG IHDR —
    `makeDocxBlob` is synchronous, so `new Image()` is not available, and `<wp:extent>` must carry
    real dimensions or Word draws the photo to a guessed box. **JPEG stores height before width**;
    getting that backwards silently rotates every landscape photo. A package needs all four of:
    the `word/media/*` part, a `<Default Extension=…>` in `[Content_Types].xml` (missing one makes
    Word reject the *whole file*, not just the image), an image relationship, and a matching
    `r:embed`. Image relationship ids start at **2000** so they cannot collide with the hyperlink
    ids, which start at 10 and grow with the number of recipes carrying a source.
  - **The picture is `<wp:inline>`, never `<wp:anchor>`.** Inline gives it a line box of its own, so
    it can never be drawn on top of the text. Anchored is how photos end up printed across the
    ingredients.
  - **The heading is the recipe name only — no `r.emoji`.** The emoji is the app's
    on-screen stand-in for a missing photo; a printed document gets the photo itself, and
    the glyph rendered as a tofu box wherever the reader's font lacked it.
  - **Hebrew is a complex script to Word.** Every style declares `w:rFonts` with a **`w:cs`** slot
    (Arial — on Windows, macOS and Word Online, and it covers Hebrew and Cyrillic); Word picks the
    Hebrew font from `w:cs`, not `w:ascii`, and with the slot empty it chooses per machine, which
    renders names with missing glyphs on one box and correctly on another. Every `w:sz` needs its
    `w:szCs` twin for the same reason. Hebrew paragraphs also get `<w:bidi/>` and their runs
    `<w:rtl/>`; without them Word lays Hebrew out left‑to‑right. **LibreOffice guesses all of this
    far more forgivingly than Word**, so a LibreOffice render is not evidence that Word is happy.
  - OOXML property order is a **schema sequence, not a suggestion**: `w:pStyle` first in `w:pPr`,
    `w:bidi` after `w:pBdr` and before `w:spacing`/`w:jc`, and `w:rtl` last in `w:rPr`.
  - `buildZip` values may be a string **or a `Uint8Array`**. Running image bytes through
    `TextEncoder` mangles everything above 0x7F and yields a broken‑image placeholder.
- **The file import in every language (v40.88):** its "📂 Reading <file> (<kind>)…" toast goes through
  `i18nPhrase('📂 Reading {1} ({2})…')` (the file's name in it made each one a key of its own, never found on the
  screen), and a collection's count is an element of its own, in the collection page's own words (`<span
  class="coll-count">📚 4 recipes in this collection</span>`, the category in another). v40.93: never list a shape that is
  a hole and one common word ("{1} recipes"): `i18nTemplatesOf` makes it a template answering every line that ends so,
  and tools/translate-new.mjs takes a line a template answers out of the shared translations when the app is not listed
  as asking for it — the linked kitchen's "📥 Save a copy to my recipes" went in every language. A retired key goes on
  tools/i18n-retired.json (out of the central store at the next release); Self Test `i18n_listed_shapes_stay_narrow`
  tries every listed shape on every Hebrew key.
- **PDF/HTML/TXT** import supported by `importFromFile` (accept
  `.xlsx,.xls,.docx,.doc,.pdf,.html,.htm,.txt`), plus a **drag‑and‑drop** zone (`handleFileDrop`, which hands the
  file to `importFromFile`) and the native **File System Access API** picker (`importViaFilePicker`) as an option.
  The spreadsheet and Word readers load on first use (`loadScriptOnce`) — nothing may test for them before that load
  (v39.27: a leftover `typeof XLSX` check had made every first .xlsx of a visit fail since v28.5). A saved web page is
  parsed with `DOMParser` (inert: no scripts, no fetches) and has no layout, so `innerText` is `textContent`: each
  block element ends its line and each table cell gets " | " before the text is taken ("Serves 4", "1 cup" had become
  "Serves 41 cup"). An old binary `.doc` is not read (save it as .docx). Self Test `import_file_and_drop` sends a
  .xlsx (reader not yet loaded), .docx (the app's own export), .html and .txt through both routes to a stand-in AI.
- **Backup**: `backupSave` writes a single JSON `{version, exportedAt, nextId, recipes, photos,
  settings}` where inline data‑URL photos are **de‑duplicated** into a `photos` map and replaced
  by `__photo__N` refs. `backupRestore`/`backupRestoreFile` reverse it and re‑hydrate. Backup
  buttons are on every device (v39.28; they were hidden on phones before). **Restore is the app's most destructive action — see §4c** for the
  confirmation and validation it must carry. `backupIsOverdue()`/`checkBackupOverdue()` nudge
  after 30 days (5d.1); the nudge never claims a backup happened.
- **Exports use a plain `<a download>` + blob URL and nothing else.** `downloadBlob` is
  synchronous: it makes an object URL, sets `download`, clicks, and revokes the URL **a minute later** (v39.28: a phone
  asks "Download?" first and may fetch the file only after the tap; FileSaver.js waits 40 s for the same reason). The
  backup goes through it too (it had its own copy that revoked at once). On a phone the backup's notice says where the
  file is kept (iPhone: Files › Downloads; Android: Downloads). Until **v35.0** it
  base64‑encoded the whole blob through a `FileReader` so it could POST it to a local Python
  daemon on `127.0.0.1:27182` that wrote the file itself, because Chrome saved Tony's Hebrew
  filenames as `Download`. **The cause was his machine's locale, not the browser and not the
  app** — Chromium sanitises download filenames against the character encoding of its *process*
  locale, and `/etc/default/locale` was handing the session `LANG="en_IL"`, the non‑UTF‑8 twin of
  `en_IL.UTF-8`. Fixing that fixed `<a download>`, `showSaveFilePicker` and server‑sent
  `Content-Disposition` simultaneously, all three having failed identically before.
  **Do not add a local helper back.** Besides being unnecessary, the one we had took its target
  directory from the request body: CORS stops a cross‑origin POST from being *read*, not from
  being *sent*, so any website open in any browser could write a file anywhere the user could.
  A file‑writing daemon whose only client is a public web page cannot be secured, because any
  token it checks ships in `index.html`. `sec_no_local_save_helper` fails if it returns, the
  `connect-src` loopback exception included. Full account in `docs/history/traps.md`.

---

## 11. Bring! shopping‑list integration

- **Send** (`openBringModal`→`bringConfirmSend`→`sendItemsToBring`): pick ingredients as
  checkboxes, POST `bring-add` to the Worker. On success, deep‑link `bring://` then fall back to
  `web.getbring.com`. **Amounts sent match the recipe view's current scale/unit** — `openBringModal`
  runs each ingredient through `cvtIng()`/`scaleAmt()` using `viewMult`/`viewUnit` (only when
  `recipeId === viewId`, since Send‑to‑Bring is reached from the view screen) and both the
  displayed checkbox labels and the amounts actually sent (`_bringScaledAmounts`) use that scaled
  value — never the raw unscaled `ingredient.a`.
- **Token lifecycle**: Bring tokens expire ~weekly. **The Worker is the only authority on
  whether a token is still good.** `checkBringTokenStatus(probe)` POSTs `bring-token-status`;
  the Worker decodes the KV/env token's JWT `exp` (and, with `probe`, makes a live call) and
  returns `{configured, exp, daysLeft, expired, valid}`. `renderBringTokenStatus()` renders only
  that answer. A stale `bring_token_expiry` may produce "last known …" or "status unknown", and
  **must never assert "expired"** — the token is shared via KV, so any device that didn't itself
  perform the refresh holds an out-of-date copy, which is precisely what used to produce false
  "Bring! token expired" messages. Refresh flows:
  - **Relay** (`openBringAutoRefresh` → `bring-relay.html`) opens in a **normal tab, never a
    sized popup**: a popup window has no bookmarks bar, so the 🛒 bookmarklet is unclickable
    there. The relay cannot read Bring!'s localStorage (different origin), so it presents the
    bookmarklet and a copyable one-line console snippet instead of polling pointlessly.
  - **Bookmarklet** (`showBringBookmarklet`): a `javascript:` snippet the user runs on
    `web.getbring.com` that POSTs `bring-settoken`. The shared secret is stored per-device in
    `tonys_bring_settoken_secret` and entered by hand — **never shipped in `index.html`**, which is
    public. The bookmarklet runs off-origin, so it must inline literal headers rather than calling
    any app helper. The same
    modal offers a **paste-the-token** field (`submitManualBringToken`) for when no bookmarks bar
    is available at all.
  - **Expired modal** (`showBringTokenExpired`/`openBringForTokenRefresh`) polls `bring-lists`
    until the token works again, then re-checks the real expiry and retries the queued items.

- **The per-device secret must have a way in.** The bookmarklet modal refused to open without a
  secret and pointed the user at "⚙️ Settings → Bring!" — **which did not exist**. The only input
  for the secret lived inside the modal that the missing secret prevented from opening: a closed
  loop with no way in, shipped, and asserted twice in a review without anyone opening the menu.
  When an error message names a route, **open that route and confirm it exists.**
- **Report the reason the server actually gave.** The bookmarklet read `d.message`; the Worker
  sends `d.error` on 503/403/400 — so every failure displayed `Failed: undefined`, which says
  nothing and cannot be acted on. `bringFailureMessage(status, rawText)` is a real module-scope
  function that tries `error`, then `message`, then the raw body, and it is **inlined into the
  bookmarklet via `.toString()`** so the off-origin copy and the in-app copy cannot drift; a test
  pins that. `updateBringToken` had the identical defect independently — when a response-shape
  bug is found, grep for every other reader of that same response.
- **The old set-token secret `tonys-recipes-2024` is DEAD and must never be reused.** It was
  hard-coded in a public repo and is in git history permanently (§2a).

---

## 11a. Keeping your place, and step timers

**There is no Cook Mode.** It existed until v27.6 and was removed on request: the whole recipe
should be visible at once. Do not reintroduce a step-at-a-time view.

**Line marker.** Every ingredient and step carries `data-line="ing-N"` / `data-line="step-N"` and
an `onclick="markLine(...)"`. A single absolutely-positioned `#lineMarker` inside `#lineMarkHost`
is moved by setting `top/left/width/height`, all transitioned — that is what makes it *slide*;
toggling a class per `<li>` would cross-fade in two places instead. Only one line is ever marked.
Tapping the **same** line twice within 320 ms clears it, as does double-tapping the recipe body:
keying the gesture to the line rather than to the clock alone matters, because running a finger
down a list taps several lines quickly and that must move the marker, not wipe it. The position
is stored per recipe under `tonys_linemark` and re-applied after every re-render (`drawView`
re-measures via `positionLineMarker(false)`), so scaling, unit switches and reopening the recipe
never lose it.

**Step timers.** Durations found by `findStepTimers()` render as `.cook-timer-btn` countdowns
inside the step. These lived in Cook Mode but were never part of it; they survived its removal.
`clearCookTimers()` runs on every re-render and when the recipe closes (v40.15: and lets their server rings go). v40.15 —
counted by the clock (`_cookTimers[key].ends`), and handed to the Worker to ring a locked phone (`bellSet`, §1b.8).
**Nothing is stored:** the
time is read from the step's words every time the recipe is drawn, so a better reading gives every
recipe its timers at once (v40.14 — Tony thought older recipes lacked them; it was Hebrew steps that
were never read). `findStepTimers(text)` → up to three `{secs, label}`, in the order written, one per
length, 5 s to 24 h. It reads (regexes built once in `stepTimerRx()`; no look-behind — older iPhones):
- a figure + a unit of any of the app's languages: Hebrew דקות / דקה / דק' / ד' (׳ ’ too), שעות / שעה,
  שניות; ru мин/минут/час/ч/сек; fr min/heure/h; de Min./Minute(n)/Std./Stunde(n)/Sek.; es/pt
  minuto(s)/hora(s)/segundo(s); it minuti/ore/ora; hu perc(ig)/óra/másodperc; ar دقيقة/دقائق/ساعة/
  ساعات/ثانية; ja 分 (not 分の — "3分の1" is a third)/時間/秒; zh 分钟/小时/秒 — a unit never runs into a
  letter ("5 mint", "2 handfuls"); figures 1.5, 1,5, 1½, 1 1/2, ½, and Arabic-Indic / Persian / full-width
  digits (mapped one for one first, so places stay);
- a range as its SHORTER time ("25–30 minutes", "20־25 דק׳", "2 or 3", "5 a 10" → the first: look then;
  until v40.13 the longer one), "and a half" / וחצי / y media / et demie / 半 after the unit;
- hours and minutes as one: "1 h 30", "1h30", "1:30 hours", and any two readings in falling units with
  only a comma / and / ו / y / et / und / e / и between ("1 hour 30 minutes", "שעה ו-20 דקות", "שעה ועשרים
  דקות");
- words: English a/an/one…twelve, fifteen, twenty(-five), thirty, forty(-five), fifty, sixty, ninety +
  unit; half an hour, a quarter of an hour, three quarters of an hour, an hour and a half, half a
  minute; Hebrew number words (שתי, שלוש, חמש, עשר, עשרים…, masculine forms too) + unit; שעה (with
  ו/כ/ל only), חצי שעה, רבע שעה, שלושת רבעי שעה, שעה וחצי, שעה ורבע, שעתיים (וחצי / ורבע), דקה וחצי,
  דקותיים, חצי דקה; Chinese 半小时.
Never: "דקות" without a number (also "thin": פרוסות דקות) — "דקה" alone only as כדקה / לדקה / במשך דקה /
עוד דקה / דקה אחת / דקה או שתיים; "בשעה" (at eight; while…) and "משעה"; "a second batch" (under 5 s);
over a day ("48 שעות"). Where readings overlap, the one that starts first, then the longer, wins.
Self Test `step_timers_every_language` (54 steps in eleven languages, and a Hebrew recipe showing ⏱ 10:00
and ⏱ 1:30:00 on its steps but none on "פרוסות דקות").

**Voice (3.7)** is scoped to the marker: `handleVoiceCommand()` understands next / back / repeat /
clear / ingredients / steps in English and Hebrew, clamps at the first and last line, and is
deliberately incapable of reaching any function that writes data.

---

## 11b. Scaling, and the cooking log

**Scaling (3.3)** offers three routes to the same multiplier, all kept on purpose:
- the `×0.5`, `×1`–`×4` buttons (`multPreset` → `setMult`; ×5 and ×6 went in v39.76),
- **Dynamic** (v39.76; Tony: "open up both the servings and amount of ingredients to changes by the user. Changing each
  of the values should automatically change all other values to fit it… reflected in the Methods as well"): the last
  button of the row, `toggleDynamic()`, `viewDynamic` (kept as `scale_dyn_<id>` = '1'). While on, the servings input is
  a text box that takes any number, and `ingredientLinesHtml` draws each amount that begins with a number
  (`dynBase(cv) !== null`, on the amount AFTER unit conversion and BEFORE scaling) as `<input class="dyn-amt"
  inputmode="decimal" data-dyn="<line key>" data-base="<its own number>" aria-label="<the ingredient>">` followed by
  the rest of the amount as words (`.dyn-rest`: the unit, or "-3 tbsp" of a range). **As it is typed (v39.78; Tony:
  "The values in Dynamic should be updated as I type.")**: `oninput="dynLive(this)"` — when the box holds a number
  whose share is between ×0.01 and ×100, `viewMult = dynParse(typed) / base`, `viewDynAnchor = { key, text }`, the
  scale is saved, and `dynRefresh(this)` updates IN PLACE (the view is never redrawn while typing — a redraw replaces
  the box in hand and closes a phone's keyboard): every other `.dyn-amt` (from its `data-cv`, the amount after unit
  conversion and before scaling) and `.dyn-rest`, the servings box (`data-dyn="servings"`, `data-base`), the
  `.serv-reset` button's `hidden`, the ⚠️ note under each ingredient list (`dynRefreshWarnings` with `awkNoteHtml`),
  and the words of each step (`dynRefreshSteps`: `stepLinesHtml` again into a detached list, then only the nodes
  before a step's timer `<br>` are swapped — ticks, marks and ⏱ buttons stay). On `change` (`dynSettle`) a box that
  does not hold such a number gets the recipe's own number back. The `viewDynAnchor` makes the box typed in show
  exactly what was typed, while every other value is the usual `scaleAmt` + `fmtAmt` rounding. `dynParse`: 300, 1.5, 1,5, 3/4, 1 1/2, ½, 1½ — NaN otherwise; a value ≤ 0, junk or
  a share outside 0.01–100 just redraws. `dynNumber` shows the servings (whole, or one decimal). A tap in a box stops
  at the box (`event.stopPropagation()`), so it does not mark the line. A multiple turns Dynamic off; Dynamic again
  turns it off and keeps the scale. A line `.dyn-hint` under the row says what to do. The recipe is never changed.
  Self Test `scale_dynamic`. And
- a **"Make it for [N] servings"** stepper (`setServings`/`nudgeServings`), rendered only when
  `parseServings(r.servings)` finds a number — a recipe whose servings field reads "—" gets no
  control rather than a broken one. `viewMult` becomes fractional (6 from a base of 4 → ×1.5),
  which the persisted `scale_<id>` key and the Bring! integration both already handle.

`fmtAmt` rounds to what a cook can measure: nearest 5 above 100, whole above 20, half above 2,
quarter above 0.5. `scaleAmt` **preserves the author's spacing** — "200g" → "300g", never
"300 g"; the old code inserted a space into every scaled amount, including those sent to Bring!.
(v41.57: thirds are exact below 10, quarters up to 10; see 8b.) `awkwardCount()` flags a bare fractional count of a countable thing ("2.5 eggs") and the view
shows a note, because that is a rounding decision for the cook, not a measurement.

**Cooking log (3.5):** `markCooked` opens `#cookLogOverlay` for an optional 1–5 star rating and a
note; *Just log it — no note* preserves the original one-tap behaviour, and a missing modal falls
straight through to `commitCooked`. Entries append to `r.cookLog` (`{id, at, rating, note}`, capped at
50, sanitised in `normalizeRecipe`). Entries carry a unique `id`: `at` is a display timestamp and
repeats, so keying deletion on it removed every entry written in the same millisecond. `avgRating` averages only the *rated* cooks. Deleting a log
entry must **not** change `cookCount` — the count is how many times it was cooked, not how many
notes survive. `duplicateRecipe` clears the log along with the count.

---

## 11c. WhatsApp group knowledge

WhatsApp exposes **no API** for reading group content, and libraries that automate WhatsApp Web
breach its Terms of Service and get numbers banned. The feature therefore reads WhatsApp's own
*Export chat → Without media* `.txt` files, and nothing else.

- **Sources** (⚙️ Settings → 💬 WhatsApp Groups, `openWaSetup`):
  - **remote** — a folder of `.txt` files served over HTTPS plus an `index.json`
    (`["a.txt"]` or `[{"file":"a.txt","group":"Family Food"}]`). `waRefreshFolder()` replaces all
    remote entries, because re-exporting yields the whole history again. Reachable from the phone
    only while the phone can reach GitHub — see **cloud** below.
  - **local** — files imported into the browser (`waImportFiles`), stored in IndexedDB
    (`tonys_recipes_db` v2, store `wachats`, `{id, group, text, addedAt}`).
  - **cloud** — Firestore, added in **5f.8 (v29.6)** for devices that cannot reach GitHub at all
    (Tony's employer-managed iPhone blocks `github.com` and `api.github.com` outright, which kills
    the folder *and* every upload route to it). `chat_<slug>` holds metadata only; the text lives
    in `chatpart_<slug>_<n>` documents chunked to `WA_CLOUD_CHUNK` (700 000) **bytes**. The head
    range query (`chat_` … `` chat` ``) cannot see the parts, so listing chats never drags the
    text down with it; `loadCloudChatText` fetches on demand and caches in IndexedDB under
    `cloud:<file>`, keyed by the head's `updatedAt`. `waRefreshCloud` merges these into the index,
    and a cloud copy supersedes the folder copy of the same file. Covered by the existing
    `match /shared/{document=**}` rules — no rules change was needed.
  Chat text stays out of **localStorage** and out of the legacy single recipe document — a year of
  group chat is megabytes. Per-document storage (5.4) is what made the cloud source viable at all:
  the 1 MiB ceiling is now per chat part rather than per collection.
- **Reading** (`waTextFromBuffer`): "Export chat" produces a **ZIP containing `_chat.txt`**, on
  both iOS and Android — renaming it `.txt` does not make it text. Both sources read bytes and
  sniff the `PK` header, unzipping via `DecompressionStream('deflate-raw')` (no library). Central
  directory is parsed for the entry offsets; `_chat.txt` is preferred, any `.txt` accepted.
- **Parsing** (`waParse`): handles the iOS `[dd/mm/yyyy, hh:mm:ss] Name: text` and Android
  `dd/mm/yyyy, hh:mm - Name: text` shapes, strips bidi control characters, joins continuation
  lines onto the previous message, drops `<Media omitted>`-style system lines, and drops short
  group-housekeeping notices via `WA_SYSTEM_RE` (joined / left / created / changed subject, plus
  Hebrew equivalents). The length guard matters: a long message that merely contains "left"
  ("I left the brisket in overnight") must survive. A real 11,000-line export reduced to ~5,800
  actual messages this way.
- **Retrieval** (`waSearch` → `waBuildContext`): term scoring by **substring** match, which is
  what makes Hebrew prefixes (ה/ו/ב/ל) work without a stemmer. Each hit drags messages `i-2 … i+5`
  into the context, because the *answers* almost never repeat the question's words
  ("230C on a preheated tray" shares nothing with "what temperature for focaccia").
- **Asking** (More → 💬 Ask my WhatsApp groups, `openWaAsk`/`waAsk`): the prompt requires the AI
  to collate *every* relevant answer, lead with a single `**Best answer:**`, list other viable
  options with who suggested them and their trade-offs, name disagreements explicitly, attribute
  claims, and use only the excerpts. Sources shown behind a `<details>`.
- **Harvesting** (More → 🧺 Recipes hiding in my chats, `openWaLinks`) — **5f.9, v32.7–v32.8.**
  A chat export keeps every shared link as plain text, and years of them are invisible. Two lists:

  - **Links.** `waExtractLinks` de-duplicates on `waNormalizeUrl`: host without `www`, path
    without a trailing slash, query **kept but sorted** with tracking parameters removed
    (`utm_*`, `fbclid`, `gclid`, `igshid`, `ref`, `si`, …), fragment dropped. The query is *not*
    dropped wholesale — sites put the recipe id there (`?p=123`) and collapsing it would merge
    unrelated recipes. Each row keeps who shared it, when, and the surrounding words, because a
    bare URL is not decidable. `waLinkIsNoise` flags only what cannot be a recipe by
    construction (group invites, `wa.me`, maps, Zoom) — guessing which domains are "recipe
    sites" would hide YouTube and Instagram, which is where most of them come from.
    **`waLinksAlreadyImported` must compare on the same `waNormalizeUrl`** as de-duplication, or
    "already have it" and "these two are the same" can disagree.
  - **In-text recipes.** `waScoreRecipeText` — *scored*, never keyword-matched. A recipe shows
    several signals at once (quantities with units, cooking verbs, a section heading, an oven
    temperature, a list shape) and must say both **what to use and what to do**: without that
    discriminator a shopping list scores as a recipe. Biased toward recall, because a human
    reviews the list — a false positive costs a glance, a miss loses the recipe.

  Both feed the importers that already exist — `openUrlImportModal(url)` and
  `openFreehandModal(text)`. **One URL importer and one parser**, never parallel copies.

  **The panel STAYS OPEN and the importer is raised above it** (`waImportOne` →
  `waRaiseOverImportPanel`, z-index 1200). `#waLinksOverlay` carries an inline `z-index: 900`
  and `.modal-overlay` is `200`, so an importer opened while the panel is up renders *behind*
  it and the button appears to do absolutely nothing. That shipped: "Import this" was dead for
  a release while "Parse this into a recipe" worked, purely because the second one happened to
  close the panel on its way past.
  The first fix was to close the panel — which worked, and threw away the reader's place in a
  969-row list on every single import. `openFreehandForForm` already had the right pattern
  (raise the stacked overlay above the edit form); use it. Clear the raised z-index on close,
  or the next un-stacked open inherits it. After an import, refresh the panel in place
  (`waHarvestRefreshImported`) so "already saved as …" and the Imported badge update —
  but **do not renumber**, for the same reason dismissing does not: it shuffles rows under
  the reader mid-list.

- **Selecting, dismissing and numbering — 5f.10.**
  - **Import queue.** Tick rows, then "Import selected (N)". **Closing one importer
    SKIPS that item and moves on — it must not abort the batch.** It did, and a
    single "Could not fetch this page", closed by the user exactly as anyone would,
    silently ended the run after one import: the whole feature read as "Import
    selected only imports one". Two other paths had the same effect and are just as
    easy to miss — `confirmImportChecked`'s duplicate-**replace** branch saves a
    recipe and closes the overlay without telling the queue it succeeded, so a
    replace looked identical to a cancel. Since cancelling no longer stops
    anything, a fixed chip shows "Importing 3 of 7 — Stop" while a batch runs: a
    batch you cannot see and cannot stop is worse than no batch. Both importers are modal and need
    the user to review what was parsed, so a batch cannot be silent — but it can *advance
    itself*. Every import route ends at `importParsedNow`, and every modal closes through
    `closeM`, so the queue hooks **those two points** rather than the importers: a save advances
    to the next, closing without saving stops the queue and hands back the panel with the
    remainder still ticked. Selection with no batch action is decoration; "opens the first,
    reopen the panel for the next" is barely better.
  - **Two dismiss buttons, and the distinction is the point.** 🚫 *Not a recipe* means the
    scorer was **wrong** — it stores the score and the signals that produced it. 🙈 *Not
    interested* means the scorer was **right** and Tony does not want it — it deliberately
    stores **no** signals. Dismissals are keyed by **content** (the same key as selection), so a
    later rescan that re-finds the same message must not resurrect it; keying by row position
    would. They persist with the saved list, and `waUndismissAll` is always offered, because a
    permanent action taken by one tap needs a visible way back.
  - **What "not a recipe" is honestly for.** Nothing in this app trains anything, and a rebuild
    must not imply otherwise. The false-positive pile is surfaced in the **copied report**
    (`waHarvestText`) with each item's score, signals and a preview, plus the rate among
    everything surfaced — so a *person* can read it and change `WA_QTY_RE`, the weights or the
    floor in a later release. That human-in-the-loop route is the whole justification for it
    being a separate button; claiming anything more would be a promise the code cannot keep.
  - **Link noise is a NEGATIVE classifier** (`waClassifyLink`, v33.0). The first
    version flagged only invites and maps, on the principle that guessing which
    domains are "recipe sites" would hide the YouTube and Instagram links Tony
    actually uses. That principle is right, but a real chat produced **969 links**
    whose top was entirely workshop sign-ups, AliExpress gadgets, bank notices and
    Waze pins — he dismissed 62 by hand before asking for this. Being unopinionated
    made the feature unusable, which is its own kind of wrong.
    So it never decides what IS a recipe, only what provably is not, by category:
    booking platforms, shops (marketplaces + the specific shops the chat links to),
    invites, maps, banking/government/insurance, technical reference, the app's own
    URLs, profile *roots* as opposed to posts, and promotional message text
    (`הרשמה`, `סדנה`, `מקומות אחרונים`, `מבצע`, `₪`, "I just found this on
    AliExpress"). Two safeguards make it safe: **nothing is deleted** — noise is a
    flag the UI hides behind a labelled checkbox — and **any recipe signal in the
    URL or the surrounding message rescues a link from every rule**, because a
    false negative loses a recipe while a false positive costs one tick.
    Beware generic path rules: `/item/` looked like a shop path and was hiding
    every `food.walla.co.il/item/…` recipe. The shops that use `/item/` are named
    by domain anyway. Test against real rows, not invented ones.
  - **"Viewed" and "Imported"** (`waSeenState`). 969 links take several sittings, so
    an eye per row marks how far you got — grey, then green. `imported` outranks
    `viewed`, and is set **only by the importer**, never by the eye: the app must
    not claim an import that never happened, and tapping the eye must not downgrade
    a real one.
  - **Row numbers are assigned when the list is BUILT, not on every repaint** (`waRenumber` /
    `waRowNo`). Dismissing #3 leaves `1, 2, 4, 5` — the gap is deliberate, so nothing moves
    under the reader's finger and it is visible that something went. Numbers close up the next
    time the list is displayed afresh: reopening, switching tab, a finished scan, or restoring
    hidden rows. During a **live scan** they do keep pace, because the list is genuinely growing
    and re-sorting, and frozen numbers would not match the order on screen. A headline count
    sits above the tabs.

  The scan is **chunked**: `waHarvestAcc` is fed one message at a time and `waRunHarvest` yields
  every `WA_SCAN_CHUNK` (250) messages, so the tab paints and the controls respond. Pause parks
  the loop on a promise, Stop keeps everything found so far, and **closing the panel while
  paused resumes it** rather than stranding the loop forever. Results render as they arrive
  (throttled to `WA_RENDER_MS`, 400 ms), selection is keyed by content so it survives re-sorting,
  and the finished list is saved to IndexedDB (`harvest:v1` in the existing `wachats` store —
  nothing enumerates that store, so it cannot be mistaken for a chat).

  **Delta refresh uses position + a fingerprint, NOT timestamps.** Tony asked for timestamps;
  they are ambiguous in exactly the wrong way — `03/04/2026` is 3 April or 4 March depending on
  the exporting phone's locale, there is no timezone, and two messages in the same minute are
  indistinguishable — so comparing them would silently skip or silently re-scan. A WhatsApp
  export is append-only, so message *N* is always message *N*: `waMarkOf` stores the count plus
  `waChatSig` (a fingerprint of the **first** message), and `waDeltaStart` resumes at the stored
  count only when that fingerprint still matches and the chat has only grown. A re-export that
  starts elsewhere, or a shortened one, forces a full re-read of that chat. The last timestamp is
  stored too, but only to *show* how current the list is.

  **Chats load concurrently** (`WA_LOAD_CONCURRENCY = 4` lanes over `waLoadOneChat`) — it was a
  sequential `await` in a loop, so the wait was the sum of every round trip while the CPU idled.
  Results are placed back **at their own index**, never pushed as they land: the delta watermark
  counts positions within a chat, so ordering by which request finished first would corrupt it.
  One chat failing must not lose the others; it goes into `problems` and the rest still load.

- **Automation limits, stated honestly:** the export step cannot be automated on any platform.
  The upload afterwards can — on iPhone, a Shortcut accepting a file from the Share sheet and
  PUTting it to `/repos/<owner>/<repo>/contents/whatsapp/<file>`. **That whole route dies on a
  device where GitHub is blocked** — a managed phone — which is what the `cloud` source above is
  for: import the export on the phone and it syncs through Firestore instead.

---

## 12. Sharing, email, misc utilities

- **Share app** (`openShareAppModal`): WhatsApp / copy link. **The QR code was removed in v28.5**
  (with the qrcodejs CDN dependency) — do not rebuild it.
- **Share recipe** (`toggleShare`/`rText`): native share, WhatsApp (`doWhatsApp`), email
  (`doEmail`/`showEmailModal`), copy (`doCopy`).
- **Gmail API send** (`getGmailToken`/`sendViaGmailApi`): uses the Gmail send scope and a
  user‑provided OAuth client id (`openGmailSetup`, stored in `tonys_gmail_client_id`) to send
  formatted recipe emails; falls back to a copy‑paste hint.
- **Measurement converter** (`openCalcModal`/`convertUnits`): Weight/Volume/Temp/Length with a
  live two‑way calculator.
- **Print** (`printRecipe`): print‑friendly recipe window (`buildPrintHtml`, escaped).
- **Email preview** (`showEmailModal` → `rHtml`): the preview iframe is **sandboxed** and every
  recipe field is escaped — see §4a. This is where the audit found the app's one real XSS.
- **Family Access Control** (`openAccessControl`): manage member emails + roles
  (read/write/admin), stored locally and in Firestore, and **generate copy‑pasteable Firestore
  security rules** (`updateAccessRules`) that gate `shared/**` by `request.auth.token.email`.
- **Payments** and **Deployments** modals: static reference cards linking to every console
  (Anthropic billing/keys, Cloudflare Worker edit/settings, Firebase, GitHub, Google Cloud/
  YouTube quota, Resend — the recipe e-mails, v39.16) and the two helper downloads. Rebuild these as informational panels.
- **PWA install** prompts: Android `beforeinstallprompt` banner + iOS "Add to Home Screen" hint,
  each dismissible and remembered.
- **Version check** (`checkAppVersion`): poll `version.json` (no‑store); when it differs from
  `APP_VERSION` show an update banner (`swUpdateNow` posts `SKIP_WAITING` to the SW and reloads). **Not only at the
  start** (v39.31 — Tony: on his iPhone a new version was announced only after closing and reopening the app; an
  installed app on a phone is brought back, not started, and `reg.update()` sees only sw.js): `checkAppVersionSoon(why,
  force)` asks again when the page becomes visible (at most every 5 minutes), on a `pageshow` from the back-forward
  cache, on `online`, every 30 minutes while visible, and on a pull-down (signed in or not). A re-check logs "A newer
  version is on the server" once; **Later** / ✕ (`swUpdateLater`) keep that version quiet for two hours (a newer one
  still speaks; a fresh start always does). Self Test `ver_rechecks_while_open`. **The pull-down** (v39.32 — Tony: "Please
  make pulling the app down check for new versions") asks at once, signed in or not, is not quieted by Later (it is
  someone asking), waits for both answers (`checkAppVersion` hands back `{ server, newer }` or `{ error }`) and says
  what it found in one notice: "🆕 vX is ready — tap Update now below", or "✅ Up to date: the recipes, and the app (vX)"
  / "✅ Updated from the cloud — and the app is the newest (vX)" / "✅ The app is the newest (vX) — sign in to sync your
  recipes". Each sentence in its own `toast()` call: the translations' reading of the source (`i18nScrapeSource`) does
  not follow a `?:` choice — two older pull-down notices had never been translated for that reason.
- **Times in the reports are the device's own** (v39.31, `reportTime`, `reportZone`): the Self Test report's "run at"
  (with the zone's name), its error lines, Sync Health's heading and the last backup — "2026-11-04 00:39:28 UTC+2",
  never bare UTC (Tony: "Please use Israel time. I find it difficult to convert from UTC.").
- **Toasts** (`toast`), **dropdown/modal helpers** (`toggleDrop`, `closeDrop`, `closeM`, `bgClose`).
- **Print** (`buildPrintHtml`/`printRecipes`/`printRecipe`): builds one **valid** document for one
  or many recipes (page‑break between them) and opens it to `window.print()`. The `<style>` MUST be
  closed — an unclosed one makes the parser swallow the whole body as CSS and print a blank page.
  A blocked pop‑up must be detected (`window.open` → null) and reported, not thrown.
- **Bulk actions** on the `#selectBar`: `exportRecipesToExcel`/`exportRecipesToWord` take a list and
  back both "export all" and "export selected"; `uniqueSheetName` de‑duplicates Excel sheet names
  (XLSX throws on duplicates). `printSelected` prints all selections as ONE document.

**Escaping (security‑critical):** recipes are AI‑parsed from arbitrary web pages *and* shared
between family members through Firestore, so recipe text is untrusted. Every field interpolated
into `innerHTML` must go through **`escH()`** (text; null‑safe, newlines → `<br>`) or **`escA()`**
(attribute values; also escapes quotes). This covers name/category/prep/servings/difficulty/emoji/
ingredients/steps/diets/source/photo in `renderGrid`, `drawView`, `rHtml` and `buildPrintHtml`.
Unescaped, a recipe named `<img src=x onerror=…>` executes JavaScript in every family member's app.
Untrusted HTML *files* are parsed with **`DOMParser`** (inert), never `innerHTML`.

---

## 13. Built‑in Self‑Test suite (`⚙️ → 🧪 Self Test`)

A first‑class feature — recreate it. `SELF_TESTS` (in `self-tests.js`) is an array of about
**290 checks** (v36.83; 196 at the time of the breakdown that follows) in 13 groups —
**Features (48), UI (28), Cloud Sync (26), WhatsApp (24), Storage (15), Import/Export (13),
CRUD (10), Network (8), CSS (7), Core and Modals (5 each), Backup (4), Performance (3)** —
covering (among others) IndexedDB photo round‑trip and photo‑free localStorage, the Firestore
photo‑split (`slimRecipeForCloud`/`byteLen`/`isSizeError`), phone grid columns, view‑mode
persistence, shared‑URL prefill, unit conversion, and HTML escaping. The modal
(`openSelfTest`/`runSelfTests`) lets the user pick tests by group, runs them sequentially with
live ✅/❌ status, and for failures shows a **detail card** with error, impact, a suggested fix
(`SELF_TEST_FIXES`), and — where available — an **"Apply Runtime Fix"** button that patches the
running session (e.g. re‑inject `:root` CSS vars, define a missing `sortMode`, call
`renderGrid()`). Network tests ping the Worker health, AI round‑trip, `fetch-url`,
`photo-search`, and `instagram-fetch` (treat IG 404 as pass, only 500 as fail).

### A test must be able to fail: the knock-out check (v39.25)

`tests/selftest-knockout.js` (Tony, 3 Nov 2026: "make sure all the self test tests are indeed testing what they are
supposed to test") runs every test, then again with each app function it calls replaced by one that does nothing, one
at a time; a "passed anyway" is confirmed in a fresh page (one knock-out can leave the page changed for the next), and
a TypeError in the test's own set-up is told apart from its own assertion failing. `--subject` knocks out the
functions the test's NAME points to (on GitHub: Actions → Self Test knock-out check, started by hand, ~20 min).
Tests that reach the app through an event or through manage.js are checked by
editing the app by hand. Patterns that made tests vacuous, and the cure: reading a grid an earlier call had filled
(empty it first — `_gridOnly(name, fn)` shows only the probe recipe whatever is filtered, `_cardOf(id)` finds its
card); flipping a flag by hand instead of calling the app (`toggleFav`); checking that a function exists, or reading
its source text, instead of running it; measuring CSS of something never shown; counting every request instead of the
ones under test (the app's background requests land in the window too).

### There are TWO suites, and passing one proves nothing about the other

`tests/run-self-tests.js` drives `SELF_TESTS` in a headless browser and only ever loads
`index.html`. `tests/worker-cors.mjs` imports `cloudflare-worker.js` and drives it with plain
`Request` objects. **Run both before every push.** The v34 CORS regression was green on the
self-test suite for two releases while every server-side feature was dead, because the suite had
no visibility into the Worker at all.

CI also runs a third, cheaper check: `version.json` must agree with all four version strings in
`index.html`. Run it locally too — **CI only fails after the push**, which is exactly how v32.2
reached Tony's phone with a backwards update banner.

### A run ends with a summary and a **Copy** button

The report is one plain-text block carrying everything needed to diagnose a failure without
asking a follow-up question: counts by group, every failure with its id, group, name and error,
the app and Worker versions, user agent, viewport, theme, online flag, recipe/photo counts,
storage backend, sign-in state, and the last errors from `recentErrors()` — a 20-entry ring
buffer (`recordError`, plus an `unhandledrejection` hook) that exists because a toast is gone in
three seconds and takes the only account of the failure with it. Tony pastes that block straight
into a chat; the design goal is that no reproduction step is ever needed.

### CI was red for 19 releases and nobody noticed

The syntax-check step (step 5 of 9) matched the literal `<script>` written *inside* the CSP
explanation comment near the top of `index.html` — "the whole app is one inline `<script>` with
inline handlers" — captured the prose after it up to the next `</script>`, and reported a syntax
error in English text. Nothing was ever wrong with the app.

The damage was downstream: a failing step **skips** the ones after it, so the self-tests, the
version guard and the Worker checks all reported "skipped" from v31.1 to v32.7. The workflow ran,
went red for a phantom, and verified nothing — through the CSP work, the Storage migration, two
Worker outages and the WhatsApp purge. It stayed invisible because every one of those checks was
being run by hand anyway, so they always passed and the red cross never changed anything visible.

> **Rules:** blank HTML comments before scanning for scripts (blank, don't delete — line numbers
> stay honest); make a **zero** match a failure, since a matcher that matches nothing must never
> report a pass; and **look at CI after pushing**. A red tick nobody reads is worse than no CI,
> because it looks like coverage. Also verify the steps *ran* — a workflow whose later steps all
> say "skipped" is not a passing build, and the deploy workflow is always green because it only
> uploads.

### A test must not depend on the environment it happens to run in

`stor_photos_to_storage` asserted `storageReady() === false`. That is only true where Firebase is
absent — i.e. in CI — so it passed in CI for ever and failed on Tony's real, signed-in browser.
Restoring the wrong assertion still passes headlessly, which is the proof that CI could never
have caught it. Assert the *invariant* (a photo's bytes never reach the backup) rather than the
ambient state of the machine.

**Write a test for every behavioural change, then MUTATE THE CODE TO PROVE THE TEST FAILS.**
This is the single most valuable practice in the project's history and it is not optional.
Several tests here were written, passed, and were later shown to assert nothing:

- `chunks.join('') === original` "proved" chunking preserved emoji — but JS strings are UTF-16,
  so concatenation silently reunites a split surrogate pair. It passed with the guard removed.
  The honest assertion is a UTF-8 round trip per chunk, which is what Firestore actually stores.
- A folder-listing filter was tested through its predicate alone; reverting the *caller* to the
  old behaviour left every test green.
- A "all chats are searched" test built the message array by hand, so a loader crippled to stop
  after the first chat still passed. It has to drive `waLoadAllMessages` itself.
- An assertion that grepped for `Math.max.apply` matched the *comment* explaining its removal.
  Four more failed the same way: a retired secret matching its own comment, a `workerHeaders`
  check satisfied by a comment, an error string present but unreachable, and a confirmation
  guarded by `false && askConfirm(...)`. **Never assert on source text when you can assert on
  behaviour** — every one of these was converted to a behavioural check.
- `stor_firebase` used a document that had since been deleted as its "lightweight read". A read of
  a *missing* document still resolves, so the check would have reported a healthy connection
  against an entirely empty Firestore. Assert `snap.exists`, not merely that the read returned.

- A Hebrew fixture for the recipe scorer had no cooking verbs, so the discriminator zeroed it
  whether or not the thing under test worked. **A negative test proves nothing unless the
  property under test is the only reason the result is negative.**
- The harvest tests never covered a long shopping list, so deleting the "what to use AND what to
  do" discriminator entirely broke nothing.
- A de-duplication fixture had only one surviving query parameter, so the sort that makes
  parameter order irrelevant could be deleted freely.
- `wa_cloud_wiring` grepped `String(waLoadAllMessages)` for `'cloud'`. Splitting the per-chat
  load out to allow parallel loading broke the test while the behaviour was untouched — the same
  source-text anti-pattern as above, one release later. It now stubs the cloud reader, forbids
  the network, and checks which one is actually called.

**The `if (false && ...)` sweep — run it on every source-text assertion in the suite (v34.1).**
Take each `String(fn).indexOf('X')` check, break the BEHAVIOUR while leaving `X` in the source
(`if (false && cond)`, `(false ? call() : fallback)`), and see whether anything fails. Nineteen
such assertions existed; **thirteen were false-greens**, including the guard against the photo
overwrite that had destroyed a real collection, the email preview's iframe `sandbox`, the
duplicate check on import, the offline merge on load, and the confirm before deleting a cloud
chat for every device. This anti-pattern was already documented here with five past instances and
the suite still had thirteen live ones: **documenting a trap does not remove it — only the sweep
does.** Convert each to a behavioural drive (stub the collaborators, call the real function, check
what it produced). The sweep is **complete as of v34.2: zero source-text assertions remain.** The last
holdouts were on the dormant Firebase Storage path, and `stor_photos_to_storage` was deleted
outright rather than converted — Storage needs a paid plan Tony has ruled out, so the test only
ever asserted text about code that cannot run. **The Storage CODE is therefore now untested**
(`uploadPhotoToStorageBucket`, `migratePhotosToStorage`, `storageMigrationPending`,
`markStorageUnavailable`, the ⚙️ migration box). Either delete that path too, or restore its
tests before switching Storage on — do not leave it half-covered and assume it works.

**Two binding traps that make a stub silently do nothing.** A top-level `let`/`const` (e.g.
`heroPhotoTargetId`) is **not** a window property: `window.heroPhotoTargetId = 9301` creates a
shadow while the real binding stays null, and the function under test sees no change — assign the
bare identifier instead. And stubbing `closeM` to a no-op leaves a modal open for every later
test; let it close, or restore the DOM in the `finally`.

**Mutating on PURPOSE, to find the gaps, is a separate exercise from mutating to validate a new
test — and it is how the worst holes were found.** Pick the code where a defect is silent,
destructive or irreversible, mutate it, and see what the suite notices. In v34.0 that exercise
put eight mutations through the data-safety paths; three were caught by existing tests (a
local-only recipe surviving a load, the cloud-first merge, `nextId` never regressing) and **five
survived**. `repairMissingPhotos` — the only route back for a device whose photo flags were
already lost — turned out to have **no test at all**, and every one of its four properties could
be broken silently. Two more were in `mergeRecipeLists`: nothing checked which copy wins when the
same recipe is edited in two places, and nothing checked that a renumbered recipe drops its photo
flags. A suite of 180-odd tests can still be blind to the functions that matter most; only
mutation shows you where.

A related trap from the same round: **a test that fails honestly on its first run is doing its
job.** The new collision fixture failed because it had no `uid`s, and identity is decided by
`uid` — so its two recipes were the *same* recipe and the older correctly lost rather than being
renumbered. The fixture was wrong, not the code. Read the failure before assuming which.

When a mutation unexpectedly survives, check the mutation actually applied before concluding the
test is weak — `perl` without `/g` hits the first match in the file, which twice was a different
call site entirely. And **restore the file in a `finally`**: a mutation that makes the suite
*hang* rather than fail will kill the harness on timeout and leave the mutation on disk.

Two practical notes for a mutation run: never edit the file while the harness is cycling it (it
rewrites the original after each run, so the edit silently vanishes), and treat a **timeout as
CAUGHT** — for an infinite-loop bug, "the suite produced no result at all" *is* the detection.

---

## 14. Visual design system (CSS)

CSS variables on `:root`:
```css
--cream:#FAF7F2; --warm-brown:#5C3D2E; --terracotta:#C1440E; --gold:#D4A843;
--ink:#1C1A18; --muted:#8A8279; --border:#E8E0D5; --card-bg:#FFFFFF; --bg:#FAF7F2; --green:#2E7D32;
```
- Fonts: `Playfair Display` (titles, italic accents in gold) + `DM Sans` (everything else),
  each backed by a Hebrew face — **Frank Ruhl Libre** and **Heebo** respectively (5b.1). Neither
  Latin face has Hebrew glyphs, and CSS resolves font-family per *glyph*, so the Hebrew face must
  come after the Latin one in every stack. Without it Hebrew titles fall back to an OS serif.
- Buttons: `.btn-primary` terracotta, `.btn-secondary` translucent‑white on brown,
  `.btn-gold` gold.
- Cards: 12px radius, 1px `--border`, hover lift + soft brown shadow; difficulty pills
  `.easy/.medium/.hard` in green/amber/red.
- Filter chips: pill‑shaped, brown‑fill when active; favourites chip terracotta; diet/clip chips
  green.
- Modals: fixed overlay `rgba(28,26,24,0.6)`, cream sheet, 16px radius, `slideUp` cubic‑bezier
  entrance, always‑visible white circular close button with an enlarged tap target; 200px hero.
- Meta note: many title/card blocks are `text-align:right` and use `dir="auto"` because content
  is frequently Hebrew — **RTL support is a first‑class requirement**, not an afterthought.
- Skeleton loaders on first paint when there are no local recipes yet.
- Respect safe‑area insets (`env(safe-area-inset-*)`) for iOS standalone.

`<head>` essentials: viewport with `viewport-fit=cover`; `mobile-web-app-capable` +
`apple-mobile-web-app-*` metas; `theme-color #5C3D2E`; manifest link; apple‑touch‑icon; an inline
SVG favicon (the fork/flame mark); the fonts' stylesheet `fonts/fonts.css` (woff2 files beside it, OFL
licence in `fonts/LICENSE.txt`; the legal pages use `fonts/legal-fonts.css`); and the app's own copies
of **Firebase compat (app/auth/firestore)** from `vendor/`. **xlsx, mammoth, jszip and Google GSI are
NOT in `<head>`** — they load on first use via `loadScriptOnce()` (5.11); the three libraries from
`vendor/libs/` (SheetJS **0.20.3**, `xlsx-0.20.3.full.min.js`, from cdn.sheetjs.com since v39.69 — npm stops at 0.18.5, which has CVE-2023-30533; mammoth 1.6.0, jszip 3.10.1), GSI from Google. The service worker keeps `vendor/` and the woff2 files cache-first
(their names carry the version) and `fonts/*.css` network-first. qrcodejs and the Excel export were
removed in v28.5.

---

## 15. Boot sequence (`initApp` IIFE at the end of the main script)

1. `loadLocal()` → if local recipes exist, hide the login screen and render immediately.
2. Read the offline‑queue flag.
3. `renderFilters()` + `renderGrid()`.
4. `handleShareTarget()` (process any `?url/text/title`).
5. `checkAppVersion()`.
6. If no recipes, paint 4 skeleton cards.
Firebase auth state then updates everything asynchronously. Register `sw.js` for PWA/offline.

---

## 16. Acceptance checklist (definition of done)

- [ ] App loads offline from cache; installs as a PWA on Android and iOS.
- [ ] 5 seed recipes appear on a fresh install; adding/editing/deleting persists to
      `localStorage` and (when signed in) syncs to Firestore, including multi‑device merge.
- [ ] Google sign‑in works; sync‑status pill reflects state; sign‑out clears the listener.
- [ ] All AI actions round‑trip through the Worker and degrade gracefully on billing/key/quota
      errors with the friendly modal.
- [ ] URL/Instagram/YouTube/free‑hand/camera/file imports all produce correct recipe JSON or a
      video bookmark; RTL Hebrew renders correctly throughout.
- [ ] Hand‑rolled Word export/import and JSON backup/restore (with de‑duped photos) work, and a
      Hebrew filename survives the download. If it does not, the fault is the machine's process
      locale — see §10; do **not** add a local save helper back. **There is no Excel export** —
      it and the QR code were removed in v28.5 as unused; do not rebuild them.
- [ ] Bring! send + all three token‑refresh paths function; expiry pill accurate. The per-device
      secret can be entered from a route that **exists**, and a failure shows the server's reason
      rather than `undefined` (§11).
- [ ] **🧺 Recipes hiding in my chats (§11c)** finds links *and* typed-out recipes in **Hebrew**,
      shows a live count with an ETA while it works, can be paused and stopped, keeps what a
      stopped scan found, saves the list, and refreshes only the delta. Open it against a
      collection containing a **hand-typed recipe with no `source`** — that combination froze the
      whole tab in v32.7 (§4e).
- [ ] **A failed URL import offers free-hand THERE**, with the URL carried across
      so the recipe still records its source (§10). Telling the user to close the
      modal and find another menu, when they usually have the page open already, is
      a dead end with extra steps.
- [ ] **Every button in that panel actually does something visible.** Tap "Import this" with the
      panel open and confirm the importer appears *in front*; tick several rows and confirm
      "Import selected" walks the whole queue; dismiss a row and confirm it is gone after a
      rescan and after a reload, and that the rows above it keep their numbers until the list is
      displayed again.
- [ ] **Dark mode is checked for every new panel.** Any block that hardcodes a light background
      while its text uses theme variables becomes unreadable the moment the theme flips — that
      shipped for the nutrition panel (`.nutrition-panel` hardcoded `#f5f0ea`), and the values
      were reported unreadable on a real phone. Define the dark overrides in the same commit.
- [ ] Scale/units/nutrition/cook‑count/favourites/recent/sort/search/select‑mode/print/share all
      behave as described.
- [ ] Self‑Test modal runs, reports pass/fail, and runtime fixes apply.
- [ ] **No real secret is committed**; Worker holds `ANTHROPIC_API_KEY`, `PIXABAY_API_KEY`,
      `PEXELS_API_KEY`, `UNSPLASH_ACCESS_KEY`, `YOUTUBE_API_KEY`, `BRING_SETTOKEN_SECRET` and the
      Bring token/KV; Firebase web config may be embedded. `APP_SHARED_KEY` ships in the client
      and is documented as a speed bump, not a secret.
- [ ] **Worker access control (§4a1):** a request from an unlisted origin is not echoed back an
      `Access-Control-Allow-Origin`; a wrong app key gets a 403 **that still carries CORS**; an
      unset `BRING_SETTOKEN_SECRET` returns 503 rather than falling back to a default; `health`
      answers without a key and reports what is configured. `node tests/worker-cors.mjs` passes.
- [ ] **The app key travels in the request BODY**, so old-app/new-Worker and new-app/old-Worker
      both work without a synchronised deploy.
- [ ] **Rules (§4d):** `firestore.rules` says `allow create, update` — never `allow write` — so
      the admin-only delete rule genuinely restricts; a write-role member's refused deletion shows
      up in Sync Health instead of looking like a bug.
- [ ] **CSP (§4a.6):** sign-in, URL import via the CORS-proxy fallback, every lazily loaded
      library, and "Use this Photo" against an arbitrary image host all work with the policy on.
- [ ] GitHub Actions deploys to Pages on push to `main`; `version.json` bump triggers the
      in‑app update banner, the badge shows the **running** version, and one tap of Update Now
      actually lands the new build (it must clear the caches — see §4b).
- [ ] **The update banner fires only for a strictly NEWER server version** and never loops: with
      `version.json` deliberately set one release *behind* the build, no banner appears at all.
- [ ] **Security (§4a):** a recipe named `" onerror="alert(1)` renders inertly in the email
      preview, the print view, the shared page and the grid; `safeUrl('javascript:alert(1)')`
      is `''`; the preview iframe is sandboxed.
- [ ] **Honesty (§4b):** no message claims a copy, a grant, a revocation or an update that has
      not been verified; refused cloud deletions appear in Sync Health.
- [ ] **Destructive actions (§4c):** restore confirms before replacing anything and survives a
      backup with no `exportedAt`.
- [ ] **Photos (§5a):** clearing IndexedDB with the app signed in loses no photo — they come back
      from the cloud on the next load.
- [ ] **Accessibility:** every ✕ has an accessible name; dialogs trap Tab and return focus;
      the recipe card focus ring paints (`:focus:not(:focus-visible)` for the reset, ring rule
      last); Hebrew recipes put ingredients on the right via `dir="rtl"` on the grid container.
- [ ] **No listener or blob-URL leaks:** opening and closing the mobile filter panel repeatedly
      leaves at most one document click listener bound.

---

## 17. Rebuild order (suggested)

1. Scaffold `index.html` skeleton: `<head>` (metas, fonts, vendored scripts, CSS variables + full
   stylesheet), header, filter bars, grid, and empty modal shells.
2. DATA section (constants, seed recipes, state vars) + `localStorage` load/save/migrate.
3. `renderFilters` + `renderGrid` + search/sort/filter/select‑mode.
4. View modal + Add/Edit modal + ingredient table + scaling/units/nutrition/cook‑count.
5. `cloudflare-worker.js` + `aiCall` + `extractJSON`, then every AI feature. Write
   `tests/worker-cors.mjs` **at the same time as the Worker**, not after — §4a1 is what a
   Worker without tests costs.
6. Import/Export/Backup. `downloadBlob` is a plain `<a download>` + blob URL and nothing else —
   see §10 before adding any other save route.
7. Firebase auth + Firestore sync + offline merge + remote‑change banner.
8. Bring! integration + `bring-relay.html`.
9. Sharing/email/Gmail/converter/print/access‑control/deployments (no QR — removed v28.5).
10. WhatsApp group knowledge (§11c), including the Firestore chat source.
11. PWA (`manifest.json`, `sw.js`, icons, install banners, version check) + Self‑Test suite.
12. `.github/workflows/deploy.yml` and `self-tests.yml` (both suites, the version-agreement
    check, four device profiles, the built test copy, rules + end-to-end sync on the Firebase
    emulator, contrast/phone/axe scans); `tools/build.js` and the test copy on Cloudflare Pages;
    the site root repo serving `/__/auth/` (§1a); publish `firestore.rules` by hand in BOTH
    projects; deploy; smoke‑test with the Self‑Test modal, then
    walk the acceptance checklist in §16 — including the security, honesty, Worker, rules, photo
    and accessibility rows, which are the ones a rebuild is most likely to miss.

> Keep everything in one `index.html` with inline CSS/JS and its few vendored libraries. Prefer clarity and
> parity with this spec over modernization. When in doubt, match the observable behaviour above.

---

- **Sub-titles (v36.4)** — heading lines inside a recipe's ingredients AND its method,
  with per-line indentation. Shapes: an ingredient is `{a,n,ind?}` or `{sub}`; a step is a
  plain string, `{t,ind}` when indented, or `{sub}`. `normalizeIngredientLines` /
  `normalizeStepLines` own the coercion and are used by BOTH `normalizeRecipe` and
  `normalizePart`, so a list renders the same wherever it lives. They also fold v36.0's
  per-ingredient `g` into heading lines — **there is one grouping mechanism, not two**.
  **`allIngredients`/`allSteps` mean the COOKABLE CONTENT and always have**; the ~20
  consumers (search, pantry, one-away, nutrition, Bring!, scaling, Word, print, share)
  depend on that. `ingredientLines`/`stepLines` include the headings and are for
  renderers only. `ingredientLinesHtml`/`stepLinesHtml` draw both the ordinary view and a
  collection's sections; step numbers count real steps only, and a heading gets no
  `data-line`, so it cannot be ticked. `stepsToText`/`textToSteps` are the textarea form
  (`# ` heading, leading spaces indent) that the method toolbar writes for you.
  `reapplyLineStructure` restores the shape after translation and **drops it when the
  line counts disagree** rather than guessing.

## 18. How this app is judged

Two qualities matter more than features, and both were learned the hard way:

**It must tell the truth.** Every message the UI shows is a claim, and a claim the code has not
verified is a bug — not a cosmetic one. The version badge that displayed the server's version
instead of the running one turned three separate stale-cache incidents into hunts for bugs that
did not exist. "Removed member" that had removed nothing read as a revoked permission. §4b is not
style guidance; it is the specification.

**A failure must leave a way forward.** A dead end is treated as a bug here. An AI failure offers
paste / open / bookmark; an unreadable cloud document repairs itself on the next save; a photo
missing from IndexedDB comes back from the cloud; a rate-limited photo source hands off to the
next instead of stopping. Where the app genuinely cannot proceed — a device whose administrator
blocks GitHub — it says so plainly and points at the route that does work, rather than pretending
or quietly doing nothing.

**And it must be looked at.** Nearly every defect in this file's history was found by Tony using
the app, not by the suite: the frozen tab, the backwards update banner, the `Failed: undefined`,
the Settings entry that did not exist, the unreadable nutrition panel, the AI 400s, the Bring!
"Failed to fetch", the button that opened a modal behind another modal. In each case the tests
were green and the code read correctly. A suite is a ratchet against regression; it is not
evidence that a feature works. **Open the thing and use it** — on a phone, in dark mode, in
Hebrew, with a collection that has a hand-typed recipe in it.

The corollary for whoever rebuilds this: when a test passes, mutate the code and check it fails.
Roughly a third of the real defects in this project's history were found that way, and several
were hiding behind tests that had been green for months. When a mutation survives, the usual
cause is not a weak assertion but a **missing** one — the property was never stated at all.
