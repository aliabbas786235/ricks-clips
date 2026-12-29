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
- **Unified Single-Map 3D World & Continuous Drone Camera:** Build ALL story locations in ONE connected 3D world (main set + openable interior/building + visible distant landmark) and move between locations with continuous drone fly-ups/downs, horizontal whip-pans, exterior-to-interior glides, hero orbits, and ceiling-lamp/sky whip-tilt time-skips instead of jarring hard cuts.
- **Snappy Facial Expressions & Zero Face Occlusion:** Animate crisp expression changes on every beat (wide shock `⊙ ⊙`, bracing `> <`, laughing `^ ^`, scheming half-lids + wedge brows, KO `X`, asleep `u u`). NEVER hide or partially cover any character's face/head behind banners, floating signs, overlays, props, or counters — always hold props to the side or offset the character cleanly so expressions stay 100% visible.
- **Rich, Story-Matched 3D Backgrounds First:** Before animating any episode, design a complete, 3-layer detailed 3D environment matching that story's exact world (e.g., full restaurant with tables, chairs, wall menus/posters/text, counters; full animal habitat/jungle/outdoors; full office/bank/court/airport with authentic furniture, wall text/signs, posters, props, and dynamic time-of-day lighting). Never use empty/bare walls.
- **3D Toon Animals & Action FX:** Build animals (horses, dogs, wildlife, etc.) as stylized articulated 3D toon meshes with bold dark ink outlines, animated limb cycles, cartoon dust puffs under hooves/feet, and crisp impact starbursts/splinters/speed lines.
- **Smart Background Characters:** Add background people (e.g. restaurant diners, arena crowd reacting in sync, street passersby) ONLY in settings where people naturally belong; do NOT randomly add background people to solo, private, empty, or animal-only scenes.

## Cloud Rendering Only
- Final rendering ALWAYS happens on GitHub Actions (`.github/workflows/render.yml`, `shards=10` for Full HD), never locally on the laptop.
