# Continuous Weekly Learning Log (`zem-english-doc`)

This journal tracks every forensic audit, frame-by-frame discovery, tool upgrade, and production experiment that improves the skill week over week.

---

## Session 001 — 2026-12-14 (Foundational Forensic Audit & `v1.0.0` Build)

### Sources Audited
1. **Zem TV (`@ZemTV.Official`)** — Full channel catalog (`6.15M` subs, `498` videos, `1.474B` views), 11 content playlists, and 24-video modern thumbnail grid.
2. **4 Flagship 2026 Videos (Frame-by-Frame + Audio + `scdet` + `loudnorm`):**
   - `uecbYMKiW2M` (*Why Burj Khalifa's Future in Danger?*, `4.26M` views, `15:31`): `205` cuts, `3.13s` median shot, `15` cuts in first `60s`, `-13.05 LUFS` (`LRA 2.70`).
   - `imLzDt_Imh4` (*The Deadliest River on Earth!*, `4.33M` views, `15:54`): `206` cuts, `3.21s` median shot, `17` cuts in first `60s`, `-13.03 LUFS` (`LRA 3.30`).
   - `VTzBevGNqPM` (*Why Russia Sealed the Deepest Hole on Earth*, Dec 2026, `1.76M` views, `16:12`): `23` cuts in first `60s` (`2.61s/cut`), introduced torn-paper masking-tape scrapbook frames, persistent Earth-crust depth scoreboard, and 3D turbodrill cutaways.
   - `euGW4EWOE1Q` (*Worst Dam Disaster Kept Secret for 30 Years*, `2.97M` views, `16:34`): `55%+` AI historical reenactments (1975 control room & cover-up scenes), hydraulic sluice-gate cutaways, and yellow-highlighted academic/Human Rights Watch reports.
3. **Reference Tool Video (`NoVkKb_01b0` — Matthew Berman, *"The End of Blender"*):**
   - Identified **`wrong-nebula/sculta`** (`v0.4.7`, `25.4K+` stars): `1.7 MB` pure-Rust zero-GPU headless 3D polyhedral engine.
   - Installed native Windows `sculta.exe` + `sculta-mcp.exe` and verified a 3-part 3D borehole cutaway (`.glb` + `.png` + `.svg` blueprint) in **`21.97 ms`** on Intel UHD 620 CPU.

### Concrete Rules Locked into `v1.0.0`
- **Pacing:** Target `15–22` cuts in the opening `60s` (`2.6–4.0s/cut`) and `~3.2–4.5s` median shot duration overall (zero static shots > `6s` without camera motion or layered animation).
- **Hook Architecture:** `0–8s` Stakes Bomb → `8–18s` Desaturated Satellite Map Zoom → `18–28s` Concrete Twist → `28–55s` 3–4 Open-Loop Questions → `0:58–1:00` Sub-Hit + `2s` Minimal Channel Logo Stinger.
- **Visual Stack:** Locked 7-layer hybrid visual decision matrix balancing Real 1080p B-Roll (`30–45%`), Google Flow `Veo 3.1` AI cinema (`15–30%`), `Sculta` 3D cutaways (`10–18%`), Dark-Emerald Motion Boards (`12–18%`), `Nano Banana 3` 2.5D plates (`8–12%`), Satellite Maps (`5–8%`), and Torn-Paper Proof Docs (`4–8%`).
- **Audio & Voice:** Free `en-US-AndrewMultilingualNeural` (`+4%`, `-1Hz`) mastered with dynamic 6-mood score + transition SFX to `-13.5 LUFS`, `≤ -1.0 dBTP`, `LRA ~3.5–4.5 LU` (matching ZemTV's punch while fixing their `+1.5 dBTP` clipping).
- **Thumbnails:** Left-third stacked condensed ALL-CAPS (`White` + `#FFD400` Safety Yellow + `#E51A1A` Crimson Alert), zero presenter face unless subject is a public figure, curved white-outlined red arrow aimed at one impossible visual anomaly, curiosity-gap hook distinct from the video title.

### Next Weekly Experiment Queue
- [ ] Benchmark **Jolteon** (Sculta's companion zero-GPU PBR renderer) vs headless Chrome Three.js for faster high-detail 3D lighting passes.
- [ ] Audit English documentary peers (`Fern`, `LEMMiNO`, `RealLifeLore`, `Neo`, `Veritasium`) to extract English-market retention curves & chapter-card upgrades.
- [ ] Test **Gemini native expressive studio TTS** vs `edge-tts` AndrewMultilingual for dramatic Cold Open hooks.
