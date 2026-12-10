# The how-to clips — one short clip for each way to add a recipe (started 9 Dec 2026)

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
- **The first step of every clip that needs something set up (3, 4, 5) is ✅ Check this device** (v40.54, Tony: "Once
  we have this feature, it should be mentioned as the 1st step in all relevant clips"): ⚙️ → 📥 Saving recipes from
  other apps → ✅ Check this device, which says what this device lacks and adds it, and tests the Share button.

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
and "Paste the link, and tap Fetch and Import." (the same takes) / "If the recipe isn't written under the video, Google
watches it for you. It takes a minute or two." / "Check the amounts, then tap Add to My Collection." / "The video stays
with the recipe, and plays right inside the app." / the tagline. Changed from the plan: "and the seconds are counted"
left out to stay within 40 s (the counter shows, 2 s → 81 s). The video app is drawn (Tony's stuffed-cabbage photo); the
watching line and its seconds are the app's own screen set by hand (a `.example` link is not a video site the app knows);
the player is the app's real window with the photo standing in for the video.

### 3. 📱 Share from another app — iPhone (~35 s)
"First, check your iPhone: in Settings, open Saving recipes from other apps, and tap Check this device. If it asks, add
the shortcut, and test it. Then, on any recipe post or web page, tap Share, then Save to My Kitchen Notes. The app opens
and reads the recipe by itself. Check it, and tap Add to My Collection."
Shown: ⚙️ → 📥 Saving recipes from other apps → ✅ Check this device → "❓ Save from the Share menu: not seen yet" → ➕ Add
it → the iPhone's Add Shortcut screen (drawn) → ▶ Test it → the Share menu over the app (v40.56) → Save to My Kitchen Notes → "✅ Your
Share button works" → later, a drawn post → Share sheet (drawn) → Save to My Kitchen Notes → the app reading → the
preview → Add.

**Sketch (10 Dec 2026):** https://claude.ai/artifact/PwrveiwzCMoNBZMZFmD6x8 — 40.9 s. Jon: "Share from another app, on an
iPhone." (the title) / "Check your iPhone first:
Settings, Saving recipes from other apps, Check this device." / "The app checks itself, then asks for your test." / "Tap
Test it, and in the Share menu, tap Save to My Kitchen Notes." / "Not there? Tap It's not in my Share menu." / "Then, on
any recipe post, tap Share, and Save to My Kitchen Notes." / "The app reads it by itself. Check it, and tap Add to My
Collection." / the tagline. Follows v40.58's check (the plan's "❓ not seen yet → ➕ Add it" is now the test line with
▶ Test it and 🚫 It's not in my Share menu): the check runs line by line as the installed app (the Self Tests' made-up
device state); ▶ Test it → the Share menu (drawn) → the extra Safari tab's ✅ → Close this tab → the line ✅; 🚫 → the
shortcut's Add screen (drawn). Each line lasts until 0.2 s after its last letter (not to the end of the take's silence)
and the gaps are 0.1 s shorter, to stay within 40 s.

### 4. 📱 Share from another app — Android (~35 s)
"First, check your phone: in Settings, open Saving recipes from other apps, and tap Check this device. If it asks,
install the app, and test the Share menu. Then, on any recipe post or web page, tap Share, and choose My Kitchen Notes.
The app opens and reads the recipe by itself. Check it, and tap Add to My Collection."
Shown: ⚙️ → 📥 Saving recipes from other apps → ✅ Check this device → "⚠️ Opened in the browser" → 📲 Install → the install
prompt (drawn) → ▶ Test it → "✅ Your Share button works" → a drawn post → Share sheet (drawn) → My Kitchen Notes → the
preview → Add. (To be checked on a real Android before recording.)

**Sketch (10 Dec 2026):** https://claude.ai/artifact/FAhhNRwUPZsCCvb7bgtSxA — 40.5 s. Jon: "Share from another app, on an
Android phone." (the title) / "Check your phone first:
Settings, Saving recipes from other apps, Check this device." / "If the app isn't installed yet, tap Install, and open it
from its icon." / "Check again, then tap Test it." / "In the Share menu, choose My Kitchen Notes." / "Then, on any recipe
post, tap Share, and choose My Kitchen Notes." / clip 3's "The app reads it by itself…" / the tagline. "🚫 It's not in
my Share menu" is not shown: on Android it helps only when the app is not installed (its offer says an installed app is
already in the Share menu), and the check's install line covers that. Still to check on a real Android phone before the
video, as planned.

### 5. 🧩 The Save recipe button on a computer — the browser extension (~35 s)
"First, check your computer: in Settings, open Saving recipes from other apps, and click Check this device. If it asks,
add the Save recipe button to your browser. Then, on a recipe site, or under a Facebook, Instagram or TikTok post, click
Save recipe. My Kitchen Notes opens with the recipe read in. Check it, and Add to My Collection."
Shown on a computer screen: ⚙️ → 📥 Saving recipes from other apps → ✅ Check this device → "❌ The Save recipe button is not
installed" → ➕ Add it → the browser's add-extension step (drawn) → ↻ Check again → "✅ The Save recipe button is installed"
→ a made-up recipe page with the extension's 📘 Save recipe button → the app opening with the recipe → Add.

