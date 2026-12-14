#!/usr/bin/env python3
"""
zem-english-doc — 4x3 Timestamped Visual Audit Contact-Sheet Generator.
Generates contact sheets for all real B-roll clips (clips/), Google Flow clips (flow_clips/),
and Sculta 3D renders (sculta_clips/) for mandatory visual QA via read_file.

Usage:
  python make_contacts.py --project "<project_dir>"
"""
import argparse
import concurrent.futures
import glob
import os
import re
import subprocess
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def probe_info(path: str):
    res = subprocess.run([FFMPEG, "-i", path], capture_output=True, text=True)
    m_dur = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)", res.stderr)
    dur = int(m_dur.group(1)) * 3600 + int(m_dur.group(2)) * 60 + float(m_dur.group(3)) if m_dur else 0.0
    m_res = re.search(r"(\d{3,4})x(\d{3,4})", res.stderr)
    w, h = (int(m_res.group(1)), int(m_res.group(2))) if m_res else (0, 0)
    return dur, w, h


def make_sheet(sheets_dir: str, video_path: str, prefix: str = ""):
    base = os.path.splitext(os.path.basename(video_path))[0]
    out_jpg = os.path.join(sheets_dir, f"{prefix}{base}.jpg")
    if os.path.exists(out_jpg) and os.path.getsize(out_jpg) > 20_000:
        return
    dur, w, h = probe_info(video_path)
    if dur < 2.5:
        return
    cols, rows = (4, 3) if dur >= 20 else (3, 2)
    n_tiles, tw, th, pad, header_h = cols * rows, 420, 236, 8, 38
    sheet = Image.new("RGB", (cols * tw + (cols + 1) * pad, header_h + rows * th + (rows + 1) * pad), (14, 18, 22))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype(r"C:\Windows\Fonts\consolab.ttf", 18)
        font_sm = ImageFont.truetype(r"C:\Windows\Fonts\consolab.ttf", 15)
    except Exception:
        font = font_sm = ImageFont.load_default()
    draw.text((14, 10), f"{prefix}{base}  |  {w}x{h}  |  {dur:.1f}s ({int(dur//60)}:{int(dur%60):02d})", fill=(255, 212, 0), font=font)

    margin = min(2.5, dur * 0.05)
    usable = max(0.5, dur - 2 * margin)
    for i in range(n_tiles):
        ts = margin + usable * (i / max(1, n_tiles - 1))
        cmd = [
            FFMPEG, "-y", "-ss", f"{ts:.2f}", "-i", video_path, "-frames:v", "1",
            "-vf", f"scale={tw}:{th}:force_original_aspect_ratio=decrease,pad={tw}:{th}:(ow-iw)/2:(oh-ih)/2",
            "-f", "image2pipe", "-vcodec", "png", "-"
        ]
        res = subprocess.run(cmd, capture_output=True)
        r, c = divmod(i, cols)
        x, y = pad + c * (tw + pad), header_h + pad + r * (th + pad)
        if res.returncode == 0 and res.stdout:
            try:
                sheet.paste(Image.open(BytesIO(res.stdout)).convert("RGB"), (x, y))
            except Exception:
                pass
        draw.rectangle([x + 4, y + 4, x + 135, y + 26], fill=(0, 0, 0))
        draw.text((x + 8, y + 7), f"{int(ts//60):02d}:{int(ts%60):02d} ({ts:.0f}s)", fill=(255, 240, 160), font=font_sm)
    sheet.save(out_jpg, quality=86)
    print(f"[SHEET] {os.path.basename(out_jpg):36s} ({w}x{h}, {dur:.1f}s)", flush=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    args = ap.parse_args()
    proj = os.path.abspath(args.project)
    sheets_dir = os.path.join(proj, "contact_sheets")
    os.makedirs(sheets_dir, exist_ok=True)
    tasks = []
    for ext in ("*.mp4", "*.webm", "*.mkv"):
        for p in sorted(glob.glob(os.path.join(proj, "clips", ext))):
            tasks.append((sheets_dir, p, ""))
    for p in sorted(glob.glob(os.path.join(proj, "flow_clips", "*.mp4"))):
        tasks.append((sheets_dir, p, "FLOW_"))
    print(f"Auditing {len(tasks)} video files into contact_sheets/...", flush=True)
    with concurrent.futures.ThreadPoolExecutor(max_workers=4) as ex:
        list(ex.map(lambda t: make_sheet(*t), tasks))
    print("Done.", flush=True)


if __name__ == "__main__":
    main()
