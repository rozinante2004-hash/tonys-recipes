# The how-to clips — one short clip for each way to add a recipe (started 9 Dec 2026)

**A new clip also goes in the clip library (v40.97):** its id in `CLIP_LIBRARY` (which part), its line in
`CLIP_LIBRARY_ABOUT` (translated into the 11 languages) and its lengths, by language, in `CLIP_SECONDS` (`ffprobe -show_entries
format=duration`; again when a clip is rendered anew). Self Test `clip_library` fails while a clip is missing there.

**Clips in another language (v40.98; Tony, 22 Dec: "only app's language and English should be available. If there is no
clip in the app's language, then only English should be displayed"):** a line for it in `HOW_TO_LANGS` (`fr:
['importFromUrl', …]` — the ways made so far), `langs` of `tour` and `addRecipe` once those are made (addRecipe's list
picture too: `media/my-kitchen-notes-add-a-recipe-list-fr.jpg`), the files `media/…-fr.mp4` and `.jpg`, and the lengths.
The library's switch (that language / English) then shows by itself in an app set to it, and in
the owner's app in any language; a clip not made in it yet plays
in English.

Tony, 9 Dec 2026: "I would like to create a series of short clips, each explaining each of the ways to add a recipe.
These clips will be integrated in the Help, according to each method. The clips should be composed of screenshots,
clicks, and, if necessary, narration. Same voice selection as in the 1st clip we've created. Please propose the list of
clips, with their content for each. We'll start in English, and once finalized, we'll move creating the Hebrew versions.
I do not think any of them should exceed 30-40 seconds, but am open to suggestions."

A new session remembers nothing: read this, `docs/promo-clip.md` (the first clip: how it was made, the voices, the
rules) and `docs/instructional-clip.md` (the witch clip) before touching these.

## What every clip has in common (agreed with Tony, 9 Dec 2026)
- **The voice:** the first clip's — ElevenLabs **Jon** in English (`Cz0K1kOv9tD8l0b5Qu53`), **Nimrod** in Hebrew
  (`ZiofZHcEBTn5sRySe5h8`, the v4 models). Recorded as before: one request per sentence group, `eleven_multilingual_v2`,
  stability 0.5, similarity 0.75, `previous_text`/`next_text`, `/with-timestamps`; the edges cleaned as in the witch clip
  (`clean.py`).
- **Square, 1080 × 1080**, like the other two: the in-app player is square, and it plays well when sent in a chat. The
  phone (a plain one, no maker's logo) stands in the middle at its real proportions; the caption runs under it.
- **The first frame is the logo** (~1 s, the frame WhatsApp shows before the clip plays), then a title card with the
  method's name as the app shows it, **which Jon says** (Tony, 10 Dec 2026: "I think it would be good to also narrate the
  subject of the clip at the beginning") — the logo alone 0.7 s, then the title card while he says it, then straight to
  the phone. **The end:** the logo and "All your recipes. One place. For good.", and
  Jon says the tagline — "My Kitchen Notes. All your recipes, in one place, for good." No web address and no "By
  invitation only. For now" (Tony: "the beta version and the invitation only parts are not necessary. However, the
  tag line should be narrated").
- **The app's real screens** (`tests/screen-walk.js` / the clip's `shots.js`), with a made-up kitchen and made-up
  recipes; links on `.example` addresses; every tap shown — a ring where the finger goes, the button zoomed. The phone's
  own screens and other apps (the share sheet, the camera, the gallery, a social post, a chat, a video player) are drawn
  plain: no other company's logo or screens. Never a web page's photo; recipe photos are Tony's own (the promo's ten).
- **A caption for every sentence**; a soft tune under the voice (the first clip's, quieter) and a click on each tap.
- **Length:** 30–40 seconds each (Jon's pace in the first clip: about 2.45 words a second; plus the logo, the spoken
  title ~2–3.5 s, the end card with the spoken tagline ~4.5 s, and short pauses). Each line lasts until 0.2 s after its
  last letter (the takes' trailing silence is cut anyway); 0.3 s before the next line, 0.25–0.35 s after. Tony: "I do not think any of them should exceed 30-40
  seconds".
- **The first step of every clip that needs something set up (3, 4, 5) is ✅ Verify shortcuts & extensions** (called
  ✅ Check this device until v40.60 — Tony, 10 Dec 2026: "'Check this device' is meaningless, as it does not convey what
  sort of checking it is"), **and Jon says why** (Tony, 10 Dec: "People want to know why they are doing stuff"): on an
  iPhone, to make sure it has the shortcut; on Android, that the app is installed correctly, so it is in the Share menu
  (v40.54, Tony: "Once
  we have this feature, it should be mentioned as the 1st step in all relevant clips"): ⚙️ → 📥 Saving recipes from
  other apps → ✅ Verify shortcuts & extensions, which says what this device lacks and adds it, and tests the Share button. The check
  itself has a clip of its own (12, below; Tony, 10 Dec 2026), which says it is done once, on each device.

## The clips (the eleven ways in that the app has today)
Each: what Jon says (the caption follows it), then what is shown.

### 1. 🔗 A recipe website — Import from URL (~40 s) — the pilot
"Found a recipe on a website? Copy the page's link. In My Kitchen Notes, tap Add Recipe, then Import from URL. Paste the
link, and tap Fetch and Import. In a few seconds, the recipe is there: its ingredients, and its steps. A page with several
recipes? Keep the ones you want. Tap Add to My Collection, and it's yours, with the link it came from."
Shown: the logo alone → the title → a made-up recipe page (summer-kitchen.example, Tony's ratatouille photo) in a drawn
phone browser → Share → Copy (drawn plainly) → the real app on a made-up kitchen ("Our Kitchen", Tony's photos) → + Add
Recipe ▾ → 🔗 Import from URL → 📋 Paste → 🔍 Fetch & Import Recipe → "Extracting recipe…" → the preview → a page with
three recipes, one unticked → ✓ Add to My Collection → the new card at the top → the saved recipe with its Source link →
the end card. Every tap: a ring where the finger goes and the button zoomed beside the phone, cut from the same screen.

**Sketch (10 Dec 2026):** https://claude.ai/artifact/Q6Lvg9rEkXjdtdVwFqtuFb — with the spoken title ("Import from URL: a
recipe from a website."), 39.4 s; its
sources are kept beside it under `src/` (build1.js, shots1.js, engine1.js, scenes1.html, the CSS parts, narr.json,
rects.json, rec.py, clean.py, frames.js, opening.js, render.js). Changed from the plan above: "the link it came from"
moved to the last line, because the preview does not show the link — the saved recipe does, so that is where it is shown.
The app's screens are taken at 390×844 at 2× from the real app (`shots1.js`); Tony's photos come from the promo sketch
at 240 px. Tony, 10 Dec: "The clip looks very good".

**Video (10 Dec 2026, made again the same evening with the spoken title):** `media/my-kitchen-notes-how-to-import-from-url-en.mp4`
(1080×1080, 30 frames a second, H.264 + AAC, 39.4 s) with its still
`media/my-kitchen-notes-how-to-import-from-url-en.jpg` (the title card, 540 px). Made by `render.js` (the sketch's
sources, `src/render.js.txt`): every frame set by the clip's own clock (`__clip.seek`) and photographed, the sound
rendered from the same clock (`__clip.soundtrack`), joined by ffmpeg; 1,191 frames in 50 s, no page errors. Not yet
linked from the app.

### 2. 🎬 A recipe video's link — YouTube, Instagram, Facebook, TikTok (~39 s)
"Saw a recipe in a video? Copy the video's link and import it the same way: Add Recipe, Import from URL, paste, Fetch and
Import. If the recipe isn't written under the video, Google watches the video for you. It takes a minute or two, and the
seconds are counted. Check the amounts, then Add to My Collection. The video stays with the recipe, and plays right
inside it."
Shown: a drawn video player → Share → Copy link → the import → "▶️ Watching the video for the recipe…" with its seconds
→ the preview ("▶️ Read from the video itself … Check the amounts") → Add → the recipe's ▶ Source link playing in the
app's player.

**Sketch (10 Dec 2026):** https://claude.ai/artifact/7oaNJgx1rovje8PekkEeRC — 37.9 s; sources under `src/`. Jon: "A
recipe video, from its link." (the title; the card's subtitle is now "From its link") / "Saw a recipe in a video? Copy the video's link." / clip 1's "In My Kitchen Notes, tap Add Recipe, then Import from URL."
and "Paste the link, and tap Fetch and Import." (the same takes) / "If the recipe isn't written under the video, the app
watches it for you. It takes a minute or two." (until 11 Dec 2026 "Google watches it" — changed like clip 9's, Tony: "it
should change") / "Check the amounts, then tap Add to My Collection." / "The video stays
with the recipe, and plays right inside the app." / the tagline. Changed from the plan: "and the seconds are counted"
left out to stay within 40 s (the counter shows, 2 s → 81 s). The video app is drawn (Tony's stuffed-cabbage photo); the
watching line and its seconds are the app's own screen set by hand (a `.example` link is not a video site the app knows);
the player is the app's real window with the photo standing in for the video.

**Video (10 Dec 2026, after Tony's "Clips 1, 2 & 4 look great"):** `media/my-kitchen-notes-how-to-recipe-video-en.mp4`
(1080×1080, 30 frames a second, H.264 + AAC, 38.0 s; 1,139 frames, no page errors, peak −0.4 dB) with its still
`media/my-kitchen-notes-how-to-recipe-video-en.jpg` (at 2.0 s, the title card, 540 px). Not yet linked from the app.

### 3. 📱 Share from another app — iPhone (~35 s)
"First, check your iPhone: in Settings, open Saving recipes from other apps, and tap Check this device (the plan, before v40.60). If it asks, add
the shortcut, and test it. Then, on any recipe post or web page, tap Share, then Save to My Kitchen Notes. The app opens
and reads the recipe by itself. Check it, and tap Add to My Collection."
Shown: ⚙️ → 📥 Saving recipes from other apps → ✅ Check this device → "❓ Save from the Share menu: not seen yet" → ➕ Add
it → the iPhone's Add Shortcut screen (drawn) → ▶ Test it → the Share menu over the app (v40.56) → Save to My Kitchen Notes → "✅ Your
Share button works" → later, a drawn post → Share sheet (drawn) → Save to My Kitchen Notes → the app reading → the
preview → Add.

**Sketch (10 Dec 2026):** https://claude.ai/artifact/PwrveiwzCMoNBZMZFmD6x8 — 47.6 s. Jon: "Share from another app, on an
iPhone." (the title) / "First, make sure your iPhone has the Save to My Kitchen Notes shortcut: Settings, Saving recipes
from other apps, Verify shortcuts and extensions." (recorded again for the item's new name, v40.60; its caption in two
parts, at the colon) / "Tap Test it, and in the Share menu, tap Save to My Kitchen Notes." / "Not there?
Tap It's not in my Share menu, then Add it to my Share menu, and Add Shortcut. Then test again." / "Then, on any recipe
post, tap Share, and Save to My Kitchen Notes." / "The app reads it by itself. Check it, and tap Add to My Collection." /
the tagline. Follows v40.58's check (the plan's "❓ not seen yet → ➕ Add it" is now the test line with ▶ Test it and
🚫 It's not in my Share menu): the check runs line by line as the installed app (the Self Tests' made-up device state);
▶ Test it → the Share menu (drawn) → the extra Safari tab's ✅ → Close this tab → the line ✅. Each line lasts until 0.2 s
after its last letter (not to the end of the take's silence) and the gaps are 0.1 s shorter.
Tony's notes (10 Dec): "Check your iPhone first does not convey the reason for checking - You should also explain why - to
verify you have the relevant shortcut" — the first line now says it, while the Share menu (drawn) shows the shortcut's line;
"If a user finds he does not have the shortcut, the clip does not explain what they should do (click the "Add shortcut"
button to create it)" — 🚫 → the app's own window (`openDeviceOffer('ios')`, photographed by `shots3b.js`) → Add it to my
Share menu → the shortcut's Add screen (drawn) → Add Shortcut → ✓ Added → back on the check, its ▶ Test it ringed. Kept
near 40 s by leaving out the line "The app checks itself, then asks for your test." (the check runs silently at the end of
the first step; clip 12 explains it): 47.6 s with the new name, longer than 40 for the two additions.
Tony, 10 Dec: "The rest I've seen and approve".

**Video (10 Dec 2026):** `media/my-kitchen-notes-how-to-share-iphone-en.mp4` (1080×1080, 30 frames a second, H.264 + AAC,
47.6 s) with its still `media/my-kitchen-notes-how-to-share-iphone-en.jpg` (at 2.0 s, 540 px). It shows the item's v40.60
name, so it matches the Family and Beta apps once v40.60 is released. Not yet linked from the app.

### 4. 📱 Share from another app — Android (~35 s)
"First, check your phone: in Settings, open Saving recipes from other apps, and tap Check this device. If it asks,
install the app, and test the Share menu. Then, on any recipe post or web page, tap Share, and choose My Kitchen Notes.
The app opens and reads the recipe by itself. Check it, and tap Add to My Collection."
Shown: ⚙️ → 📥 Saving recipes from other apps → ✅ Check this device → "⚠️ Opened in the browser" → 📲 Install → the install
prompt (drawn) → ▶ Test it → "✅ Your Share button works" → a drawn post → Share sheet (drawn) → My Kitchen Notes → the
preview → Add. (To be checked on a real Android before recording.)

**Sketch (10 Dec 2026):** https://claude.ai/artifact/FAhhNRwUPZsCCvb7bgtSxA — 43.1 s. Jon: "Share from another app, on an
Android phone." (the title) / "First, make sure the app is installed correctly: Settings, Saving recipes from other apps,
Verify shortcuts and extensions." (Tony, 10 Dec: "Jon does not say why to 'check your phone first'. he should explain
that it is to make sure you have all the relevant connectivity or have a correct installation"; then "you can skip the
'so it shown in your phone's share menu' line and slide. It appears later on as well and might be confusing" — so no
Share menu in the first step; its caption in two parts, at the colon) / "If the app isn't installed yet, tap Install, and open it
from its icon." / "Check again, then tap Test it." / "In the Share menu, choose My Kitchen Notes." / "Then, on any recipe
post, tap Share, and choose My Kitchen Notes." / clip 3's "The app reads it by itself…" / the tagline. "🚫 It's not in
my Share menu" is not shown: on Android it helps only when the app is not installed (its offer says an installed app is
already in the Share menu), and the check's install line covers that. Still to check on a real Android phone before the
video, as planned.

**Video (10 Dec 2026, after Tony's "Clips 1, 2 & 4 look great"):** `media/my-kitchen-notes-how-to-share-android-en.mp4`
(1080×1080, 30 frames a second, H.264 + AAC; made again the same evening with the why, the new name and the shorter first
line, which Tony approved: 43.2 s) with its still
`media/my-kitchen-notes-how-to-share-android-en.jpg` (at 2.0 s, 540 px). Not yet linked from the app; the Android steps
are still to be tried on a real Android phone before it is.

### 5. 🧩 The Save recipe button on a computer — the browser extension (~35 s)
"First, make sure your browser has the Save recipe button: in Settings, open Saving recipes from other apps, and click
Verify shortcuts and extensions (the why and the new name, 10 Dec). If it asks,
add the Save recipe button to your browser. Then, on a recipe site, or under a Facebook, Instagram or TikTok post, click
Save recipe. My Kitchen Notes opens with the recipe read in. Check it, and Add to My Collection."
Shown on a computer screen: ⚙️ → 📥 Saving recipes from other apps → ✅ Verify shortcuts & extensions → "❌ The Save recipe button is not
installed" → ➕ Add it → the browser's add-extension step (drawn) → ↻ Check again → "✅ The Save recipe button is installed"
→ a made-up recipe page with the extension's 📘 Save recipe button → the app opening with the recipe → Add.

**Sketch (11 Dec 2026):** https://claude.ai/artifact/G6t5DoMQ5fC1B9JwXLkvvE — 41.0 s; sources under `src/`. All on a laptop
(the app at 1024×640 in Chrome, `clipkit/common.js`'s computer screen; the taps placed in % of it, each button zoomed below
it). Jon: "The Save recipe button, on a computer. First, make sure your browser has the Save recipe button: Settings,
Saving recipes from other apps, Verify shortcuts and extensions. Not there? Click Add it, Add to Chrome, and confirm. On
any recipe site, click its button in the toolbar, or Save recipe under a Facebook or Instagram post. My Kitchen Notes
opens and reads the recipe. Check it, and click Add to My Collection." Shown: ⚙️ → 📥 → ✅ the check (❌ not installed)
→ ➕ Add it → the app's ➕ Add to Chrome → the browser's step, drawn plainly (`store.html`: a page and the question
"Add “My Kitchen Notes”?") → back in the app the check has run again by itself (v40.61) → ✅ installed (1.7.3) → a
made-up site (`site.html`, summer-kitchen.example, Tony's ratatouille photo) and the toolbar button → a social post
drawn plainly with the extension's own pill under it ("Save recipe to My Kitchen Notes") → "📘 Reading the recipe you
sent…" → the preview → ✓ Add to My Collection → the card. Changed from the plan: no "↻ Check again" (since v40.61 the
check reopens by itself when you come back), and the title is shorter, to stay near 40 s.

### 6. ✍️ Paste the recipe's text (~30 s)
"Got a recipe as text, in a message, an email or a note? Copy it. Tap Add Recipe, then Paste free-hand text. Paste it
in, and tap Parse and Import. Any format, any language: the app finds the name, the ingredients and the steps. Tap Add
to My Collection."
Shown: a drawn chat message with a recipe → Copy → + Add Recipe ▾ → ✍️ Paste free-hand text → the text in the box →
🤖 Parse & Import Recipe → the preview → Add.

**Sketch (10 Dec 2026; 11 Dec after Tony's notes):** https://claude.ai/artifact/5dX2XWoYhYBqr9jJyaZzbU — 36.0 s; sources
under `src/`; the clips' shared kit (`clipkit/common.js`: the made-up kitchen with Tony's photos, a phone or a computer).
Jon: "Paste free-hand text: a recipe from a message or a note. Got a recipe as text, in a message, an email or a note? Copy
it. In My Kitchen Notes, tap Add Recipe, then Paste free-hand text. Paste it in, and tap Parse and Import Recipe. The app
finds the name, the ingredients and the method. Check it, and tap Add to My Collection." Tony (11 Dec): "Please be sure to
match the wording to the actual graphics though. Something feels off in that area." What was off: Jon said "Parse and
Import" under a button that says 🤖 Parse & Import Recipe, and "the steps" over the preview's METHOD; "Any format, any
language" had nothing on screen to show it (dropped); the zoom beside the phone cut "Paste free-hand tex(t)" and showed the
Parse button too small to read; and the window jumped when "Parsing recipe…" appeared, so the two pictures crossed as a
double image. All five put right.

### 7. 📸 A recipe on paper — take a photo (~33 s)
"A recipe on paper? A cookbook, a magazine, a handwritten card? Tap Add Recipe, Scan recipe, then Take a photo now. Hold
the phone straight over the page, in good light. The app reads every word, and builds the recipe. Your photo of the page
stays with it, under Show Original. Tap Add to My Collection."
Shown: + Add Recipe ▾ → 📷 Scan recipe → 📸 Take a photo now → the camera (drawn) over a handwritten card → "Step 1:
Reading text…" → "What Claude read" → the preview with 📸 Show Original → Add.

**Sketch (10 Dec 2026; 11 Dec after Tony's notes):** https://claude.ai/artifact/LJAWnm5povM1x2ER4NpN3T — 35.6 s. Jon: "Scan
recipe: a recipe on paper. A cookbook, a magazine, a handwritten card? Tap Add Recipe, Scan recipe, and Take a photo now.
Hold the phone straight over the page, in good light. The app reads every word, and builds the recipe. Your photo of the
page stays with it, under Show Original. Tap Add to My Collection." Shown: a handwritten card (`card.html`, made up) and a
drawn camera. Tony (11 Dec): "There is a long pause between 'Tap' and 'Add recipe' … I'm not sure what he says after
'Scan recipe' … It sounds clipped." The voice stops before a button's name as if it were a heading (0.8 s there), and
swallowed "then": a new take with "and" in its place, and the shared cleaner (`clipkit/clean.py`) now cuts a pause in
the middle of a sentence longer than 0.3 s down to 0.14 s.

### 8. 🖼️ Screenshots — when the text can't be copied (~34 s)
"Some apps won't let you copy a recipe's text. Take screenshots instead, as many as it needs. Tap Add Recipe, Scan
recipe, then Choose from gallery, and pick them all. The app reads them in order, joins them into one text, and shows it
to you to check. Tap Parse and Import, then Add to My Collection."
Shown: three screenshots of a drawn post → 📷 Scan recipe → 🖼️ Choose from gallery → three ticked → "Reading screenshot 1
of 3…" → the joined text in the paste window, with "📷 Read from 3 screenshots" → 🤖 Parse & Import Recipe → Add.

**Sketch (10 Dec 2026; 11 Dec after Tony's notes):** https://claude.ai/artifact/9196kYNa6pjf3iiWcNEMNA — 39.9 s. Jon:
"Screenshots: when the text can't be copied. Some apps won't let you copy a recipe's text. Take screenshots instead, as
many as it needs. Tap Add Recipe, Scan recipe, and Choose from gallery. Pick them all. The app reads them in order, and
joins them into one text. Next, it reads the recipe by itself. If a word is wrong, fix it in the text. Check it, and tap
Add to My Collection." Changed from the plan: the app reads the joined text by itself, so Jon does not say "Tap Parse and
Import". Tony (11 Dec): "The 'Then' after 'Scan recipe' is clipped. So is the 'then' after 'one text'" — new takes with
"and" and "Next" in their place (the first take of "Next" started cut off, the second cleanly); the holds a little
shorter to stay under 40 s; and the zoom now shows "Choose from gallery" whole (it showed "Choose fro").

### 9. 🎬 A video file — when the recipe is only narrated or shown (~35 s)
"Is the recipe only said or shown in a video, and its link doesn't work? Record your screen while it plays, or save the
video. Tap Add Recipe, Scan recipe, then A video, and pick it. Google watches it and writes the recipe out. Check the
amounts, then Add to My Collection. Keep it short: just the part with the recipe."
Shown: a drawn screen recording → 📷 Scan recipe → 🎬 A video → the video picked → "🎬 Sending the video… then watching
it" → the preview ("Read from the video itself") → Add.

**Sketch (10 Dec 2026; 11 Dec after Tony's notes):** https://claude.ai/artifact/8KSJatiHAxTYXa84BPoKWa — 33.9 s. Jon: "A
video file: when the recipe is only narrated or shown. Its link doesn't work? Record your screen while the video plays: just
the part with the recipe. Tap Add Recipe, Scan recipe, then A video, and pick it. The app watches it, and writes the
recipe out. It takes a minute or two. Check the amounts, then tap Add to My Collection." Shown: a drawn player with ● REC. Tony
(11 Dec): "there is a long pause between 'check the amounts then tap' to 'Add to my collection'" — 0.6 s, cut to 0.14 s
by the cleaner (the same take). Tony again (11 Dec): "the 'said' doesn't feel like the right word. Perhaps 'narrated' or
'discussed'?" — "narrated" (the recipe is told in the video; "discussed" would be talk around it), in the title, the
card and the heading; "Jon said 'a video' with the stress on the 'a'" — the voice reads the button's capital A as the
letter: Jon is now given "a video" in small letters (`voice/say.json`, the same letters as the captions, so the timings
fit both), and says it lightly (the "a" 0.02 s and quieter than "video", where it was 0.08 s and louder). And
"The app watches it" for "Google watches it" (Tony: "I think it will be better to say the app watches it"; the app's
own line says "…then watching it for the recipe"). 34.7 s.

### 10. 📁 From a file — Word, PDF, Excel, a web page (~33 s)
"Recipes in a document? Open Files and backup, then From File, and choose it: Word, PDF, Excel, a saved web page, or
plain text. On a computer, you can also drag it onto Drop File Here. A file with many recipes comes in as a list. Keep
the ones you want, and Add to My Collection."
Shown: 📁 Files & backup ▾ → 📁 From File → a made-up "Grandma's recipes.docx" → the collection preview, every recipe
ticked → one unticked → Add; then on a computer, the file dragged onto 📂 Drop File Here.

**Sketch (10 Dec 2026; 11 Dec after Tony's notes):** https://claude.ai/artifact/7nvzVx9m1JsX2N76rRWCei — 38.9 s. Jon: "From
File. Word, PDF, Excel, or a web page. Recipes in a document? Tap Files and backup, then From File, and choose it. Word,
PDF, Excel, a saved web page or plain text: the app reads them all. A file with several recipes comes in as a list. Keep
the ones you want: they're added as one collection. On a computer, you can also drag the file onto Drop File Here."
Changed from the plan: the recipes kept come in as ONE collection (📚, a recipe with parts), as the app does. Tony (11
Dec): "Put a period after 'From file'. 'Word, PDF, Excel, a web page' is a new sentence" — the title is said, captioned
and headed so.

### 11. ✏️ Fill it in by hand (~34 s)
"Your own recipe, or one you know by heart? Tap Add Recipe, then Fill in manually. Give it a name and a category. Add the
ingredients, one per row: the amount, then the ingredient. Write the steps, one per line, and add a photo if you like.
Tap Save Recipe. It's in your collection, on all your devices."
Shown: + Add Recipe ▾ → ✏️ Fill in manually → the name typed, a category chosen → three ingredient rows filled → the
steps → 📷 a photo → Save Recipe → the card in the collection, on a phone and a computer.

**Sketch (10 Dec 2026):** https://claude.ai/artifact/HZpfdCDdCcTkVNugaYnUAn — 37.5 s. Jon: "Fill in manually: a recipe you
know by heart. Your own recipe, or one you know by heart? Tap Add Recipe, then Fill in manually. Give it a name and a
category, and add a photo if you like. Add the ingredients, one per row: the amount, then the ingredient. Write the steps,
one per line. Tap Save Recipe. It's in your collection, on all your devices." Tony (11 Dec): "looks good". (It has the
same kind of pause, 0.7 s before "Fill in manually" — Tony heard it again, 11 Dec: "Clip 11 look good to me. No need for
changes".)

### 12. ✅ Verify shortcuts & extensions — once on each device (~41 s) — Tony, 10 Dec 2026
Tony: "I think we should also create a dedicated clip for the test page, also mentioning that it only needs to run once,
but on each connected device (iPhone, Android, Laptop, etc.)"

**Sketch (10 Dec 2026):** https://claude.ai/artifact/PLfNQH1xTUbFPaEqUiXBsm — 40.6 s; sources under `src/`. The title card
"How to set up / ✅ Verify shortcuts & extensions / Once on each device you use" (the item's name since v40.60; it was
✅ Check this device). Jon: "Verify shortcuts and extensions, once on each device you use." (the title) / "In Settings,
open Saving recipes from other apps, and tap Verify shortcuts and extensions." / "It checks what this
device needs, one line at a time." / "Anything missing has a button that fixes it." / "On a phone, also test the Share
button." / "Do it once on each device you use: an iPhone, an Android phone, a laptop." / "And if saving from another app
ever stops working, check again." / the tagline (clip 1's take).
Shown: the iPhone (as the app on its Home Screen; clip 3's screens) ⚙️ → 📥 → ✅ Verify shortcuts & extensions → the lines checked one by
one → "Everything is in place." → the same check with an older version (⬆️ Update now, zoomed) and chat notifications off
(🔔 Turn on) → the test's line: ▶ Test it → the Share menu (drawn) → Save to My Kitchen Notes → ✅ → three devices side by
side, each with its finished check: an iPhone, an Android phone (installed, tested) and a laptop (Chrome, the Save recipe
button 1.7.3 from the store) — the phones and the laptop drawn plainly → ↻ Check again, zoomed. New screens by
`shots12.js` (the made-up device states as the Self Tests hand them, `_deviceCheckEnvForTest`). Tony, 10 Dec: "The rest
I've seen and approve".

**Video (10 Dec 2026):** `media/my-kitchen-notes-how-to-verify-shortcuts-en.mp4` (1080×1080, 30 frames a second, H.264 +
AAC, 40.6 s) with its still `media/my-kitchen-notes-how-to-verify-shortcuts-en.jpg` (at 2.0 s, 540 px). Shows the v40.60
name; not yet linked from the app.

## Clips 13–27: 💡 Ideas, 🗓️ the Work Planner, 🏡 Kitchens and people, 📱 WhatsApp, 🧹 Tidy up (23–25 Dec 2026)
Tony: "Please create clips, roughly the same length and style as the last 12 clips, for the menu items under Ideas, for the
Work planner and for the menu items under Kitchens and people. Please create sketches for all, including the Hebrew
equivalents." Eleven clips, both languages, on **one page**: https://claude.ai/artifact/NHAm3faFzRxnav6imZFdmZ — pick a clip,
a language, play, and tap a line of the text to go there. Waiting for Tony's eye and ear; then the videos (`media/`),
`APP_CLIPS`, the library and Help, as for 1–12. How they are made: `tools/clips/` (one spec for both languages).
- Every clip starts ··· More → the heading → the item; the title card names the heading, the item and what it is for.
- "The AI suggests…", not a company's name. 15 follows v41.12: Save pantry goes back to the list.
- 23 shows what everyone but the owner has while joining is by invitation; when the app opens to all, the item becomes
  "Share this app" and the clip is made again.
- The Hebrew: thirty-nine lines ran over a comma in the first take; recorded again with an ellipsis there, and the best of up to four
  takes kept (`choose.py`). New spellings for Nimrod, not yet approved by Tony's ear, are in `spec.js` (`LEX`).
- **Tony's notes (25 Dec, on the English): 13, 21 and 23 APPROVED.** The rest changed, waiting for his ear again (the list says "Changed"):
  the pauses he heard ("Pause too long between Suggest and Recipes", "between Tap and Save", …) are Jon stopping before a button's name because
  it is written with a capital: **the voice is given button names in small letters** ("tap suggest recipes"; the caption keeps the capitals),
  several takes are recorded and measured (`takes.py`), and no silence over 0.1 s stays inside a phrase (`tighten.py`). 16 has a line on a
  dish that is not in the recipe list, with its time; 17 asks "…use My Kitchen Notes, too?" (the old question fell at its end; this one
  rises) and the stress is on "Like"; 18 says "who's doing the shopping?" (the s was not there at all before "shopping"); 20 "To get to it,
  tap More…"; 22 "can delete recipes" and a real stop after "Undo" (his words were "the admin"; kept "the admins", there can be several).
- **His second round (25 Dec): 14, 16, 19, 20, 22 and 26 APPROVED too**, in English (with 13, 21, 23: nine, in the app since v41.20). Changed, waiting for
  his ear: 15 "save pantry" runs together (recorded as "save-pantry": 0.06 s of silence where there was 0.10, and shorter); 17 "Like one?" rises nine
  semitones (three before) and "Save it to your own kitchen"; 18 no wait between "tap Send" and "Or" (0.7 s, 2 s before: `maxHold` in `spec.js`) and
  "Click it to find out what.", with the menu's own dot; 24 asks about a juicy steak ("You cannot pronounce the phonetic X"), the group is now Weekend
  Cooks; 25 has 24's line on exporting a chat; 27 "You can change any photo by itself, even after that". The Hebrew ones follow, and are not heard yet.
- **His third round (25 Dec): 15, 18, 24 and 27 APPROVED**, in the app since v41.22. 17 says where to find the identifier, 25 "You can also tick several": both APPROVED too — all fifteen in the app since v41.23, in English.
- **His notes on the Hebrew (25 Dec): 19, 21 and 27 APPROVED**, in the app since v41.24. Twelve changed, waiting for his ear (the page's Hebrew list says "Changed").
  His words: 13 מתווסף לאוסף; 15 והראשונים הם אלה; 16 מספר מבערים, מתכננת, and the button itself is now סדר לי (his; was הציעו סדר), in the app and in the clip; 18 מעדכנת; 20 יחכה; 25
  לא יתווסף שוב; 26 מציינת and "עכשיו, הקישו". Said differently: 14 and 17 (which word stands out), 15 me-za-ve, 16 ha-sha-ket, 17 ha-me-za-he, 22 the last syllable of בקשו,
  מחקו, שמרו, 23 ba-ka-shat, 24 sha-a-lu, 24/25 ווטסאפ as WhatsApp, 25 ve-ha-vi-u and hif-chu; questions that rise (17, 26); pauses (17, 18, 20, 23).
- **What made Nimrod say them right (measured, 25 Dec; Tony's ear decides).** `eleven_v3` swallows a short unstressed vowel however it is pointed. An extra letter that only the voice
  gets keeps it (`alias.py` gives the timing back to the caption's own letters): הָשָׁאקֵיט = השקט, הַמֶזַאהֶה = המזהה, יֵחַאכֶּה = יחכה, הַמֵזַבֵה / מֶזָאבֶה = המזווה / מזווה, שַׁאַלוּוּ = שאלו, וְהָאבִיאוּ = והביאו,
  הִפְחוּ = הפכו, "WhatsApp" in Latin letters = ווטסאפ. **The stress goes to the last syllable when its vowel is written twice**: מִחְקוּוּ, שִׁמְרוּוּ, בַּקְשׁוּוּ, בַּקָשָׁאת (= בקשת). A line break after an item of a
  list ("עוד,\nעל …") gives it a real pause; "??" makes a question rise. A stress mark (U+05AB) does not work. The voice still differs from take to take, so several are recorded and
  measured: `hear.py` (which of several pronunciations a word is closest to, by an offline recogniser, `pip install pocketsphinx`; each vowel's length, loudness, pitch and formants),
  `screen.py` (spellings tried in a short phrase first: cheap), `lines.py` (whole lines, ranked), `assemble.py` (a line of two good halves, joined at its pause), `pauses.py` (every pause in a
  clip) and `trim.py`. His recordings have a faint breath in the pauses: below 6.5 % of the loudest counts as silence, not 3.5 % — a pause of 1.1 s had passed unnoticed.
- **His second notes on the Hebrew (25 Dec): 13, 14, 15, 18 and 22 APPROVED**, in the app since v41.25. Changed, waiting for his ear: 16 במקום (bim-kom: בִּימְקוֹם), 17 המזהה (me-za-HE: הַמֶּאזָאהֵה) and
  "והקישו" run together (a hole of 0.13 s after the ו, inside the word, which `pauses.py` leaves out: `more.py` `dip()` finds it), 20 יחכה (ye-cha-ke: יֶחַאקֵה), 23 שייהנה (ye-he-ne: שֶׁ־יֶהֶנֶה), 24 and 25 ייצאו
  (yats-U: יַאאצוּוּ), 26 מציינת (me-tsa-ye-net: מֵצָה־יֶנֶת) and the question of "תג לא נכון?" — it rose, but at half the voice: a question is heard when it passes 150 Hz within 10 dB of the loudest
  (`now.py` `tail()`); "[surprised] …??" gave it. `screen.py` now also asks which of the wrong ways the word is close to (`c` in its file). A line's kept half comes from `clean/` (what he
  heard), never from `raw/`: for some lines the take chosen in December was not the raw one.
- **His third notes on the Hebrew (25 Dec): 20 and 23 APPROVED**, in the app since v41.26. Changed, waiting for his ear: 16 ha-sha-KET (the one in line 4: its "sha" was half as loud as the one in
  line 5), 17 ha-me-za-he ("you had too many syllables": the word was 0.8 s long, a natural one is 0.5), 24 sha-a-LU in all three places, 24 and 25 yats-u ("only 2 syllables": 0.08 s of a drawn-out
  "ee" before the "ya" cut away), 26 me-tsa-ye-NET and a-ri-CHA (עריכה: אַרִיחָא).
  **How a stress is moved now: `shape.py`.** Not one more spelling and another draw: take the recording where every syllable is clear, and inside that word alone make the last syllable a little louder,
  higher and longer and the stressed one less (Praat's overlap-add; 2–4 dB, 3–4 semitones, a third longer), or cut the start of a sound. `trace.py <take>@<word>` shows a word in 20 ms steps
  (loudness/pitch/F1/F2) and is the best eye there is: a vowel under −13 dB or shorter than 50 ms is heard as swallowed. `screen.py` also scores a word's length (`max`): drawn out, it is heard as
  one syllable more. A pause made longer is filled with irregular room tone (a repeated 40 ms hums).
- **His fourth notes on the Hebrew (25 Dec): 17 APPROVED**, in the app since v41.27. 16: "You still cannot pronounce השקט correctly. You have to put the stress on the last syllable"; 24 and 25: "ייצאו is
  pronounced as Yts-U not Ya-a-tsu". What gave it: **the word written as two short ones** (הָשָׁה קֵט: the second gets a word's own stress: 7 dB louder and 6 semitones higher than the "sha"), and for ייצאו the
  shortest first vowel of twelve takes (יָצְאוּ, 0.24 s). Latin letters with an accent ("hashakét", "yatsú") work too (`phrases.json`: such a spelling → the caption's word). After three rounds of guessing,
  the clips page has "Two words: which one is right?" (Hebrew side): four versions of each, D with other words (ואת זמן השקט, ha-SHE-ket; הקישו על ייצוא צ׳אט, WhatsApp's own button). His letter decides.
  26 was not mentioned: ask before it goes in.
- **His choices (25 Dec): B for השקט** — given in Latin letters, "hashakét": a very light "sha" and a strong, long "ket" — in both places of clip 16 (line 5 recorded anew the same way, `takes-he/z11.json`), **C for
  ייצאו** — יָצְאוּ, a short light "ya" — in 24 and 25, in the app since v41.28. Offering versions settled in one round what three rounds of notes had not: `page.js` shows "Which one is right?" whenever
  `pub/words/` holds recordings (1a.mp3 …); do it after the second miss, not the fourth.
- **26, מציינת "me-tsa-ye-e-net" (his third note on it, 25 Dec)**: the shaped take had its last vowel stretched ×1.35 after a long soft glide, and the ear counted the glide as a syllable. A stress moved
  to the end needs loudness and pitch, not length: 0.57 s instead of 0.79, "ye" 0.14 s with one clear "y", "net" +2.5 dB and +3 semitones, nothing lengthened (`shape.py`, `mcyA`, from 'מֵצַא יֶנֶת', two
  short words). **He chose C: `bmcy_b2`, the voice's own recording, unshaped** — shaping is for what the voice will not say; when one take says it, take that. `choice.py` makes `pub/words/1a.mp3` … from the takes, `page.js` shows them.
- **24–27 (his "Please create clips for the menu items under WhatsApp and Tidy up")**: new, in both languages. A made-up group, "Weekend
  Cooks", read by the app itself (`shots-tidy.js`); in Hebrew the captions say ווטסאפ and the title card the app's WhatsApp. They show v41.17.

**13. 🔭 Explore meal ideas / 🔭 גלו רעיונות לארוחות** (36 s / 39 s)
- Explore meal ideas: from what’s in your fridge. What can you cook with what you have? Tap More, Ideas, and Explore meal ideas. Choose a diet, if you like, and add the ingredients you have. Tap Find Meal Ideas. The AI suggests meals that use them. Found one you like? Tap Add to My Recipes. It’s in your collection, with its ingredients and steps.
- גלו רעיונות לארוחות. ממה שיש לכם במקרר. מה אפשר לבשל ממה שיש? הקישו על עוד, על רעיונות, ועל גלו רעיונות לארוחות. בחרו תזונה מיוחדת, אם תרצו, והוסיפו את המרכיבים שיש לכם. הקישו על מצאו רעיונות לארוחות. הבינה המלאכותית תציע ארוחות שמשתמשות בהם. מצאתם משהו טעים? הקישו על הוספה למתכונים שלי. הוא מתווסף לאוסף שלכם, עם המרכיבים ושלבי ההכנה.

**14. ✨ Suggest recipes / ✨ הצעת מתכונים** (38 s / 39 s)
- Suggest recipes: something new, to your taste. Out of ideas? Tap More, Ideas, and Suggest recipes. Choose a diet, a meal, a cuisine, and an ingredient you want in it. Skip whatever doesn’t matter to you. Choose how many, and tap Suggest Recipes. The AI suggests recipes you don’t have yet, and says why. Tap Add to My Recipes on the ones you like, and they’re yours.
- הצעת מתכונים. משהו חדש, לטעמכם. נגמרו הרעיונות? הקישו על עוד, על רעיונות, ועל הצעת מתכונים. בחרו תזונה, ארוחה וסוג מטבח, וכתבו מרכיב שחייב להיות בפנים. מה שלא חשוב לכם, דלגו עליו. בחרו כמה הצעות, והקישו על הציעו מתכונים. הבינה המלאכותית מציעה מתכונים שעוד אין לכם, ומסבירה למה. הקישו על הוספה למתכונים שלי, והמתכון שלכם.

**15. 🥫 What can I make with what I have? / 🥫 מה אפשר להכין ממה שיש לי?** (37 s / 39 s)
- What can I make with what I have? From your own recipes. Dinner, without going shopping? Tap More, Ideas, and What can I make with what I have. The first time, tap Set up my pantry, and list the things you always have at home, one per line. Tap Save pantry. Your own recipes appear: first, the ones that need the least shopping. Each one says what’s missing. Tap a recipe to open it.
- מה אפשר להכין ממה שיש לי? מתוך המתכונים שלכם. ארוחת ערב, בלי לצאת לקניות? הקישו על עוד, על רעיונות, ועל מה אפשר להכין ממה שיש לי. בפעם הראשונה, הקישו על הגדרת המזווה שלי, ורשמו את מה שתמיד יש לכם בבית, פריט בכל שורה. הקישו על שמרו מזווה. המתכונים שלכם מופיעים, והראשונים הם אלה שכמעט לא צריך לקנות בשבילם כלום. ליד כל מתכון כתוב מה חסר. הקישו על מתכון כדי לפתוח אותו.

**16. 🗓️ Work Planner / 🗓️ מתכנן העבודה** (55 s / 58 s)
- The Work Planner: several dishes, one plan. Cooking several dishes at once? Tap More, Tools, and Work Planner. The first time, say what your kitchen has: burners, ovens, and more. Tap Add recipe, and choose your dishes from the recipe list. A dish that isn’t there? Tap Fill in manually, and write its name, and about how long it takes. The AI reads each one, and draws its work, and its quiet time, when it simmers or roasts by itself. Tap Propose order. One dish’s work fits into another’s quiet time: under two hours, instead of over three. The run sheet tells you what to do, and when.
- מתכנן העבודה. כמה מנות, תוכנית אחת. מבשלים כמה מנות ביחד? הקישו על עוד, על כלים, ועל מתכנן העבודה. בפעם הראשונה, כתבו מה יש במטבח שלכם: מספר מבערים, תנורים ועוד. הקישו על הוספת מתכון, ובחרו את המנות מרשימת המתכונים. מנה שלא נמצאת שם? הקישו על מילוי ידני, וכתבו את השם שלה, וכמה זמן היא לוקחת בערך. הבינה המלאכותית קוראת כל מתכון, ומתכננת את העבודה, ואת הזמן השקט, כשהאוכל מתבשל או נצלה לבד. הקישו על סדר לי. העבודה על מנה אחת משתלבת בזמן השקט של מנה אחרת: פחות משעתיים, במקום יותר משלוש. ורשימת השלבים אומרת לכם מה לעשות, ומתי.

**17. 🤝 Connect with another household / 🤝 התחברות עם משק בית אחר** (42 s / 49 s)
- Connect with another household: see each other’s recipes. Do friends or family use My Kitchen Notes, too? Tap More, Kitchens and people, and Connect with another household. Type their kitchen’s identifier: it’s at the top of their main screen. Or type an e-mail address, and tap Next. Add a few words, if you like, and tap Send the request. It pops up in their app, and they tap Accept. Now you see each other’s recipes, to look at and to cook. Like one? Save it to your own kitchen.
- התחברות עם משק בית אחר. רואים זה את המתכונים של זה. לחברים או למשפחה יש מטבח משלהם באפליקציה? הקישו על עוד, על מטבחים ואנשים, ועל התחברות עם משק בית אחר. הקלידו את המזהה של המטבח שלהם: הוא מופיע בראש המסך הראשי שלהם. או הקלידו כתובת אימייל, והקישו על הבא. הוסיפו כמה מילים, אם תרצו, והקישו על שליחת הבקשה. הבקשה קופצת אצלם באפליקציה, והם מקישים על אישור. מעכשיו אתם רואים זה את המתכונים של זה, ואפשר לבשל מהם. אהבתם אחד? שמרו אותו במטבח שלכם.

**18. 👪 Chat with family members / 👪 שוחחו עם בני המשפחה** (36 s / 37 s)
- Chat with family members: inside your own kitchen. What’s for dinner, and who’s doing the shopping? Tap More, Kitchens and people, and Chat with family members. Write to everyone at once, and tap Send. Or choose one person: only the two of you can read it. A dot on More says something new has arrived. Click it to find out what. Want to know even when the app is closed? Tap the bell, at the bottom of the chat.
- שוחחו עם בני המשפחה. בתוך המטבח שלכם. מה אוכלים הערב, ומי עושה קניות? הקישו על עוד, על מטבחים ואנשים, ועל שוחחו עם בני המשפחה. כתבו לכולם בבת אחת, והקישו על שליחה. או בחרו אדם אחד: רק שניכם קוראים את זה. נקודה על עוד מעדכנת שהגיע משהו חדש. הקישו עליה כדי לגלות מה. רוצים לדעת גם כשהאפליקציה סגורה? הקישו על הפעמון, בתחתית הצ׳אט.

**19. 💬 Chats with linked kitchens / 💬 צ׳אטים עם מטבחים מקושרים** (40 s / 41 s)
- Chats with linked kitchens: talk about the recipes. Want to ask another kitchen about a recipe? Tap More, Kitchens and people, and Chats with linked kitchens. Every kitchen you’re linked with is here, and what’s new is marked. Open one, write your message, and tap Send. Everyone in both households can read it. They see your kitchen’s name, never your e-mail address. There’s also a Chat button beside every linked kitchen in your recipe list.
- צ׳אטים עם מטבחים מקושרים. מדברים על המתכונים. רוצים לשאול מטבח אחר על מתכון? הקישו על עוד, על מטבחים ואנשים, ועל צ׳אטים עם מטבחים מקושרים. כאן נמצאים כל המטבחים שאתם מקושרים אליהם, ומה שחדש מסומן. פתחו שיחה, כתבו הודעה, והקישו על שליחה. כל מי שבשני משקי הבית יכול לקרוא. הם רואים את שם המטבח שלכם, ואף פעם לא כתובת אימייל. יש גם כפתור צ׳אט ליד כל מטבח מקושר, ברשימת המתכונים.

**20. 📨 Recipes sent to me / 📨 מתכונים שנשלחו אליי** (36 s / 40 s)
- Recipes sent to me: from other kitchens. When another kitchen sends you a recipe, it pops up in the app. Save it right there, or tap Not now. It waits for you for four weeks. To get to it, tap More, Kitchens and people, and Recipes sent to me. Tap Look to see it first, or Save to my recipes, and it’s yours. Don’t want it? Remove it. You can also report it, or block the kitchen that sent it.
- מתכונים שנשלחו אליי. ממטבחים אחרים. כשמטבח אחר שולח לכם מתכון, הוא קופץ באפליקציה. שמרו אותו מיד, או הקישו על לא עכשיו. הוא יחכה לכם ארבעה שבועות. כדי להגיע אליו, הקישו על עוד, על מטבחים ואנשים, ועל מתכונים שנשלחו אליי. הקישו על הצצה כדי לראות אותו קודם, או על שמרו למתכונים שלי, והוא שלכם. לא מתאים? הסירו אותו. אפשר גם לדווח עליו, או לחסום את המטבח ששלח.

**21. 📤 Recipes I sent / 📤 מתכונים ששלחתי** (36 s / 40 s)
- Recipes I sent: what became of them. To send a recipe, open it, and tap Share, and Send to another kitchen. Did they save it? Tap More, Kitchens and people, and Recipes I sent. Each recipe says whether it was saved, or is still waiting. Send it again, copy its link, or take it back. What they already saved stays theirs. Tick several, to do it for all of them at once.
- מתכונים ששלחתי. מה עלה בגורלם. כדי לשלוח מתכון, פתחו אותו, והקישו על שתפו, ועל שלחו למטבח אחר. רוצים לדעת אם שמרו אותו? הקישו על עוד, על מטבחים ואנשים, ועל מתכונים ששלחתי. ליד כל מתכון כתוב אם הוא נשמר, או עדיין מחכה. שלחו שוב, העתיקו את הקישור, או בטלו את השליחה. מה שכבר שמרו אצלם, נשאר שלהם. סמנו כמה מתכונים, כדי לעשות את זה לכולם בבת אחת.

**22. 🗑️ Requests to delete / 🗑️ בקשות למחיקה** (40 s / 39 s)
- Requests to delete: nothing disappears by mistake. In a shared kitchen, only the owner and the admins can delete recipes. Everyone else taps Ask an admin to delete, and Send the request. Are you the owner, or an admin? When someone asks, tap More, Kitchens and people, and Requests to delete. You see which recipe, and who asked. Tap Delete it, or Keep it. Deleted it by mistake? Tap Undo.
- בקשות למחיקה. שום דבר לא נעלם בטעות. במטבח משותף, רק הבעלים והמנהלים יכולים למחוק מתכונים. כל השאר מקישים על בקשו ממנהל למחוק, ועל שליחת הבקשה. אתם הבעלים, או מנהלים? כשמישהו מבקש, הקישו על עוד, על מטבחים ואנשים, ועל בקשות למחיקה. רואים איזה מתכון, ומי ביקש. הקישו על מחקו, או על שמרו. מחקתם בטעות? הקישו על בטלו.

**23. ✉️ Ask for an invitation for someone else / ✉️ בקשת הזמנה למישהו אחר** (38 s / 38 s)
- Ask for an invitation for someone else. Know someone who would enjoy My Kitchen Notes? For now, joining is by invitation only. Tap More, Kitchens and people, and Ask for an invitation for someone else. Type their e-mail address. Add their name, and a word about them, if you like. Choose the invitation’s language, and tap Send the request. Your request goes only to the app’s owner. The invitation arrives in their e-mail.
- בקשת הזמנה למישהו אחר. מכירים מישהו שייהנה מ-My Kitchen Notes? בינתיים, מצטרפים רק בהזמנה. הקישו על עוד, על מטבחים ואנשים, ועל בקשת הזמנה למישהו אחר. הקלידו את כתובת האימייל שלהם. הוסיפו שם, וכמה מילים עליהם, אם תרצו. בחרו את שפת ההזמנה, והקישו על שלחו את הבקשה. הבקשה מגיעה רק למנהל האפליקציה. ההזמנה מגיעה אליהם באימייל.

**24. 💬 Ask my WhatsApp groups / 💬 שאלו בקבוצות ה-WhatsApp שלי** (40 s / 44 s)
- Ask my WhatsApp groups: the answer is already there. What did the group say about keeping a steak juicy? Tap More, WhatsApp, and Ask my WhatsApp groups. The first time, add a chat: in WhatsApp, export it without media, and bring the file here. Type your question, and tap Ask. The AI reads what the group wrote, and gives you the best answer, and who said it. Want to check? Open the messages it was based on. Nothing is ever sent to your group.
- שאלו בקבוצות הווטסאפ שלי. התשובה כבר שם. מה אמרו בקבוצה על סטייק עסיסי? הקישו על עוד, על ווטסאפ, ועל שאלו בקבוצות הווטסאפ שלי. בפעם הראשונה, הוסיפו צ׳אט: בווטסאפ, ייצאו אותו בלי מדיה, והביאו את הקובץ לכאן. כתבו את השאלה, והקישו על שאלו. הבינה המלאכותית קוראת את מה שכתבו בקבוצה, ומביאה לכם את התשובה הטובה ביותר, עם השם של מי שאמר אותה. רוצים לבדוק? פתחו את ההודעות שעליהן היא מבוססת. לקבוצה לא נשלח שום דבר.

**25. 🧺 Recipes hiding in my chats / 🧺 מתכונים שמסתתרים בצ׳אטים שלי** (45 s / 47 s)
- Recipes hiding in my chats: the app finds them for you. How many good recipes went by in your groups? Tap More, WhatsApp, and Recipes hiding in my chats. The first time, add a chat: in WhatsApp, export it without media, and bring the file here. The app reads the chats you added. It finds the recipes written in them, and the links to recipes. Tap Parse this into a recipe, check it, and it’s yours. You can also tick several, and import them one after another. What’s already in your recipes is left out.
- מתכונים שמסתתרים בצ׳אטים שלי. האפליקציה מוצאת אותם בשבילכם. כמה מתכונים טובים עברו בקבוצות שלכם? הקישו על עוד, על ווטסאפ, ועל מתכונים שמסתתרים בצ׳אטים שלי. בפעם הראשונה, הוסיפו צ׳אט: בווטסאפ, ייצאו אותו בלי מדיה, והביאו את הקובץ לכאן. האפליקציה קוראת את הצ׳אטים שהוספתם. היא מוצאת את המתכונים שנכתבו בהם, ואת הקישורים למתכונים. הקישו על הפכו את זה למתכון, בדקו אותו, והוא שלכם. אפשר גם לסמן כמה, ולייבא אותם בזה אחר זה. מה שכבר נמצא במתכונים שלכם, לא יתווסף שוב.

**26. 🏷️ Auto-tag diet types / 🏷️ תיוג אוטומטי לסוגי תזונה** (42 s / 42 s)
- Auto-tag diet types: for your whole collection. Which of your recipes are vegetarian? Tap More, Tidy up, and Auto-tag diet types. The app says how many recipes have no diet tag yet. Tap Tag them. The AI reads the ingredients, and tags each recipe: keto, vegetarian, vegan, and more. Now tap Diet, and Vegetarian, and you see only those. Is a tag wrong? Open the recipe, tap Edit, and change it.
- תיוג אוטומטי לסוגי תזונה. לכל האוסף שלכם. אילו מהמתכונים שלכם צמחוניים? הקישו על עוד, על סידורים, ועל תיוג אוטומטי לסוגי תזונה. האפליקציה מציינת לכמה מתכונים עוד אין תג תזונה. הקישו על לתייג אותם. הבינה המלאכותית קוראת את המרכיבים, ומתייגת כל מתכון: קטוגני, צמחוני, טבעוני, ועוד. עכשיו, הקישו על תזונה, ועל צמחוני, ותראו רק אותם. תג לא נכון? פתחו את המתכון, הקישו על עריכה, ושנו אותו.

**27. 📸 Auto-fetch missing photos / 📸 השלמת תמונות חסרות אוטומטית** (47 s / 48 s)
- Auto-fetch missing photos: a picture for every recipe. Recipes without a photo? Tap More, Tidy up, and Auto-fetch missing photos. The app lists the recipes that have none. Tap Fetch photos. It looks for a picture of each dish in free photo libraries. You can stop it at any time. Your own photos are never touched. You can change any photo by itself, even after that: open the recipe, and tap Change photo. Not what you wanted? Tap Settings, Backups and photos, and Undo last auto-fetch.
- השלמת תמונות חסרות אוטומטית. תמונה לכל מתכון. יש מתכונים בלי תמונה? הקישו על עוד, על סידורים, ועל השלמת תמונות חסרות אוטומטית. האפליקציה מראה לאילו מתכונים אין תמונה. הקישו על שליפת תמונות. היא מחפשת תמונה לכל מנה, במאגרי תמונות חופשיים. אפשר לעצור אותה בכל רגע. בתמונות שלכם היא לא נוגעת. אפשר להחליף כל תמונה בנפרד, גם אחרי זה: פתחו את המתכון, והקישו על החלפת תמונה. לא מה שרציתם? הקישו על הגדרות, על גיבויים ותמונות, ועל ביטול השלמת התמונות האחרונה.

## Possible later (ways in that are not "+ Add Recipe")
- 📨 A recipe someone sent you (📥 Save to my recipes), or one in a linked kitchen (📥 Save a copy to my recipes).
- ✨ From the AI's ideas: ··· More → 💡 Ideas → ✨ Suggest recipes → + Add to My Recipes.
- ⧉ Duplicate, or 🌐 Translate → 💾 Save as new recipe — a variation of one you have.

## Where they appear (Tony: "All 3")
**Not before the Hebrew clips** (Tony, 10 Dec 2026: "Please wait until we have the Hebrew clips before linking to help").
- **Under a Help answer about that way in**, its own clip (as `[CLIP:ADD-RECIPE]` does today: one mark per clip in
  `APP_CLIPS`); an answer about adding in general keeps the witch clip, the overview.
- **A "🎬 Show me how" link inside its own window** — Import from URL, Paste free-hand text, the Scan recipe choice, From
  File, the manual form, ⚙️ → 📥 Saving recipes from other apps.
- **A 🎬 clips library with a table of contents** (Tony, 17 Nov: "Once we accumulate enough such manual clips, we would
  create a videos library with a TOC for all the clips"): with eleven more, it is time.

## How they would be made
**The sketch pages' player (10 Dec 2026).** Tony: "if I play one of the clips and pause it in the middle, I cannot
re-watch it. It gets stuck on the 1st frame. Once that happens, I cannot run any other clip" — ▶ turned to ❚❚ Pause and
nothing moved. Two faults: the pictures followed the clock of the browser's live sound engine (an `AudioContext`), and
when the browser left it stalled (its clock standing still) nothing moved, in every clip; and the big ▶ over the picture
was never really hidden (`.go { display: grid }` beat `[hidden]`), and from the spoken titles on, the logo lay over it, so
a click there did nothing. Now the sound is made once as two recordings (with and without the tune and effects) and
plays through the page's own audio player (`new Audio()`, a WAV from the same mix); the pictures run on the page's clock,
kept in step with it; if the sound will not start (3 s) or its clock stops (1.5 s), the clip goes on with captions only
and says so. A tap on the picture pauses, the big ▶ comes back on pause and is on top (`z-index: 20`,
`.go[hidden] { display: none }`). The clip leaves the sound when the page is hidden. The videos are made as before
(`__clip.seek`, `__clip.soundtrack`).

**The sketch's position slider on a phone (18 Dec 2026).** Tony: "I find it very difficult to move the position slider
on the phone as the entire page moves with it." The phone's own slider moves only by its small knob, and a finger
anywhere else on it — or a little up or down — scrolls the page. Now the slider takes the finger itself (`touch-action:
none`, its touches not passed on to the page), a touch anywhere along it moves the clip there and the clip follows the
finger (pointer events, the value from the finger's place); a mouse keeps the slider's own behaviour. A taller row (44 px),
a bigger knob (26 px), the part already played filled in (`--fill`). In the kit's `engine1.js` and `css_tail.txt` (from
clip8he/ on), so every sketch from Hebrew clip 9 on has it; the clip 8 sketch was made again with it. Chromium here
cannot show the iPhone's behaviour (its own slider follows a finger too), so the iPhone check is Tony's — Tony, 19 Dec:
"The clip viewer is much easier to handle now".

The first clip's way: a sketch page (the artifact engine: captions, the pictures waiting for the words, `__clip.seek`,
`__clip.soundtrack`) for Tony to see and hear; then the video (`render.js`, 30 frames a second, H.264 + AAC), with a
still for each. Proposed order: **1 (Import from URL) first, as the pilot** — to settle the look, the pace and the end
— then the rest in batches of three or four. The ElevenLabs key is a network secret on Tony's Default environment
(api.elevenlabs.io); the English narration of all eleven, the tagline included, is about 4,100 characters (Hebrew about the same), well within
the Starter plan's monthly credits even with retakes.

## Tony's answers (9 Dec 2026)
1. The list — "Looks correct" (eleven).
2. Square — "Yes".
3. The end — "the beta version and the invitation only parts are not necessary. However, the tag line should be narrated":
   the logo and the tagline on screen, Jon saying it; no web address, no "By invitation only".
4. Narration in all of them — "Yes".
5. Where they appear — "All 3": under Help's answer about that way, a "🎬 Show me how" link in its own window, and the
   clips library with a table of contents.
6. Clip 1 as the pilot — "Good idea".
7. Before the clips (his idea): an "Installation verification" button under Settings, run as fits the device —
   built as ✅ Check this device (v40.54), and the first step of clips 3, 4 and 5.

**Next (11 Dec 2026):** clips 1, 2, 3, 4 and 12 are approved and their videos made; 11 approved as a sketch; 6–10 put
right after Tony's notes (9, after a second round, approved); clip 5 (the extension, on a computer) sketched 11 Dec and
waits for him. Then the
videos of the approved sketches, Hebrew with Nimrod, and only then the clips in the app (under Help's answer about each
way, "🎬 Show me how" in its window, the clips library). Tony first: "Please wait until we have the Hebrew clips before
linking to help"; then (11 Dec): "please attach the English clips to the correct Help entries in all languages. Once
we'll have the Hebrew clips ready, we'll replace them accordingly" — done in v40.63 (under the Help answers; the
windows and a library are still to come). The Hebrew text of all twelve went to Tony as a Word file
(`docs/clips/how-to-clips-hebrew-text.docx`, its text in `docs/clips/how-to-clips-hebrew-text.json`), with five questions, for his corrections; then Nimrod records it.

## The Hebrew clips — the pilot (12 Dec 2026)
Clip 1 in Hebrew, from the reviewed text (`docs/clips/how-to-clips-hebrew-text.json`): Nimrod in `eleven_v3` (the
Hebrew-speaking model; `/with-timestamps` works), vowel marks for the voice only where the letters stay the same (the
timings then map onto the captions by dropping the marks), his level raised with a limiter to Jon's (~−17.5 LUFS);
the app's real screens in Hebrew (its `i18n/he.json` saved as the device's copy, `tonys_ui_lang` = he) on the made-up
kitchen in Hebrew; drawn pictures in Hebrew; the stage right to left (Frank Ruhl Libre / Heebo), addresses and the app's
name left to right; zoom offsets mirrored. Sketch: https://claude.ai/artifact/A1UoVSe7vuxwaaPnegqwhZ (41.8 s). The other
eleven follow the same recipe once Tony approves the pilot.
- **Lessons from Tony's ear (12 Dec):** vowel marks can mislead `eleven_v3` (a dagesh read as v, a bare כ as k) — mark
  only what is needed (הַדביקו), leave common words bare (ההכנה, המרכיבים — marked, it came out "hamorkivim"); silence cut into a take can land in a breath and sound
  like a hiccup — for a comma's pause give the voice an ellipsis there and pick the take that pauses (measure the quiet
  between the words); a full stop in the voice's text (caption unchanged) makes a comma sound like a period. A question that sounds flat: "??" for the voice, several takes, and the one whose pitch rises at the end without a jump inside the phrase (`track.py`: a big drop across a gap between two words sounds like two recordings joined — "??" overdid it).
- **Clip 2 in Hebrew (12 Dec):** https://claude.ai/artifact/S824vLSYa5vYX7ySoPwVu6 — lines the same as clip 1's reuse
  its corrected takes; every comma measured (`commas.py`) and given an ellipsis for the voice where it had no pause.
- **The rule for vowel marks (Tony, 12 Dec, clip 2):** a COMMAND verb must be marked — bare, `eleven_v3` reads it as
  the past tense, which changes the meaning; but full marks mislead it on ב and כ. The spellings Tony's ear approved are
  in `docs/clips/hebrew-voice-lexicon.json` (הַעְתִּיקוּ, הַקִּישׁוּ, הַדביקו, בִּדקו, שִׁמְרוּ — the first vowel alone was not
  enough for העתיקו and הקישו), and every line's voice text is made from it. A word not in it stays bare unless Nimrod
  misreads it; each new fix goes into the list.

## Clip 28: 📅 the Weekly Meal Plan (26 Dec 2026)
Tony, on the meal plan: "Put it under tools and create clips for it." Both languages, 53 s each, on one page for his ear (three readings of each longer Hebrew line to choose from): https://claude.ai/artifact/M8p1LWD6YgBFeK3PXVtsXq
**Both APPROVED (26 Dec), in the app since v41.38**: `media/my-kitchen-notes-how-to-weekly-meal-plan-en|he`, `mealPlan` in `MENU_CLIPS`/`MENU_HE`, first under 🧰 Tools in the clip library; Help offers it.
- The Weekly Meal Plan: one week, one shopping list. What’s for dinner this week? Tap More, Tools, and Weekly Meal Plan. On any day, tap Add a dish, and choose one of your recipes. Or just write what you’re making. Set how many people are eating. Already looking at a recipe? Tap Meal plan, and choose the day. Everyone in your kitchen sees the same plan, and can change it. Now tap Shopping list for the week. The ingredients of all the dishes, in one list. Two dishes with minced beef? One line, added up. What’s already in your pantry is left unticked. Open the list in Bring!, or send it to whoever’s doing the shopping.
- תפריט שבועי. שבוע אחד, רשימת קניות אחת. מה אוכלים השבוע? הקישו על עוד, על כלים, ועל תפריט שבועי. בכל יום, הקישו על הוספת מנה, ובחרו מתכון משלכם. או פשוט כתבו מה אתם מכינים. קבעו כמה אנשים אוכלים. אתם כבר בתוך מתכון? הקישו על הוסף לתפריט, ובחרו את היום. כל בני הבית רואים את אותו התפריט, ויכולים לשנות אותו. עכשיו, הקישו על רשימת קניות לשבוע. המצרכים של כל המנות, ברשימה אחת. בשתי מנות יש בשר טחון? שורה אחת, עם הכמות הכוללת. מה שכבר יש לכם בבית, לא מסומן. פתחו את הרשימה ב-Bring!, או שלחו אותה למי שעושה קניות.
- How: `shots-meals.js`, `take28.json` (Jon), `takes-he/t28.json` and `t29.json` (Nimrod), `alts28.py`, `page28.js`, `clip28test.js`. "פתחו" and "שלחו" lost their last vowel until it was written twice (פִּתְחוּוּ, שִׁלְחוּוּ), as with מחקו. A mark is found by its first letters in the line: "כלים" is also the end of "אוכלים" (use "כלים,").
- **His notes (26 Dec): the English is APPROVED** (ticked on the page). In Hebrew: "תפריט is pronounced as Tap-rit instead of Taf-rit", "ברשימה … as Beleshima instead of bereshima", and no question heard at "בשתי מנות יש בשר טחון?". Recorded again, three
  readings of each (`takes28b.py`, `fix28b.py`: whole sentences, met at full stops). **What the numbers said, and he was right each time:** with vowel marks (תַּפְרִיט) the voice says a "p"; **the plain word, תפריט, gives a clear "f"** (0.1 s of noise above 2.5 kHz; a "p" has none). The r of
  ברשימה was not there at all (the loudness between its two vowels fell 1 dB; a clear Hebrew r falls 8–11: בֶּרֶשִׁימָה), and without it the ear fills in an "l". A question is heard from about 7 semitones above the sentence (it had 5, now 6–9, ending on its highest note): "[surprised] …??".
  `rate28b.py` and `pick28.py` measure all three: use them on every new Hebrew line before he hears it.
- **His choices (26 Dec): A** for תפריט (the plain word), **C** for ברשימה (`u5_a0`: בְּרֶשִׁימָה), **B** for the question (`u5_a2`). C was not the one my numbers put first: measure to leave out the wrong ones, never to choose for his ear.

## Clips 29 and 30: 🛒 the Shopping list, and its icon (29 Dec 2026)
Tony, on releasing the list: "start working on the clips English and Hebrew) for the shopping list. Also, please update the Help accordingly." Two clips, not one: using the list, and the icon, whose steps on an iPhone are hidden in three places. **English: approved by Tony (29 Dec) and in the app since v41.55**, in every language for now (`MENU_CLIPS` `shoppingList`, `shoppingIcon`; not in `MENU_HE`). **Hebrew: after the voice service renews, 13 January 2027** (Tony: "I would rather keep the remaining credits for emergencies"): the missing lines of 30, his ear for both (https://claude.ai/artifact/LrWNQRrCxMHpkXbmWDL6Zb; ticks, notes and readings in its database, collection `clip29a`), then render, `MENU_HE`, `CLIP_SECONDS`, and Help's "in English for now" goes.
- **New pictures in 29 (v41.61, 29 Dec):** the list became falling blocks (v41.60), and Tony wanted its clip to follow: `PORT=8146 node shots-shop.js en|he`, `node build.js 29`, `render-list.sh 29-en`; no new recording (the same voice files, 53.8 s as before). The Hebrew pictures are to be taken in January, with the voice (`shots-shop.js he`, `shots-icon.js he`: both scripts are up to date with the blocks; those taken on 29 Dec went with the machine they were made on). The kit wants the demo photos in `../clip3/photos` (`tools/clips/README.md`). **30 the same way (v41.62):** `PORT=8146 node shots-icon.js en|he`, `node build.js 30`, `render-list.sh 30-en`; 51 s as before.
- **29, 54 s.** The shopping list: one list for the whole household. Out of milk? Tap the green cart, at the top. Write what you need, with commas in between, and tap plus. Everything gets its picture, and goes to its department. Hold a button for a moment to add details: how many, what kind, and a note for whoever’s shopping. Everyone at home sees the same list. In the store, tap whatever’s in your cart. A click, and it’s off the list. Tapped by mistake? Tap the arrow, at the top. And in History, one tap puts a thing back on the list. Cooking something? In the recipe, tap Shopping list, choose what’s missing, and put it on the list.
- רשימת קניות. רשימה אחת לכל בני הבית. נגמר החלב? הקישו על העגלה, בראש המסך. כתבו מה צריך, עם פסיק בין פריט לפריט, והקישו על פלוס. כל פריט מקבל תמונה, ונכנס למחלקה שלו. לחיצה ארוכה על פריט פותחת את הפרטים: כמה, איזה סוג, והערה למי שעושה קניות. כל בני הבית רואים את אותה הרשימה. בחנות, הקישו על מה שכבר בעגלה. קליק, והוא יורד מהרשימה. הקשתם בטעות? הקישו על החץ, בראש המסך. ובהיסטוריה, הקשה אחת מחזירה פריט לרשימה. מבשלים משהו? בתוך המתכון, הקישו על רשימת קניות, בחרו מה חסר, והוסיפו לרשימה.
- **30, 51 s.** The shopping list, with an icon of its own: one tap, and it’s open. Going shopping? Open the shopping list, and at the end of it, tap An icon of its own. On an iPhone, tap Copy the address, open Safari, and paste it there. Tap the three dots, and Share. Then the small arrow, and Add to Home Screen. Now, tap Add. From now on, one tap opens the list, at once, and without signing in. Even with no reception. On an Android phone, or a computer? The same window tells you what to do. Whoever has the address can change the list, so keep it within your household.
- סמל לרשימת הקניות, במסך הבית. הקשה אחת, והיא פתוחה. יוצאים לקניות? פתחו את רשימת הקניות, ובסופה, הקישו על סמל משלה במסך הבית. באייפון, הקישו על העתק את הכתובת, פתחו את Safari, והדביקו אותה שם. הקישו על שלוש הנקודות, ועל שיתוף. אחר כך על החץ הקטן, ועל הוספה למסך הבית. ועכשיו, הקישו על הוסף. מעכשיו, הקשה אחת פותחת את הרשימה, מיד וללא התחברות. גם כשאין קליטה. יש לכם אנדרואיד, או מחשב? אותו חלון מסביר מה לעשות. מי שהכתובת בידיו יכול לשנות את הרשימה, אז שמרו אותה בתוך הבית.
- How: `shots-shop.js` and `shots-icon.js` (the app's real screens; Safari and the Home Screen drawn after iOS 26 in Apple's simulator, with only the words a person has to find), `take29.json` (Jon), `takes-he/t30.json` (Nimrod), `compact.py` (his takes, ranked on one screen), `alts29.py`, `page29.js`, `page29test.js`.
- **The voice key's own limit (50,000 credits, set by Tony) was reached in the middle (29 Dec):** in Hebrew clip 30, lines 4, 5 and 7 have no recording yet and line 6 has one. About 2,000 credits more are needed, after 13 January. The Hebrew recordings made so far (56 takes of 29 and 30) are kept beside the private review page, `keep/he-takes.json`: each entry of its `files` goes back to its path in `clips2/`. `node build.js` says which are missing and skips that clip.
- **A drawn page inside a real one: its element names must be its own.** "The small arrow" and a paragraph of the page were both `#more`, and the finger tapped the paragraph; seen only on the sheet of every moment (`look28.js`).

## All the missing clips: pictures now, voices after 13 January 2027
Tony, 31 Dec 2026: "let's create all the missing clips right after we conclude the development and keep only the voice recordings for after Jan 13th." So: texts, screens and sketches in English and Hebrew now, without a voice, for his notes; the recordings when the voice service renews (the reminder is for these only). Which: 31 🐄, 32 🏺, 33 🚒 (with the kitchen's own advice), and the shopping list's several lists, "+" and own departments (v41.56–v41.73). The Hebrew 29 and 30 lack only recordings.

**Sketched on 31 Dec 2026. Tony: "I'll approve thd clips once there is narration"** — so no approval is asked for the silent ones; first the voices, then his ear and his tick: 31, 32, 33 and 34 (🗂️ More lists: a second list, the "+", a department of one's own) in both languages, and the Hebrew 29 and 30 with new pictures; 51 to 61 s each. The review page is private (claude.ai/artifact/2ugnyWstkAKiyPVJoYTbDT; his ticks and notes are in its database, `clip31a`). The texts: `spec.js`.
- **How:** `PORT=… node shots-kitchen.js <en|he> [31 … 41]` (and `shots-shop.js he`, `shots-icon.js he`), `node shelf.js 31-en …` (every picture of a clip on one sheet), `node silent.js 31-en 31-he …`, `node build.js 31 32 33 34`, `node page31.js`, `node page31test.js`, `node look28.js 31-en …`.
- **35 🧂 the spice merchant and 36 🦉 the wise owl** (v41.75–v41.76), sketched on 31 Dec 2026 in both languages and on the same review page; 48 to 55 s. 36 also shows how to add a question of one's own. Two recipes stand in for them (`RECS2` in `shots-kitchen.js`), added after the grid's pictures, because their photo is of another dish. A name given to a place on the screen (`k.box`) is used once in a clip: a second `item` took the place of the menu's own, and the enlarged label showed another line of the menu.
- **37 ❓ a question of your own (🦉 in the recipe editor), 38 📸 Show Original and 39 🔢 the small number keys** (v41.78–v41.80, v41.68), sketched on 1 Jan 2027 in both languages, 52 to 59 s, on the same page. The voices after 13 January, like the others (Tony wrote 23, and corrected it the same day: a typo). The same day 36 was photographed again, with his own Hebrew of the owl.
- **40 🐟 the fishmonger's stall and 41 🥚 the egg** (v41.82), sketched on 1 Jan 2027 in both languages, 48 to 54 s, on the same page; two recipes stand in for them (`RECS4`). The voices after 13 January, like the others. **Taking a tool's pictures also tests it:** the egg's showed 🛒 pushed to a row of its own while a time runs (v41.83).
- **A helper may not rename what the app finds by its name:** the finger's helper gave 📸 Show Original another `id`, and the button kept saying "Show" while the page was open. Mark an element with an attribute of its own (`data-o`), and compare the picture with the app before believing either.
- **A box that stays in hand:** the editor's owl and the number keys work on the box touched last; `kit.js` takes the focus away before each picture unless `window.__keepFocus` is set.
- **`silent.js`:** a silent sound for each line, as long as it takes to say it at the pace measured in clips 28–30 (0.0585 s a letter in English, 0.076 in Hebrew), and when each letter falls. It leaves a line that has a voice alone. **In January** the recordings take the place of `voice/<n>/<lang>/clean/*.json`, and nothing else changes.
- **The kitchen's photos** go with the machine each time: `pull.py` takes the pictures out of a clip's file on the first review page (`clips/29-en.json`, `clips/29-he.json`), `photos29.py` cuts the six photos from the grid, one set for each language (the label "Dinner" is in them, and stands in another corner in Hebrew). A recipe is therefore shown scrolled past its photo.
- **Look at every picture before building.** Found on the sheets: the browser of the workshop blocks notifications, so a project said that reminders were blocked; the fireman's ladder is over in half a second; dates in the American order in Hebrew (`--lang`); a Hebrew "masking tape" that the list did not know (v41.74).

## Clips 31 and 32: 🐄 The butcher's cow, and 🏺 Slow projects
Tony, 30 Dec 2026: "Please make a note to create clips for these 2 features after 13/1." English and Hebrew; the voice service renews that day (a reminder is set, together with the Hebrew 29 and 30). Pictures from the app as it is then, with the small number keys of v41.68 in the slow project's form. Sketches first; nothing goes in the app before Tony approves it.

## The buttons' new names (26 Dec 2026)
The app is a he: its buttons became masculine singular or a noun (`docs/history/2026-12.md`), so every Hebrew clip was made again. New pictures in all of 1–27; new words in 3, 7, 10, 13, 14, 15, 20–25 (and 10 in English: "Files").
**All approved by Tony's ear (26 Dec) and in `media/`**, the witch clip too (15 with reading C, 25 with reading B: give him three whole readings to choose from). What his ear taught: שמור is *shmor*, שלח *shlach*, שאל *sh-al*, שתף has its stress on the second syllable, אצלם is *ets-lam*,
לארוחות *le-aruchot*, למתכון *le-matkon*, מתכונים *mat-ko-nim* (the voice's quick "o" turns into "u"); half a second after "צ׳אט:". **Never join a word inside a sentence: join at a full stop, or record the whole sentence.**
Rendering many at once: `S=<work folder> tools/clips/clips2/rend.sh 3-he 13-he …`, three side by side.

## Next: the clip library (after the Hebrew clips)
Tony, 12 Dec 2026: "When we're done with the Hebrew clips, let's start on the clip library development. I think it will
provide much needed order. Especially in view of the fact that I intend to add more clips in the future." (His 17 Nov
idea: "Once we accumulate enough such manual clips, we would create a videos library with a TOC for all the clips".)
`APP_CLIPS` (the tour, How to add a recipe, the twelve ways in, each with its languages) is the list it starts from;
a new clip should only need its entry there to appear in the library.

