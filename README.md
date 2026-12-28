# Ricks-Clips Stickman Shorts Studio

Three.js + `@react-three/fiber` + Remotion studio configured with the **ricks-clips** skill (`1080x1920`, 30 fps) and **GitHub Actions cloud rendering** (never render final or preview videos on the laptop).

## Project Layout

- `.agents/skills/ricks-clips/` — Full installed `ricks-clips` skill (`SKILL.md`, `PROMPTS.md`, `references/01..11`, character/environment libraries).
- `.github/workflows/render.yml` — **Render Ricks Clips video** workflow at repository root.
- `src/engine/` — Shared engine (`chars`, `chars_full`, `camera`, `look`, `kits/grocery`, `kits/downtown`, `kits/india`, `check/`, `audio/`, `tools/`).
- `src/videos/` — Story folders (`_template/`, `01_example/`, `02_mritak/`, and your new stories).
- `public/sfx/` — Bundled 25-sound SFX library (`.wav`).

## Local Workflow (Code, Voice Prep & Hard Gates Only)

> **PowerShell tip:** To expose Remotion's bundled `ffmpeg`/`ffprobe` and `git` in the current PowerShell terminal:
> ```powershell
> $env:PATH = "$PWD\node_modules\@remotion\compositor-win32-x64-msvc;C:\Program Files\Git\cmd;$env:PATH"
> ```

1. Create a new story folder by copying `src/videos/01_example` (or `src/videos/_template`) to `src/videos/<id>`.
2. Level the voiceover by gain only (`-16 LUFS`, timing untouched) to `public/<id>/voice.wav` and extract word timings:
   ```powershell
   python src/engine/tools/transcribe.py prep input.wav public/<id>/voice.wav
   python src/engine/tools/transcribe.py words public/<id>/voice.wav src/videos/<id>/source/words.json
   ```
   *(For Hindi/Hinglish audio, convert captions to Roman Hindi via `roman_hindi.py draft` → review → `roman_hindi.py apply`, then build `timeline.ts` via `timeline.py`.)*
3. Run all hard gates locally before pushing:
   ```powershell
   npx.cmd tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/check/gates.ts
   ```
4. **Never render whole videos locally** (`npm run render` and `render.command` are locked to block accidental local renders).

## Rendering on GitHub Actions

See `.agents/skills/ricks-clips/references/11_GITHUB_RENDER.md` for full details:

1. Commit and push your story (`src/videos/<id>/`) and voice file (`public/<id>/voice.wav`) to your GitHub repo (Private recommended for unreleased videos).
2. Open GitHub → **Actions** → **Render Ricks Clips video** → **Run workflow**:
   - `video`: folder name under `src/videos/` (e.g. `01_example`, `03_my_story`)
   - `look`: `lite` (default) or `full`
   - `size`: `preview` (`540x960`, fast look-check) or `final` (`1080x1920`, 30 fps, h264 crf 16)
   - `flash_times`: optional comma-separated intentional flash timestamps (seconds)
3. Download the MP4, `_master.mp4` (`-14 LUFS`), contact sheets (`sheets/`), and `sfx.json` from the workflow run's **Artifacts** (kept 14 days).
