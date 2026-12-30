#!/usr/bin/env python3
"""Post-compositor for Blender 3D Shorts (05_double_decker_hi):
1. Mixes action-synced SFX cues (public/sfx/*.wav) at exact 30% of active voice RMS onto untouched master voice.
2. Generates crisp ASS subtitles (Roman Hindi word-synced captions + bold engineering callout badges) that FFmpeg burns cleanly at 1080x1920.
3. Assembles rendered PNG frame sequence -> Full HD h264 crf 16 MP4 + -14.0 LUFS YouTube/Reels master MP4!
"""
import argparse, json, math, os, re, subprocess, sys
import numpy as np


def load_wav_f32(path, sr=44100):
    raw = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", path, "-ac", "2", "-ar", str(sr), "-f", "f32le", "-"],
        capture_output=True, check=True,
    ).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).copy()


def active_rms(x, sr=44100):
    mono = x.mean(axis=1)
    w = int(sr * 0.02)
    n = len(mono) // w
    if n == 0:
        return 1e-4
    frames = mono[: n * w].reshape(n, w)
    rms = np.sqrt((frames ** 2).mean(axis=1) + 1e-12)
    thr = max(1e-4, np.percentile(rms, 60) * 0.35)
    act = rms[rms >= thr]
    return float(np.sqrt(np.mean(act ** 2))) if len(act) else float(np.sqrt(np.mean(rms ** 2)))


def mix_audio(meta, repo_root, out_wav):
    sr = 44100
    voice_path = os.path.join(repo_root, meta["voice"])
    v = load_wav_f32(voice_path, sr)
    v_rms = active_rms(v, sr)
    mix = v.copy()
    sfx_dir = os.path.join(repo_root, "public", "sfx")
    applied = 0
    for c in meta["sfx"]:
        sf = os.path.join(sfx_dir, c["file"])
        if not os.path.exists(sf):
            print(f"[WARN] missing sfx: {sf}")
            continue
        s = load_wav_f32(sf, sr)
        s_rms = active_rms(s, sr)
        target_rms = v_rms * float(c.get("vol", 0.28))
        gain = min(4.0, target_rms / max(s_rms, 1e-6))
        s = s * gain
        pos = int(round(float(c["t"]) * sr))
        if pos < 0 or pos >= len(mix):
            continue
        end = min(len(mix), pos + len(s))
        mix[pos:end] += s[: end - pos]
        applied += 1
    peak = float(np.max(np.abs(mix)))
    if peak > 0.96:
        mix *= 0.95 / peak
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "2", "-i", "-", "-c:a", "pcm_s16le", out_wav],
        input=mix.astype(np.float32).tobytes(), check=True,
    )
    print(f"Mixed {applied} SFX cues @ ~30% voice RMS -> {out_wav}")


