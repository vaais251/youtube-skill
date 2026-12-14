#!/usr/bin/env python3
"""
zem-english-doc — Final Master Technical Audit + 24-Frame Full-Timeline Visual Verification Sheet.

Usage:
  python verify_master.py --video "<Final_Master.mp4>" --out "<project>/final_verify_sheet.jpg"
"""
import argparse
import json
import os
import re
import subprocess
from io import BytesIO
from PIL import Image, ImageDraw, ImageFont
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--out", required=True)
    args = ap.parse_args()
    vid = os.path.abspath(args.video)
    out_jpg = os.path.abspath(args.out)

    probe = subprocess.run([FFMPEG, "-i", vid], capture_output=True, text=True).stderr
    m_dur = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)", probe)
    dur = int(m_dur.group(1)) * 3600 + int(m_dur.group(2)) * 60 + float(m_dur.group(3)) if m_dur else 0.0
    m_res = re.search(r"(\d{3,4}x\d{3,4})", probe)
    res_s = m_res.group(1) if m_res else "?"
    sz_mb = os.path.getsize(vid) / 1e6

    # Loudness audit on final muxed master
    ln = subprocess.run([FFMPEG, "-i", vid, "-vn", "-af", "loudnorm=print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr
    ml = re.search(r"\{[\s\S]*\"input_i\"[\s\S]*?\}", ln)
    lstats = json.loads(ml.group(0)) if ml else {}

    cols, rows = 4, 6
    n_tiles, tw, th, pad, hdr = cols * rows, 420, 236, 8, 44
    sheet = Image.new("RGB", (cols * tw + (cols + 1) * pad, hdr + rows * th + (rows + 1) * pad), (12, 16, 18))
    draw = ImageDraw.Draw(sheet)
    try:
        font = ImageFont.truetype(r"C:\Windows\Fonts\consolab.ttf", 18)
        font_sm = ImageFont.truetype(r"C:\Windows\Fonts\consolab.ttf", 15)
    except Exception:
        font = font_sm = ImageFont.load_default()

    hdr_txt = f"{os.path.basename(vid)} | {res_s} | {int(dur//60):02d}:{dur%60:04.1f} | {sz_mb:.1f} MB | {lstats.get('input_i','?')} LUFS / {lstats.get('input_tp','?')} dBTP"
    draw.text((14, 12), hdr_txt, fill=(255, 212, 0), font=font)

    for i in range(n_tiles):
        ts = 1.5 + max(0.5, dur - 3.5) * (i / max(1, n_tiles - 1))
        r = subprocess.run([FFMPEG, "-y", "-ss", f"{ts:.2f}", "-i", vid, "-frames:v", "1", "-vf", f"scale={tw}:{th}", "-f", "image2pipe", "-vcodec", "png", "-"], capture_output=True)
        row, col = divmod(i, cols)
        x, y = pad + col * (tw + pad), hdr + pad + row * (th + pad)
        if r.returncode == 0 and r.stdout:
            sheet.paste(Image.open(BytesIO(r.stdout)).convert("RGB"), (x, y))
        draw.rectangle([x + 4, y + 4, x + 98, y + 25], fill=(0, 0, 0))
        draw.text((x + 8, y + 7), f"{int(ts//60):02d}:{int(ts%60):02d}", fill=(255, 240, 140), font=font_sm)

    os.makedirs(os.path.dirname(out_jpg), exist_ok=True)
    sheet.save(out_jpg, quality=88)
    print(f"VERIFY OK: {hdr_txt}")
    print(f"SHEET: {out_jpg}")


if __name__ == "__main__":
    main()
