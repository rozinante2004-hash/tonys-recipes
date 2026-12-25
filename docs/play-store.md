# My Kitchen Notes in Google Play

What Google asks for, what is ready, and Tony's own steps. Written 23 Dec 2026. Google's rules come from
searches of its help pages the same night (links below; the pages themselves cannot be opened from a Claude session), so
where a form in Play Console says otherwise, the form is right. The app itself: `android/README.md`.

**The plan fits the closed beta.** Google Play has a *closed test*: only the addresses Tony lists can find and install the
app, and nobody else sees it in the store. So "invitation only for now" stays true, and the closed test is also what
Google requires before the app may ever be public (12 people, 14 days in a row, for a new personal account).

**The app's ID is decided:** `community.mykitchennotes.app`, in both stores (Tony, 23 Dec 2026: "Yes. I accept your
suggestion"). It is permanent from the first upload; the name people see can change.

## Tony's steps, in order

1. **Open a Play developer account** (steps given to Tony 25 Dec 2026) — [play.google.com/console/signup](https://play.google.com/console/signup), "Yourself"
   (a personal account; people report that the owner's Google account and country cannot be changed later; Google's help: the store shows the legal name, the country and the developer e-mail), US$25 once, by card. Google checks an official ID (about three working days) and asks to confirm
   an Android phone with its Play Console app. The store page shows a developer name and an e-mail address: use the app's
   own (contact@…), and look at what else the form says it will show before accepting.
2. **Tell Claude it is open.** Then, together: the upload key into GitHub's secrets, the store build, its upload — and a
   release to My Kitchen Notes (on Tony's yes), because its site has to name the app's key.
3. **Internal test first** — up to 100 people by e-mail, normally available soon after the upload: Tony and the family. It
   does not count towards the 14 days.
4. **Closed test** — the testers with Android phones, at least 12, by the e-mail of the Google account on their phone. They
   open one link, accept, and install from the store. They must stay for 14 days in a row, so invite more than 12.
5. **Only when the app stops being invitation-only:** ask Google for "production access" (it asks how the test went).

**How people are invited then.** One invitation for everyone, as now. The site sees an Android phone and shows "Get it on
Google Play" (v41.35, coded, hidden). To switch it on, the day the closed test opens: in `tools/environments.json`, `beta`:
the fingerprint of Google's signing key (Play Console → App integrity) into `android.sha256`, and
`https://play.google.com/apps/testing/community.mykitchennotes.app` into `playUrl` (in the open store:
`https://play.google.com/store/apps/details?id=community.mykitchennotes.app`); then one build and, on Tony's yes, a release.
In the closed test Google shows the app only to the addresses on its testers' list, so whoever is invited goes on that list
too, with the Google account of their phone; for anyone else the page says how to install from Chrome.

## The upload key, and the file for Google

The account is open since 26 Dec 2026. Google signs what people install with a key of its own; what is uploaded is signed with
the **upload key**, so that nobody else can upload in Tony's name. Tony makes it and puts it into GitHub himself; it is never in
the repository, a chat or a log. Lost, it can be replaced (Play Console → App integrity).

**Where it stands (26 Dec 2026):** the key is in, and the first file is made: run 5 of android-build.yml, `my-kitchen-notes-1.0.5.aab` (version code 5), signed with the upload key. "Create app" in Play Console waits
until Google has checked Tony's identity. A Claude session cannot download the file (GitHub keeps it on a host its network does not allow): Tony does, from the run's page → Artifacts → `android-store`. It is kept 30 days; a new run makes another.

1. [shell.cloud.google.com](https://shell.cloud.google.com), paste, Enter (run again, it shows the same key):

   ```
   mkdir -p ~/mkn-upload && cd ~/mkn-upload && { [ -s upload.keystore ] || { openssl rand -hex 24 > password.txt && keytool -genkeypair -keystore upload.keystore -storetype PKCS12 -alias upload -keyalg RSA -keysize 2048 -validity 10950 -dname "CN=My Kitchen Notes" -storepass "$(cat password.txt)"; }; } && chmod 600 upload.keystore password.txt && printf '\nANDROID_UPLOAD_KEY:\n\n%s\n\nANDROID_UPLOAD_PASSWORD:\n\n%s\n\n' "$(base64 -w0 upload.keystore)" "$(cat password.txt)"
   ```
2. GitHub → the repository → Settings → Secrets and variables → Actions → **New repository secret**, twice: `ANDROID_UPLOAD_KEY`, `ANDROID_UPLOAD_PASSWORD`.
3. **android-build.yml** by hand, on `test`, with `store`: checks the two secrets, builds My Kitchen Notes, checks what the file says about itself and that it is signed with that key, and
   keeps it (Artifacts: `android-store`, a zip with the `.aab` in it). The run's number is the version code. `rehearsal` does the same with a throwaway key; `trial` is the test copy's app, as before.
4. Play Console → Testing → Internal testing → Create new release → the `.aab`.
5. Play Console → App integrity: the fingerprint (SHA-256) of the **app signing key** into `environments.json` → `beta.android.sha256`, one build, a release to My Kitchen Notes. Until then the app opens with an address bar.

## What is ready

| Google asks for | Where it is |
|---|---|
| An app for Android 16 (required since 31 Aug 2026), as a bundle | `android/`, the `community` build |
| A way to report messages and what people send, inside the app; blocking | 🚩 Report (v41.00); 🚫 Block a kitchen, or one person in a private family chat (v41.01) |
| A web page where an account's deletion can be asked for, without the app | `https://mykitchennotes.community/delete-account.html` (v41.00 — after the next release) |
| Deletion inside the app | ⚙️ → 🗑 Delete my account… |
| Privacy policy | `https://mykitchennotes.community/privacy.html` — its first line should name the Android app when it goes out |
| Terms people accept before they write anything | the kitchen rules, agreed to at the first sign-in |
| Icon, banner, pictures (English and Hebrew) | `android/store/` |
| Name, short and full description (English and Hebrew) | below |
| Answers to the forms | below |

## Store page — English

**Name** (30): My Kitchen Notes

**Short description** (80): Your family's recipes in one kitchen: save, cook, plan and share them together.

**Full description:**

> My Kitchen Notes keeps all your recipes in one place — the ones your grandmother wrote down, the ones you found online, and the ones you made up last Friday.
>
> SAVE RECIPES FROM ANYWHERE
> • Share a recipe page or a post from any app, and it lands in your kitchen: ingredients, steps and photo
> • Paste text from a message or an e-mail
> • Photograph a recipe on paper, or import screenshots
> • Import from a video
> • Or simply write it yourself
>
> COOK
> • Change the number of servings, and every amount follows
> • Metric and imperial units
> • Timers inside the steps that ring even when the phone is locked
> • Tick off ingredients and steps as you go
> • Works without internet
>
> TOGETHER
> • One collection for the whole household, on all your phones, tablets and computers
> • Link your kitchen with another family's and see each other's recipes
> • Send a recipe to anyone, as a link
> • Chat with your family and with the kitchens you are linked with
>
> YOUR LANGUAGE
> The app speaks twelve languages, and can translate a recipe into yours.
>
> My Kitchen Notes is in a closed beta: to start a kitchen you need an invitation. There is no advertising, and we do not sell your data.

## Store page — עברית

**שם** (30): My Kitchen Notes

**תיאור קצר** (80): המתכונים של כל המשפחה במטבח אחד: שומרים, מבשלים, מתכננים ומשתפים ביחד.

**תיאור מלא:**

> ‏My Kitchen Notes שומרת את כל המתכונים שלכם במקום אחד — אלה שסבתא רשמה, אלה שמצאתם ברשת, ואלה שהמצאתם ביום שישי שעבר.
>
> שומרים מתכונים מכל מקום
> • משתפים דף מתכון או פוסט מכל אפליקציה, והוא מגיע למטבח שלכם: מרכיבים, שלבים ותמונה
> • מדביקים טקסט מהודעה או ממייל
> • מצלמים מתכון מהנייר, או מייבאים צילומי מסך
> • מייבאים מסרטון
> • או פשוט כותבים בעצמכם
>
> מבשלים
> • משנים את מספר המנות, וכל הכמויות משתנות בהתאם
> • יחידות מטריות ואימפריאליות
> • טיימרים בתוך השלבים, שמצלצלים גם כשהטלפון נעול
> • מסמנים מרכיבים ושלבים תוך כדי
> • עובד גם בלי אינטרנט
>
> ביחד
> • אוסף אחד לכל הבית, בכל הטלפונים, הטאבלטים והמחשבים
> • מקשרים את המטבח למטבח של משפחה אחרת, ורואים זה את המתכונים של זה
> • שולחים מתכון לכל אחד, כקישור
> • צ׳אט עם המשפחה ועם המטבחים המקושרים
>
> בשפה שלכם
> האפליקציה מדברת שתים־עשרה שפות, ויכולה לתרגם מתכון לשפה שלכם.
>
> ‏My Kitchen Notes נמצאת בבטא סגורה: כדי לפתוח מטבח צריך הזמנה. אין פרסומות, ואנחנו לא מוכרים את הנתונים שלכם.

**Category:** Food & Drink. **Contact:** the app's own address, contact@mykitchennotes.community. **Pictures:** `android/store/`
(`icon-512.png`, `feature-en.png` / `feature-he.png`, `phone-1…5-en.png` / `-he.png`).

## The forms (Play Console → App content)

**App access.** "All or some functionality is restricted" — sign-in is needed. Google's reviewer needs a user name and password
that always work, without a code by e-mail. So: one kitchen with a few recipes, on an account made for this with
**Password** sign-in, its address confirmed, not the owner's. *Tony makes it when the time comes and types it into the
form himself; it never goes into the repository or a chat.*

**Ads:** none. **News app:** no. **Government app:** no. **Financial features:** none. **Health:** it can work out a
recipe's nutrition values with AI — answer "Nutrition and weight management" if the form offers it for that; nothing
medical.

**Target audience:** 16–17 and 18+ (the terms: "at least 16 years old"). Not designed for children.

**Content rating** (the questionnaire): category *all other app types*; no violence, sexual content, drugs, gambling or
bad language of its own; **yes** — people can write to each other and share what they made; **no** — it does not share a
person's location; **no** — nothing is sold in it. Moderation: yes, reporting and blocking.

**Data safety.** Collected, encrypted on the way, deletable on request, never sold, never for advertising. "Shared" is *no*
in Google's sense: the companies in section 3 of the privacy statement work on the app's behalf, or receive something
because the person asked for it.

| Google's type | Collected | Why | Must it be? |
|---|---|---|---|
| Name, e-mail address, user ID | yes | the account; who is in a household | yes |
| Photos | yes | recipe photos the person adds | optional |
| Other user-generated content (recipes, notes, plans, lists) | yes | the app itself | yes |
| In-app messages (family and linked kitchens) | yes | the app itself | optional |
| App interactions (counts of features used) | yes | analytics | yes, while in beta |
| Crash logs, diagnostics (error reports) | yes | fixing faults | yes, while in beta |
| Device or other IDs (the address for notifications) | yes | notifications | optional |
| Location, contacts, calendar, payments, browsing history, health | no | | |

## Still to settle

- **The word "beta"** may stay in a closed test. It goes before a public release.

## Where the rules are

- [Closed test: 12 testers, 14 days](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Internal, closed and open tests](https://support.google.com/googleplay/android-developer/answer/9845334)
- [Account, fee and identity](https://support.google.com/googleplay/android-developer/answer/6112435)
- [Android version required](https://developer.android.com/google/play/requirements/target-sdk)
- [What people write and send (User Generated Content)](https://support.google.com/googleplay/android-developer/answer/9876937)
- [Deleting an account](https://support.google.com/googleplay/android-developer/answer/13327111)
- [Sign-in details for the reviewer](https://support.google.com/googleplay/android-developer/answer/15748846)
- [Pictures](https://support.google.com/googleplay/android-developer/answer/9866151)
- [Google's own signing key, and the upload key](https://support.google.com/googleplay/android-developer/answer/9842756)