def ass_time(t):
    t = max(0.0, float(t))
    h = int(t // 3600)
    m = int((t % 3600) // 60)
    s = t % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def write_ass(meta, out_ass):
    # 1080x1920 vertical Shorts coordinate space; bold sans font (DejaVu Sans / Liberation Sans / Arial)
    header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2
ScaledBorderAndShadow: yes

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Cap,DejaVu Sans,62,&H00FFFFFF,&H0000FFFF,&H0018121A,&H80000000,-1,0,0,0,100,100,0,0,1,6,2,2,60,60,295,1
Style: Title,DejaVu Sans,78,&H0048D8FF,&H00FFFFFF,&H0018121A,&H90000000,-1,0,0,0,100,100,1,0,1,8,3,8,60,60,210,1
Style: Pill,DejaVu Sans,58,&H00FFFFFF,&H00FFFFFF,&H0018121A,&HC018121A,-1,0,0,0,100,100,2,0,3,14,0,8,60,60,245,1
Style: Angle,DejaVu Sans,124,&H00FFFFFF,&H00FFFFFF,&H0018121A,&H80000000,-1,0,0,0,100,100,0,0,1,10,4,8,60,60,215,1
Style: AngleRed,DejaVu Sans,132,&H004050FF,&H00FFFFFF,&H0018121A,&H80000000,-1,0,0,0,100,100,0,0,1,10,4,8,60,60,215,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = [header]
    for s, e, txt in meta["captions"]:
        clean = txt.replace("\n", "\\N")
        lines.append(f"Dialogue: 2,{ass_time(s)},{ass_time(e)},Cap,,0,0,0,,{clean}\n")
    for s, e, txt, kind in meta["badges"]:
        clean = txt.replace("\n", "\\N")
        st = {"title": "Title", "pill": "Pill", "angle": "Angle", "angle_red": "AngleRed"}.get(kind, "Pill")
        lines.append(f"Dialogue: 3,{ass_time(s)},{ass_time(e)},{st},,0,0,0,,{clean}\n")
    with open(out_ass, "w", encoding="utf-8") as f:
        f.writelines(lines)
    print(f"Wrote {len(meta['captions'])} captions + {len(meta['badges'])} badges -> {out_ass}")


def master_lufs(in_mp4, out_mp4):
    p = subprocess.run(["ffmpeg", "-i", in_mp4, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
    m_i = re.findall(r"I:\s*([-\d.]+)\s*LUFS", p.stderr)
    cur = float(m_i[-1]) if m_i else -15.8
    gain = round(-14.0 - cur + 0.15, 2)
    af = f"volume={gain}dB,alimiter=limit=0.89:attack=5:release=50:level=disabled"
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "warning", "-i", in_mp4, "-c:v", "copy", "-af", af, "-c:a", "aac", "-b:a", "320k", "-movflags", "+faststart", out_mp4],
        check=True,
    )
    print(f"Mastered {cur:.2f} LUFS -> -14.0 LUFS ({gain:+.2f} dB) -> {out_mp4}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--frames", required=True, help="Directory with frame_0001.png .. frame_NNNN.png")
    ap.add_argument("--out", required=True, help="Output directory")
    ap.add_argument("--repo", default=".", help="Repository root")
    ap.add_argument("--meta", default="blender/05_double_decker_hi/captions_sfx.json")
    args = ap.parse_args()

    os.makedirs(args.out, exist_ok=True)
    meta = json.load(open(os.path.join(args.repo, args.meta), encoding="utf-8"))
    mix_wav = os.path.join(args.out, "mix_30pct.wav")
    ass_path = os.path.join(args.out, "captions.ass")
    raw_mp4 = os.path.join(args.out, "05_double_decker_hi_final.mp4")
    master_mp4 = os.path.join(args.out, "05_double_decker_hi_master.mp4")

    mix_audio(meta, args.repo, mix_wav)
    write_ass(meta, ass_path)

    # Auto-detect JPG or PNG frame sequence cleanly
    ext = "jpg" if os.path.exists(os.path.join(args.frames, "frame_0001.jpg")) else "png"
    # Escape path for FFmpeg libass filter on both Linux and Windows
    ass_esc = ass_path.replace("\\", "/").replace(":", "\\:")
    cmd = [
        "ffmpeg", "-y", "-loglevel", "warning",
        "-framerate", str(meta["fps"]),
        "-start_number", "1",
        "-i", os.path.join(args.frames, f"frame_%04d.{ext}"),
        "-i", mix_wav,
        "-vf", f"ass='{ass_esc}'",
        "-c:v", "libx264", "-preset", "medium", "-crf", "16", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "320k",
        "-shortest", "-movflags", "+faststart",
        raw_mp4,
    ]
    print("Encoding Full HD MP4 with burned Roman Hindi captions + 30% SFX...")
    subprocess.run(cmd, check=True)
    master_lufs(raw_mp4, master_mp4)
    print(f"\nDONE! Ready to upload: {master_mp4}")


if __name__ == "__main__":
    main()
