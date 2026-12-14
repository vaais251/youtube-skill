---
name: zem-english-doc
description: >-
  End-to-end production and continuous-learning studio for high-retention 16:9 English
  investigative documentaries (14–18 minutes) modeled on ZemTV's forensic visual & editing DNA.
  Combines 5-act curiosity scripting, free neural baritone narration (edge-tts), Sculta v0.4.7
  headless zero-GPU 3D CAD/cutaway animation, Google Flow (Veo 3.1 & Nano Banana 3) AI cinema,
  Gemini/Google Vids integration, Dark-Emerald Vox/Zem motion boards, torn-paper highlighted
  proof documents, animated satellite maps, contact-sheet audited 1080p real B-roll,
  -13.5 LUFS cinematic multi-stem scoring + foley, locked High-CTR A/B/C thumbnails, and a
  versioned weekly learning audit loop. Use whenever producing an English ZemTV-style
  documentary, building Sculta 3D explainers, or running a weekly channel-learning upgrade.
---

# `zem-english-doc` — English Investigative Documentary & Continuous Learning Studio

Produce broadcast-grade **`1920×1080` (`30 fps`, BT.709)** faceless English documentaries (`14–18 min`, `~2,150–2,450` words) engineered from frame-by-frame telemetry of ZemTV's modern 2026 breakouts (`3.1–4.2s` median shot cadence, `15–23` cuts in the first `60s`, `-13.5 LUFS` punchy narration + dynamic cinematic scoring, and a 7-layer hybrid visual stack).

> **Default Channel Brand:** **MERIDIAN** (dark-textured minimal `2s` emerald-and-gold `M` logo stinger; override per channel in `project.json`).
> **Continuous Learning:** This skill is designed to evolve every week via [references/weekly-learning-protocol.md](./references/weekly-learning-protocol.md) and [LEARNING_LOG.md](./LEARNING_LOG.md).

---

## Core 8-Stage Production Pipeline

### Stage 1: Forensic Topic Selection & Primary-Source Fact Lock
- Read [references/zemtv-editing-bible.md](./references/zemtv-editing-bible.md).
- Pick a high-curiosity premise from the 5 proven pillars (*Mega Constructions*, *Engineering Mysteries*, *True Disasters & Cover-Ups*, *Extreme Geography/Science*, *Geopolitical Heists*).
- Verify every date, height, depth, cost, engineer/leader name, and primary-source report (`Reuters`, `UNESCO`, `USGS`, `NASA`, peer-reviewed studies) via `search_web`. Save exact verifiable quotes for Highlighted Proof Doc shots.

### Stage 2: 5-Act Investigative Script (`script.json`)
- Structure every `14–16 min` video (`~2,200–2,350` spoken words) around:
  1. **Cold Open Hook (`0:00–0:58`):** Stakes bomb (`0–8s`) → satellite/time pivot (`8–18s`) → concrete twist (`18–28s`) → **3–4 rapid-fire open-loop questions** (`28–55s`) → sub-hit → **`2s` Brand Logo Stinger (`0:58–1:00`)**.
  2. **Act 1 — Human Origin & Rivalry (`1:00–3:30`)**
  3. **Act 2 — Scale, Blueprint & Persistent Scoreboard (`3:30–7:30`)** — lock **one recurring visual gauge** (height ruler, depth meter, flood level) + at least **2 everyday physical analogies** (stacked landmarks, garden hose pressure, cars on a hook).
  4. **Act 3 — The Twist / Structural Crisis (`7:30–11:30`)** — reveal the physical failure mechanism with `Sculta` 3D cutaways + highlighted news/report proofs.
  5. **Act 4 — The Comeback / Climax / Breakthrough (`11:30–14:30`)**
  6. **Act 5 — Universal Zoom-Out & Debate Question (`14:30–15:30`)**
- Keep authentic spellings in `text` and put phonetic pronunciations strictly inside `pronunciation_map`.