### 6. ✍️ Paste the recipe's text (~30 s)
"Got a recipe as text, in a message, an email or a note? Copy it. Tap Add Recipe, then Paste free-hand text. Paste it
in, and tap Parse and Import. Any format, any language: the app finds the name, the ingredients and the steps. Tap Add
to My Collection."
Shown: a drawn chat message with a recipe → Copy → + Add Recipe ▾ → ✍️ Paste free-hand text → the text in the box →
🤖 Parse & Import Recipe → the preview → Add.

### 7. 📸 A recipe on paper — take a photo (~33 s)
"A recipe on paper? A cookbook, a magazine, a handwritten card? Tap Add Recipe, Scan recipe, then Take a photo now. Hold
the phone straight over the page, in good light. The app reads every word, and builds the recipe. Your photo of the page
stays with it, under Show Original. Tap Add to My Collection."
Shown: + Add Recipe ▾ → 📷 Scan recipe → 📸 Take a photo now → the camera (drawn) over a handwritten card → "Step 1:
Reading text…" → "What Claude read" → the preview with 📸 Show Original → Add.

### 8. 🖼️ Screenshots — when the text can't be copied (~34 s)
"Some apps won't let you copy a recipe's text. Take screenshots instead, as many as it needs. Tap Add Recipe, Scan
recipe, then Choose from gallery, and pick them all. The app reads them in order, joins them into one text, and shows it
to you to check. Tap Parse and Import, then Add to My Collection."
Shown: three screenshots of a drawn post → 📷 Scan recipe → 🖼️ Choose from gallery → three ticked → "Reading screenshot 1
of 3…" → the joined text in the paste window, with "📷 Read from 3 screenshots" → 🤖 Parse & Import Recipe → Add.

### 9. 🎬 A video file — when the recipe is only said or shown (~35 s)
"Is the recipe only said or shown in a video, and its link doesn't work? Record your screen while it plays, or save the
video. Tap Add Recipe, Scan recipe, then A video, and pick it. Google watches it and writes the recipe out. Check the
amounts, then Add to My Collection. Keep it short: just the part with the recipe."
Shown: a drawn screen recording → 📷 Scan recipe → 🎬 A video → the video picked → "🎬 Sending the video… then watching
it" → the preview ("Read from the video itself") → Add.

### 10. 📁 From a file — Word, PDF, Excel, a web page (~33 s)
"Recipes in a document? Open Files and backup, then From File, and choose it: Word, PDF, Excel, a saved web page, or
plain text. On a computer, you can also drag it onto Drop File Here. A file with many recipes comes in as a list. Keep
the ones you want, and Add to My Collection."
Shown: 📁 Files & backup ▾ → 📁 From File → a made-up "Grandma's recipes.docx" → the collection preview, every recipe
ticked → one unticked → Add; then on a computer, the file dragged onto 📂 Drop File Here.

### 11. ✏️ Fill it in by hand (~34 s)
"Your own recipe, or one you know by heart? Tap Add Recipe, then Fill in manually. Give it a name and a category. Add the
ingredients, one per row: the amount, then the ingredient. Write the steps, one per line, and add a photo if you like.
Tap Save Recipe. It's in your collection, on all your devices."
Shown: + Add Recipe ▾ → ✏️ Fill in manually → the name typed, a category chosen → three ingredient rows filled → the
steps → 📷 a photo → Save Recipe → the card in the collection, on a phone and a computer.

## Possible later (ways in that are not "+ Add Recipe")
- 📨 A recipe someone sent you (📥 Save to my recipes), or one in a linked kitchen (📥 Save a copy to my recipes).
- ✨ From the AI's ideas: ··· More → 💡 Ideas → ✨ Suggest recipes → + Add to My Recipes.
- 🧺 Recipes hiding in your WhatsApp chats (needs a chat brought in first — perhaps a clip of its own).
- ⧉ Duplicate, or 🌐 Translate → 💾 Save as new recipe — a variation of one you have.

## Where they appear (Tony: "All 3")
- **Under a Help answer about that way in**, its own clip (as `[CLIP:ADD-RECIPE]` does today: one mark per clip in
  `APP_CLIPS`); an answer about adding in general keeps the witch clip, the overview.
- **A "🎬 Show me how" link inside its own window** — Import from URL, Paste free-hand text, the Scan recipe choice, From
  File, the manual form, ⚙️ → 📥 Saving recipes from other apps.
- **A 🎬 clips library with a table of contents** (Tony, 17 Nov: "Once we accumulate enough such manual clips, we would
  create a videos library with a TOC for all the clips"): with eleven more, it is time.

## How they would be made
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

**Next:** clip 1, the pilot, is done (the sketch, Tony's "The clip looks very good", the video — 10 Dec 2026). The
first batch, clips 2–4, is sketched (10 Dec) and waits for Tony; then their videos, the next batch (5–8), and the clips in
the app (under Help's answer about each way, "🎬 Show me how" in its window, the clips library); Hebrew with Nimrod after
the English.
