# Ali ke liye prompts — Antigravity mein ek ek karke dene hain

**Step 0 (prompt se pehle):** Antigravity mein project ke liye **This PC → naya local folder** select karo (masalan `ricks-clips`). Remote aur SSH host **nahi** — code laptop par likha jayega, GitHub sirf render ke liye connect hoga. Edited skill file `ricks-clips-edited.skill` usi folder mein rakho / Antigravity mein skill ki tarah add karo. Model: script/planning par **Neon (high effort)**, animation code par **Helium ya Hydrogen (high effort)** taake limit jaldi na aaye, mushkil error par **Neon xhigh**.

---

## Prompt 1 — Setup (Neon, high)
```
Is folder mein ricks-clips skill hai. Pehle SKILL.md aur references/11_GITHUB_RENDER.md poori parho.
Phir setup karo: Node.js, Remotion, Three.js, ffmpeg — jo skill ke code/ folder ko chahiye.
HyperFrames aur Kokoro ki zaroorat nahi, skill ka apna engine hai.
Ek short test karo: code/ mein npm install, phir 01_example ke gates chalao aur ek still frame banao.
IMPORTANT RULE: Final ya preview video render mere laptop par KABHI nahi karna, mera laptop weak hai.
Har render GitHub Actions par hoga (.github/workflows/render.yml). Local sirf code, checkers aur still frame.
Phir is project ko mere GitHub account aliabbas786235 se connect karke ek PRIVATE repo banao aur push karo.
Check karo ke .github/workflows/render.yml repo ke ROOT par hai. Jab sab ready ho jaye to mujhe batao kya kya test pass hua.
```

## Prompt 2 — Video ideas (Neon, high)
```
Act as an expert YouTube Topic Researcher and Viral Content Strategist.
Generate 40 unique, curiosity-driven video topic ideas for 60-90 second faceless YouTube Shorts,
divided equally into 4 formats: Real Story, What If, Why, How.
Every topic: instant curiosity, strong viral potential, broad audience, surprising/relatable,
strong visual storytelling, easy to understand, no generic or misleading clickbait.
For each topic give: 1) clickable title, 2) core concept, 3) opening hook line,
4) viral potential /100, 5) why it could work.
Then select and rank the 5 strongest ideas with reasons.
Do NOT write any script yet. Ask me to select one idea.
```

## Prompt 3 — Script (Neon, high) — idea select karne ke baad
```
Maine idea number ___ select kiya hai. Ab is par complete voice-over script likho.
Pehle mujhse language confirm karo: Urdu/Hindi Hinglish ya English — jo main kahun wahi.
Length 45-65 seconds, pehli line powerful curiosity hook, koi intro nahi, no fluff,
short impactful sentences, high retention, strong ending twist.
Skill ki references/02_STORY_FORMULA.md follow karo. Facts invent mat karo.
Output: final script, estimated duration, word count. Script mujhe dikhao, main approve karunga.
```

## Prompt 4 — Voice ke baad animation build (Helium/Hydrogen, high)
```
Maine voiceover audio de diya hai. Ab ricks-clips skill se poori video animate karo,
audio mein KOI change nahi karna — voice master hai, timing usi ki chalegi.
Captions voice ke hisab se: Hindi/Urdu voice = Roman Hindi/Urdu captions, English voice = English.
Devanagari screen par kabhi nahi. SFX har cue voice ke 30% level par, sirf visible action par.
Light: Lite. Character/set/camera skill ke references ke mutabiq.
code/src/videos/ mein nayi video folder banao, voice public/<id>/voice.wav par rakho.
Build ke baad gates chalao (logic/framing/stability/captions/SFX) — hard gate fail ho to
pehle fix karo, mujhe report do. Render laptop par bilkul nahi karna.
```

## Prompt 5 — Preview render GitHub par (Helium/Hydrogen)
```
Sab gates pass hain to code commit + push karo, phir GitHub Actions workflow
"Render Ricks Clips video" chalao: video=<folder name>, look=lite, size=preview.
Render mere laptop par nahi, GitHub ke CPU par hoga.
Jab run complete ho jaye to mujhe batao: run pass hua ya fail, final_check ka result,
aur Artifact download karne ka tareeqa. Agar fail ho to log parh kar wajah batao aur fix karo.
```

## Prompt 6 — Fix round (preview dekhne ke baad, Helium/Hydrogen; mushkil masla ho to Neon xhigh)
```
Preview ki contact sheets aur video dekh kar skill ke judge tareeqe se check karo:
characters, world, light, camera, logic, captions, SFX — har ek /10 score aur wajah.
Jo masle main bataun sirf wahi fix karo, baqi cheezon ko mat chhedo.
Fix ke baad gates dobara chalao, push karo aur GitHub par preview render dobara chalao.
Har version archive rakho, purani version delete mat karo.
```

## Prompt 7 — Final render (sab approve ho jaye tab)
```
Video approve hai. Code commit + push karo aur GitHub Actions workflow chalao:
video=<folder name>, look=lite, size=final (1080x1920, 30 fps, high quality).
Render sirf GitHub par hoga, laptop par nahi.
Complete hone par mujhe batao final_check PASS hua ya nahi, aur Artifact se
final MP4 aur _master MP4 download karne ka step batao.
```

## Prompt 8 — Agli video (har nayi video par Prompt 2 se dobara)
```
Agli video ke liye Prompt 2 wala ideas research dobara karo, lekin pichli videos ke
topics repeat mat karo. Baqi saare rules wahi hain: voice master, Roman captions,
SFX 30%, Lite light, gates pehle, render sirf GitHub Actions par.
```
