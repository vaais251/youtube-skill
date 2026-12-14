#!/usr/bin/env python3
"""
zem-english-doc — Fast Direct-HTTPS 1080p Real B-Roll Downloader.
Supports YouTube IDs (via Node EJS solver + protocol=https VP9/AVC1, muted) AND direct MP4/Pexels/Wikimedia URLs.

Usage:
  python download_broll.py --project "<project_dir>" --jobs "<project_dir>/broll_jobs.json"
Jobs JSON format: [["short_name", "youtube_id_or_https_url"], ...]
"""
import argparse
import concurrent.futures
import json
import os
import subprocess
import sys
import urllib.request
import imageio_ffmpeg

FFMPEG_EXE = imageio_ffmpeg.get_ffmpeg_exe()
NODE_EXE = r"C:\Program Files\nodejs\node.exe"


def download_one(clips_dir: str, job):
    name, target = job
    for ext in (".mp4", ".webm", ".mkv"):
        p = os.path.join(clips_dir, f"{name}{ext}")
        if os.path.exists(p) and os.path.getsize(p) > 400_000:
            print(f"[SKIP] {name:24s} ({os.path.getsize(p)/1e6:5.1f} MB, {ext})", flush=True)
            return name, True

    if target.startswith("http") and ("youtube.com" not in target and "youtu.be" not in target):
        out_mp4 = os.path.join(clips_dir, f"{name}.mp4")
        try:
            req = urllib.request.Request(target, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=90) as resp, open(out_mp4, "wb") as f:
                f.write(resp.read())
            if os.path.getsize(out_mp4) > 200_000:
                print(f"[OK]   {name:24s} ({os.path.getsize(out_mp4)/1e6:5.1f} MB, direct)", flush=True)
                return name, True
        except Exception as e:
            print(f"[FAIL] {name:24s} :: {e}", flush=True)
            return name, False

    out_tmpl = os.path.join(clips_dir, f"{name}.%(ext)s")
    url = target if target.startswith("http") else f"https://www.youtube.com/watch?v={target}"
    fmt = (
        "bestvideo[height=1080][protocol=https][vcodec^=vp9]/"
        "bestvideo[height=1080][protocol=https][vcodec^=avc1]/"
        "bestvideo[height=720][protocol=https][vcodec^=vp9]/"
        "bestvideo[height=720][protocol=https][vcodec^=avc1]/"
        "bestvideo[height<=1080][height>=720]"
    )
    cmd = [
        sys.executable, "-m", "yt_dlp",
        "--no-warnings", "--no-playlist",
        "--js-runtimes", f"node:{NODE_EXE}",
        "--remote-components", "ejs:github",
        "--retries", "5",
        "--ffmpeg-location", FFMPEG_EXE,
        "-f", fmt, "-o", out_tmpl, url,
    ]
    try:
        res = subprocess.run(cmd, capture_output=True, text=True, timeout=600)
    except subprocess.TimeoutExpired:
        print(f"[TIMEOUT] {name}", flush=True)
        return name, False

    for ext in (".webm", ".mp4", ".mkv"):
        cand = os.path.join(clips_dir, f"{name}{ext}")
        if os.path.exists(cand) and os.path.getsize(cand) > 400_000:
            print(f"[OK]   {name:24s} ({os.path.getsize(cand)/1e6:5.1f} MB, {ext})", flush=True)
            return name, True
    err_tail = (res.stderr or "").strip().splitlines()[-2:] if res.stderr else ["unknown"]
    print(f"[FAIL] {name:24s} :: {' | '.join(err_tail)}", flush=True)
    return name, False


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--jobs", required=True)
    ap.add_argument("--workers", type=int, default=3)
    args = ap.parse_args()

    clips_dir = os.path.join(os.path.abspath(args.project), "clips")
    os.makedirs(clips_dir, exist_ok=True)
    with open(args.jobs, "r", encoding="utf-8") as f:
        jobs = json.load(f)

    ok = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as ex:
        for _, success in ex.map(lambda j: download_one(clips_dir, j), jobs):
            if success:
                ok += 1
    print(f"\nFinished: {ok}/{len(jobs)} clean 1080p pools downloaded.", flush=True)


if __name__ == "__main__":
    main()
