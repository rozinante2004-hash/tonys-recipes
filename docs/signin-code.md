# A code by e-mail in place of a password (v41.84, Worker v129)

On the welcome page, "Use any e-mail address" asks for the address alone. The server e-mails six digits; typed into the
app, they sign the person in, and the address is confirmed by the same step. Until the server has the key below, the page
asks for a password, as before: nothing else changes.

## What the key may do

Firebase signs someone in with a link of its own making. To have one made, the server needs a key with one right:
`firebaseauth.users.sendEmail` ("make and send sign-in links"). It cannot read recipes, change accounts or delete anything.

**But it is a strong key:** whoever held it could have a sign-in link made for any address of these two copies. So it lives
only in GitHub's secrets and the server's (neither shows a secret again once it is saved), never in a chat, an e-mail or the
repository. If it is ever seen elsewhere: delete it (step 3's page, 🗑 beside the key); the app goes back to passwords at once.

## The steps (on a computer, about ten minutes, no cost)

1. **The right.** Open https://console.cloud.google.com/iam-admin/roles/create?project=my-kitchen-notes-beta
   - Title: `Sign-in links only`; ID: `signinLinksOnly`; Role launch stage: General Availability.
   - **+ Add permissions** → in *Filter* type `firebaseauth.users.sendEmail` → tick it → **Add** → **Create**.
2. **The helper.** Open https://console.cloud.google.com/iam-admin/serviceaccounts/create?project=my-kitchen-notes-beta
   - Name: `signin-codes` → **Create and continue** → *Select a role* → Custom → `Sign-in links only` → **Continue** → **Done**.
   - Copy the helper's address (it ends in `.iam.gserviceaccount.com`).
3. **Its key.** In the list, press the helper → **Keys** → **Add key** → **Create new key** → JSON → **Create**. A file downloads.
4. **The Test copy too.** Step 1 again at https://console.cloud.google.com/iam-admin/roles/create?project=tonys-recipes-test ;
   then https://console.cloud.google.com/iam-admin/iam?project=tonys-recipes-test → **Grant access** → *New principals*: the
   helper's address → role Custom → `Sign-in links only` → **Save**.
5. **Into GitHub.** Open https://github.com/rozinante2004-hash/tonys-recipes/settings/secrets/actions/new
   - Name: `SIGNIN_KEY`. Secret: everything in the file (open it with Notepad, select all, copy) → **Add secret**.
   - Then delete the file from the computer, and empty the recycle bin.
6. **To the server.** https://github.com/rozinante2004-hash/tonys-recipes/actions/workflows/deploy-worker.yml → **Run workflow** →
   branch `test` → **Run workflow**. In about a minute the log says "SIGNIN_KEY is set".

If the page of step 1 does not offer that permission, or Google says that making keys is not allowed here, stop there: nothing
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
