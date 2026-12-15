#!/usr/bin/env python3
"""
zem-english-doc v2.0 — Expressive Neural Documentary Voiceover Generator (edge-tts).
Upgraded from Dec 2026 forensic audio audit:
  - Recalibrated default cadence: en-US-AndrewMultilingualNeural (rate="+1%", pitch="-1Hz")
    for warm, unhurried authority (fixes v1.0's rushed +4% cadence).
  - Supports per-segment rate/pitch overrides (e.g., energetic Cold Open vs poetic Outro).
  - Supports inline dramatic suspense pauses like `[PAUSE:0.75]` inside segment text so
    the film piano can breathe right before reveals (stripped cleanly from subtitles.srt!).
  - Default 24 fps cinema timing (configurable in script.json `"fps": 24` or `30`).

Usage:
  python gen_vo.py --project "<project_dir>" [--concurrency 6]
"""
import argparse
import asyncio
import hashlib
import json
import os
import re
import subprocess
import wave
import numpy as np
import edge_tts
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SR = 48000
PAUSE_RE = re.compile(r"\[PAUSE:([\d.]+)\]")


def apply_pronunciation(text: str, pmap: dict) -> str:
    out = text.replace("—", ", ").replace("–", " to ").replace("’", "'").replace("‘", "'")
    for orig in sorted(pmap.keys(), key=len, reverse=True):
        out = re.sub(rf"\b{re.escape(orig)}\b", pmap[orig], out)
    return out


def strip_pause_tags(text: str) -> str:
    return re.sub(r"\s+", " ", PAUSE_RE.sub(" ", text)).strip()


def fmt_srt_time(sec: float) -> str:
    ms = int(round(max(0.0, sec) * 1000))
    h, m, s, r = ms // 3_600_000, (ms % 3_600_000) // 60_000, (ms % 60_000) // 1000, ms % 1000
    return f"{h:02d}:{m:02d}:{s:02d},{r:03d}"


def decode_mp3_to_pcm(mp3_path: str) -> np.ndarray:
    res = subprocess.run([FFMPEG, "-y", "-i", mp3_path, "-ac", "1", "-ar", str(SR), "-f", "s16le", "-"], capture_output=True)
    if res.returncode != 0:
        raise RuntimeError(f"FFmpeg decode failed: {res.stderr.decode('utf-8', 'ignore')[-400:]}")
    return np.frombuffer(res.stdout, dtype=np.int16).astype(np.float32) / 32768.0


def trim_silence(samples: np.ndarray, threshold=0.0045, pad_sec=0.05):
    idx = np.where(np.abs(samples) > threshold)[0]
    if len(idx) == 0:
        return samples, 0.0
    pad = int(pad_sec * SR)
    i0, i1 = max(0, int(idx[0]) - pad), min(len(samples), int(idx[-1]) + pad)
    return samples[i0:i1], i0 / SR


async def synth_phrase(vo_dir: str, cache_key: str, tts_text: str, voice: str, rate: str, pitch: str):
    sig = hashlib.sha1(f"{voice}|{rate}|{pitch}|{tts_text}".encode("utf-8")).hexdigest()[:10]
    out_mp3 = os.path.join(vo_dir, f"{cache_key}_{sig}.mp3")
    words_json = os.path.join(vo_dir, f"{cache_key}_{sig}_words.json")
    if os.path.exists(out_mp3) and os.path.getsize(out_mp3) > 2000 and os.path.exists(words_json):
        with open(words_json, "r", encoding="utf-8") as f:
            return out_mp3, json.load(f)

    last_err = None
    for attempt in range(1, 7):
        try:
            async def _run():
                comm = edge_tts.Communicate(tts_text, voice, rate=rate, pitch=pitch, boundary="WordBoundary")
                words, tmp = [], out_mp3 + ".tmp"
                with open(tmp, "wb") as f:
                    async for chunk in comm.stream():
                        if chunk["type"] == "audio":
                            f.write(chunk["data"])
                        elif chunk["type"] == "WordBoundary":
                            st = chunk["offset"] / 10_000_000.0
                            dur = chunk["duration"] / 10_000_000.0
                            words.append({"word": chunk["text"], "start": st, "end": st + dur})
                if not words:
                    raise RuntimeError("No WordBoundary events")
                os.replace(tmp, out_mp3)
                return words

            words = await asyncio.wait_for(_run(), timeout=90.0)
            with open(words_json, "w", encoding="utf-8") as f:
                json.dump(words, f)
            await asyncio.sleep(0.20)
            return out_mp3, words
        except Exception as e:
            last_err = e
            print(f"  [RETRY {attempt}/6] {cache_key}: {e}", flush=True)
            await asyncio.sleep(min(10.0, 1.5 * attempt))
    raise last_err


