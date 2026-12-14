---
name: zem-english-doc
description: >-
  End-to-end production and continuous-learning studio for broadcast-grade 16:9 English
  investigative & visual-essay documentaries (14–18 minutes, 24 fps cinema cadence) evolved
  from frame-by-frame & line-by-line forensic dissection of Dec 2026 1M+ documentary breakouts.
  Combines two pacing modes (Contemplative Visual Essay & Kinetic Engineering Anthology),
  warm unhurried neural narration with dramatic micro-pauses, Sculta v0.4.7 + Three.js
  architectural maquette 3D simulations (soft PCF shadows, PMREM studio reflections, rising water,
  layer-by-layer build-ups), real Esri Mercator satellite maps with glowing neon border traces,
  Google Flow (Veo 3.1 & Nano Banana 3) historical human reenactments, sleek Vox/dark-glass
  visual-essay modules (zero PowerPoint bullet slides!), physically-modeled felt-piano film score
  + diegetic foley mastered to -14.0 LUFS, smooth xfade cross-dissolves, viewfinder-framed B-roll,
  3 proven High-CTR thumbnail layouts, and a continuous learning audit loop.
---

# `zem-english-doc` (`v2.0.0`) — Broadcast Visual-Essay & Investigative Documentary Studio

Produce broadcast-grade **`1920×1080` (`24 fps` cinema cadence, BT.709)** faceless English documentaries (`14–16 min`, `~2,100–2,350` words) built on the **"Steal Like an Artist"** evolution from Dec 2026 `1M+` documentary breakouts (`Will the Maldives Disappear Under the Sea?` `953K/24h` & `The World's Craziest Roads and Interchanges, Explained` `1.03M/7d`).

> **Default Channel Brand:** **MERIDIAN** (override per channel in `project.json`).
> **Continuous Learning:** Every reference video supplied by the user is dissected frame-by-frame + script line-by-line, logged in [LEARNING_LOG.md](./LEARNING_LOG.md), and converted into concrete upgraded code & craft rules.

---

## Core Philosophy (`v2.0.0` — Non-Negotiable Quality Gates)
1. **ZERO PowerPoint Bullet Slides:** Never put bullet lists or walls of text on screen. Explain every mechanism with **live animated 3D dioramas, kitchen-table physics models, projection fan charts, icon frequency grids, process flow diagrams, split-screen comparisons, or sketch-paper drawings**.
2. **One Unified 3D Hero Diorama (Reuse & Evolve):** Instead of disconnected blocky shapes, build **one cohesive architectural maquette or diorama** (`architectural_maquette` / `ocean_diorama` / `dark_lab`) with real soft shadows and PMREM reflections — and evolve it live across the story (rising water, layer-by-layer build-up, cutaway slicing, erosion, glowing failure zones).
3. **Real Satellite Earth Maps (Zero Flat Polygons):** Always fetch real Mercator-projected satellite tiles via `scripts/fetch_satellite_map.py`, then trace pixel-accurate glowing neon borders, crimson hatched danger zones, curved arcs, and animated clocks.
4. **Human Cinema in Google Flow (`Veo 3.1`):** Use AI cinema not just for generic skyline flybys, but for **human storytelling & historical reenactments** (engineers over blueprints, courtroom gavel drama, 1960s newsroom headlines, archival expeditions).
5. **Warm Acoustic Film Score + Breathing Room:** Narrate with calm authority (`+1%`, `-1Hz` + inline `[PAUSE:0.75]` suspense beats) over physically-modeled **felt-hammer piano + warm chamber strings + diegetic foley + silence-before-impact drops** (`-14.0 LUFS`).
6. **Cinema `24 fps` + Smooth Cross-Dissolves + Viewfinder Unification:** Blend hard cuts with silky `0.42s` cross-dissolves, wrap mismatched archival/news clips inside the **viewfinder frame**, and enforce **zero blank-image renders & B-roll visual diversity**.

---

## Core 8-Stage Production Pipeline

