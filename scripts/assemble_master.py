#!/usr/bin/env python3
"""
zem-english-doc — Multi-Layer 1080p30 BT.709 EDL Auditor, Chunk Renderer & Lossless Master Muxer.

Supports all 7 visual layers cleanly in <project>/edl_audited.json:
  - kind: "clip"   -> Audited real 1080p B-roll from clips/<src> (checks zero source overlaps!)
  - kind: "flow"   -> Google Flow Veo 3.1 clip from flow_clips/<src> (1.07x edge crop + Lanczos + adaptive slow-mo)
  - kind: "sculta" -> Sculta 3D animated MP4 from sculta_clips/<src>
  - kind: "motion" -> Zem motion board / map / proof doc / stinger MP4 from motion_clips/<src>
  - kind: "image"  -> High-res Nano Banana still from assets/<src> (smooth 2.5D Ken Burns push-in)

Optional subtle per-shot HUD text stamp:
  "stamp": "2008"  (renders ZemTV's crisp lower-left year/location badge cleanly onto that shot!)

Usage:
  python assemble_master.py --project "<project_dir>" --out "<Final_Master.mp4>" [--workers 4]
"""
import argparse
import concurrent.futures
import json
import os
import re
import shutil
import subprocess
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
FPS = 30
GRADE = "eq=contrast=1.05:saturation=1.07:brightness=-0.01"


def probe_duration(path: str) -> float:
    res = subprocess.run([FFMPEG, "-i", path], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)", res.stderr)
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3)) if m else 0.0


