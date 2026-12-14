#!/usr/bin/env python3
"""
zem-english-doc — Weekly Continuous Learning Outlier & Thumbnail Auditor.
Fetches recent uploads from @ZemTV.Official + top English documentary peers,
computes outlier ratios (views / channel recent median), generates a visual
weekly_thumbs_wall.jpg, and writes weekly_audit.md ready for frame-by-frame review.

Usage:
  python weekly_channel_audit.py --out "<skill_dir>/audits/2026-12-21"
"""
import argparse
import datetime
import json
import os
import statistics
import subprocess
import sys
import urllib.request
from PIL import Image, ImageDraw

NODE_EXE = r"C:\Program Files\nodejs\node.exe"
CHANNELS = [
    ("ZemTV", "https://www.youtube.com/@zemtv.official/videos"),
    ("Fern", "https://www.youtube.com/@fern-tv/videos"),
    ("RealLifeLore", "https://www.youtube.com/@RealLifeLore/videos"),
    ("Neo", "https://www.youtube.com/@neoexplains/videos"),
    ("JohnnyHarris", "https://www.youtube.com/@johnnyharris/videos"),
]


def fetch_recent(url: str, limit: int = 12):
    r = subprocess.run([
        sys.executable, "-m", "yt_dlp",
        "--js-runtimes", f"node:{NODE_EXE}", "--remote-components", "ejs:github",
        "--flat-playlist", "--dump-single-json", "--playlist-end", str(limit),
        "--no-warnings", url
    ], capture_output=True, text=True, timeout=60)
    if r.returncode != 0 or not r.stdout.strip():
        return []
    return json.loads(r.stdout).get("entries", [])


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    out_dir = os.path.abspath(args.out)
    tdir = os.path.join(out_dir, "thumbs")
    os.makedirs(tdir, exist_ok=True)

    all_outliers = []
    md_lines = [f"# Weekly Channel Learning Audit — {datetime.date.today().isoformat()}\n"]

    for cname, curl in CHANNELS:
        try:
            entries = fetch_recent(curl, 12)
        except Exception as e:
            print(f"[SKIP] {cname}: {e}", flush=True)
            continue
        views = [e.get("view_count") or 0 for e in entries if (e.get("view_count") or 0) > 0]
        if not views:
            continue
        med = statistics.median(views)
        md_lines.append(f"## {cname} (Recent Median: `{int(med):,}` views)")
        for e in entries[:8]:
            vc = e.get("view_count") or 0
            ratio = vc / max(1, med)
            dur = int(e.get("duration") or 0)
            m, s = divmod(dur, 60)
            md_lines.append(f"- `{ratio:.2f}x` | **{vc:,}** | `{m:02d}:{s:02d}` | [{e.get('title')}](https://youtu.be/{e.get('id')})")
            if ratio >= 1.35 or cname == "ZemTV":
                all_outliers.append({"channel": cname, "id": e.get("id"), "title": e.get("title"), "views": vc, "ratio": ratio})
        md_lines.append("")

    # Build top-12 weekly outlier thumbnail wall
    all_outliers.sort(key=lambda x: (-x["ratio"], -x["views"]))
    picked = all_outliers[:12]
    tiles = []
    for i, item in enumerate(picked):
        vid = item["id"]
        tp = os.path.join(tdir, f"{i+1:02d}_{vid}.jpg")
        for q in ("maxresdefault.jpg", "hqdefault.jpg"):
            try:
                urllib.request.urlretrieve(f"https://i.ytimg.com/vi/{vid}/{q}", tp)
                if os.path.getsize(tp) > 5000:
                    break
            except Exception:
                pass
        if os.path.exists(tp):
            im = Image.open(tp).convert("RGB").resize((426, 240), Image.LANCZOS)
            d = ImageDraw.Draw(im)
            d.rectangle([0, 0, 230, 24], fill=(0, 0, 0))
            d.text((6, 4), f"{item['channel']} {item['ratio']:.1f}x ({item['views']/1e6:.1f}M)", fill=(255, 212, 0))
            tiles.append(im)

    if tiles:
        cols, rows = 4, (len(tiles) + 3) // 4
        wall = Image.new("RGB", (cols * 426, rows * 240), (14, 14, 14))
        for idx, im in enumerate(tiles):
            wall.paste(im, ((idx % cols) * 426, (idx // cols) * 240))
        wall.save(os.path.join(out_dir, "weekly_thumbs_wall.jpg"), quality=88)

    report_path = os.path.join(out_dir, "weekly_audit.md")
    with open(report_path, "w", encoding="utf-8") as f:
        f.write("\n".join(md_lines))
    print(f"WEEKLY AUDIT SAVED: {report_path} ({len(picked)} outlier thumbnails)")


if __name__ == "__main__":
    main()
