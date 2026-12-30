# Procedural cartoon SFX generator & final audio/video muxer for Episode 06 ($4 Painting)
# Keeps Ali's cleaned voice.wav 100% untouched and mixes subtle beat-synced SFX underneath (-14 dB).
import json, math, os, sys, subprocess
import numpy as np

video_in, voice_wav, beats_json, out_mp4 = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
SR = 44100

with open(beats_json, 'r', encoding='utf-8') as f:
    meta = json.load(f)

dur = float(meta['duration']) + 0.15
beats = meta['beats']
sfx = np.zeros(int(dur * SR), dtype=np.float32)

def add_sig(t_sec, sig, gain=0.22):
    i0 = int(max(0, t_sec * SR))
    i1 = min(len(sfx), i0 + len(sig))
    if i1 > i0:
        sfx[i0:i1] += sig[:i1 - i0] * gain

def synth_whoosh(length=0.28):
    n = int(length * SR)
    t = np.linspace(0, 1, n, dtype=np.float32)
    rng = np.random.default_rng(7)
    noise = rng.standard_normal(n).astype(np.float32)
    # smooth moving-average bandpass feel
    env = np.sin(np.pi * t) ** 1.6
    # simple swept sine + filtered noise
    f = 220 + 680 * (t ** 1.4)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35
    k = np.ones(18, dtype=np.float32) / 18.0
    sm = np.convolve(noise, k, mode='same') * 0.65
    return (tone + sm) * env

def synth_snap(length=0.22):
    n = int(length * SR)
    t = np.linspace(0, length, n, dtype=np.float32)
    rng = np.random.default_rng(13)
    crack = rng.standard_normal(n).astype(np.float32) * np.exp(-t * 42.0)
    wood = np.sin(2 * np.pi * 165 * t) * np.exp(-t * 24.0) * 0.9
    wood2 = np.sin(2 * np.pi * 340 * t) * np.exp(-t * 36.0) * 0.5
    return crack * 0.8 + wood + wood2

def synth_paper(length=0.35):
    n = int(length * SR)
    t = np.linspace(0, 1, n, dtype=np.float32)
    rng = np.random.default_rng(29)
    noise = rng.standard_normal(n).astype(np.float32)
    # high-pass via diff
    hp = np.diff(noise, prepend=0)
    env = (np.sin(np.pi * t) ** 1.2) * (0.7 + 0.3 * np.sin(24 * np.pi * t))
    return hp * env * 0.35

def synth_ding(freq=1046.5, length=0.45):
    n = int(length * SR)
    t = np.linspace(0, length, n, dtype=np.float32)
    sig = (np.sin(2 * np.pi * freq * t) + 0.45 * np.sin(2 * np.pi * freq * 2.0 * t)) * np.exp(-t * 7.5)
    return sig * 0.45

def synth_gavel(length=0.26):
    n = int(length * SR)
    t = np.linspace(0, length, n, dtype=np.float32)
    sig = np.sin(2 * np.pi * 120 * t) * np.exp(-t * 22.0) + 0.5 * np.sin(2 * np.pi * 260 * t) * np.exp(-t * 35.0)
    return sig * 0.95

def synth_chaching(length=0.65):
    n = int(length * SR)
    out = np.zeros(n, dtype=np.float32)
    for delay, freq in [(0.0, 1318.5), (0.09, 1760.0), (0.18, 2093.0)]:
        d = synth_ding(freq, 0.45)
        i0 = int(delay * SR)
        i1 = min(n, i0 + len(d))
        out[i0:i1] += d[:i1 - i0]
    return out

# Place subtle story-synced SFX at exact beat timestamps
add_sig(beats['market'], synth_whoosh(), 0.16)
add_sig(beats['roko_laughs'], synth_whoosh(), 0.14)
add_sig(beats['living_room'], synth_whoosh(), 0.16)
add_sig(beats['frame_snaps'], synth_snap(), 0.36)
add_sig(beats['paper_slips'], synth_paper(), 0.30)
add_sig(beats['expert_checks'], synth_whoosh(), 0.16)
add_sig(beats['expert_froze'], synth_ding(880.0, 0.55), 0.28)
add_sig(beats['declaration'], synth_ding(1174.6, 0.55), 0.22)
add_sig(beats['auction'], synth_whoosh(), 0.16)
add_sig(beats['bid_500k'], synth_ding(784.0, 0.3), 0.20)
add_sig(beats['bid_1m'], synth_ding(987.8, 0.3), 0.24)
add_sig(beats['bid_242m'], synth_gavel(), 0.36)
add_sig(beats['bid_242m'] + 0.12, synth_chaching(), 0.30)
add_sig(beats['roko_shock'], synth_ding(523.25, 0.5), 0.22)

sfx = np.clip(sfx, -0.9, 0.9)
sfx_wav = out_mp4 + '.sfx.wav'
subprocess.run(
    ['ffmpeg', '-y', '-loglevel', 'error', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'pcm_s16le', sfx_wav],
    input=sfx.tobytes(), check=True
)

# Mix: keep cleaned voice.wav at 1.0 (0 dB), subtle SFX at 0.35 (-9 dB on already gentle gains)
subprocess.run([
    'ffmpeg', '-y', '-loglevel', 'error',
    '-i', video_in,
    '-i', voice_wav,
    '-i', sfx_wav,
    '-filter_complex', '[1:a]aformat=channel_layouts=stereo[v];[2:a]volume=0.55,aformat=channel_layouts=stereo[s];[v][s]amix=inputs=2:duration=first:dropout_transition=0:normalize=0,alimiter=limit=0.92[a]',
    '-map', '0:v:0', '-map', '[a]',
    '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
    '-shortest', '-movflags', '+faststart',
    out_mp4
], check=True)
os.remove(sfx_wav)
print(f"MIXED FINAL MP4 -> {out_mp4}")