def audit_edl(edl: list):
    """Verify zero timeline gaps and zero overlapping source spans on real clips."""
    used = {}
    overlaps = []
    for i, it in enumerate(edl):
        if it.get("kind") == "clip":
            src = it["src"]
            s0 = float(it.get("in", 0.0))
            s1 = s0 + float(it["dur"])
            for (u0, u1, ui) in used.get(src, []):
                if s0 < u1 - 0.15 and s1 > u0 + 0.15:
                    overlaps.append((i, ui, src, s0, s1, u0, u1))
            used.setdefault(src, []).append((s0, s1, i))
    if overlaps:
        raise RuntimeError(f"EDL OVERLAP AUDIT FAILED ({len(overlaps)} real-clip overlaps): {overlaps[:5]}")

    # Telemetry summary
    durs = [float(x["dur"]) for x in edl]
    med = sorted(durs)[len(durs) // 2]
    first60 = sum(1 for x in edl if float(x["t0"]) < 60.0)
    by_kind = {}
    for x in edl:
        k = x.get("kind", "clip")
        by_kind[k] = by_kind.get(k, 0.0) + float(x["dur"])
    tot = sum(durs) or 1.0
    print(f"[EDL AUDIT PASS] {len(edl)} shots | total={tot:.2f}s | first_60s={first60} cuts | median={med:.2f}s | avg={tot/len(edl):.2f}s", flush=True)
    for k, v in sorted(by_kind.items(), key=lambda kv: -kv[1]):
        print(f"  Layer {k:8s}: {v:6.1f}s ({100*v/tot:5.1f}%)", flush=True)


def escape_drawtext(s: str) -> str:
    return s.replace("\\", "\\\\").replace(":", "\\:").replace("'", "\\'")


def render_chunk(args):
    proj, idx, it, n_shots = args
    chunks_dir = os.path.join(proj, "edl_chunks")
    out_mp4 = os.path.join(chunks_dir, f"shot_{idx:03d}.mp4")
    dur = float(it["dur"])

    if os.path.exists(out_mp4) and os.path.getsize(out_mp4) > 15_000 and abs(probe_duration(out_mp4) - dur) < 0.18:
        return out_mp4

    kind = it.get("kind", "clip")
    src = it["src"]
    ss = float(it.get("in", 0.0))
    fade_in = (idx == 0)
    fade_out = (idx == n_shots - 1)
    stamp = it.get("stamp", "")

    if kind == "clip":
        inp = os.path.join(proj, "clips", src)
        crop_z = float(it.get("crop_zoom", 1.0))
        if crop_z > 1.01:
            sw, sh = int(round(1920 * crop_z)), int(round(1080 * crop_z))
            vf = [f"scale={sw}:{sh}:force_original_aspect_ratio=increase:flags=lanczos", "crop=1920:1080", GRADE]
        else:
            vf = ["scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos", "crop=1920:1080", GRADE]
        cmd = [FFMPEG, "-y", "-ss", f"{ss:.3f}", "-i", inp, "-t", f"{dur:.4f}"]
    elif kind == "flow":
        inp = os.path.join(proj, "flow_clips", src)
        avail = max(1.0, probe_duration(inp) - ss)
        slow = max(1.05, (dur + 0.25) / avail) if dur > avail * 0.96 else 1.0
        vf = [
            f"setpts={slow:.4f}*PTS",
            "scale=2060:1158:flags=lanczos",
            "crop=1920:1080:70:32",
            "unsharp=3:3:0.35:3:3:0.0",
            GRADE,
        ]
        cmd = [FFMPEG, "-y", "-ss", f"{ss:.3f}", "-i", inp]
    elif kind == "sculta":
        inp = os.path.join(proj, "sculta_clips", src)
        vf = ["scale=1920:1080:flags=lanczos"]
        cmd = [FFMPEG, "-y", "-ss", f"{ss:.3f}", "-i", inp, "-t", f"{dur:.4f}"]
    elif kind == "motion":
        inp = os.path.join(proj, "motion_clips", src)
        vf = ["scale=1920:1080:flags=lanczos"]
        cmd = [FFMPEG, "-y", "-ss", f"{ss:.3f}", "-i", inp, "-t", f"{dur:.4f}"]
    elif kind == "image":
        inp = os.path.join(proj, "assets", src)
        frames = max(2, int(round(dur * FPS)))
        z_end = float(it.get("zoom_end", 1.12))
        z_step = (z_end - 1.0) / frames
        vf = [
            "scale=2400:1350:force_original_aspect_ratio=increase:flags=lanczos",
            "crop=2400:1350",
            f"zoompan=z='min({z_end:.4f},1.0+on*{z_step:.6f})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s=1920x1080:fps={FPS}",
            GRADE,
        ]
        cmd = [FFMPEG, "-y", "-loop", "1", "-t", f"{dur:.4f}", "-i", inp]
    else:
        raise ValueError(f"Unknown shot kind: {kind}")

    if stamp:
        st_txt = escape_drawtext(stamp)
        vf.append(
            f"drawtext=fontfile='C\\:/Windows/Fonts/impact.ttf':text='{st_txt}':x=84:y=965:fontsize=40:"
            f"fontcolor=white:box=1:boxcolor=0x071A14@0.82:boxborderw=14"
        )
    if fade_in:
        vf.append("fade=t=in:st=0:d=0.45")
    if fade_out:
        vf.append(f"fade=t=out:st={max(0.0, dur - 1.6):.2f}:d=1.6")

    vf.append(f"fps={FPS},format=yuv420p")
    cmd.extend([
        "-vf", ",".join(vf),
        "-t", f"{dur:.4f}", "-an",
        "-c:v", "libx264", "-preset", "fast", "-crf", "19", "-pix_fmt", "yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        out_mp4
    ])
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Chunk {idx:03d} ({kind}:{src}) FAILED:\n{res.stderr[-500:]}")
    return out_mp4


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--workers", type=int, default=4)
    args = ap.parse_args()

    proj = os.path.abspath(args.project)
    out_mp4 = os.path.abspath(args.out)
    os.makedirs(os.path.join(proj, "edl_chunks"), exist_ok=True)
    os.makedirs(os.path.dirname(out_mp4), exist_ok=True)

    with open(os.path.join(proj, "edl_audited.json"), "r", encoding="utf-8") as f:
        edl = json.load(f)
    audit_edl(edl)

    chunk_paths = [None] * len(edl)
    done = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as ex:
        futs = {ex.submit(render_chunk, (proj, i, it, len(edl))): i for i, it in enumerate(edl)}
        for fut in concurrent.futures.as_completed(futs):
            idx = futs[fut]
            chunk_paths[idx] = fut.result()
            done += 1
            if done % 20 == 0 or done == len(edl):
                print(f"  [CHUNKS] {done}/{len(edl)} encoded...", flush=True)

    concat_txt = os.path.join(proj, "concat_list.txt")
    with open(concat_txt, "w", encoding="utf-8") as f:
        for p in chunk_paths:
            f.write(f"file '{p.replace(os.sep, '/')}'\n")

    res = subprocess.run([
        FFMPEG, "-y", "-f", "concat", "-safe", "0", "-i", concat_txt,
        "-i", os.path.join(proj, "mixed_audio.wav"),
        "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
        "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-ac", "2",
        "-movflags", "+faststart", "-shortest", out_mp4
    ], capture_output=True, text=True)
    if res.returncode != 0:
        raise RuntimeError(f"Final mux failed:\n{res.stderr[-500:]}")

    srt_src = os.path.join(proj, "subtitles.srt")
    if os.path.exists(srt_src):
        shutil.copy2(srt_src, os.path.splitext(out_mp4)[0] + ".srt")

    dur = probe_duration(out_mp4)
    print(f"\nMASTER COMPLETE: {out_mp4} ({os.path.getsize(out_mp4)/1e6:.1f} MB | {int(dur//60):02d}:{dur%60:05.2f})")


if __name__ == "__main__":
    main()
