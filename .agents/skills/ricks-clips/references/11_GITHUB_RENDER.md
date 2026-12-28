# GitHub Actions render — the final video is NEVER rendered on Ali's laptop

Ali's laptop is weak. Antigravity (or any agent) writes code locally; the heavy
render runs on GitHub's CPU via `.github/workflows/render.yml`. Everything else
in this skill is unchanged: same story formula, camera, light (Lite default),
captions, SFX at 30 % of the voice, gates, final check.

## The rule
- **Never** run a full/preview Remotion render on the laptop (`render.command`,
  `npm run preview`, `npx remotion render ...` for a whole video). No exceptions
  for "just a quick preview" — use the workflow's `preview` size instead.
- Local is only for: writing/editing code, the checkers (`gates.ts`), one still
  frame if really needed (`npm run still`), voice timing tools, and the tiny
  ffmpeg SFX re-mux (seconds of work, not a render — see SKILL.md).
- Quality is not lowered to save the laptop: final = 1080x1920, 30 fps,
  h264 crf 16, Lite light, SFX mixed at exactly 0.30 × voice RMS, voice
  samples untouched, `-14 LUFS` master copy, `final_check.py` must PASS.

## One-time repo setup (Antigravity does this, Ali only approves)
1. Project folder on the laptop = **This PC / local folder** in Antigravity
   (not Remote, not SSH host). The agent edits files there; GitHub is only
   connected as the git remote + render machine.
2. Put this skill's files in the folder and init git. Either layout works —
   the workflow auto-detects:
   - repo root = skill root (`code/package.json` inside), or
   - repo root = the `code/` folder itself (`package.json` at root).
3. `.github/workflows/render.yml` **must be at the repository root** or
   GitHub will not see it. This kit ships it in both places
   (`.github/workflows/` and `code/.github/workflows/`); whichever copy ends
   up at the repo root is the one that runs, the other is ignored.
4. Create the GitHub repo and push. **Private or public?**
   - **Private (recommended while a video is unreleased):** code + voice stay
     hidden. Free plan includes 2,000 Linux Actions minutes/month — at roughly
     1–2 h per final render that is still many renders a month.
   - **Public:** standard-runner minutes are unlimited/free, but *everything*
     is visible to anyone — code, script and the voice file included.
   - Either way the workflow file is identical. Never commit secrets/API keys.
5. `node_modules/`, `out/` and bundles are git-ignored (`code/.gitignore`).
   The voice file **must** be committed at `public/<id>/voice.wav`, or the
   runner cannot hear it and the workflow stops with a clear error.

## Every render (the loop)
1. Build/fix the video locally until `gates.ts` passes:
   `npx tsx --tsconfig src/videos/<id>/tsconfig.json src/engine/check/gates.ts`
2. Commit + push to GitHub.
3. Start the render — GitHub repo → **Actions** tab → **Render Ricks Clips
   video** → **Run workflow** → fill in:
   - `video` = folder name in `src/videos` (e.g. `03_my_story`)
   - `look` = `lite` (default) or `full`
   - `size` = `preview` (540x960, fast look-check) or `final` (1080x1920)
   - `flash_times` = only if the story has intentional white flashes
   Or from a terminal with GitHub CLI:
   `gh workflow run render.yml -f video=03_my_story -f look=lite -f size=final`
4. The runner then, in order: installs Node 22 + ffmpeg, `npm ci`, runs the
   gates (a hard-gate failure stops it before any rendering), renders with
   `--concurrency=1 --gl=swangle` (software WebGL flickers at concurrency 2 —
   `10_STABILITY.md`), mixes SFX at 30 % of the voice with `mix_sfx.py`,
   muxes onto the untouched picture, runs `final_check.py` + writes the
   `-14 LUFS` master, and makes contact sheets of the whole video.
5. Download the result: Actions → the finished run → **Artifacts** →
   `<video>-lite-final-run<N>` (kept 14 days). It contains the final MP4,
   the `_master.mp4`, contact sheets and `sfx.json`.
6. Watch the contact sheets (every ~0.5 s) + the final_check log. Green run =
   publishable. Red run after final_check = the MP4 is still in Artifacts for
   inspection, but do not publish — fix, push, run again. Keep every version.

## Honest timing
The runner has no GPU, so Three.js renders in software. At the measured
~2.6 s/frame (1080x1920, one worker) a 60–90 s final takes roughly 1–2 hours
on GitHub; a `preview` is about 4× faster. That is the trade for a weak
laptop: the laptop stays free and cool, GitHub does the heavy work, quality
stays full. Do a `preview` first to check the look, then one `final`.

## If it fails
- **Gates failed:** read which gate (LOGIC/FLOOR/CAMJUMP/CAPWORDS/…) in the
  log, fix locally, push, re-run. Never weaken a gate to get a render.
- **Voice file missing:** commit `public/<id>/voice.wav` (and check
  `AUDIO.voice` in `set.tsx` points at it), push, re-run.
- **FLICKER in final_check:** look at that frame in the contact sheets first;
  a torn/tiled frame is a render glitch — re-run the workflow (it already
  uses concurrency=1). A real story flash → pass its second in `flash_times`.
- **Workflow not visible in Actions tab:** `.github/workflows/render.yml` is
  not at the repository root. Move it there, push again.
- **Artifact gone:** artifacts expire after 14 days — just re-run the workflow
  on the same commit; the render is reproducible.
