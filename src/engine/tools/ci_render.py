#!/usr/bin/env python3
"""Safe software-WebGL shard renderer for GitHub Actions (100% full quality, flicker-free)
with live progress reporting: frames done / total, percentage, speed (s/frame), elapsed & ETA.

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
import threading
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


def fmt_time(secs: float) -> str:
    secs = max(0, int(round(secs)))
    h, rem = divmod(secs, 3600)
    m, s = divmod(rem, 60)
    return f"{h}h {m:02d}m {s:02d}s" if h else f"{m:02d}m {s:02d}s"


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
    total = args.end - args.start + 1
    chrome = "/usr/bin/google-chrome" if os.access("/usr/bin/google-chrome", os.X_OK) else shutil.which("google-chrome")
    print(
        f"Starting shard {args.start}-{args.end} ({total} frames) | comp={args.composition} | chunk={args.chunk} | chrome={chrome or 'remotion-managed'}",
        flush=True,
    )

    shard_t0 = time.time()
    initial_done = len([f for f in have_frames(args.out_dir) if args.start <= f <= args.end])
    last_reported = initial_done
    stop_event = threading.Event()

    def report_progress(force: bool = False) -> None:
        nonlocal last_reported
        done_now = len([f for f in have_frames(args.out_dir) if args.start <= f <= args.end])
        if not force and (done_now - last_reported) < 5:
            return
        last_reported = done_now
        elapsed = time.time() - shard_t0
        rendered_this_run = max(0, done_now - initial_done)
        pct = (done_now / total) * 100.0 if total else 100.0
        rem = total - done_now
        if rendered_this_run > 0:
            spf = elapsed / rendered_this_run
            eta_str = fmt_time(rem * spf)
            spd_str = f"{spf:.2f}s/f"
        else:
            eta_str = "calculating..."
            spd_str = "--"
        print(
            f"[{time.strftime('%T')}] Progress: {done_now}/{total} frames ({pct:5.1f}%) | remaining: {rem} | elapsed: {fmt_time(elapsed)} | speed: {spd_str} | ETA: {eta_str}",
            flush=True,
        )

    def watcher() -> None:
        while not stop_event.wait(10.0):
            report_progress(force=False)

    t_watch = threading.Thread(target=watcher, daemon=True)
    t_watch.start()

    retries = 0
    max_retries = 5
    try:
        while True:
            done = have_frames(args.out_dir)
            miss = [f for f in range(args.start, args.end + 1) if f not in done]
            if not miss:
                report_progress(force=True)
                print(
                    f"[{time.strftime('%T')}] Shard {args.start}-{args.end} COMPLETE ({total}/{total} frames, 100.0%) in {fmt_time(time.time() - shard_t0)}",
                    flush=True,
                )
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
            report_progress(force=True)
            if r.returncode != 0:
                print(f"[{time.strftime('%T')}] Chunk {s}-{e} error rc={r.returncode} ({dt:.1f}s): {tail}", flush=True)
                retries += 1
                if retries > max_retries:
                    raise RuntimeError(f"Failed rendering frames {s}-{e} after {max_retries} retries:\n{tail}")
                time.sleep(5)
            else:
                retries = 0
    finally:
        stop_event.set()
        t_watch.join(timeout=2.0)


if __name__ == "__main__":
    main()
