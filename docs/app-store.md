# My Kitchen Notes for iPhone and iPad

What Apple asks for, what is ready, and Tony's own steps. Written 23 Dec 2026 from Apple's own pages (links below, read on
22 and 23 December). Where a form in App Store Connect says otherwise, the form is right. The app itself: `ios/README.md`.

**The plan fits the closed beta.** Apple does not want betas in the App Store; it has **TestFlight** for them. Only the people
Tony invites get the app, by e-mail or by a link; they install Apple's TestFlight app and, in it, My Kitchen Notes. Each
build lasts 90 days, so a new one goes up at least that often. Nobody else sees anything. The App Store itself comes when
the app stops being invitation-only.

**The app's ID is decided:** `community.mykitchennotes.app`, the same as in Google Play (Tony, 23 Dec 2026). It is permanent
from the first upload.

## Tony's steps, in order

1. **Join the Apple Developer Program** — [developer.apple.com/programs/enroll](https://developer.apple.com/programs/enroll/),
   as an individual (Tony, 23 Dec: "Not yet"): US$99 **a year**, their Apple Account with two-factor sign-in, their legal name (it is the seller's name
   shown in the store), sometimes an ID check. It can be done on the iPhone, in Apple's Developer app. **Without it the app
   cannot be tried on a real iPhone** from a Linux computer: the free way needs a Mac, and lasts seven days at a time.
2. **Firebase → the iPhone app's sign-in with Google** (free, no Apple account needed; ten minutes, together): in each of
   the two projects, Project settings → Your apps → Add app → iOS, with the identifier `community.mykitchennotes.test`
   (test copy) or `community.mykitchennotes.app` (My Kitchen Notes). Claude needs one line of the file it then offers.
   In [console.firebase.google.com](https://console.firebase.google.com), once per project (tonys-recipes-test,
   my-kitchen-notes-beta): ⚙ → Project settings → *Your apps* → Add app → the Apple icon → the identifier as the *bundle ID*
   → Register app → Download **GoogleService-Info.plist** → Next to the end (the code it shows is not needed). Open the file
   as text: the line after `CLIENT_ID` is the one, `….apps.googleusercontent.com`, for `ios.googleClientId` in
   `tools/environments.json`. It is not a secret; the file itself is not committed. With no such line, Google was not switched
   on in Authentication → Sign-in method when the file was made. Planned for Friday 25 December (Tony: "Probably on Friday").
   It can be tried for real only on an iPhone, so after step 1.
3. **Tell Claude the account is open.** Then, together: the app's record in App Store Connect; one key for uploading and one
   for notifications, both typed by Tony into GitHub's secrets, never into a chat; Sign in with Apple switched on in Firebase.
4. **Internal test** — Tony, straight after the upload, without a review. (Internal testers are people in their own developer
   account, up to 100.)
5. **External test** — the family and the testers with iPhones, up to 10,000, by e-mail or a link. Apple reviews the first
   build; it wants a description, an address for feedback, and a user name and password that work.
6. **Only when the app stops being invitation-only:** the App Store itself, with a full review.

## What is ready

| Apple asks for | Where it is |
|---|---|
| An app that is more than a repackaged website (4.2) | `ios/`: a place in every app's Share menu, the phone's own timers, offline use, printing, its own sign-in windows |
| Built with Xcode 26 or later (since 28 Apr 2026) | `.github/workflows/ios-build.yml`, on GitHub's Mac |
| A way to report, to block, and to reach us (1.2) | 🚩 Report (v41.00), 🚫 Block a kitchen or a person (v41.01), contact@… and ? → 💬 |
| "A method for filtering objectionable material" (1.2) | nothing in the app is public: people write only within a household, or to a kitchen both sides agreed to link; the kitchen rules, agreed to first; reports reach the owner at once |
| Permission before anything goes to an AI service, naming it (5.1.2) | "May the AI read it?" (v41.03) |
| Deletion inside the app (5.1.1) | ⚙️ → 🗑 Delete my account… |
| Sign in with Apple beside Google (4.8) | written in the app and in the page; needs the paid account to switch on and try |
| Taking back Apple's permission when an account is deleted | written (v41.09): the deletion is confirmed in Apple's own window and its answer goes to Firebase, which takes the permission back. Needs Apple's key (the .p8, its ID and the team) in Firebase → Authentication → Apple; to try with the paid account |
| Privacy policy and support pages | `https://mykitchennotes.community/privacy.html` — its first line should name the iPhone app when it goes out |
| The app's own privacy file | `ios/App/PrivacyInfo.xcprivacy` |
| Encryption question | answered in the app: only the phone's own HTTPS |
| Name, texts | below |
| Pictures (English and Hebrew) | `ios/store/`: five for the iPhone, five for the iPad |

## Store page — English

**Name** (30): My Kitchen Notes

**Subtitle** (30): Your family's recipes together

**Promotional text** (170): Save a recipe from any app with Share, cook it with timers that ring on a locked phone, and keep one collection for the whole household.

**Keywords** (100): recipe,cookbook,family,meal,cooking,save,import,organizer,keeper,shopping,timer,household,share

**Description:** the full description in `docs/play-store.md`, with its last paragraph only while the beta lasts.

## Store page — עברית

**שם** (30): My Kitchen Notes

**כותרת משנה** (30): המתכונים של כל המשפחה ביחד

**טקסט קידום** (170): שומרים מתכון מכל אפליקציה בלחיצה על שיתוף, מבשלים עם טיימרים שמצלצלים גם כשהטלפון נעול, ומחזיקים אוסף אחד לכל הבית.

**מילות מפתח** (100): מתכונים,ספר בישול,משפחה,בישול,אוכל,ארוחות,תפריט,קניות,טיימר,שיתוף,מטבח

**תיאור:** התיאור המלא ב־`docs/play-store.md`.

**Category:** Food & Drink. **Support:** contact@mykitchennotes.community. **Price:** free, nothing sold in it.

**Pictures:** `ios/store/` (`iphone-1…5-en.jpg` / `-he.jpg`, 1320 × 2868; `ipad-1…5-…`, 2064 × 2752), made from the app by
`android/store/make-pictures.cjs … apple`. Apple wants at least one of each, takes up to ten, without transparency.

## For TestFlight

**What it is:** My Kitchen Notes keeps a family's recipes in one place: save them from any app, cook from them, plan meals,
and share them with other kitchens.

**What to test:** Share a recipe from another app to Kitchen Notes, then open the app. Start a timer and lock the phone.
Open the app with the connection off. Anything odd: ? → 💬 Send us a note.

**For Apple's reviewer:** the same account as for Google (`docs/play-store.md`, "App access"): e-mail and password, no code
by e-mail, a kitchen with a few recipes. *Tony makes it when the time comes and types it into the form himself.*

## The forms (App Store Connect)

**App privacy.** Nothing is used for tracking; everything below is linked to the account.

| Apple's type | Collected | What for |
|---|---|---|
| Name, email address, user ID | yes | app functionality |
| Photos or videos (recipe photos; a video given to import) | yes | app functionality |
| Emails or text messages (the chats with family and linked kitchens) | yes | app functionality |
| Other user content (recipes, notes, plans, lists) | yes | app functionality |
| Customer support (notes sent to us) | yes | app functionality |
| Search history (a word looked up in the kitchen dictionary is kept without who asked) | not linked | app functionality |
| Product interaction (counts of features used, while in beta) | yes | analytics |
| Crash data, other diagnostic data (error reports, while in beta) | yes | app functionality |
| Device ID (the address for notifications, once they are on) | yes | app functionality |
| Location, contacts, health, purchases, browsing history, advertising data | no | |

**Age rating.** The form asks what is in the app: messages and chats — yes; content made by its users — yes; a social feed
anyone can see — no; unrestricted web access — no (another site opens in Safari's window); violence, sexual content,
gambling, drugs — none; medical information — none. The answer it computes is lower than our terms ("at least 16 years
old"), so set the higher rating by hand: 16+.

**Export compliance:** exempt (HTTPS only). **Content rights:** recipes people import are for their own household; the app
names the source.

## Still to settle

- **Notifications of chat messages** when the app is closed: written and tried with a stand-in for Apple (v41.04, Worker v120).
  They start working with the paid account's key: App Store Connect gives it once, as a file; Tony adds three GitHub
  secrets (`APNS_KEY`, `APNS_KEY_ID`, `APNS_TEAM_ID`), with help. Until then the iPhone app says nothing about them.
- **Links that open in the app** (a sent recipe, an invitation, the e-mailed sign-in link): written, needs the Team ID. Until
  then they open in Safari.
- **The upload job** (GitHub's Mac signs the store build and sends it to App Store Connect) is written on the day, with Tony: it
  uses his upload key, which does not exist yet.
- **The word "beta"** may stay in TestFlight. It goes before the App Store.

## Where the rules are

- [App Review Guidelines](https://developer.apple.com/app-store/review/guidelines/)
- [TestFlight](https://developer.apple.com/testflight/) and [its overview](https://developer.apple.com/help/app-store-connect/test-a-beta-version/testflight-overview)
- [Joining the Developer Program](https://developer.apple.com/programs/enroll/) and [what a free account can do](https://developer.apple.com/support/compare-memberships/)
- [Requirements by date](https://developer.apple.com/news/upcoming-requirements/)
- [Pictures](https://developer.apple.com/help/app-store-connect/reference/app-information/screenshot-specifications)
- [App privacy](https://developer.apple.com/app-store/app-privacy-details/)
- [Age ratings](https://developer.apple.com/help/app-store-connect/reference/app-information/age-ratings-values-and-definitions)
- [Deleting an account](https://developer.apple.com/support/offering-account-deletion-in-your-app/)