### Stage 1: Format Mode Selection & Primary-Source Fact Lock
- Read [references/zemtv-editing-bible.md](./references/zemtv-editing-bible.md).
- Choose **Mode A — Deep Mystery / Science Visual Essay** (`~85s` cinematic cold open, smooth dissolves, recurring 3D hero diorama, `contemplative_piano` score) OR **Mode B — Multi-Marvel Engineering Anthology** (`~28s` rapid-fire trailer montage cold open, `22+` cuts in first 60s, 6–7 two-minute case studies, `wonder_engineering` score).
- Verify every date, dimension, cost, and human anecdote via `search_web`. Find at least **1 unforgettable human/pop-culture story twist** (e.g., an underwater cabinet meeting, a federal judge's stay order, a viral nickname).

### Stage 2: Logical-Chain Script (`script.json`)
- Every act links via **"But → Therefore → Paradox → Nuance"** (never flat trivia lists!).
- Include:
  1. **Counter-Intuitive Paradox Hook** in the Cold Open (paid off dramatically in Act 3/4!).
  2. **2+ Everyday Physical / Kitchen-Table Analogies** (human arm's length, floating ice cube in a glass, cold vs warm beaker, stacked buildings).
  3. **Honest Limits of Every Solution** (never naive hype — always show the trade-off!).
  4. Inline **`[PAUSE:0.75]`** markers right before major reveals/country names/twists.
  5. Authentic spellings in `text`, phonetic guides strictly inside `pronunciation_map` (zero hyphens inside respellings).

### Stage 3: Expressive Neural Voiceover, Word Timings & Verbatim `.srt`
```powershell
python "<skill_dir>/scripts/gen_vo.py" --project "<project>"
```
- Default: `en-US-AndrewMultilingualNeural` (`rate="+1%"`, `pitch="-1Hz"`, `fps=24`), with optional per-segment `rate`/`pitch` overrides.
- Exports `narration_raw.wav` (`48 kHz`), `timing.json`, and verbatim `subtitles.srt`.

### Stage 4: `Sculta` (`v0.4.7`) + Three.js Architectural Maquette 3D (`1080p24`)
- Read [references/sculta-3d-documentary-guide.md](./references/sculta-3d-documentary-guide.md).
- Author clean multi-part `.sculta` recipes (`<project>/sculta/*.sculta`), compile watertight `.glb` + `.svg` blueprints via `sculta.exe --strict --scene`, and animate with soft PCF shadows, PMREM reflections, rising water, `layer_build`, `clip_reveal`, and 3D-world-projected frosted-glass callouts:
```powershell
node "<skill_dir>/scripts/sculta_render_3d.mjs" --project "<project>" --preview
node "<skill_dir>/scripts/sculta_render_3d.mjs" --project "<project>" --fps 24
```
- **Mandatory Visual Gate:** Inspect every `--preview` PNG with `read_file` before full rendering.

### Stage 5: Google Flow (`Veo 3.1` + `Nano Banana 3`), Gemini & Google Vids
- Read [references/google-ecosystem-runbook.md](./references/google-ecosystem-runbook.md).
- Launch a `browser` subagent (`Model: "flash"`) to `https://flow.google.com` (pause for user sign-in if redirected to `accounts.google.com`).
- Generate `3` text-free `2K` thumbnail artworks (`Nano Banana 3`, `0 credits`) + `4–6` hyper-detailed cutaway plates (`0 credits`) + `12–18` `Veo 3.1 - Lite` (`10 credits`/clip) **human storytelling reenactments & impossible-to-film cinema clips**.

### Stage 6: Real Satellite Maps, Audited `1080p` B-Roll & Visual-Essay Motion Graphics
- Fetch real high-res Mercator satellite basemaps (never flat polygons!):
```powershell
python "<skill_dir>/scripts/fetch_satellite_map.py" --out "<project>/maps/region.png" --lat <LAT> --lon <LON> --zoom <Z> --style dark_satellite
```
- Acquire clean muted `1080p` real B-roll & visually audit every contact sheet (`read_file`):
```powershell
python "<skill_dir>/scripts/download_broll.py" --project "<project>" --jobs "<project>/broll_jobs.json"
python "<skill_dir>/scripts/make_contacts.py" --project "<project>"
```
- Build `<project>/motion_clips.html` using v2.0 `zem_motion_studio.js` (`drawRealSatelliteMap`, `drawViewfinderFrame`, `drawProjectionChart`, `drawIconMatrix`, `drawProcessFlow`, `drawPillarCards`, `drawChallengeGrid`, `drawSplitComparison`, `drawQuadCityGrid`, `drawSketchPaperSurface`, `drawProofDocument`, `drawBrandStinger`) and render with the mandatory **Asset Integrity Gate**:
```powershell
node "<skill_dir>/scripts/render_motion_clips.mjs" --project "<project>" --preview
node "<skill_dir>/scripts/render_motion_clips.mjs" --project "<project>" --fps 24
```
- Inspect EVERY preview PNG with `read_file`. Zero blank plates, zero bullet slides, zero clipping.

### Stage 7: Felt-Piano Film Score, Diegetic Foley & Broadcast `-14.0 LUFS` Master
```powershell
python "<skill_dir>/scripts/compose_zem_audio.py" --project "<project>" --lufs -14.0
```
- Synthesizes warm felt-hammer piano + legato chamber strings + stereo hall reverb across 8 moods, injects 12 foley/ambient SFX + `silence_drop` cues from `sfx_cues.json`, applies O(N) voice ducking, and masters via 2-pass `loudnorm` to **`-14.0 LUFS`**, **`≤ -1.0 dBTP`**.

### Stage 8: Smooth-Transition `1080p24` Assembly, 3-Layout High-CTR Thumbnails & 24-Frame QA
- Build `<project>/edl_audited.json` using `"trans": "dissolve" | "dip_black" | "cut"`, `"frame": "viewfinder"` for archival/mixed clips, and sleek `"caption": "TITLE|subtitle"` glass pills.
- Run EDL overlap + visual diversity audit and render final master:
```powershell
python "<skill_dir>/scripts/assemble_master.py" --project "<project>" --out "<workspace>/<Title>.mp4" --fps 24
```
- Render 3 High-CTR A/B/C thumbnails (`banner_top`, `grunge_left`, `left` layouts) + `180px` mobile matrix ([references/thumbnail-system.md](./references/thumbnail-system.md)):
```powershell
node "<skill_dir>/scripts/render_thumbnails.mjs" --config "<project>/thumbnails_config.json"
```
- Verify streams + inspect 24-frame full-master audit sheet with `read_file`:
```powershell
python "<skill_dir>/scripts/verify_master.py" --video "<workspace>/<Title>.mp4" --out "<project>/final_verify_sheet.jpg"
```

---

## Reference Library & Executable Scripts
- **Editing, Scripting & Visual-Essay Bible (`v2.0`):** [references/zemtv-editing-bible.md](./references/zemtv-editing-bible.md)
- **Sculta Architectural Maquette 3D Guide (`v2.0`):** [references/sculta-3d-documentary-guide.md](./references/sculta-3d-documentary-guide.md)
- **Google Flow, Gemini & Google Vids Runbook:** [references/google-ecosystem-runbook.md](./references/google-ecosystem-runbook.md)
- **High-CTR Thumbnail System (`v2.0`):** [references/thumbnail-system.md](./references/thumbnail-system.md)
- **Weekly Learning Protocol & Log:** [references/weekly-learning-protocol.md](./references/weekly-learning-protocol.md) | [LEARNING_LOG.md](./LEARNING_LOG.md)
- **Templates & SDK (`v2.0`):** [resources/zem_motion_studio.js](./resources/zem_motion_studio.js) | [resources/sculta_stage.html](./resources/sculta_stage.html) | [resources/thumbnail_template.html](./resources/thumbnail_template.html)
- **Production Scripts (`v2.0`):** [scripts/fetch_satellite_map.py](./scripts/fetch_satellite_map.py) | [scripts/gen_vo.py](./scripts/gen_vo.py) | [scripts/sculta_render_3d.mjs](./scripts/sculta_render_3d.mjs) | [scripts/render_motion_clips.mjs](./scripts/render_motion_clips.mjs) | [scripts/download_broll.py](./scripts/download_broll.py) | [scripts/make_contacts.py](./scripts/make_contacts.py) | [scripts/compose_zem_audio.py](./scripts/compose_zem_audio.py) | [scripts/assemble_master.py](./scripts/assemble_master.py) | [scripts/render_thumbnails.mjs](./scripts/render_thumbnails.mjs) | [scripts/verify_master.py](./scripts/verify_master.py) | [scripts/weekly_channel_audit.py](./scripts/weekly_channel_audit.py)