async def synth_segment_with_pauses(vo_dir: str, seg: dict, pmap: dict, def_voice: str, def_rate: str, def_pitch: str):
    seg_id = seg["id"]
    voice = seg.get("voice", def_voice)
    rate = seg.get("rate", def_rate)
    pitch = seg.get("pitch", def_pitch)
    raw_text = seg["text"]

    # Split on inline [PAUSE:0.75] markers so each phrase synthesizes cleanly with real silence gaps!
    tokens = PAUSE_RE.split(raw_text)
    parts = []
    # tokens alternates: [text0, pause0, text1, pause1, text2, ...]
    for i, tok in enumerate(tokens):
        if i % 2 == 1:
            parts.append(("pause", float(tok)))
        else:
            cleaned = tok.strip()
            if cleaned:
                mp3, words = await synth_phrase(vo_dir, f"{seg_id}_p{i//2}", apply_pronunciation(cleaned, pmap), voice, rate, pitch)
                parts.append(("audio", mp3, words))

    print(f"  [TTS OK] {seg_id:10s} ({sum(len(p[2]) for p in parts if p[0]=='audio'):3d} words, {rate})", flush=True)
    return seg_id, parts


def build_srt(seg_records: list) -> str:
    cues, idx, prev_end = [], 1, 0.0
    for seg in seg_records:
        orig_words, raw_w = seg["text"].strip().split(), seg["words"]
        s_start, s_end = seg["voStart"], seg["voEnd"]
        if not orig_words:
            continue
        chunks, cur = [], []
        for w in orig_words:
            cur.append(w)
            if (len(cur) >= 7 and w.endswith((".", "?", "!", "—"))) or len(cur) >= 12 or (len(cur) >= 9 and w.endswith((",", ";", ":"))):
                chunks.append(cur); cur = []
        if cur:
            if chunks and len(cur) <= 3:
                chunks[-1].extend(cur)
            else:
                chunks.append(cur)
        total_chars = sum(sum(len(w) + 1 for w in ch) for ch in chunks) or 1
        cc = 0
        for ci, ch in enumerate(chunks):
            ch_c = sum(len(w) + 1 for w in ch)
            f0, f1 = cc / total_chars, (cc + ch_c) / total_chars
            cc += ch_c
            if len(raw_w) >= 4:
                i0 = min(len(raw_w) - 1, max(0, int(round(f0 * len(raw_w)))))
                i1 = (len(raw_w) - 1) if ci == len(chunks) - 1 else min(len(raw_w) - 1, max(i0, int(round(f1 * len(raw_w))) - 1))
                t0, t1 = raw_w[i0]["start"], raw_w[i1]["end"]
            else:
                t0, t1 = s_start + f0 * (s_end - s_start), s_start + f1 * (s_end - s_start)
            if t0 < prev_end + 0.02:
                t0 = prev_end + 0.02
            if t1 <= t0 + 0.25:
                t1 = t0 + 0.45
            prev_end = t1
            line = " ".join(ch)
            if len(line) > 44:
                mid = len(ch) // 2
                line = " ".join(ch[:mid]) + "\n" + " ".join(ch[mid:])
            cues.append(f"{idx}\n{fmt_srt_time(t0)} --> {fmt_srt_time(t1)}\n{line}\n")
            idx += 1
    return "\n".join(cues)


