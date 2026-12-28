#!/bin/bash
# STOP: the final render NEVER runs on this laptop (weak CPU).
# It runs on GitHub Actions. Do this instead:
#   1. Commit + push this project to GitHub (.github/workflows/render.yml at the repo root).
#   2. GitHub repo -> Actions tab -> "Render Ricks Clips video" -> Run workflow
#      video = folder in src/videos, look = lite, size = preview (fast check) or final (1080x1920).
#   3. When it finishes, download the MP4 + contact sheets from the run's Artifacts.
# Full guide: ../references/11_GITHUB_RENDER.md
echo "Final render laptop par nahi hoga — GitHub Actions par hoga."
echo "Push karo, phir GitHub -> Actions -> Render Ricks Clips video -> Run workflow."
echo "Guide: references/11_GITHUB_RENDER.md"
read -p "Press Enter to close."
