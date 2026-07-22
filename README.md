# Decimals — Grade 4: Place Value (up to 3 decimal places)

An interactive Grade 4 math module built on the same **Wonder → Story → Simulate → Play → Reflect**
architecture, UI, and voice-narration pipeline as the previous Intellia modules — retargeted entirely to
**Decimals: Place Value up to 3 decimal places** (reading/writing decimals, expanded form, comparing,
fraction-name conversion, and real-world decimal measurements).

This build also incorporates the workflow upgrades found in the reference `Intellia-Bar-Graph` project you
supplied: real raster story illustrations (not just SVG) and an audio-generation script that auto-pulls every
question/hint from the question bank instead of a hand-maintained phrase list.

## Quick Start

```bash
npm install
npm run dev
```

Then open the local URL Vite prints (usually `http://localhost:5173`).

## Bug fix carried over

The **"Begin Challenge Game!"** button on Simulate Station D is always clickable — there is no completion
gate on it, so Simulate → Play always works.

## Story illustrations — now real PNGs

Unlike the first two modules (which shipped hand-built SVG illustrations because no raster pipeline was
available), this sandbox turned out to have `apt` access to `archive.ubuntu.com`, so `librsvg2-bin` could be
installed, giving a working `rsvg-convert` SVG→PNG renderer. The 4 story illustrations were:

1. Hand-designed as vector cartoon art (source files kept in `design_source/*.svg` for reference/editing).
2. Rasterized with `rsvg-convert` to real `.png` files at **2000×800px (exactly a 20:8 / 2.5:1 ratio)**.
3. Saved flat under `public/assets/` as `slideN-description.png` — matching the naming convention used in
   your `Intellia-Bar-Graph` reference project.

They're still not AI-generated photographic/painterly art (no image-generation model is available in this
sandbox), but they are genuine raster PNGs like the reference project shipped, not SVG stand-ins. If you'd
like true AI-generated illustrations, regenerate them with your preferred tool and drop them into
`public/assets/` under the same filenames.

## Voice / Audio Setup

The same ElevenLabs API key is already placed in `.env.local`:

```
VITE_ELEVENLABS_API_KEY=sk_7ef27dccb32144843f8ee5068dfd4223a85326c56c14b00a
```

- **Narration works immediately** once you run `npm run dev` — `src/utils/audio.js` calls the ElevenLabs
  API live from the browser whenever a line isn't already in `src/utils/audioMap.js`.
- `scripts/generate_audio.js` now **automatically pulls every question, hint, and UI narration line** from
  `questionBank.js` and `decimalData.js` — so re-running it after any future content edit keeps the cache in
  sync automatically, no manual phrase list to maintain. Run it with:
  ```bash
  node scripts/generate_audio.js   # generates every static line into public/assets/audio + audioMap.js
  node scripts/clean_audio.js      # optional: removes any orphaned mp3s
  ```
- **This sandbox has no outbound network access to elevenlabs.io** (it's not on the allow-list, unlike
  `archive.ubuntu.com`), so the `.mp3` files could not be pre-generated here — `audioMap.js` ships empty.
  The app still talks immediately via the live fallback described above.

## What's the same as the previous modules

- Exact same 5-phase architecture, state machine, localStorage session persistence, XP/streak/hearts/badge
  system, CSS design system, and component structure.
- Same ElevenLabs voice (`Alice`, `eleven_multilingual_v2`) and per-style voice settings.
- Same mascot robot component (renamed **Dot** for this module), same navigation bar, same
  card/quiz/simulate UI patterns.

## What's different (content only)

- **Topic:** Decimals — Place Value up to 3 decimal places (Grade 4): reading/writing decimals, place value
  of ones/tenths/hundredths/thousandths, expanded form, comparing, fraction-name conversion (e.g. "three
  tenths"), real-world decimal measurements.
- **Wonder:** a race-time hook question (12.345 seconds).
- **Story:** 4 slides about Dot exploring "Decimal District," with 4 new raster PNG illustrations (20:8
  ratio) in `public/assets/`.
- **Simulate:** 4 stations — Decimal Builder (place-value block spinner: thousandths/hundredths/tenths/ones),
  Decimal Place Value Counter, Decimal ↔ Words Match, Compare & Order Sandbox.
- **Play:** 10 new "worlds" (Decimal Place Value Port, Reading Decimals River, Writing Decimals Woods,
  Expanded Form Factory, Compare Decimals Canyon, Decimal Line Nook, Digit Detective Den, Fraction Bay,
  Real-World Decimals Safari, Mystery Decimal Palace), 100 auto-generated, answer-verified questions in
  `src/data/questionBank.js` — all values are handled scaled to thousandths (integers) internally to avoid
  floating-point rounding errors (e.g. 0.1 + 0.2 issues).
- **Reflect:** new badges (Decimal Explorer, Dot Spotter, Decimal Pro, Century Scholar) and reflection
  prompts about decimal place value.
