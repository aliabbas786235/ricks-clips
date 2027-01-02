---
trigger: always_on
---
# Piko Clips Production & Brand Rules

## Communication
- Always reply to Ali in **Roman Urdu / Hinglish** (Latin script), even if his voice-dictated message is transcribed in Devanagari Hindi.

## Recurring Cast
When creating any new animated Short in this project (`src/videos/*`):
- Always cast **`piko`** (or his role-matched outfit variant: `piko_apron`, `piko_suit`, `piko_kurta`) as the main star character so his white-ball head and dark V-part hair stay consistent across every episode and match the **Piko Clips** / **Piko Clips Hindi** YouTube profile picture.
- Reuse the named recurring supporting cast from `PIKO_BRAND.md`: **`roko`** (clever best friend/schemer), **`danny`** (energetic sidekick/driver/worker), **`maya`** (smart friend/customer/partner), and **`boss`** (strict CEO/officer/authority), adding background characters from the base kit ONLY when the story scene naturally has crowds/people.

## Voiceover & Captions Pipeline
- **Always Clean Voice First:** Whenever Ali sends a raw voiceover, ALWAYS run the `voice-cleanup` skill (`.agents/skills/voice-cleanup/SKILL.md`) FIRST to trim pauses and normalize to `-16 LUFS`, then use that cleaned file as the untouched master voiceover for the Short.
- **Keep Approved Captions:** Keep our existing caption style (Roman Hindi for Hindi audio, English for English audio).

## Visual, Camera & Set-Design Quality Rules (Classic `ricks-clips` Explainer Style — Restored & Polished!)
- **Classic Human-Scale Sets & Intimate Framing (Like `03_pizza` & `Demo Video.mp4`):**
  - Build cozy, human-scale, story-matched explainer sets (reuse `kits/grocery`, `kits/downtown`, `kits/india`, `kits/pizza`, or build new matching human-scale rooms/streets in that exact same cozy style). Do **NOT** build oversized 40-meter empty maps or pull the camera high into the sky where characters shrink into tiny specks!
  - Follow `references/03_CAMERA_GRAMMAR.md` classic explainer framing: **eye-level camera (`pitch 4°–10°`, `fov 34°–42°`)**, **`MS` and `MCU` hero shots** so 2D characters fill **40–65%** of the vertical frame and every expression, prop, sign, and punchline reads instantly on a phone! Use smooth dollys, gentle arcs, mild `pullpush` (`bump 0.15–0.3`), and crisp close-up prop cut-ins (`MS`/`MCU` on signs, phones, receipts, boards, menus).
- **Snappy Facial Expressions & Zero Face Occlusion:** Animate crisp expression changes on every beat (shock `⊙ ⊙`, bracing `> <`, laughing `^ ^`, scheming half-lids + wedge brows, KO `X`, asleep `u u`). NEVER hide or partially cover any character's face/head behind banners, floating signs, badges, overlays, props, or counters — always hold props to the side or float badges cleanly above/beside them with generous clearance.
- **Rich, Cozy, Story-Matched Backgrounds (Zero Bare Walls):** Before animating any episode, dress every cozy room or street with authentic furniture and readable wall text/details (tables, chairs, counters, desks, shelves, wall menus, posters, signs, boards, lighting, and dynamic time-of-day mood). Never leave empty/bare walls.
- **Smart Background Characters:** Add background people (e.g., restaurant diners, street passersby, shoppers, courtroom crowd) ONLY in lively public places where people naturally belong; do NOT randomly force background people into solo, private, or empty scenes.
- **Clean Cartoon FX & Props:** Use crisp comic pop-ins, readable oversized signs/bills/cards, dust puffs, and impact starbursts/sparks — keep smoke solid charcoal `#18181f` (`fog: false`) and decals offset `>= 0.04m` to prevent z-fighting.

## Production Engine (Locked)
- **Primary Engine = `/ricks-clips`** (2D-character / 3D-world Remotion + Three.js studio in `src/videos/*`, `.github/workflows/render.yml` with `shards=10` on GitHub Actions).
- **Simple, Crystal-Clear Storytelling:** Every visual must be immediately clear so even a young viewer understands the full story at a glance — never make scenes confusing or cluttered.

## Mandatory 8 Script & Hook Rules (NEVER Break These!)
Whenever writing a script for any new episode:
1. **Unique Hook Every Video (Rotate All 8 Types — Never Repeat Consecutively):**
   - `Sawaal wala hook` (direct question to viewer)
   - `Hairan karne wala hook` (shocking statement that stops the scroll)
   - `Emotional hook` (heart-touching opening)
   - `Beech se shuru` (in medias res — start at the most intense moment, then rewind)
   - `Number wala hook` ("3 cheezein", "5 galtiyan")
   - `Ulta hook` (contrarian — opposite of what everyone believes)
   - `Challenge wala hook` (direct challenge to viewer)
   - `Raaz wala hook` ("ye baat koi nahi batata" secret reveal)
2. **Unique Story Type, Mood, Character Role & Setting Every Video:** Rotate between `Emotional`, `Funny`, `Suspense`, `Seekh wali`, and `Hairat wali`. Always change the setting, problem, and Piko's role.
3. **First 3 Seconds = Instant Hook:** Line 1 IS the hook. NEVER use long intros or "Assalamualaikum dosto" / "Hey guys" openings.
4. **Tight Script Structure:** Hook (0–3s) -> Clear Problem -> New twist/tension every 20–30s (zero boring middle) -> Strong Payoff delivering the hook's promise -> Closing line that triggers comments or leads into the next video.
5. **Simple Spoken Language:** For Urdu/Hindi scripts, write in simple everyday **Roman Urdu** (short, easy-to-speak sentences, no hard English words). For English scripts, use equally punchy everyday spoken English.
6. **Check Episode History Before Writing:** Always check the **Episode Hook & Story Log** below before writing a new script and guarantee both Hook Type and Story Type differ from recent episodes.
7. **Always Deliver Script Extras:** Include **3 hook-style Title options**, **Thumbnail text (3–4 big, clear words)**, and **Hook Type + Story Type tags** alongside every script.
8. **Forbidden Mistakes:** Never repeat a hook, never repeat a story type, no long intros, no boring middle, no weak ending, no difficult vocabulary.

### Episode Hook & Story Log (Do Not Repeat Recent Types!)
- `03_pizza` ($0 Empty Pizza Boxes): Hook = `Hairan karne wala` | Story = `Funny / Loophole` (Restaurant)
- `04_airport_en` (300 Free VIP Meals): Hook = `Hairan karne wala` | Story = `Hairat / Loophole` (Airport)
- `06_painting` ($4 Painting -> $2.42M): Hook = `Hairan karne wala` | Story = `Hairat / Discovery` (Flea Market + Home + Auction)
- `07_train_hi / 07_train_en` (Broken Bridge & Speeding Train): Hook = `Beech se shuru` | Story = `Suspense + Emotional` (Open 3D Storm Canyon, Iron Bridge, Train & Mountain Station)
- `08_harbor_hi / 08_harbor_en` (1 Hammer Tap = $10,000): Hook = `Ulta hook` | Story = `Seekh wali + Funny` (Sunny Open 3D Coastal Harbor, Pier & Giant Cargo Ship)

## Cloud Rendering Only
- Final rendering ALWAYS happens on GitHub Actions (`.github/workflows/render.yml`, `shards=10` for Full HD), never locally on the laptop.
