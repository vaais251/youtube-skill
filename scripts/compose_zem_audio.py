#!/usr/bin/env python3
"""
zem-english-doc — 6-Mood ZemTV Cinematic Story Score, Beat-Synced Foley SFX & Broadcast Masterer.
Masters to -13.50 LUFS, True Peak <= -1.0 dBTP (matching ZemTV's punchy vocal presence with zero clipping).
Uses fast O(N) cumulative-sum voice ducking (<0.2s on 16-min 48kHz audio).

Moods:
  trailer_tension | investigative | engineering_pulse | dark_crisis | climax_drive | reflective_outro

Optional <project>/sfx_cues.json format:
  [{"t": 12.4, "type": "whoosh", "gain": 0.65}, {"t": 58.0, "type": "stinger", "gain": 0.9}]

Usage:
  python compose_zem_audio.py --project "<project_dir>"
"""
import argparse
import json
import os
import re
import subprocess
import wave
import numpy as np
import imageio_ffmpeg

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SR = 48000


def lowpass_fft(sig: np.ndarray, cutoff_hz: float) -> np.ndarray:
    n = len(sig)
    if n < 16 or cutoff_hz >= SR * 0.48:
        return sig
    freqs = np.fft.rfftfreq(n, d=1.0 / SR)
    return np.fft.irfft(np.fft.rfft(sig) * (1.0 / np.sqrt(1.0 + (freqs / max(10.0, cutoff_hz)) ** 4)), n=n).astype(np.float64)


def bandpass_fft(sig: np.ndarray, f_lo: float, f_hi: float) -> np.ndarray:
    n = len(sig)
    if n < 16:
        return sig
    freqs = np.fft.rfftfreq(n, d=1.0 / SR)
    h = (1.0 / np.sqrt(1.0 + (freqs / max(20.0, f_hi)) ** 4)) * (1.0 / np.sqrt(1.0 + (max(10.0, f_lo) / np.maximum(freqs, 1.0)) ** 4))
    return np.fft.irfft(np.fft.rfft(sig) * h, n=n).astype(np.float64)


def fast_moving_avg(x: np.ndarray, w: int) -> np.ndarray:
    w = max(1, int(w))
    pad_l = w // 2
    xp = np.pad(x, (pad_l, w - 1 - pad_l), mode="edge")
    cs = np.empty(len(xp) + 1, dtype=np.float64)
    cs[0] = 0.0
    np.cumsum(xp, out=cs[1:])
    return (cs[w:] - cs[:-w]) / w


MOOD_BANKS = {
    "trailer_tension": {
        "chords": [[65.41, 130.81, 155.56, 196.00], [58.27, 116.54, 155.56, 174.61], [51.91, 103.83, 155.56, 196.00]],
        "chord_sec": 6.0, "pulse_hz": 2.0, "pulse_amp": 0.72, "arp": True, "arp_hz": 4.0, "lp": 1350.0,
    },
    "investigative": {
        "chords": [[73.42, 146.83, 174.61, 220.00], [65.41, 130.81, 164.81, 196.00], [58.27, 116.54, 146.83, 174.61], [55.00, 110.00, 164.81, 220.00]],
        "chord_sec": 8.0, "pulse_hz": 1.25, "pulse_amp": 0.42, "arp": True, "arp_hz": 2.5, "lp": 1220.0,
    },
    "engineering_pulse": {
        "chords": [[82.41, 164.81, 196.00, 246.94], [65.41, 130.81, 196.00, 246.94], [73.42, 146.83, 220.00, 293.66]],
        "chord_sec": 7.0, "pulse_hz": 2.2, "pulse_amp": 0.58, "arp": True, "arp_hz": 4.4, "lp": 1480.0,
    },
    "dark_crisis": {
        "chords": [[61.74, 123.47, 146.83, 185.00], [55.00, 110.00, 138.59, 164.81], [49.00, 98.00, 146.83, 185.00]],
        "chord_sec": 8.5, "pulse_hz": 1.0, "pulse_amp": 0.65, "arp": False, "arp_hz": 1.5, "lp": 940.0,
    },
    "climax_drive": {
        "chords": [[73.42, 146.83, 174.61, 220.00, 293.66], [87.31, 174.61, 207.65, 261.63, 349.23], [82.41, 164.81, 196.00, 246.94, 329.63]],
        "chord_sec": 6.0, "pulse_hz": 2.5, "pulse_amp": 0.78, "arp": True, "arp_hz": 5.0, "lp": 1520.0,
    },
    "reflective_outro": {
        "chords": [[73.42, 110.00, 146.83, 220.00, 261.63], [87.31, 130.81, 174.61, 220.00, 261.63], [65.41, 130.81, 164.81, 196.00]],
        "chord_sec": 9.5, "pulse_hz": 0.65, "pulse_amp": 0.22, "arp": True, "arp_hz": 1.5, "lp": 1380.0,
    },
}


