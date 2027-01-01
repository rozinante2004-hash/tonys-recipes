# A code by e-mail in place of a password (v41.84, Worker v129)

On the welcome page, "Use any e-mail address" asks for the address alone. The server e-mails six digits; typed into the
app, they sign the person in, and the address is confirmed by the same step. Until the server has the key below, the page
asks for a password, as before: nothing else changes.

## What the key may do

Firebase signs someone in with a link of its own making. To have one made, the server needs a key with one right:
`firebaseauth.users.sendEmail` ("make and send sign-in links"). It cannot read recipes, change accounts or delete anything.

**But it is a strong key:** whoever held it could have a sign-in link made for any address of these two copies. So it lives
only in GitHub's secrets and the server's (neither shows a secret again once it is saved), never in a chat, an e-mail or the
repository. If it is ever seen elsewhere: delete it (step 6's page, 🗑 beside the key); the app goes back to passwords at once.

## The steps (on a computer, about fifteen minutes, no cost)

Signed in with the Google account that owns the two projects.

1. **Firebase lets links in.** https://console.firebase.google.com/project/my-kitchen-notes-beta/authentication/providers → *Email/Password* →
   both *Enable* and *Email link (passwordless sign-in)* on → **Save**. The same at
   https://console.firebase.google.com/project/tonys-recipes-test/authentication/providers
2. **The right.** https://console.cloud.google.com/iam-admin/roles?project=my-kitchen-notes-beta → **Create role** (or *Create custom role*)
   - Title `Sign-in links only`; ID `signinLinksOnly`; launch stage General Availability.
   - **Add permissions** → filter `firebaseauth.users.sendEmail` → tick it → **Add** → **Create**.
3. **The same right on Test.** Step 2 again at https://console.cloud.google.com/iam-admin/roles?project=tonys-recipes-test
4. **The helper.** https://console.cloud.google.com/iam-admin/serviceaccounts?project=my-kitchen-notes-beta → **Create service account**
   - Name `signin-codes` → **Create and continue** → *Select a role* → Custom → `Sign-in links only` → **Continue** → **Done**.
   - Copy its address from the list (it ends in `.iam.gserviceaccount.com`).
5. **The helper on Test.** https://console.cloud.google.com/iam-admin/iam?project=tonys-recipes-test → **Grant access** → *New principals*: that
   address → role Custom → `Sign-in links only` → **Save**.
6. **Its key.** Step 4's page → press the helper's address → **Keys** → **Add key** → **Create new key** → JSON → **Create**. A file downloads.
7. **Into GitHub.** https://github.com/rozinante2004-hash/tonys-recipes/settings/secrets/actions/new → Name `SIGNIN_KEY`; Secret: everything in the
   file (Notepad, Ctrl+A, Ctrl+C) → **Add secret**. Then delete the file and empty the recycle bin.
8. **To the server.** https://github.com/rozinante2004-hash/tonys-recipes/actions/workflows/deploy-worker.yml → **Run workflow** → branch `test`.
   In about a minute the log says "SIGNIN_KEY is set".

### Steps 2–5 without the pages

The box under *Add permissions* answered "No matches" to the right name (1 Jan 2027). Google's Cloud Shell (free) does the same four steps:
https://console.cloud.google.com/?project=my-kitchen-notes-beta → the **>_** button at the top → paste all of this, Enter, *Authorize* if asked.
It stops at the first step that fails, and ends with `ALL DONE`. Then go on with step 6.

```bash
{
R=signinLinksOnly; A=my-kitchen-notes-beta; B=tonys-recipes-test
H=signin-codes@$A.iam.gserviceaccount.com
gcloud iam roles create $R --project=$A --title="Sign-in links only" --permissions=firebaseauth.users.sendEmail --stage=GA &&
gcloud iam roles create $R --project=$B --title="Sign-in links only" --permissions=firebaseauth.users.sendEmail --stage=GA &&
gcloud iam service-accounts create signin-codes --project=$A --display-name=signin-codes &&
sleep 15 &&
gcloud projects add-iam-policy-binding $A --member=serviceAccount:$H --role=projects/$A/roles/$R --condition=None --format=none &&
gcloud projects add-iam-policy-binding $B --member=serviceAccount:$H --role=projects/$B/roles/$R --condition=None --format=none &&
echo "ALL DONE"
}
```

If the page of step 2 does not offer that permission, or Google says that making keys is not allowed here, stop there: nothing
is half done, and passwords go on working.

## To try it

On a device that is signed out: https://tonys-recipes-test.pages.dev/?setup=1 → ✉️ Use any e-mail address. The page says
"No password to make up". The e-mail comes from the app's own address (Resend).

## Limits

Ten minutes and five tries a code; a code works once, and a new one ends the one before. A day: 6 codes to one address, 10 wrong
tries for it, 10 codes from one connection, 50 in all (the e-mails count in Resend's allowance). Firebase itself makes up to
20,000 sign-in links a day on the free plan (https://firebase.google.com/docs/auth/limits). The server keeps fingerprints of the
address and of the code, never the two themselves; what is left is deleted each night. The code goes to the address alone:
having it shows that the mailbox is theirs, as "Forgot password?" does. An account with an authenticator app is still asked
for its code.

## The other half: Google's own card on the Test copy

On the welcome page Chrome and Edge can show Google's "Continue as …" card. My Kitchen Notes is ready for it. The Test copy's
address is not on its Google client's list yet, so the card stays away there, silently:
https://console.cloud.google.com/apis/credentials?project=tonys-recipes-test → OAuth 2.0 Client IDs → *Web client (auto created by
Google Service)* → **Authorised JavaScript origins** → **+ Add URI** → `https://tonys-recipes-test.pages.dev` → **Save**.
