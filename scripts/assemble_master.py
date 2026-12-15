#!/usr/bin/env python3
"""
zem-english-doc v2.0 — Multi-Layer 1080p24/30 BT.709 EDL Auditor, Viewfinder Framer,
Smooth Cross-Dissolve Assembler & Lossless Master Muxer.

v2.0 Upgrades from Dec 2026 Forensic Audit:
  1. Cinema 24 fps default (reads `fps` from timing.json, overridable via --fps).
  2. Smooth transitions via batched FFmpeg `xfade` (`"trans": "dissolve" | "dip_black" | "cut"`,
     `"trans_dur": 0.45`) — eliminates jarring hard-cut-only rhythm!
  3. Viewfinder B-Roll framing (`"frame": "viewfinder"`) wraps archival/mixed footage over a blurred
     matching canvas with crisp white L-brackets (Ref 1 Maldives unifier!).
  4. Sleek modern frosted-glass lower-third caption pill (`"caption": "TITLE|subtitle"` or `"stamp": "2008"`)
     using Segoe UI Semibold instead of clunky Impact boxes!
  5. Visual Diversity Gate: Audits zero real-clip source overlaps AND flags excessive clip repetition
     or back-to-back visual reuse within 25s.

Usage:
  python assemble_master.py --project "<project_dir>" --out "<Final_Master.mp4>" [--workers 4] [--fps 24]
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
GRADE = "eq=contrast=1.05:saturation=1.06:brightness=-0.01"
FONT_SEGOE_BOLD = "C\\:/Windows/Fonts/segoeuib.ttf"
FONT_SEGOE_REG = "C\\:/Windows/Fonts/segoeui.ttf"


def probe_duration(path: str) -> float:
    res = subprocess.run([FFMPEG, "-i", path], capture_output=True, text=True)
    m = re.search(r"Duration:\s*(\d+):(\d+):(\d+\.\d+)", res.stderr)
    return int(m.group(1)) * 3600 + int(m.group(2)) * 60 + float(m.group(3)) if m else 0.0


def audit_edl(edl: list):
    """Verify zero real-clip source overlaps + check visual diversity across the timeline."""
    used = {}
    overlaps = []
    src_counts = {}
    last_seen = {}
    reuses = []

    for i, it in enumerate(edl):
        kind = it.get("kind", "clip")
        src = it["src"]
        t0 = float(it.get("t0", 0.0))
        dur = float(it["dur"])
        if kind == "clip":
            s0 = float(it.get("in", 0.0))
            s1 = s0 + dur
            for (u0, u1, ui) in used.get(src, []):
                if s0 < u1 - 0.15 and s1 > u0 + 0.15:
                    overlaps.append((i, ui, src, s0, s1, u0, u1))
            used.setdefault(src, []).append((s0, s1, i))
        if kind in ("clip", "flow"):
            src_counts[src] = src_counts.get(src, 0) + 1
            if src in last_seen and (t0 - last_seen[src]) < 25.0:
                reuses.append((i, src, round(t0 - last_seen[src], 1)))
            last_seen[src] = t0 + dur

    if overlaps:
        raise RuntimeError(f"EDL OVERLAP AUDIT FAILED ({len(overlaps)} real-clip overlaps): {overlaps[:5]}")

    durs = [float(x["dur"]) for x in edl]
    med = sorted(durs)[len(durs) // 2]
    first60 = sum(1 for x in edl if float(x.get("t0", 0.0)) < 60.0)
    by_kind = {}
    for x in edl:
        k = x.get("kind", "clip")
        by_kind[k] = by_kind.get(k, 0.0) + float(x["dur"])
    tot = sum(durs) or 1.0
    print(f"[EDL AUDIT PASS] {len(edl)} shots | total={tot:.2f}s | first_60s={first60} cuts | median={med:.2f}s | avg={tot/len(edl):.2f}s", flush=True)
    for k, v in sorted(by_kind.items(), key=lambda kv: -kv[1]):
        print(f"  Layer {k:8s}: {v:6.1f}s ({100*v/tot:5.1f}%)", flush=True)
    if reuses:
        print(f"  [DIVERSITY WARN] {len(reuses)} clips reused within 25s (consider swapping B-roll): {reuses[:5]}", flush=True)
    heavy = [(k, v) for k, v in src_counts.items() if v > 4]
    if heavy:
        print(f"  [DIVERSITY WARN] Clips used >4 times: {heavy}", flush=True)


def escape_drawtext(s: str) -> str:
    return s.replace("'", "\u2019").replace("\\", "\\\\").replace(":", "\\:")


def build_caption_filters(it: dict) -> list:
    """Sleek modern translucent dark-glass caption pill (replaces heavy Impact boxes!)."""
    out = []
    cap = it.get("caption", "") or it.get("stamp", "")
    if not cap:
        return out
    parts = cap.split("|", 1)
    title = escape_drawtext(parts[0].strip())
    sub = escape_drawtext(parts[1].strip()) if len(parts) > 1 else ""
    pos = it.get("caption_pos", "bottom_left")
    y_base = 936 if pos == "bottom_left" else 64
    x_base = 82

    if sub:
        out.append(f"drawbox=x={x_base - 14}:y={y_base - 14}:w=560:h=82:color=0x0B1620@0.78:t=fill")
        out.append(f"drawbox=x={x_base - 14}:y={y_base - 8}:w=4:h=70:color=0x38BDF8@0.95:t=fill")
        out.append(f"drawtext=fontfile='{FONT_SEGOE_BOLD}':expansion=none:text='{title}':x={x_base + 4}:y={y_base}:fontsize=26:fontcolor=white")
        out.append(f"drawtext=fontfile='{FONT_SEGOE_REG}':expansion=none:text='{sub}':x={x_base + 4}:y={y_base + 34}:fontsize=18:fontcolor=0xB8CAD6")
    else:
        out.append(
            f"drawtext=fontfile='{FONT_SEGOE_BOLD}':expansion=none:text='{title}':x={x_base}:y={y_base + 18}:fontsize=28:"
            f"fontcolor=white:box=1:boxcolor=0x0B1620@0.80:boxborderw=14"
        )
    return out


def render_chunk(args):
    proj, idx, it, n_shots, fps, extra_tail = args
    chunks_dir = os.path.join(proj, "edl_chunks")
    out_mp4 = os.path.join(chunks_dir, f"shot_{idx:03d}.mp4")
    dur = float(it["dur"]) + extra_tail

    if os.path.exists(out_mp4) and os.path.getsize(out_mp4) > 15_000 and abs(probe_duration(out_mp4) - dur) < 0.16:
        return out_mp4

    kind = it.get("kind", "clip")
    src = it["src"]
    ss = float(it.get("in", 0.0))
    fade_in = (idx == 0)
    fade_out = (idx == n_shots - 1)
    viewfinder = (it.get("frame") == "viewfinder")

    if kind == "clip":
        inp = os.path.join(proj, "clips", src)
        crop_z = float(it.get("crop_zoom", 1.0))
        if crop_z > 1.01:
            sw, sh = int(round(1920 * crop_z)), int(round(1080 * crop_z))
            base_vf = [f"scale={sw}:{sh}:force_original_aspect_ratio=increase:flags=lanczos", "crop=1920:1080", GRADE, "tpad=stop_mode=clone:stop_duration=1.5"]
        else:
            base_vf = ["scale=1920:1080:force_original_aspect_ratio=increase:flags=lanczos", "crop=1920:1080", GRADE, "tpad=stop_mode=clone:stop_duration=1.5"]
        cmd = [FFMPEG, "-y", "-ss", f"{ss:.3f}", "-i", inp]
    elif kind == "flow":
        inp = os.path.join(proj, "flow_clips", src)
        avail = max(1.0, probe_duration(inp) - ss)
        slow = max(1.05, (dur + 0.25) / avail) if dur > avail * 0.96 else 1.0
        base_vf = [
            f"setpts={slow:.4f}*PTS",
            "scale=2060:1158:flags=lanczos",
            "crop=1920:1080:70:32",
            "unsharp=3:3:0.35:3:3:0.0",
            GRADE,
            "tpad=stop_mode=clone:stop_duration=1.5",
        ]
        cmd = [FFMPEG, "-y", "-ss", f"{ss:.3f}", "-i", inp]
    elif kind == "sculta":
        inp = os.path.join(proj, "sculta_clips", src)
        base_vf = ["scale=1920:1080:flags=lanczos", "tpad=stop_mode=clone:stop_duration=1.5"]
        cmd = [FFMPEG, "-y", "-ss", f"{ss:.3f}", "-i", inp]
    elif kind == "motion":
        inp = os.path.join(proj, "motion_clips", src)
        base_vf = ["scale=1920:1080:flags=lanczos", "tpad=stop_mode=clone:stop_duration=1.5"]
        cmd = [FFMPEG, "-y", "-ss", f"{ss:.3f}", "-i", inp]
    elif kind == "image":
        inp = os.path.join(proj, "assets", src)
        frames = max(2, int(round(dur * fps)))
        z_end = float(it.get("zoom_end", 1.10))
        z_step = (z_end - 1.0) / frames
        base_vf = [
            "scale=2400:1350:force_original_aspect_ratio=increase:flags=lanczos",
            "crop=2400:1350",
            f"zoompan=z='min({z_end:.4f},1.0+on*{z_step:.6f})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d={frames}:s=1920x1080:fps={fps}",
            GRADE,
        ]
        cmd = [FFMPEG, "-y", "-loop", "1", "-t", f"{dur:.4f}", "-i", inp]
    else:
        raise ValueError(f"Unknown shot kind: {kind}")

    post_vf = build_caption_filters(it)
    if fade_in:
        post_vf.append("fade=t=in:st=0:d=0.50")
    if fade_out:
        post_vf.append(f"fade=t=out:st={max(0.0, dur - 1.6):.2f}:d=1.6")
    post_vf.append(f"fps={fps},format=yuv420p")

    if viewfinder:
        # Ref 1 Maldives Viewfinder Framing: blurred dark backdrop + inset 1680x945 frame + clean thin white corner border!
        fc = (
            f"[0:v]{','.join(base_vf)},split=2[bg0][fg0];"
            f"[bg0]boxblur=24:2,eq=brightness=-0.26:saturation=0.55[bg];"
            f"[fg0]scale=1680:945:flags=lanczos[fg];"
            f"[bg][fg]overlay=120:68,"
            f"drawbox=x=114:y=62:w=1692:h=957:color=white@0.42:t=2,"
            f"{','.join(post_vf)}[vout]"
        )
        cmd.extend(["-filter_complex", fc, "-map", "[vout]"])
    else:
        cmd.extend(["-vf", ",".join(base_vf + post_vf)])

    tmp_mp4 = out_mp4 + ".tmp.mp4"
    cmd.extend([
        "-t", f"{dur:.4f}", "-an",
        "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
        "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
        tmp_mp4
    ])
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        if os.path.exists(tmp_mp4):
            os.remove(tmp_mp4)
        raise RuntimeError(f"Chunk {idx:03d} ({kind}:{src}) FAILED:\n{res.stderr[-500:]}")
    os.replace(tmp_mp4, out_mp4)
    return out_mp4


def plan_xfade_runs(edl: list) -> list:
    """Partitions EDL into (i, j) inclusive runs joined by dissolve/dip_black (capped at 8 shots per run)."""
    runs, i, n = [], 0, len(edl)
    while i < n:
        j = i
        while j < n - 1 and (j - i) < 7 and edl[j].get("trans", "cut") in ("dissolve", "dip_black"):
            j += 1
        runs.append((i, j))
        i = j + 1
    return runs


def stitch_runs_with_xfade(proj: str, edl: list, runs: list, chunk_paths: list, fps: int) -> list:
    """Groups adjacent dissolve/dip transitions into compact xfade segments so final concat stays lossless & fast."""
    runs_dir = os.path.join(proj, "edl_runs")
    os.makedirs(runs_dir, exist_ok=True)
    final_segments = []
    run_idx = 0

    for i, j in runs:
        if j == i:
            final_segments.append(chunk_paths[i])
            continue

        # Stitch chunks i..j with FFmpeg xfade!
        out_run = os.path.join(runs_dir, f"run_{run_idx:03d}.mp4")
        run_idx += 1
        inputs = []
        for k in range(i, j + 1):
            inputs.extend(["-i", chunk_paths[k]])

        fc_parts = []
        cur_label = "[0:v]"
        acc_dur = float(edl[i]["dur"])
        for step, k in enumerate(range(i, j)):
            t_type = edl[k].get("trans", "dissolve")
            td = min(0.8, max(0.18, float(edl[k].get("trans_dur", 0.42))))
            xf_name = "fadeblack" if t_type == "dip_black" else "fade"
            nxt_label = f"[{step + 1}:v]"
            out_label = f"[x{step}]"
            offset = max(0.05, acc_dur)
            fc_parts.append(f"{cur_label}{nxt_label}xfade=transition={xf_name}:duration={td:.3f}:offset={offset:.3f}{out_label}")
            cur_label = out_label
            acc_dur += float(edl[k + 1]["dur"])

        cmd = [
            FFMPEG, "-y", *inputs,
            "-filter_complex", ";".join(fc_parts),
            "-map", cur_label,
            "-c:v", "libx264", "-preset", "fast", "-crf", "18", "-pix_fmt", "yuv420p",
            "-r", str(fps), "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
            "-an", out_run
        ]
        res = subprocess.run(cmd, capture_output=True, text=True)
        if res.returncode != 0:
            raise RuntimeError(f"Xfade run {i}..{j} FAILED:\n{res.stderr[-500:]}")
        final_segments.append(out_run)

    return final_segments


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--workers", type=int, default=4)
    ap.add_argument("--fps", type=int, default=None)
    args = ap.parse_args()

    proj = os.path.abspath(args.project)
    out_mp4 = os.path.abspath(args.out)
    os.makedirs(os.path.join(proj, "edl_chunks"), exist_ok=True)
    os.makedirs(os.path.dirname(out_mp4), exist_ok=True)

    timing_path = os.path.join(proj, "timing.json")
    fps = args.fps
    if fps is None and os.path.exists(timing_path):
        with open(timing_path, "r", encoding="utf-8") as f:
            fps = int(json.load(f).get("fps", 24))
    fps = fps or 24

    with open(os.path.join(proj, "edl_audited.json"), "r", encoding="utf-8") as f:
        edl = json.load(f)
    audit_edl(edl)

    # Extra overlap tail needed ONLY on shots that xfade into the next shot inside the same run!
    runs = plan_xfade_runs(edl)
    tails = [0.0] * len(edl)
    for i, j in runs:
        for k in range(i, j):
            tails[k] = min(0.8, max(0.18, float(edl[k].get("trans_dur", 0.42))))

    chunk_paths = [None] * len(edl)
    done = 0
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as ex:
        futs = {ex.submit(render_chunk, (proj, i, it, len(edl), fps, tails[i])): i for i, it in enumerate(edl)}
        for fut in concurrent.futures.as_completed(futs):
            idx = futs[fut]
            chunk_paths[idx] = fut.result()
            done += 1
            if done % 20 == 0 or done == len(edl):
                print(f"  [CHUNKS] {done}/{len(edl)} encoded ({fps}fps)...", flush=True)

    segments = stitch_runs_with_xfade(proj, edl, runs, chunk_paths, fps)

    concat_txt = os.path.join(proj, "concat_list.txt")
    with open(concat_txt, "w", encoding="utf-8") as f:
        for p in segments:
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
    print(f"\nMASTER COMPLETE: {out_mp4} ({os.path.getsize(out_mp4)/1e6:.1f} MB | {fps}fps | {int(dur//60):02d}:{dur%60:05.2f})")


if __name__ == "__main__":
    main()