def render_mood_stem(dur_sec: float, mood: str, seed: int) -> tuple:
    p = MOOD_BANKS.get(mood, MOOD_BANKS["investigative"])
    n = max(1, int(round(dur_sec * SR)))
    L, R = np.zeros(n, dtype=np.float64), np.zeros(n, dtype=np.float64)
    rng = np.random.default_rng(1100 + seed * 53)
    c_len = int(round(p["chord_sec"] * SR))
    pos, ci = 0, 0

    while pos < n:
        end = min(n, pos + c_len)
        m = end - pos
        t = np.arange(m, dtype=np.float64) / SR
        notes = p["chords"][ci % len(p["chords"])]
        fade = min(int(1.2 * SR), m // 3)
        env = np.ones(m, dtype=np.float64)
        if fade > 1:
            env[:fade] = 0.5 - 0.5 * np.cos(np.pi * np.arange(fade) / fade)
            env[-fade:] = 0.5 - 0.5 * np.cos(np.pi * np.arange(fade, 0, -1) / fade)

        pl, pr = np.zeros(m), np.zeros(m)
        # Warm cello/string pad layer
        for ni, freq in enumerate(notes):
            det = 1.0 + (0.0031 if ni % 2 == 0 else -0.0029)
            ph1, ph2 = rng.uniform(0, 2 * np.pi), rng.uniform(0, 2 * np.pi)
            vib = 1.0 + 0.0020 * np.sin(2 * np.pi * (0.25 + 0.06 * ni) * t)
            amp = 0.22 / (1.0 + 0.20 * ni)
            pl += amp * (0.68 * np.sin(2 * np.pi * freq * vib * t + ph1) + 0.24 * np.sin(4 * np.pi * freq * t + ph2) + 0.08 * np.sin(6 * np.pi * freq * t + ph1))
            pr += amp * (0.68 * np.sin(2 * np.pi * freq * det * vib * t + ph2) + 0.24 * np.sin(4 * np.pi * freq * det * t + ph1) + 0.08 * np.sin(6 * np.pi * freq * det * t + ph2))

        # Rhythmic cinematic sub-cello pulse (keeps ZemTV momentum alive!)
        if p["pulse_amp"] > 0.01:
            beat_env = (0.5 + 0.5 * np.sin(2 * np.pi * p["pulse_hz"] * t - np.pi / 2)) ** 3.2
            sub = 0.16 * p["pulse_amp"] * (np.sin(2 * np.pi * notes[0] * t) + 0.35 * np.sin(4 * np.pi * notes[0] * t)) * beat_env
            pl += sub; pr += sub

        # Plucked muted dark piano / investigative marimba arpeggio
        if p["arp"] and m > SR:
            step = max(1, int(round(SR / p["arp_hz"])))
            for k, onset in enumerate(range(0, m - int(0.15 * SR), step)):
                blen = min(m - onset, int(0.95 * SR))
                bt = np.arange(blen, dtype=np.float64) / SR
                bf = notes[(k % len(notes))] * (2.0 if k % 4 == 3 else 1.0)
                pluck = 0.095 * (1.0 - np.exp(-bt / 0.008)) * np.exp(-bt / 0.32) * (np.sin(2 * np.pi * bf * bt) + 0.30 * np.sin(4 * np.pi * bf * bt))
                pan = 0.32 if k % 2 == 0 else 0.68
                pl[onset:onset + blen] += pluck * (1.0 - pan) * 1.4
                pr[onset:onset + blen] += pluck * pan * 1.4

        L[pos:end] += pl * env
        R[pos:end] += pr * env
        pos = end
        ci += 1

    L, R = lowpass_fft(L, p["lp"]), lowpass_fft(R, p["lp"])
    air = bandpass_fft(rng.normal(0, 0.007, n), 180.0, 680.0)
    L += air; R += np.roll(air, int(0.016 * SR))

    cf = min(int(1.6 * SR), n // 4)
    if cf > 1:
        ramp = 0.5 - 0.5 * np.cos(np.pi * np.arange(cf) / cf)
        L[:cf] *= ramp; R[:cf] *= ramp; L[-cf:] *= ramp[::-1]; R[-cf:] *= ramp[::-1]
    return L, R


def inject_sfx(sfx_l, sfx_r, t_sec: float, kind: str, gain: float = 0.6):
    rng = np.random.default_rng(int(round(t_sec * 1000)) % (2**31))
    i0 = max(0, int(round(t_sec * SR)))
    if i0 >= len(sfx_l) - 100:
        return

    if kind == "whoosh":
        m = min(int(0.85 * SR), len(sfx_l) - i0)
        t = np.arange(m) / SR
        env = np.sin(np.pi * t / (m / SR)) ** 1.6
        sig = bandpass_fft(rng.normal(0, 1, m), 220.0, 1800.0) * env * 0.45
    elif kind == "sub_hit" or kind == "stinger":
        m = min(int(1.8 * SR), len(sfx_l) - i0)
        t = np.arange(m) / SR
        freq = 92.0 * np.exp(-t * 2.2) + 34.0
        phase = 2 * np.pi * np.cumsum(freq) / SR
        boom = np.sin(phase) * np.exp(-t * 2.1) * 0.78
        shimmer = bandpass_fft(rng.normal(0, 1, m), 300.0, 1600.0) * np.exp(-t * 4.2) * 0.25
        sig = boom + shimmer
    elif kind == "tick":
        m = min(int(0.14 * SR), len(sfx_l) - i0)
        t = np.arange(m) / SR
        sig = (np.sin(2 * np.pi * 1650 * t) + 0.5 * np.sin(2 * np.pi * 3100 * t)) * np.exp(-t * 48.0) * 0.35
    elif kind == "paper":
        m = min(int(0.45 * SR), len(sfx_l) - i0)
        t = np.arange(m) / SR
        env = (1 - np.exp(-t * 30)) * np.exp(-t * 7.5)
        sig = bandpass_fft(rng.normal(0, 1, m), 900.0, 4200.0) * env * 0.32
    elif kind == "riser":
        m = min(int(1.6 * SR), len(sfx_l) - i0)
        t = np.arange(m) / SR
        f = np.linspace(140.0, 760.0, m)
        env = (t / (m / SR)) ** 2.0 * np.exp(-np.maximum(0, t - (m / SR - 0.12)) * 25.0)
        sig = (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 + bandpass_fft(rng.normal(0, 1, m), 260.0, 2400.0) * 0.38) * env
    else:
        return

    sfx_l[i0:i0 + m] += sig * gain
    sfx_r[i0:i0 + m] += np.roll(sig, 260) * gain


def write_stereo_wav(path: str, L: np.ndarray, R: np.ndarray):
    inter = np.empty((len(L), 2), dtype=np.float64)
    inter[:, 0], inter[:, 1] = L, R
    with wave.open(path, "wb") as wf:
        wf.setnchannels(2); wf.setsampwidth(2); wf.setframerate(SR)
        wf.writeframes(np.clip(inter * 32767.0, -32768, 32767).astype(np.int16).tobytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--project", required=True)
    args = ap.parse_args()
    proj = os.path.abspath(args.project)

    with open(os.path.join(proj, "timing.json"), "r", encoding="utf-8") as f:
        timing = json.load(f)
    dur = float(timing["totalDuration"])
    n_tot = int(round(dur * SR))

    with wave.open(os.path.join(proj, "narration_raw.wav"), "rb") as wf:
        vo_raw = np.frombuffer(wf.readframes(wf.getnframes()), dtype=np.int16).astype(np.float64) / 32768.0
    vo_raw = np.pad(vo_raw, (0, max(0, n_tot - len(vo_raw))))[:n_tot]

    mus_l, mus_r = np.zeros(n_tot), np.zeros(n_tot)
    sfx_l, sfx_r = np.zeros(n_tot), np.zeros(n_tot)
    chapters = timing["chapters"]

    for ch in chapters:
        idx = ch["index"]
        mood = ch.get("mood", "investigative")
        cs = max(0.0, ch["start"] - (0.8 if idx > 0 else 0.0))
        ce = min(dur, ch["end"] + (0.8 if idx < len(chapters) - 1 else 0.0))
        cl, cr = render_mood_stem(max(2.0, ce - cs), mood, idx)
        s0 = int(round(cs * SR))
        m = min(len(cl), n_tot - s0)
        mus_l[s0:s0 + m] += cl[:m]
        mus_r[s0:s0 + m] += cr[:m]
        if idx == 1:
            inject_sfx(sfx_l, sfx_r, max(0.0, ch["start"] - 0.15), "stinger", 0.85)
        elif idx > 1:
            inject_sfx(sfx_l, sfx_r, max(0.0, ch["start"] - 0.35), "whoosh", 0.58)
            inject_sfx(sfx_l, sfx_r, max(0.0, ch["start"]), "sub_hit", 0.50)

    # Optional explicit SFX cues (from motion boards / Sculta 3D / proof docs / map zooms)
    sfx_path = os.path.join(proj, "sfx_cues.json")
    if os.path.exists(sfx_path):
        with open(sfx_path, "r", encoding="utf-8") as f:
            for cue in json.load(f):
                inject_sfx(sfx_l, sfx_r, float(cue["t"]), cue.get("type", "whoosh"), float(cue.get("gain", 0.55)))

    # Smooth O(N) voice-activity ducking (keeps score energetic during breaths, crisp under speech)
    vo_env = np.sqrt(np.maximum(0.0, fast_moving_avg(vo_raw ** 2, int(0.24 * SR))) + 1e-12)
    vo_active = fast_moving_avg(np.clip((vo_env - 0.008) / 0.030, 0.0, 1.0), int(0.55 * SR))
    duck_gain = 0.28 - 0.145 * vo_active

    m_rms = np.sqrt(np.mean(0.5 * (mus_l ** 2 + mus_r ** 2)) + 1e-12)
    if m_rms > 1e-6:
        mus_l *= (0.22 / m_rms); mus_r *= (0.22 / m_rms)
    mus_l *= duck_gain; mus_r *= duck_gain

    stem_music = os.path.join(proj, "stem_music.wav")
    stem_sfx = os.path.join(proj, "stem_sfx.wav")
    write_stereo_wav(stem_music, mus_l, mus_r)
    write_stereo_wav(stem_sfx, sfx_l * 0.34, sfx_r * 0.34)

    vo_wav = os.path.join(proj, "narration_raw.wav")
    premix_wav = os.path.join(proj, "premix.wav")
    mixed_wav = os.path.join(proj, "mixed_audio.wav")

    fc = (
        "[0:a]highpass=f=76,equalizer=f=180:t=q:w=1.2:g=1.4,equalizer=f=3000:t=q:w=1.1:g=2.0,"
        "equalizer=f=7200:t=q:w=2.0:g=-1.4,acompressor=threshold=-17dB:ratio=3.2:attack=6:release=95:makeup=2.5dB,"
        "pan=stereo|c0=c0|c1=c0[vo];"
        "[1:a]equalizer=f=2600:t=q:w=1.1:g=-3.0,highpass=f=34[mus];"
        "[2:a]highpass=f=40[sfx];"
        "[vo][mus][sfx]amix=inputs=3:duration=first:normalize=0,alimiter=limit=0.92[out]"
    )
    subprocess.run([FFMPEG, "-y", "-i", vo_wav, "-i", stem_music, "-i", stem_sfx, "-filter_complex", fc, "-map", "[out]", "-ar", str(SR), "-ac", "2", premix_wav], check=True, capture_output=True)

    p1 = subprocess.run([FFMPEG, "-y", "-i", premix_wav, "-af", "loudnorm=I=-13.5:TP=-1.1:LRA=5.5:print_format=json", "-f", "null", "-"], capture_output=True, text=True, check=True)
    stats = json.loads(re.search(r"\{[\s\S]*\"input_i\"[\s\S]*?\}", p1.stderr).group(0))
    ln = (f"loudnorm=I=-13.5:TP=-1.1:LRA=5.5:linear=true:measured_I={stats['input_i']}:measured_TP={stats['input_tp']}:"
          f"measured_LRA={stats['input_lra']}:measured_thresh={stats['input_thresh']}:offset={stats['target_offset']}:print_format=json")
    p2 = subprocess.run([FFMPEG, "-y", "-i", premix_wav, "-af", ln, "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", mixed_wav], capture_output=True, text=True, check=True)
    m2 = re.search(r"\{[\s\S]*\"output_i\"[\s\S]*?\}", p2.stderr)
    out_s = json.loads(m2.group(0)) if m2 else {}
    report = {"integrated_lufs": out_s.get("output_i"), "true_peak_dbtp": out_s.get("output_tp"), "lra_lu": out_s.get("output_lra"), "duration_sec": dur}
    with open(os.path.join(proj, "audio_master_report.json"), "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    print(f"MASTERED OK -> {mixed_wav} ({report['integrated_lufs']} LUFS | {report['true_peak_dbtp']} dBTP | LRA {report['lra_lu']} LU)")


if __name__ == "__main__":
    main()
