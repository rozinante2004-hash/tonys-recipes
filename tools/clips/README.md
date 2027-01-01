# How the how-to clips 13–27 are made (23–25 Dec 2026)

Kept here because a Claude session's own folder does not last. The guide, the rules and every text: `docs/how-to-clips.md`.
The recordings and the pictures are in the sketch page itself (its `clips/<n>-<lang>.json`), and Tony's seven photos, which
`clipkit/common.js` reads from `../clip3/photos/p1…p7.jpg`, are the ones in those files' pictures (not kept in the repository).

In `clips2/`, in this order (the app served at 127.0.0.1:8168, `node`, Playwright, ffmpeg, Python with numpy):
1. `spec.js` — the one place for the texts in both languages, the words each picture waits for, and the voice's spellings.
   `node spec.js` says how long each clip will be and which mark is not in its text.
2. `node shots-ideas.js <en|he> [13 14 15 16]`, `node shots-people.js <en|he> [17 … 23]`, `node shots-tidy.js <en|he> [24 … 27]`, `node shots-meals.js <en|he>` (28), `node shots-shop.js` and `node shots-icon.js <en|he>` (29, 30), `node shots-kitchen.js <en|he>` (31–39) — the app's real screens on a made-up
   kitchen (`kit.js`), and **every English word left on a Hebrew screen**.
   No voice yet: `node silent.js 31-en …` instead of 3 and 4, and `page31.js` for the review page (31 Dec 2026); `page31test.js phone 0/3` … `desk 2/3`, side by side, try it.
3. `python3 rec.py <en|he> [clip[:scene]]` — the voices (ElevenLabs; the key is the environment's, never in a file).
   `TAKE=b` records again only the lines in `ell.json`, with a marked pause at the commas named there.
4. `python3 proc.py` — edges, level, pauses, timings mapped onto the captions; `python3 choose.py` — the best take of each line.
   English since 25 Dec: `python3 takes.py record <file.json>` records several takes of a line (button names in small letters) and measures
   the pauses, a question's rise, a stressed word and an "s"; the chosen ones (`picked-takes.json`) go to `voice/<n>/<lang>/raw`, then `proc.py`,
   then `python3 tighten.py <n>/<lang>`: no silence over 0.1 s inside a phrase.
   Hebrew since 25 Dec: a word the voice misreads gets another spelling (`spellings.json`: its letters → the caption's word); `python3 screen.py takes-he/z1.json` tries
   spellings in a short phrase and ranks them by the vowels and the stress asked for; `python3 lines.py takes-he/t10.json` records whole lines and ranks the takes;
   `assemble.py` puts the chosen ones in place (halves joined at their pause); then `proc.py`, `tighten.py`; `pauses.py 13 14 …` lists every pause heard, `trim.py`
   shortens those in `trims.json`; `check_he.py` listens once more. They need `pip install pocketsphinx praat-parselmouth`, and measure only: Tony's ear decides.
5. `node build.js`, `node page.js` → `pub/` (one page, a file per clip and language); `node look.js 13-en …` → a sheet of every
   moment; `node pagetest.js` plays the page.
   A button renamed (26 Dec 2026): `join16.py` keeps an approved line's halves and joins only the part with the new name, inside a real pause; `cut27.py` + `fix27.py`: a word taken from any earlier take, joined inside a line; `page26.js` is the review page for clips of both kinds (1–12 and 13–27).
   Better (his third round): whole sentences recorded again and joined only at a full stop, `fix28.py` (with two more readings to choose from), measured by `vow21.py` and `ver28.py`; `page28test.js` presses Play on all of it.
6. An approved clip: `./render-list.sh 13-en 14-en …` (the page served at 127.0.0.1:8171) → `video/`, about a minute each, three side by side; then `media/`.
   A new line in the middle of a clip: move the later `voice/<n>/<lang>/*/s<k>.json` up by one first. `maxHold` on a scene: the longest wait before the next line.

In `witch/` (26 Dec 2026): the Hebrew witch clip with the new screens and "שמור מתכון". `wshots26.js` (the app's screens), `photos.js`, `wjoin2.py` (the line's new word), `wbuild26.js`, `render.js` (the video), `play2.js`. The template, the pictures and
the voice are in its page's `src/` files (claude.ai/artifact/YARKcw3QdciZxdn2Z4QeH5).
