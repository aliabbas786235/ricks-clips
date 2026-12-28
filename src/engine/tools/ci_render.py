#!/usr/bin/env python3
"""Safe software-WebGL shard renderer for GitHub Actions (100% full quality, flicker-free).

Renders frames [start, end] (inclusive) of a pre-built Remotion bundle as JPEGs
using --concurrency=1 --gl=swangle in resumable chunks (default 65 frames/chunk)
with bounded retries so no single glitch stalls or ruins a shard.

Usage:
  python3 src/engine/tools/ci_render.py <bundle_dir> <Video|Preview> <out_dir> <start> <end> [--chunk 65]
"""
import argparse
import os
import re
import shutil
import subprocess
import time


def have_frames(out_dir: str) -> set[int]:
    done = set()
    if not os.path.isdir(out_dir):
        return done
    for name in os.listdir(out_dir):
        m = re.fullmatch(r"element-0*(\d+)\.jpeg", name)
        if m and os.path.getsize(os.path.join(out_dir, name)) > 1000:
            done.add(int(m.group(1)))
    return done


def main() -> None:
    p = argparse.ArgumentParser()
    p.add_argument("bundle")
    p.add_argument("composition")
    p.add_argument("out_dir")
    p.add_argument("start", type=int)
    p.add_argument("end", type=int)
    p.add_argument("--chunk", type=int, default=65)
    args = p.parse_args()

    os.makedirs(args.out_dir, exist_ok=True)
    chrome = "/usr/bin/google-chrome" if os.access("/usr/bin/google-chrome", os.X_OK) else shutil.which("google-chrome")
    print(f"Shard {args.start}-{args.end} comp={args.composition} chunk={args.chunk} chrome={chrome or 'remotion-managed'}", flush=True)

    retries = 0
    max_retries = 5
    while True:
        done = have_frames(args.out_dir)
        miss = [f for f in range(args.start, args.end + 1) if f not in done]
        if not miss:
            print(f"Shard {args.start}-{args.end} COMPLETE ({len(done)} frames) at {time.strftime('%T')}", flush=True)
            return

        s = miss[0]
        e = s
        while e + 1 <= args.end and (e + 1 - s) < args.chunk and (e + 1) not in done:
            e += 1

        cmd = [
            "npx", "remotion", "render", args.bundle, args.composition, args.out_dir,
            "--sequence",
            "--image-format=jpeg",
            "--jpeg-quality=94",
            "--concurrency=1",
            "--gl=swangle",
            f"--frames={s}-{e}",
            "--timeout=600000",
            "--log=error",
        ]
        if chrome:
            cmd.append(f"--browser-executable={chrome}")

        t0 = time.time()
        r = subprocess.run(cmd, capture_output=True, text=True)
        dt = time.time() - t0
        tail = (r.stderr or r.stdout or "")[-400:].strip()
        print(f"{time.strftime('%T')} frames {s}-{e} ({e - s + 1}f) rc={r.returncode} {dt:.1f}s ({dt / max(1, e - s + 1):.2f}s/f) {tail}", flush=True)

        if r.returncode != 0:
            retries += 1
            if retries > max_retries:
                raise RuntimeError(f"Failed rendering frames {s}-{e} after {max_retries} retries:\n{tail}")
            time.sleep(5)
        else:
            retries = 0


if __name__ == "__main__":
    main()
