# The Self Test audit — 3 Dec 2026 (v40.40)

Tony, 3 Dec 2026, after the Self Test stood still on his iPhone (the installed app) on a "Ready to send" window and then
on WhatsApp's "Send to" screen: "Once done fixing everything you find, please audit the self test, as it is very long,
and evaluate which tests could be dropped, which functionalities could be grouped together under a single test, etc.
The objective is to reduce the time and wasted effort. Please also make sure that the remaining tests actually test
what they are supposed to find out."

## 1. What stood still on the iPhone, and why it cannot happen again

- **Cause.** On a phone the WhatsApp share takes the phone's way (v40.22): `whatsapp://` itself, and one more tap
  ("Ready to send") when the tap that started it has run out. The two share tests were written on a computer, where
  that way is never taken, so CI never saw it. On the iPhone, `share_one_recipe_from_a_collection` showed the real
  "Ready to send" (it had no stand-in for the question) and waited for a tap; Tony's tap then opened WhatsApp for real.
  `share_whatsapp_link` went to `whatsapp://` eight times. Reproduced here in an iPhone emulation: 8 real `whatsapp://`
  navigations and a test that stood still.
- **The fence** (`selfTestFenceUp`/`selfTestFenceDown`, around the app's run and CI's):
  - the suite takes a computer's way on every device (`waIsPhone()`, `shareMenuHere()` say no in a run unless a test
    says otherwise), so a run on a phone tests what a run in CI tests;
  - nothing leaves the app: `window.open`, the share menu, a download link, the file chooser are noted, not done, and
    every way out to another app is `leaveApp(href)` (WhatsApp, Mail, Bring!), which notes instead of navigating;
  - a window waiting for a tap is answered Cancel after 5 s and named;
  - a test that reached any of these fails, saying where it would have gone. It caught one more at once:
    `management_app` downloaded a real CSV file (a prompt on a phone) — it now stands in for the download.
- **CI runs the suite as an iPhone** (`--phone`: an iPhone's screen, touch, user agent, share menu and
  `navigator.standalone`) in its "as Tony's phone is set up" run — no extra run. 524 of 524 passed that way.
- Self Test `selftest_never_leaves_the_app`.

## 2. Time

Measured with `tests/run-self-tests.js --times` (new), the same machine, before and after:

| | Before | After |
|---|---|---|
| Tests | 530 | 502 |
| Time inside the tests | 120.5 s | 82 s |
| The app's own pause between tests | 120 ms × 530 = 64 s | one frame (~16 ms) × 502 ≈ 8 s |

On the phone the run is slower than here in the same proportion; the two together take roughly 95 s off a run here
(about 185 s → 90 s), and proportionally more on an iPhone.

What took the time was mostly **waiting out the app's own pauses** — a 4 s delay before the Sign in button is offered,
the 1.8 s "✅ Copied!", the 1.5 s timed save, the 0.75 s pause after typing a search, the auto-fetch's pauses for the
photo services, the hourglass's flip and the farm visitor's bubble — and fixed waits where the thing waited for had
long happened. Each pause is now a variable that its test shortens (and puts back), or the test waits for the outcome:

