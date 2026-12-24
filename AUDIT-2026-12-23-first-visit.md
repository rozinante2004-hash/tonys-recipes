# A newcomer's first visit — audit, 23 Dec 2026 (v41.12; repairs in v41.13)

Tony: "please audit the first encounter with the app, for a new user, the registration process etc., compare it other to
leading apps and come up with improvement ideas." The same with pictures, for Tony: https://claude.ai/artifact/UdQ7z9JfipzdSry5eTw8zk

**How:** the community copy built as it is released, a new person registering for real in the Firebase emulator (new
kitchens by invitation, as live), on an iPhone, an Android phone and a computer, in English and Hebrew: invited (Google; e-mail
and password), not invited, asking for an invitation, offline. `tools/first-visit/` walks it again in 40 seconds.
**Not seen:** Google's own window, how fast a real confirmation e-mail comes, and where Tony's real newcomers stop
(📊 Households → 🧭 Setup counts it). The other apps were read about (help pages, terms, reviews), not used.

## 1. Faults (repaired in v41.13; released 24 Dec 2026, 01:04)

| # | What happened | Since | Now |
|---|---|---|---|
| 1 | Someone invited who registered with an e-mail address and a password — the only way the setup's own page offers — read "New kitchens open by invitation for now … ask whoever told you about the app to send you one": an invitation counts only for a confirmed address, and nothing said so | 27 Oct (the setup, v38.95, over by-invitation, v38.69) | "One last step: confirm your e-mail" waits for the link and goes on by itself (`hhConfirmFirst`) |
| 2 | "Welcome to the My Kitchen Notes beta": both buttons below the edge on all five phone sizes measured (first button's end 58–433 px below it), and the card did not scroll. Out only by a tap beside the card | 28 Oct (the notebook look, v39.03); v40.62 repaired the other windows and left these out | It scrolls; its buttons stay in view |
| 3 | The setup's welcome, account and device pages in English in all eleven languages, right after choosing one | 27 Oct (v38.97) | In the chosen language (`setupTextNow`) |
| 4 | "Please confirm your e-mail address" after confirming it, or after signing out | v39.04 | Not then |
| 5 | An account with no name shows its address; the page became 67–121 px wider than a phone | the header | The address breaks |

## 2. The walk (invited, iPhone, Google — the shortest way in)

13 windows and 14 taps to a kitchen free to use (Hebrew: one more, the language question), Google's own window on top; about
660 words, and 1,743 in the kitchen rules. Welcome → account (no Google there: it is behind "I already have an account") →
sign-in screen → this device → rules → "Start my own" → name → beta welcome (200 words) → tour (5). Nothing on the way asks
for a recipe of their own; "Add your first recipe" shows for a few seconds and the three examples replace it; "Install the
app" lies over them. Not invited: the same pages, then the closed door after five taps, with no way there to ask for an
invitation. Asking for an invitation from a shared recipe's link: three windows, two taps, clear — the best part.
First opening: about 900 KB over the network (the page 694 KB, Firebase 207 KB, compressed).

## 3. Others

| App | Account first? | First |
|---|---|---|
| Paprika | No, only for syncing ([help](https://paprikaapp.zendesk.com/hc/en-us/articles/114094153574-Is-a-Paprika-Cloud-Sync-account-required-to-use-Paprika)) | own recipes on the device |
| Mela, Crouton | No, iCloud ([comparison](https://madebypb.com/cove/recipe-apps-compared), by a competitor) | the recipe list |
| Samsung Food | Guests may use it, with less ([terms](https://samsungfood.com/policy/terms/)) | browsing |
| Mealime | not found | a short tour, then diet, allergies, dislikes ([review](https://www.plantoeat.com/blog/2023/04/mealime-app-review-pros-and-cons/)) |
| AnyList | for sharing and syncing ([help](https://help.anylist.com/articles/sync-devices/)) | "Get Started": sign in or up |
| ReciMe | not found | sharing a video from TikTok or Instagram ([review](https://www.whistleout.com/CellPhones/Apps/recime-app-review)) |
| Duolingo | after the first lesson; moving sign-up later: about +20% daily users, by its former head of growth's account ([retold](https://www.uladshauchenka.com/p/duolingo-case-study-the-gamification)) | a lesson |

Length alone is not the fault: about 25 screens on average in 1,460 flows ([Mobbin](https://mobbin.com/blog/the-long-onboarding-a-study-of-1-460-flows)).
Tours do not help: 91% task success with a tutorial, 94% without ([NN/g](https://www.nngroup.com/articles/mobile-tutorials/), 35 people a group).

## 4. Ideas (Tony chose all thirteen, 24 Dec 2026; 1–10 are v41.14: 2 windows, 3 taps)

**Round 1** (small, recommended): 1 Google first on the account page · 2 "By invitation" said on the first page, with ✉️ Ask for
an invitation there and at the closed door · 3 "Bring your first recipe" above the examples until there is one · 4 one window
instead of "Start my own" + the name · 5 "Install the app" waits for the second visit · 6 the phone's own language at once,
English one tap away · 7 the kitchen's name in the person's language.
**Round 2:** 8 the rules' "In short" whole, the rest one tap away, the tick stays · 9 one welcome instead of three (the beta's
and the tour's tips where they are needed) · 10 this device's Save button after the first recipe.
**Later:** 11 the invitation's link opens the app with the address filled in and confirmed (server and rules) · 12 one reminder
for an invitation not used (writes to people by itself: his clear yes) · 13 a taste before registering (paid AI for
strangers: a limit).
After rounds 1 and 2: about 4 windows (an estimate, to be counted again).