### Stage 3: Neural Voiceover, Word Timings & Verbatim `.srt`
```powershell
python "<skill_dir>/scripts/gen_vo.py" --project "<project>"
```
- Default free voice: **`en-US-AndrewMultilingualNeural`** (`rate="+4%"`, `pitch="-1Hz"`). Optional thriller preset: `en-US-ChristopherNeural` (`+4%`, `-2Hz`) or investigative preset: `en-US-BrianMultilingualNeural` (`+3%`, `-1Hz`).
- Exports `narration_raw.wav` (`48 kHz`), `timing.json` (word-level timestamps), and `subtitles.srt`. Verify runtime lands in target window (`14:00–16:30`) before generating visuals.

### Stage 4: `Sculta` (`v0.4.7`) Headless 3D Cutaways & Blueprints
- Read [references/sculta-3d-documentary-guide.md](./references/sculta-3d-documentary-guide.md).
- Author declarative `.sculta` recipes (`<project>/sculta/*.sculta`) for every core physical/engineering structure (skyscrapers, foundation piles, borehole casings, dams, turbines, shafts).
- Compile watertight `.glb` + `.svg` blueprints in milliseconds via `%LOCALAPPDATA%\sculta\bin\sculta.exe` (`--strict --scene`) and render `1080p30` animated camera orbits, slice reveals, and glowing callouts via Three.js headless Chrome:
```powershell
node "<skill_dir>/scripts/sculta_render_3d.mjs" --project "<project>" --preview
node "<skill_dir>/scripts/sculta_render_3d.mjs" --project "<project>"
```
- **Mandatory Visual Gate:** Inspect every `--preview` PNG with `read_file` before full `30 fps` rendering.

### Stage 5: Google Flow (`Veo 3.1` + `Nano Banana 3`), Gemini & Google Vids
- Read [references/google-ecosystem-runbook.md](./references/google-ecosystem-runbook.md).
- Launch a `browser` subagent (`Model: "flash"`) to `https://flow.google.com`. If redirected to `accounts.google.com`, pause immediately and ask the user to sign in inside the browser pane, then resume via `send_message`.
- **Credit-Disciplined Generation:**
  - `3` thumbnail base hero artworks + `4–6` custom cutaway/hero plates via **`Image → Nano Banana 3`** (`16:9 · 2k · x1` = **`0 credits`**) or `image-generator`.
  - `12–20` impossible-to-film AI cinema clips (historical reenactments, future completed megastructures, subterranean/extreme reveals) via **`Video → Ingredients → Veo 3.1 - Lite`** (`16:9 · 720p · 8s · x1` = `10 credits`/clip). Stage in `<project>/flow_clips/`.
- Use **Gemini** (research synthesis, alternative hooks, optional expressive studio TTS) and **Google Vids** (optional cloud storyboard review / rough-cut sharing) as documented in the runbook.

### Stage 6: Audited Real `1080p` B-Roll & Motion-Graphics / Map Clips
- Download clean, muted `1080p` real-world B-roll (Pexels, Pixabay, Wikimedia, NASA/USGS, and short audited documentary/news clips) via direct HTTPS streams:
```powershell
python "<skill_dir>/scripts/download_broll.py" --project "<project>" --jobs "<project>/broll_jobs.json"
python "<skill_dir>/scripts/make_contacts.py" --project "<project>"
```
- **Mandatory Visual Gate:** Inspect **every** contact sheet in `<project>/contact_sheets/` with `read_file`. Hard-ban (`BANNED_CLIPS`) any source with watermarks, burned-in captions, logos, or shaky vlogger faces.
- Build & render `<project>/motion_clips.html` (Dark-Emerald Vox/Zem boards, cutout biography cards, persistent scale scoreboards, animated desaturated satellite maps, torn-paper highlighted proof docs, 2.5D Ken Burns Nano Banana plates, and the `2s` channel logo stinger):
```powershell
node "<skill_dir>/scripts/render_motion_clips.mjs" --project "<project>" --preview
node "<skill_dir>/scripts/render_motion_clips.mjs" --project "<project>"
```
- Inspect all `--preview` PNGs with `read_file` to guarantee zero text clipping or overlap before rendering full `30 fps` MP4s.

