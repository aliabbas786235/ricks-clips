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

## Visual, Camera & Set-Design Quality Rules (Mandatory for Every Episode)
Follow `.agents/skills/ricks-clips/references/12_DRONE_WORLD_STYLE.md` (frame-by-frame reference from `The Knight Who Never Fell.mp4`):
- **Full Open 3D World & Continuous Drone Camera (No Cramped Box Rooms!):** Build ALL story locations inside **ONE expansive, open, connected 3D world** (streets, plazas, courtyards, openable buildings/interiors, visible sky & distant landmarks — NEVER trap an episode inside a tiny closed plain room!). Move between locations with continuous drone fly-ups/downs, horizontal whip-pans, exterior-to-interior glides, hero orbits, and ceiling-lamp/sky whip-tilt time-skips instead of jarring hard cuts.
- **Snappy Facial Expressions & Zero Face Occlusion:** Animate crisp expression changes on every beat (wide shock `⊙ ⊙`, bracing `> <`, laughing `^ ^`, scheming half-lids + wedge brows, KO `X`, asleep `u u`). NEVER hide or partially cover any character's face/head behind banners, floating signs, overlays, props, or counters — always hold props to the side or offset the character cleanly so expressions stay 100% visible.
- **Rich, Story-Matched 3D Backgrounds First:** Before animating any episode, design a complete, 3-layer detailed 3D environment matching that story's exact world (e.g., full restaurant with tables, chairs, wall menus/posters/text, counters; full animal habitat/jungle/outdoors; full office/bank/court/airport with authentic furniture, wall text/signs, posters, props, and dynamic time-of-day lighting). Never use empty/bare walls.
- **3D Toon Animals & Action FX:** Build animals (horses, dogs, wildlife, etc.) as stylized articulated 3D toon meshes with bold dark ink outlines, animated limb cycles, cartoon dust puffs under hooves/feet, and crisp impact starbursts/splinters/speed lines.
- **Smart Background Characters:** Add background people (e.g. restaurant diners, arena crowd reacting in sync, street passersby) ONLY in settings where people naturally belong; do NOT randomly add background people to solo, private, empty, or animal-only scenes.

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
