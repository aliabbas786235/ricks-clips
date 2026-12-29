---
trigger: always_on
---
# Piko Clips Recurring Cast Rule

When creating any new animated Short in this project (`src/videos/*`):
- Always cast **`piko`** (or his role-matched outfit variant: `piko_apron`, `piko_suit`, `piko_kurta`) as the main star character so his white-ball head and dark V-part hair stay consistent across every episode and match the **Piko Clips** / **Piko Clips Hindi** YouTube profile picture.
- Reuse the named recurring supporting cast from `PIKO_BRAND.md`: **`roko`** (clever best friend/schemer), **`danny`** (energetic sidekick/driver/worker), **`maya`** (smart friend/customer/partner), and **`boss`** (strict CEO/officer/authority), adding background characters from the base kit only when crowds are needed.
- Final rendering ALWAYS happens on GitHub Actions (`.github/workflows/render.yml`), never locally on the laptop.
