# Tony's Recipes — deployments and how the pieces connect

What runs where, who puts it there, and what depends on what. Written for Tony
and for whoever works on the app next. It holds **no secrets**: settings are
named, never given. Updated for **v41.57** (29 Dec 2026; the audit found the one before it, of v36.93, wrong about
what a push deploys).

For *why* things are the way they are, see [`CLAUDE.md`](CLAUDE.md) and the history under
[`docs/history/`](docs/history/). For a
full specification from which the app could be rebuilt, see
[`RECONSTRUCTION_PROMPT.md`](RECONSTRUCTION_PROMPT.md).

---

## 1. The picture

![Every site, service and function of Tony's Recipes, and how they connect](docs/architecture.png)

*People at the top; the three websites (the family app, the site root that
serves Google sign-in, and the orange test copy); the Worker and the services
it calls on the left; what each device keeps on the right; both Firebase
projects along the bottom — with the central languages every copy reads, and
the households (WP-D) that the move copies into, dashed because they are
built but not switched on. The code and CI are top left. **The picture is of v36.93**: the community copy
(mykitchennotes.community, its own Firebase project) and the jobs that now publish the Worker and the rules are not in it;
the tables below are current.*

Zoomable version: [`docs/architecture.svg`](docs/architecture.svg). Source:
[`docs/architecture.mmd`](docs/architecture.mmd) (Mermaid) — **update it with
this document**, then redraw both images (render the `.mmd` with Mermaid in a
browser, as `docs/README` below says).

---

## 2. Every component

| Component | Where it lives | Address | Source | How it gets there | Who |
|---|---|---|---|---|---|
| **My Kitchen Notes** (the live app) | Cloudflare Pages, project `my-kitchen-notes-beta` | https://mykitchennotes.community | repo `tonys-recipes`, branch **`beta`** | Cloudflare runs `node tools/build.js beta` on every push to `beta`. Pages Functions in `functions/` answer `/r/…` (a shared recipe's page) and `/my-list…` (the shopping list's icon). | Claude pushes; only on Tony's yes for that build |
| **Family app** | GitHub Pages | https://rozinante2004-hash.github.io/tonys-recipes/ (it forwards to the live app) | same repo, branch **`main`** | `.github/workflows/deploy.yml` on every push to `main`. The page served is `index.html` exactly as committed. | With every release |
| **Test copy** | Cloudflare Pages, project `tonys-recipes-test` | https://tonys-recipes-test.pages.dev/ | same repo, branch **`test`** | `node tools/build.js test` on every push to `test`, unless the commit's message holds `[CF-Pages-Skip]` (500 builds a month for all copies). The build rewrites `#appConfig` from `tools/environments.json`, marks the copy, swaps the icons, fetches the sign-in pages. | Automatic |
| **Site root** | GitHub Pages (Pages source: *GitHub Actions*) | https://rozinante2004-hash.github.io/ | repo **`rozinante2004-hash.github.io`**, branch `main` | Its own `.github/workflows/deploy.yml`, on push and **every Monday**: `404.html`, and Firebase's sign-in pages for the family project into `/__/auth/`. | Automatic |
| **Worker** `lively-bread-273a` | Cloudflare Workers | https://lively-bread-273a.rozinante2004.workers.dev | `cloudflare-worker.js`, `worker/wrangler.jsonc` | **"Deploy the Worker"** (`deploy-worker.yml`) on a push to `main` **or `test`** that changes it — **one Worker serves every copy, so a push to `test` is live for everybody**. The job reads its health back. Deployed: **v127**. | Automatic |
| **Firebase — My Kitchen Notes** | Google, project `my-kitchen-notes-beta` | https://console.firebase.google.com/project/my-kitchen-notes-beta | `firestore.rules` | **"Publish the database rules"** (`deploy-rules.yml`), after the rules' tests: with a push to `main` for the live projects, with one to `test` for the test project only. | Automatic |
| **Firebase — family** | Google, project `recipes-f379d` | https://console.firebase.google.com/project/recipes-f379d | `firestore.rules` | the same job | Automatic |
| **Firebase — test** | Google, project `tonys-recipes-test` (Firestore in `me-west1`) | https://console.firebase.google.com/project/tonys-recipes-test | `firestore.rules` | the same job, on `test` | Automatic |
| **Sign-in clients** | Google Cloud → APIs & Services → Credentials, one "Web client" per project | https://console.cloud.google.com/apis/credentials?project=my-kitchen-notes-beta · …?project=recipes-f379d · …?project=tonys-recipes-test | — | Each lists its copy's `https://<host>/__/auth/handler` and the host. | Tony |
| **CI** | GitHub Actions in `tonys-recipes` | https://github.com/rozinante2004-hash/tonys-recipes/actions | `.github/workflows/self-tests.yml` | Runs on every push to `main` **and** `test` (§5); a commit that was already green is not tested twice. | Automatic |
| **Nightly backup** (v38.18) | GitHub Actions, 02:17 UTC | https://github.com/rozinante2004-hash/tonys-recipes/actions/workflows/backup-beta.yml | `tools/backup-firestore.mjs` | Every document of the live database, compressed and **encrypted**; kept 30 days as the run's file. Opened and put back with `tools/restore-firestore.mjs` and Tony's passphrase (§8). | Automatic |
| **Recipe e-mails — Resend** | Resend (resend.com), free plan | https://resend.com/emails · https://resend.com/domains | the Worker's `mail-recipe` | Key `RESEND_API_KEY` (a GitHub secret). 100 a day / 3,000 a month free; the app sends ≤ 90 a day, 15 per person; the owner is warned at 70%. | Tony (account, domain, key); automatic after |
| **New phrases** | GitHub Actions | https://github.com/rozinante2004-hash/tonys-recipes/actions/workflows/translate-languages.yml | `tools/translate-new.mjs` | After a release: adds the hand-made translations to the shared ones, and has whatever is missing translated. | Automatic |
| **Publish languages** (v36.91) | GitHub Actions | https://github.com/rozinante2004-hash/tonys-recipes/actions/workflows/publish-languages.yml | `tools/publish-languages.mjs` | Every 10 minutes: copies the central translations into `i18n/*.json` when they changed, commits to `main`, brings `test` level. Translation files only. | Automatic |
| **Store apps** (not in a store yet) | `android/`, `ios/` | `docs/play-store.md`, `docs/app-store.md` | shells around the live site | `android-build.yml`, `ios-build.yml` | Waiting for the stores' accounts |

The **🚀 Deployments** entry in ⚙️ (owner only) links to all of these for both
copies, built from `APP_CONFIG`.

---

## 3. Settings that are not in the code

Named here so they can be found; the values live only where stated.

**Worker variables and secrets** (GitHub's secrets, set on the Worker by "Deploy the Worker"; a few variables in the Cloudflare dashboard →
Workers → `lively-bread-273a` → Settings):

| Name | What it is |
|---|---|
| `ANTHROPIC_API_KEY` | Claude — every AI feature. Secret. |
| `APP_SHARED_KEY` | The app key the Worker expects from the page (the page's copy, `tonys-recipes-web-v1`, is the one documented exception to "nothing secret in index.html"). |
| `ALLOWED_ORIGINS` | Extra origins allowed to call the Worker — includes the test copy's address. |
| `AI_DAILY_MAX`, `AI_MONTHLY_MAX`, `RATE_LIMIT` | Spending and request limits. |
| `PIXABAY_API_KEY`, `PEXELS_API_KEY`, `UNSPLASH_ACCESS_KEY`, `YOUTUBE_API_KEY` | Photo search and video descriptions (Openverse needs none). |
| `GEMINI_API_KEY` (optional), `GEMINI_MODEL`, `VIDEO_DAILY_MAX`, `VIDEO_MAX_MB` | v43/v44 — the recipe said and shown in a YouTube video (`video-recipe`) or in a video file such as a screen-recorded reel (`?action=video-file`, deleted from Google after reading). Keep the key's Google project without billing. |
| `RESEND_API_KEY`, `MAIL_FROM` (optional), `RESEND_DAILY_QUOTA` / `RESEND_MONTHLY_QUOTA` (optional) | v98/v99 — the recipe e-mails through Resend: the key (Sending access); the sending address (default "recipes" at the community domain); the plan's quotas if not the free 100 a day / 3,000 a month. GitHub secrets, set on the Worker by "Deploy the Worker". |
| `BRING_API_KEY`, `BRING_USER_UUID`, `BRING_LIST_UUID`, `BRING_COUNTRY`, `BRING_TOKEN`, `BRING_SETTOKEN_SECRET`, KV `BRING_KV` | Bring! — the household's own list, directly (`bringDirect`). Best stored as *Secret* type. KV `BRING_KV` also holds, for 15 minutes, the pages Bring!'s official import reads (v42, feature `bring`, any user, no token). |

**Per-copy app settings** — `#appConfig` in `index.html` (the family's copy)
and `tools/environments.json` (what the test copy and My Kitchen Notes change): Firebase web
config, Worker address, owner, site address, feature switches (Bring! is **off**
on the test copy — it would write to the family's real list), and the sign-in
address (`authDomain`) — each copy signs in **on its own address** (§6).

---

## 4. Where the data lives

| Data | In the cloud (each copy in its own Firebase project) | Also on the device |
|---|---|---|
| **Kitchens** (households) | `households/{hid}` + `members`, `recipes` (one document each), `photos`, `chats`, `state`; `pending/{hid}:{email}`, `invites/{code}`, `deleteAsks` | the kitchen in use |
| Recipes | `households/{hid}/recipes/<id>` (the family's first layout, `shared/recipe_<id>`, is kept for the copy that forwards) | `localStorage`, photo-free |
| Photos | `households/{hid}/photos/<id>` | IndexedDB (`photos`) |
| Meal plan | `households/{hid}/state/…` | `localStorage` |
| **Shopping lists** | `shopLists/<key>` — the key is the right: whoever has a list's icon needs no account; `shopDoors` leads from a member to it; the first list also names the others (`lists`) and holds the kitchen's own departments (`own`) | `localStorage` |
| What is being written and not saved (v41.57) | — | `mkn_edit_draft`; its photo in IndexedDB |
| Interface languages | made in `i18n/<lang>` (anyone reads, the owner writes), published as `i18n/<lang>.json` with each copy | the one language in use |
| **Backups** | the nightly encrypted file (§2); a person's own: a `.json` file (download, or a chosen folder, by itself each day) with recipes, photos and languages | the folder handle |

The three Firebase projects share nothing. Changing a recipe on the test copy
cannot touch the live one's (Tony verified this).

---

## 5. Testing — where each check runs

| Check | Where | What it covers |
|---|---|---|
| **In-app Self Test** (⚙️ → 🧪, `self-tests.js`, ~600 checks) | Any device, either copy; the report names the copy | Everything a browser can see, plus network checks (Worker, AI, sign-in pages) |
| Headless Self Test × 4 profiles | CI | English; as Tony's phone is set up; as his PC is; Hebrew interface |
| Built test copy | CI | The whole suite again on `dist/` from `tools/build.js test` |
| Live build = source | CI | `tools/build.js live` must match `index.html` byte for byte |
| Version strings agree | CI | `version.json` and the four strings in `index.html` |
| Firestore rules | CI, Firebase emulator (`tests/firestore-rules.test.mjs`) | Who may read, write and delete what |
| End-to-end sync | CI, Firebase emulator (`tests/e2e-sync.mjs`) | Several signed-in devices (owner, writer, reader) syncing through a real Firestore, offline and back, with the SDK version the page loads |
| Backup and restore | CI, Firebase emulator (`tests/backup-restore.test.mjs`, v41.57) | A made-up database backed up, encrypted, put back and compared, names with `:` and `@` included |
| Worker | CI (`tests/worker-cors.mjs`) | CORS, origins, the app key, version labels |
| Contrast, phone chrome, axe | CI | Both themes at phone width; header budget at 390×844; accessibility of the page and every dialog |
| **The test copy itself** | https://tonys-recipes-test.pages.dev/ | Real devices, real sign-in, a separate database — anything touching Firebase, saving, sync or sign-in is tried here first |

---

## 6. How a change travels

1. Claude commits to **`test`** → CI runs; Cloudflare rebuilds the test copy
   (a striped orange "⚠️ TEST COPY" banner, orange frame, teal icon).
2. Tony tries it there and runs the Self Test.
3. On Tony's yes for that build, the same commit goes to **`main`** and **`beta`**: the live app, the family's page, the
   database rules and the languages follow by their own jobs. Every open copy offers "Update now" (it polls `version.json`).

Deployed by a push: the Worker (from `test` too, for every copy at once), the Firestore rules (live ones only with `main`).
**Never** by a push: Google Cloud settings, the site root's Pages setting, the stores.

---

## 7. What breaks if something is down

| If this fails… | …then |
|---|---|
| Cloudflare Pages | The live app does not update, and a first visit finds nothing; devices that have opened it before keep working from their own copy. |
| GitHub Pages / the `tonys-recipes` deploy | The family's old address does not forward. |
| **The site-root repo's deploy** (`rozinante2004-hash.github.io`) | **The family cannot sign in afresh** (already signed-in devices are unaffected). Check https://github.com/rozinante2004-hash/rozinante2004-hash.github.io/actions |
| The Worker | No AI, photo search, URL import or Bring!; recipes, sync and sign-in still work. |
| Firebase | No sync or sign-in; the app works from the device and catches up later. |
| Resend | Recipe e-mails are not sent: members are told and can use the share menu or Copy (a recipe), or their own mail (a sent recipe's link). The owner is warned (bar, e-mail, phone) at most once a day. |
| An employer-managed iPhone blocking github.com | The `whatsapp/` folder cannot be listed there; chats travel through Firestore instead. The Worker is **never** used to get around such a block. |

---

## 8. Putting a backup back

1. Download the wanted night's file from https://github.com/rozinante2004-hash/tonys-recipes/actions/workflows/backup-beta.yml (30 days are kept).
2. See what is in it (only the passphrase opens it): `BACKUP_PASSPHRASE='…' node tools/restore-firestore.mjs <file.mknb> --list`
3. Rehearse, into a project of nobody's: `… --restore --into <an empty project> --write`; or see what would be written: `… --restore`.
4. For real, on Tony's request only: `… --restore [--only households/<hid>] --write`. It writes over what stands there now and leaves alone what is
   not in the backup. What could not be written is tried again, then named, and the run ends as failed.

Proved with made-up data at every push (§5). **Not yet done with a real night's file**: it needs the passphrase, which only Tony has.