| Test | Before | After | How |
|---|---|---|---|
| ux_signin_always_reachable | 8.4 s | 0.2 s | `SIGNIN_REACH_MS` (was 2 × 4.2 s) |
| search_every_language | 6.0 s | 1.0 s | `SEARCH_ALSO_PAUSE` shortened while it runs |
| kitchen_timer_hourglass | 5.2 s | 1.7 s | `KTM_PACE` (the flip, settle and tilt at a tenth) |
| farm_visitors | 7.5 s | 4.2 s | `FARM_PACE` (the bubble, the smoke, the voice's retry) |
| a11y_every_dialog | 5.3 s | 3.5 s | waits until focus has moved, not 130 ms a window |
| self_test_keeps_own_undo | 3.3 s | 0.1 s | the auto-fetch's pauses shortened for the whole run |
| photo_autofetch_waits_for_busy_source | 2.5 s | 0.1 s | (the same) |
| the nine "a window opens" tests | 2.7 s | 0.03 s | one table test, waiting until each is open |
| identifier_on_main_screen | 2.0 s | 0.2 s | `ID_BADGE_COPIED_MS` |
| recent_same_on_every_device | 1.9 s | 0.4 s | `RECENT_CLOUD_DELAY_MS` |
| st_timed_save_waits_for_the_run | 1.8 s | 0.3 s | `CLOUD_SAVE_DELAY_MS` |
| share_updates_the_app_first | 1.8 s | 1.1 s | waits for the outcome |
| import_facebook_text_from_own_page | 1.6 s | 0.7 s | waits for the outcome |

**Still slow, and why they stay:** `farm_visitors` (4.2 s — it watches an animal walk, stop, speak and vanish: what
Tony asked for, step by step), `recent_collection_resumes` (4.0 s — it draws a long collection six times to check
where it opens), `player_opens_like_a_lens` (3.9 s — the clip player's opening movement), `i18n_sees_unopened_screens`
(3.6 s — it builds every screen to collect the phrases to translate), `a11y_every_dialog` (3.5 s — 40 windows opened
one by one). Each is real work; making them faster would mean testing less.

## 3. Dropped and grouped

- **22 tests that only checked that something exists** became one, `app_parts_present`: ui_header, ui_filterbar,
  ui_recipegrid, ui_searchbar, ui_modals, ui_gridsettings, ui_version_badge, css_vars, css_header, stor_local,
  stor_idb_avail, stor_hydrate_fn, cloud_fns, backup_fn, feat_autophotos, feat_autotag, import_save_recipe,
  export_word, import_camera, import_file, feat_wakelock, and share_modal (found by the knock-out check below). Each
  could fail only if a name disappeared — which the
  feature's own tests would show anyway — so they are one table now, naming every missing part at once (a page that
  loaded half its script shows them all, not the first).
- **9 tests that each opened one window and waited 0.3 s** became one, `main_windows_open`: crud_add, crud_view,
  modal_translate, modal_bring, modal_help, modal_explore, import_url_modal, import_freehand, modal_calc. They are not
  covered by `a11y_every_dialog` (which opens every window directly, not through the app's own open… functions), so
  they are kept — as a table.
- Their fix notes (SELF_TEST_FIXES) were folded the same way.

**Looked at and kept apart:** the families of small tests (8 `help_*`, 8 `log_*`, 26 `i18n_*`, 26 `wa_*`, 24 `cloud_*`)
are each about one thing Tony asked for, run in milliseconds, and name what broke; merging them would save almost no
time and make a failure say less. The `net_*` tests (skipped without the network) stay: on a signed-in device they are
the only check that the Worker, the AI and the photo services answer.

## 4. Do the remaining tests test what they say?

The knock-out check (`tests/selftest-knockout.js`, v39.25) runs every test, then again with each app function it calls
replaced by one that does nothing, one at a time: a test that still passes whatever is knocked out could not catch a
fault. Run over the whole suite (496 tests that run here):

- **430 fail on their own checks** with their code knocked out — 87% (in November: 332 of 429, 77%).
- **37 fail by crashing** rather than on a check of their own (e.g. `cloud_strip` without `slimRecipeForCloud`): they do
  depend on the code — the harness only counts a crash as "not caught".
- **23 call no app function on purpose**: they read the page's own text, markup or styles — the security policy, Help's
  answers, the rules' release stamp, the manifest, no fetchable tags written in strings, the merged `app_parts_present`.
  There is nothing to knock out; each was read and checks what its name says.
- **6 others**, read one by one: `ai_calls_prove_who` and `no_fetchable_tags_in_the_code` (they read index.html itself),
  `selftest_execute_in_view` (a layout check), `sec_remote_html_is_inert` and `help_knows_whatsapp_import` (the
  function named is called in passing) — and **two that tested nothing, fixed**:
  - `feat_sort_added` — "Newest" was already the order when it started, so a `setSort` that did nothing passed. It
    now starts from A–Z.
  - `share_modal` — an existence check that called nothing: folded into `app_parts_present` (22 tests in one now).

After the changes, every new or changed test fails with its code knocked out (6 of 6: `feat_sort_added`,
`selftest_never_leaves_the_app`, `main_windows_open`, `full_read_keeps_held_photos`, `log_errors_say_when`,
`stored_photo_replaced_same_length`).

## 5. For Tony

- A run on the iPhone can no longer stand still on a window or leave the app; if a test ever tries, it fails and says
  where it would have gone.
- The run is roughly half as long here; please run it on the iPhone (Test copy) and send the report — its `took:` line
  (v40.41) says how long it took, and how much of it the phone was asleep.

## 6. The first iPhone run (v40.41)

Tony's report from the test copy (v40.40): 500 passed, 2 failed; nothing stood still and nothing left the app; 13½
minutes, 11 of them in one silent stretch that took 50 s the night before.

- **The two failures were tests that assumed a bare device.** `feedback_notes` cleared three of the seven sources that
  light the ⚙️ dot, and on his signed-in test copy another one (a chat, or a recipe sent) had news; it now clears them
  all and puts them back. `help_names_every_menu_item` read the phone's own label of the (hidden) extension item,
  "Browser extension", which Help did not name; Help does now. CI's `--phone` run missed it because the emulation kept a
  computer's `navigator.platform` — it now has an iPhone's.
- **The 11 minutes.** Tony: "It was stuck for a very long time on Test 286 or 287". 286 on the phone (which runs the 7
  network tests too) is `photo_one_shape_no_storage`: it makes a backup, and a backup on a signed-in, online device reads
  all eleven languages from the cloud and the site, one after another — CI is never signed in, so it never took that
  way. In a Self Test run a backup now takes the languages the device holds and reads nothing from the network. The
  report can now tell a slow test from a sleeping phone (`took:` and `SLOWEST`, each test's share of the time asleep),
  and the screen is kept on while the Self Test runs — an iPhone stops a web app while its screen is off.
- **The app's own runner, end to end.** CI calls each test directly; a phone uses `runSelfTests`. Run here through it as
  an iPhone and as a computer: about 1 min 50 s, nothing left the app. It found two tests leaking the farm's shared
  settings into the next farm test (and into the app after a run); both put them back now.
- **Still slow in the app's runner, cause not found:** `i18n_sees_unopened_screens`, 12–23 s inside a full run, 2–2.5 s
  anywhere else (alone, after a run, without the Self Test list, with the window closed, with the progress animation on
  or off). The next iPhone report's SLOWEST will show what it costs there.

## 7. The second iPhone run (v40.42)

Tony's report from the test copy (v40.41), 17:08: **1 min 59 s in all** (13½ minutes the run before), 502 passed,
1 failed; no time out of view or asleep. `i18n_sees_unopened_screens` is not among the ten slowest there — its 12–23 s
are this sandbox's browser, not the phone's.

- **`perf_search_debounce`** — "after a pause the grid was redrawn 2 times, not once". The run draws Tony's own recipes
  (66, with photos); a card's small picture landing redraws the list 120 ms later (`scheduleThumbRerender`), inside the
  test's 450 ms. Reproduced here with 60 photo recipes, the chicken ones' small pictures not yet made, `export_bulk` then
  `perf_search_debounce` through the app's own runner as an iPhone: v40.41 failed 4 of 4 with Tony's words, v40.42
  passed 4 of 4. The test now holds that redraw while it counts (the redraw at its end shows what landed) and names where
  any other redraw came from (checked by forcing one: "from index.html:24320, …", the first being the search's own).
- **20 × "hhRef(hid).collection is not a function"** (unhandled rejections). His test copy is linked to other kitchens:
  their cards were drawn under the suite's, and as they came into view their photos were asked for through whatever
  database a test had put in place. A run now sets the linked kitchens aside (the list, what the device holds of them,
  their live listeners) and puts them back after it; and `linkedPhotoLoad` takes a read that throws as a failed read.
  With a live update forced every 0.1 s during the search test, nothing was redrawn. Self Test
  `selftest_sets_linked_kitchens_aside`; `linked_photo_redrawn_meanwhile` checks the throwing read. Both fail on
  v40.41's code; the knock-out check catches all three changed tests.
- **The slowest on the phone** were tests that read the site's own files over the network: `legal_translated` (5.8 s,
  22 documents one after another) now asks for them all at once.

## 8. A run that stood still on the computer (v40.43)

Tony, the same evening, on his computer (the family copy, signed in): "The self test on the desktop got stuck on test 251
... Without any way to close it or recover ... Had to reload the page." Test 251, `legal_corrections`, saves through the
translation editor, whose Save first reads the newest shared translation from the cloud — on the family copy, signed in,
that read went to the real cloud and never came back (reproduced here: still waiting after 90 s). It reads nothing from
the real cloud in a run now; every test runs within 60 s of the app in front, or fails and the run goes on; and during a
run Cancel is ⏹ Stop (the test running gets 3 s more, everything is put back, the rest are "not run"). Self Test
`selftest_time_limit_and_stop`.