async def run(project_dir: str, concurrency: int):
    vo_dir = os.path.join(project_dir, "vo_segments")
    os.makedirs(vo_dir, exist_ok=True)
    with open(os.path.join(project_dir, "script.json"), "r", encoding="utf-8") as f:
        script = json.load(f)

    voice = script.get("voice", "en-US-AndrewMultilingualNeural")
    rate = script.get("rate", "+1%")
    pitch = script.get("pitch", "-1Hz")
    fps = int(script.get("fps", 24))
    pmap = script.get("pronunciation_map", {})
    total_words = sum(len(strip_pause_tags(s["text"]).split()) for s in script["segments"])
    print(f"Synthesizing {len(script['segments'])} segments ({total_words} words) via {voice} ({rate}, {pitch}, {fps}fps)...", flush=True)

    sem = asyncio.Semaphore(concurrency)
    async def wrap(i, seg):
        await asyncio.sleep((i % concurrency) * 0.20)
        async with sem:
            return await synth_segment_with_pauses(vo_dir, seg, pmap, voice, rate, pitch)

    synth_map = dict(await asyncio.gather(*(wrap(i, s) for i, s in enumerate(script["segments"]))))
    pcm_parts, seg_records, cursor = [], [], 0.0

    for seg in script["segments"]:
        parts = synth_map[seg["id"]]
        pb = float(seg.get("pause_before", 0.30))
        pa = float(seg.get("pause_after", 0.52))
        scene_start = cursor
        if pb > 0:
            pcm_parts.append(np.zeros(int(round(pb * SR)), dtype=np.float32)); cursor += pb
        vo_start = cursor
        shifted = []
        for item in parts:
            if item[0] == "pause":
                psec = item[1]
                pcm_parts.append(np.zeros(int(round(psec * SR)), dtype=np.float32))
                cursor += psec
            else:
                _, mp3_path, raw_words = item
                trimmed, trim_off = trim_silence(decode_mp3_to_pcm(mp3_path))
                p_start = cursor
                pcm_parts.append(trimmed)
                cursor += len(trimmed) / SR
                for rw in raw_words:
                    shifted.append({
                        "word": rw["word"],
                        "start": round(max(p_start, p_start + rw["start"] - trim_off), 4),
                        "end": round(max(p_start + 0.02, p_start + rw["end"] - trim_off), 4),
                    })
        vo_end = cursor
        if pa > 0:
            pcm_parts.append(np.zeros(int(round(pa * SR)), dtype=np.float32)); cursor += pa

        clean_text = strip_pause_tags(seg["text"])
        seg_records.append({
            "id": seg["id"], "chapter": seg["chapter"], "mood": seg.get("mood", "contemplative_piano"),
            "text": clean_text, "wordCount": len(clean_text.split()),
            "sceneStart": round(scene_start, 4), "voStart": round(vo_start, 4),
            "voEnd": round(vo_end, 4), "sceneEnd": round(cursor, 4), "words": shifted,
        })

    pcm_parts.append(np.zeros(int(round(2.8 * SR)), dtype=np.float32))
    cursor += 2.8
    if seg_records:
        seg_records[-1]["sceneEnd"] = round(cursor, 4)

    full_i16 = np.clip(np.concatenate(pcm_parts) * 32767.0, -32768, 32767).astype(np.int16)
    with wave.open(os.path.join(project_dir, "narration_raw.wav"), "wb") as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(full_i16.tobytes())

    chapters = []
    for ch in script["chapters"]:
        cs = [s for s in seg_records if s["chapter"] == ch["index"]]
        if cs:
            chapters.append({
                "index": ch["index"], "id": ch["id"], "title": ch["title"],
                "mood": ch.get("mood", "contemplative_piano"),
                "start": cs[0]["sceneStart"], "end": cs[-1]["sceneEnd"],
                "duration": round(cs[-1]["sceneEnd"] - cs[0]["sceneStart"], 3),
            })

    timing = {
        "title": script["title"], "brand": script.get("brand", "MERIDIAN"),
        "width": 1920, "height": 1080, "fps": fps, "voice": voice,
        "spokenWords": total_words, "totalDuration": round(cursor, 4),
        "chapters": chapters, "segments": seg_records,
    }
    with open(os.path.join(project_dir, "timing.json"), "w", encoding="utf-8") as f:
        json.dump(timing, f, indent=2, ensure_ascii=False)
    with open(os.path.join(project_dir, "subtitles.srt"), "w", encoding="utf-8") as f:
        f.write(build_srt(seg_records))

    print(f"\nDONE! Total duration: {int(cursor//60):02d}:{cursor%60:05.2f} ({cursor:.2f}s) | {total_words} words ({total_words/cursor:.2f} wps)")
    for ch in chapters:
        print(f"  {int(ch['start']//60):02d}:{int(ch['start']%60):02d}  Ch {ch['index']} [{ch['mood']}]: {ch['title']} ({ch['duration']:.1f}s)")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    ap.add_argument("--concurrency", type=int, default=6)
    args = ap.parse_args()
    asyncio.run(run(os.path.abspath(args.project), args.concurrency))