### Stage 7: ZemTV Cinematic Score, Foley SFX & Broadcast `-13.5 LUFS` Master
```powershell
python "<skill_dir>/scripts/compose_zem_audio.py" --project "<project>"
```
- Generates dynamic 6-mood narrative scoring (*Trailer Tension → Investigative Strings → Engineering Pulse → Dark Crisis → Climax Percussion → Reflective Outro*), injects beat-timed whooshes, sub-hits, mechanical ticks, and paper/highlighter SFX from `sfx_cues.json`, applies O(N) smooth voice ducking, and masters via 2-pass `loudnorm` to **`-13.5 LUFS`**, **`≤ -1.0 dBTP`**, `LRA ~3.5–4.5 LU`.

### Stage 8: Fast-Paced Assembly (`~3.2s` Median Cut), High-CTR Thumbnails & 24-Frame QA
- Build `<project>/edl_audited.json` enforcing **zero timestamp overlaps**, **zero banned clips**, `15–22` cuts in the first `60s`, and `3.0–4.5s` median shot duration (combining all 7 visual layers!).
- Assemble uniform `1080p30` BT.709 chunks, composite subtle year stamps/badges, and lossless stream-copy mux:
```powershell
python "<skill_dir>/scripts/assemble_master.py" --project "<project>" --out "<workspace>/<Title>.mp4"
```
- Render 3 locked A/B/C High-CTR thumbnails (`1280×720`) + `180px` mobile feed consistency matrix ([references/thumbnail-system.md](./references/thumbnail-system.md)):
```powershell
node "<skill_dir>/scripts/render_thumbnails.mjs" --config "<project>/thumbnails_config.json"
```
- Run technical verification & 24-frame full-master audit sheet and inspect with `read_file`:
```powershell
python "<skill_dir>/scripts/verify_master.py" --video "<workspace>/<Title>.mp4" --out "<project>/final_verify_sheet.jpg"
```

---

## Weekly Continuous Learning Loop
When the user runs a scheduled weekly learning session (or triggers `/schedule` / `/learn`), follow [references/weekly-learning-protocol.md](./references/weekly-learning-protocol.md) and execute:
```powershell
python "<skill_dir>/scripts/weekly_channel_audit.py" --out "<skill_dir>/audits/$(Get-Date -Format yyyy-MM-dd)"
```
Log verified improvements in [LEARNING_LOG.md](./LEARNING_LOG.md) and bump [CHANGELOG.md](./CHANGELOG.md) so the GitHub repository compounds in quality every single week.

---

## Reference Library & Executable Scripts
- **Editing, Pacing & Sourcing Bible:** [references/zemtv-editing-bible.md](./references/zemtv-editing-bible.md)
- **Sculta 3D Documentary Guide:** [references/sculta-3d-documentary-guide.md](./references/sculta-3d-documentary-guide.md)
- **Google Flow, Gemini & Google Vids Runbook:** [references/google-ecosystem-runbook.md](./references/google-ecosystem-runbook.md)
- **High-CTR Thumbnail System:** [references/thumbnail-system.md](./references/thumbnail-system.md)
- **Weekly Learning Protocol:** [references/weekly-learning-protocol.md](./references/weekly-learning-protocol.md)
- **Templates & SDK:** [resources/zem_motion_studio.js](./resources/zem_motion_studio.js) | [resources/sculta_stage.html](./resources/sculta_stage.html) | [resources/thumbnail_template.html](./resources/thumbnail_template.html)
- **Production Scripts:** [scripts/gen_vo.py](./scripts/gen_vo.py) | [scripts/sculta_render_3d.mjs](./scripts/sculta_render_3d.mjs) | [scripts/render_motion_clips.mjs](./scripts/render_motion_clips.mjs) | [scripts/download_broll.py](./scripts/download_broll.py) | [scripts/make_contacts.py](./scripts/make_contacts.py) | [scripts/compose_zem_audio.py](./scripts/compose_zem_audio.py) | [scripts/assemble_master.py](./scripts/assemble_master.py) | [scripts/render_thumbnails.mjs](./scripts/render_thumbnails.mjs) | [scripts/verify_master.py](./scripts/verify_master.py) | [scripts/weekly_channel_audit.py](./scripts/weekly_channel_audit.py)
