# The iPhone and iPad app

A small app of its own (Swift, `App/`) around the copy's own site: the site opens in it, full screen, and stays the newest
version by itself — this is built again only when the shell changes. Tony, 23 Dec 2026: "Please start working on the apple
app store version."

| Build | Opens | Identifier | State |
|---|---|---|---|
| `trial` | the test copy | `community.mykitchennotes.test` | built and used in Apple's simulator on every push |
| `community` | My Kitchen Notes | `community.mykitchennotes.app` | compiled for a real iPhone, unsigned |

**Why not just the site in a frame:** Apple refuses an app that is only a repackaged website (guideline 4.2), and a page
inside an app can do less than one in Safari. So the app does what the page cannot, and the page asks for it:

| The page asks (`mknApp.call`) | The app |
|---|---|
| `timer.set`, `timer.cancel`, `notify.*` | timers are the phone's own notifications: they ring when it is locked, without a connection or an account (`Timers.swift`) |
| `inbox.*` | the app is in every app's Share menu (`Share/`): a link, a text or up to ten pictures wait in it until the app is opened. This replaces the iPhone shortcut |
| `google`, `apple` | sign-in in the phone's own window (`SignIn.swift`): Google refuses its sign-in inside an app's web page |
| `open` | another site opens over the app, or in its own app, never in place of it |
| `push.sub` | chat messages with the app closed: this phone's address at Apple's push service and its own keys (`Push.swift`). `Notify/` opens each message on the phone; Apple carries what it cannot read |
| `awake` | the page's own `navigator.wakeLock`, done by the phone (`bridge.js`): the web's needs a tap first, and a shared link's import begins by itself |
| `print` | the phone's print window |

It also hands files the site saves to the phone's share window, opens again where the phone took the page's memory, and
says so when the very first start has no connection. Everything after that works offline through the site's service worker
(`WKAppBoundDomains`). The page's side is `iosApp()` in `index.html`; the app answers only its own site.

## How it is built and tried

On GitHub's Mac, not in a Claude session (`.github/workflows/ios-build.yml`; free for a public repository):

1. `node ios/configure.mjs <trial|community>` writes `Generated/`: names, address, colour and identifiers from
   `tools/environments.json`, the app's own few words from `words.json` (12 languages), the pictures from `icon/`
   (`icon/draw.cjs` draws them from `logo.svg`).
2. `xcodegen` makes the Xcode project from `project.yml`. Neither is kept in the repository.
3. The store build is compiled for a real iPhone; the trial for the simulator, and used there: `Tests/` from inside the
   running app (what the page finds, offline, files, printing, the inbox, Google's question, a sealed message), `UITests/` by
   taps (a timer that rings with the app closed, a recipe from Safari's Share menu), then a chat message handed to it.
4. The pictures go into the job's log, small, and stay with the job for 14 days. Nothing is published.

## What waits for an account

Nothing here needs Apple's account. A build for a real iPhone does (`docs/app-store.md`), and then in
`tools/environments.json` → `ios`:

- `team`, the Team ID: turns on the site's links and saved passwords (`/.well-known/apple-app-site-association`, written
  by `tools/build.js`), chat notifications (with the Worker's secrets `APNS_KEY`, `APNS_KEY_ID`, `APNS_TEAM_ID`) and, with
  `signIn.apple`, Sign in with Apple.
- `googleClientId`: the iPhone app's own sign-in client at Google. Free, no Apple account needed: Firebase → Project
  settings → Your apps → Add app → iOS, with the identifier above (step by step in `docs/app-store.md`). Without it the app offers e-mail and password only.
