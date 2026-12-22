# The Android app

A shell around the app's own site: a **Trusted Web Activity**, Google's way to put a web app in Google Play. What opens is
the site itself, full screen, in the phone's Chrome — so the app is always the newest version, and nothing here has to be
built again when the site changes. Tony, 22 Dec 2026: "I accept your proposal re android. Let's start there."

| Build | Opens | Package | State |
|---|---|---|---|
| `trial` | the test copy | `community.mykitchennotes.test` | installs from a link (the pre-release `android-trial`) |
| `community` | My Kitchen Notes | `community.mykitchennotes.app` | builds; not published; its site does not name it yet |

**What it adds to the site:** an icon like any app's; every app's Share menu; notifications under its own name and icon; the
site's links (a sent recipe, an invitation) open in it. **What it does not have:** code of its own, or any right but
notifications. Sign-in, camera, microphone and photos work as in Chrome, and a person already signed in there is signed in
here.

## How it is built and tried

This is built on GitHub, not in a Claude session (Android's packages cannot be fetched there).

1. A push to `test` that changes `android/` runs **android-build.yml**: a key made for that build alone and thrown away,
   the trial, the store bundle (to know that it builds), `check/package.sh` (what the file says about itself), and the
   file in the pre-release `android-trial`. The log ends with `FINGERPRINT …`.
2. That fingerprint goes into `tools/environments.json` → `test.android.sha256` (add it; keep the older ones). The site then
   says it at `/.well-known/assetlinks.json` (`tools/build.js`). **Without it Chrome shows an address bar over the app.**
3. That push runs **android-check.yml**: the app, used on emulated phones (`check/check.mjs`). Its pictures are beside the
   trial, `check-android-<version>.zip`.

A new trial has a new key, so a phone refuses to install it over the old one: remove the old one first (nothing is lost —
the recipes are on the account).

## What reads what

Names, the two addresses, the icon's colour and the package names come from `tools/environments.json`, as for the site.
The icon, the splash and the notification icon are `logo.svg` as Android vectors (`app/src/**/res/drawable`). The app knows
it was opened from here by `androidApp()` in `index.html`.

## For the store

`docs/play-store.md`. Then: the `community` build signed with an **upload key** kept in GitHub's secrets, and the
fingerprint Google shows (Play Console → App integrity — Google signs what people install with its own key) in
`environments.json` → `beta.android.sha256`, released to the community copy.
