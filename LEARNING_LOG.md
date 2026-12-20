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

---

## Session 001b — 2026-12-14 (Episode 01 Live Production Calibration)

### Live Field Lessons Caught During Episode 01 (*Why Burj Khalifa's Future Is in Danger*)
1. **`edge-tts` Pronunciation Hygiene:** Avoid hyphenated syllables inside `pronunciation_map` (e.g., use `"Burge Kaleefa"` instead of `"Burge Kah-lee-fah"`) so neural prosody flows seamlessly without micro-pauses.
2. **`Sculta-Pipe` List Comprehensions:** Multi-axis grids must use a single `for i in range(n)` loop with `i % cols` and `floor(i / cols)` (nested `for ... for ...` is unsupported); prefer sliced `torus(...)` over tight-radius `arc_tube(...)` for clean miter-free airflow ribbons.
3. **Offline Three.js Vendor Lock:** Bundled `three.module.min.js` + `GLTFLoader.js` + `BufferGeometryUtils.js` (`v0.169.0`) inside `resources/vendor/` so headless Chrome 3D renders run 100% offline with zero CDN stalls.
4. **Dynamic Badge Sizing:** Biography/dossier card badges must always compute width dynamically from `ctx.measureText(...) + padding` so longer labels never clip past the yellow pill.
5. **Google Flow Credit Discipline:** Produced a full `14:59` hybrid documentary with `4` `2K` `Nano Banana 3` artworks (`0` credits) + `12` `Veo 3.1 - Lite` (`720p · 8s · x1`) AI cinema clips for just **`120` credits total** (preserving `~760/880` credits).

---

## Session 002 — 2026-12-14 (Dec 2026 Reference Audit: *Maldives* & *Craziest Roads* → `v2.0.0` Overhaul)

### Sources Audited (Frame-by-Frame Contact Sheets + Full Audio + `scdet` + `loudnorm`)
1. **Ref 1 — `eC1orslCAnE` (*Will the Maldives Disappear Under the Sea?* — Zem TV, Dec 13, 2026):**
   - **Performance:** `953,256` views in ~24 hours (`14,696` likes), `15:01` (`901s`), `23.98 fps`.
   - **Telemetry:** `39` hard cuts (heavy smooth cross-dissolves + continuous animated 3D simulations), `-14.98 LUFS` (`+1.33 dBTP`, `LRA 2.90 LU`).
   - **Breakthrough DNA:** ONE unified low-poly 3D coral-island diorama reused across **11 distinct physical simulations** (rising sea, volcanic atoll growth, freshwater lens intrusion, wave attenuation, shifting sandbar eroding houses, Hulhumalé +2m reclamation, seawall corrosion, floating city, twilight mood); kitchen-table 3D glass beaker experiments (thermal expansion molecules + Archimedes floating vs land-ice melt); World Bank uncertainty fan-cone chart; `ONE BOX = ONE YEAR` icon frequency grid; Reverse Osmosis flow schematic; 3-card & 4-card vertical photo pillars; 2×2 dimmed-to-lit quad city reveal; viewfinder-framed archival footage; intimate felt-piano + strings score with deliberate suspense pauses; `banner_top` tilted yellow-ribbon thumbnail with horizon flare.
2. **Ref 2 — `DVkWgaseq5k` (*The World's Craziest Roads and Interchanges, Explained* — Zem TV, Dec 7, 2026):**
   - **Performance:** `1,032,193` views in 7 days (`19,166` likes), `15:36` (`936s`), `23.98 fps`.
   - **Telemetry:** `176` cuts, **`22` cuts in first `60s` (`2.73s/cut`)**, `4.09s` median shot, `28.5s` trailer montage cold open → stinger, `-12.54 LUFS` (`+1.57 dBTP`, `LRA 2.80 LU`).
   - **Breakthrough DNA:** 7 two-minute engineering mini-documentaries (Gibraltar Runway Crossing, Passage du Gois France, Eysturoy Jellyfish Subsea Roundabout, Laguna Garzón Ring Bridge, Birmingham & Atlanta Spaghetti Junctions, Judge Harry Pregerson 5-Level Interchange, Shanghai Nanpu Spiral Bridge); real dark satellite maps with glowing neon borders, crimson hatched terrain, and animated travel clocks; tactile off-white sketch-paper tide/sediment drawings; daylight architectural-maquette 3D layer-by-layer build-ups (`559 CONCRETE PILLARS`, `13 STOREYS`, straight-ramp-to-spiral morph); AI historical & human storytelling reenactments (engineers over blueprints, 1960s newspaper, 1970s courtroom gavel stay-order, OutKast studio, 800 AD horses); diegetic foley SFX; `grunge_left` optical-paradox thumbnail.

### Brutal Honest Audit of Episode 01 (*Why Burj Khalifa's Future Is in Danger*)
Caught **7 concrete gaps** explaining why Episode 01 wasn't ready for upload yet:
1. **PowerPoint Bullet Slides:** `M04_bio_alwaleed.png` & `M08_freeze_timeline.png` rendered flat bullet lists + clip-art polygons on an empty green grid.
2. **Blank Image Bug:** `M12_piles_25d_plate.png` silently rendered a blank dark background with a red arrow pointing at nothing because no asset-load gate caught the missing image.
3. **Crude Flat-Polygon Maps:** `M01_arabia_map.png` used a 12-vertex gray polygon instead of real satellite earth imagery.
4. **Unshadowed Blocky 3D:** `sculta_stage.html v1.0` lacked shadow maps, environment reflections, ground context, and mechanism animations — making 3D towers look like static low-poly blocks.
5. **100% Harsh Hard Cuts & B-Roll Repetition:** `assemble_master.py v1.0` had zero cross-dissolves, no viewfinder framing for mixed clips, and visually repeated the same Dubai road / Jeddah drone shots.
6. **Synthetic Buzzing Audio & Rushed Voice:** `compose_zem_audio.py v1.0` used raw sine pads/plucks with zero hall reverb or ambient beds; `gen_vo.py` ran at `+4%` with tiny `0.15s` pauses.
7. **Single Heavy Typography Style:** Overused loud `Impact` all-caps blocks inside the video instead of sleek modern frosted-glass sans-serif HUD pills.

### Concrete Code & Craft Upgrades Shipped in `v2.0.0`
- Added `scripts/fetch_satellite_map.py` (real Esri World Imagery / Carto Dark tile stitcher + Mercator JSON projector).
- Rebuilt `resources/zem_motion_studio.js` (v2.0) with 10 modern visual-essay modules + sleek frosted-glass pills + mandatory image preloader check.
- Added Asset Integrity Gate to `scripts/render_motion_clips.mjs` (hard-fails on any missing image/404).
- Upgraded `resources/sculta_stage.html` & `scripts/sculta_render_3d.mjs` to architectural-maquette cinema: 2048×2048 PCF soft shadows, procedural PMREM studio reflections, 4 studio presets, procedural clay city blocks, animated translucent water, `clip_reveal`, per-part `layer_build`/`move`/`rotate`/`pulse_emissive`, and 3D-world-projected minimalist callouts.
- Rebuilt `scripts/compose_zem_audio.py` with physically-modeled felt-hammer acoustic piano, warm chamber strings, FFT stereo hall convolution reverb, 8 moods, 12 foley/ambient SFX, and dramatic `silence_drop` dips.
- Upgraded `scripts/gen_vo.py` (`+1%` calm default, per-segment rate/pitch, inline `[PAUSE:x.x]` dramatic pause support, `24 fps`).
- Upgraded `scripts/assemble_master.py` (batched `xfade` cross-dissolves/dip-to-black, `"frame": "viewfinder"`, sleek Segoe UI glass captions, `24 fps`, visual diversity audit).
- Added `banner_top` & `grunge_left` High-CTR layouts to `resources/thumbnail_template.html`.
- Archived complete frame-by-frame & line-by-line dissection in `audits/2026-12-14_ref_audit_maldives_and_roads/FORENSIC_ANALYSIS.md`.

### Next Self-Learning Experiment Queue
- [ ] Test **Kokoro-82M** (Apache 2.0 local neural TTS) and **Gemini Studio Audio** against `en-US-AndrewMultilingualNeural` (`+1%`) for emotional range on dramatic Cold Opens.
- [ ] Evaluate **BBC Symphony Orchestra Discover / Pianobook `.sf2`** sampled piano/strings rendering via FluidSynth/Python as an optional acoustic score upgrade alongside our built-in physical-model piano.
- [ ] Add automated GeoJSON country-border fetcher (`Natural Earth 50m`) into `fetch_satellite_map.py` so country neon outlines generate automatically from a country name (`--country Spain`).

---

## Session 002b — 2026-12-15 (Episode 02 Live Production Calibration → `v2.0.1`)

### Live Field Lessons Caught During Episode 02 (*Why Jakarta Is Sinking Faster Than Any City on Earth*)
1. **CPU SwiftShader Three.js Bottleneck (`transmission` & `2048px` Shadows):** `MeshPhysicalMaterial({ transmission: 0.45 })` triggers an expensive second full-scene transmission render pass per frame in software WebGL (causing `>6 min/clip` stalls on Intel UHD 620). Replacing it with reflective translucent `MeshStandardMaterial`, dropping shadow maps from `2048` to `1024`, rendering the WebGL canvas at `1280×720` under native `1920×1080` crisp HUD text/callouts, and skipping per-frame `computeVertexNormals()` gave a **10× render speedup** with visually identical maquette quality.
2. **Audio DSP Scaling (`compose_zem_audio.py`):** On 10–15 minute tracks (`28M+` samples at `48 kHz`), unpadded prime-length FFTs in `lowpass_fft`/`bandpass_fft`, monolithic 8.4M-point convolution in `stereo_hall_reverb`, and uncached repeated piano-note synthesis caused multi-minute stalls. Switching to power-of-2 padded FFTs, overlap-add block convolution (`block=131072`), and `_PIANO_CACHE` cut full-documentary score synthesis down to under a minute while preserving lush `-14.00 LUFS` felt-piano & chamber-string sound.
3. **Resumable 3D Batch Rendering (`sculta_render_3d.mjs`):** Added automatic skip-if-exists check for valid `.mp4` outputs and per-45-frame progress heartbeats so multi-clip Sculta 3D renders never lose completed work or look stalled.
4. **Strict Non-Overlapping SRT Cues & Pronunciation Hygiene (`gen_vo.py`):** Fixed an off-by-one boundary index where consecutive SRT cues could share the same word index (`f1` of chunk `k` == `f0` of chunk `k+1`); enforced strictly monotonic `t0 >= prev_end + 0.02`. Also confirmed by ear that `en-US-AndrewMultilingualNeural` already pronounces major world cities (`Jakarta`, `Tokyo`, `Dubai`) natively — never add unnecessary phonetic overrides (`"Jakarta": "Juhkarta"` → *"Joo-karta"*) for well-known places; reserve `pronunciation_map` for uncommon regional names (`Ciliwung`, `Muara Baru`, `Wal Adhuna`, `Pantura`, `Prabowo Subianto`).
5. **Atomic `.tmp.mp4` Writes & Exact `xfade` Run-Boundary Tails (`sculta_render_3d.mjs` & `assemble_master.py`):** Always encode MP4s to `.tmp.mp4` and atomically `rename`/`os.replace` ONLY after exit code 0 so an interrupted job never leaves a moov-less `.mp4` that tricks skip-if-exists checks. Partition `xfade` batches up-front via `plan_xfade_runs(edl)` so overlap tails are added ONLY inside a run (zero A/V drift across 8-shot batch boundaries).
6. **B-Roll Intro-Title Trap & Credit Discipline:** Mandatory preview `read_file` inspection caught a stray `"JAKARTA INDONESIA"` source intro title at `t=5s` of an otherwise clean documentary clip — banned `0–20s` of that pool and swapped the split card to a spotless `Nano Banana 3` plate. Completed full 10-minute Episode 02 using just **`90` Google Flow credits** (`4` × 0-credit `2K` `Nano Banana 3` plates + `9` × `Veo 3.1 - Lite` clips), preserving **`720` credits**.

---

## Session 003 — 2026-12-20 (Six-Channel AI/Tech Master Audit & Zero-Toy-Block 3D Overhaul → `v3.0.0`)

### Sources Audited (`56.3M+` Combined Views — Frame-by-Frame Contact Sheets + First-60s Pacing Telemetry)
1. **ColdFusion** — `nVtb2vNUOdU` (*The Meteoric Rise of Nvidia [Fastest Growing Stock]*, `962K` views, `31:49`, `13` ch, `3` cuts/60s): Slow-burn tech-history pacing, dark-void exploded silicon hardware over reflective particle lattices (`00:21`, `00:45`), bold clean stat overlays over macro PCB footage (`00:09`), warm analog ambient synth score.
2. **LEMMiNO** — `I2O7blSSzpI` (*Cicada 3301: An Internet Mystery*, `43.7M` views, `17:53`, `4` ch, `0` hard cuts/60s): Pitch-black `#050608` void, 3D-tilted white-bordered archival cards & terminal windows (`00:09–00:63`), crimson underline sweeps (`00:21`), Gaussian bokeh background blur with crisp pull-out line (`00:51`), wide-tracked minimalist chapter titles, and cutting music to near-silence (`1.2–2.0s`) right before reveals.
3. **Vox** — `SVcsDDABEkM` (*AI art, explained*, `2.64M` views, `13:32`, `24 fps`, `15` cuts/60s): Progressive concept/data build-ups on muted matte charcoal canvases (`00:15–00:51`) and tilted shallow-DOF macro camera zooms onto real research papers with translucent yellow highlighter sweeps (`00:27`, `00:33`).
4. **Johnny Harris** — `k_zz3239DA0` (*USA vs China: The Microchip War*, `5.17M` views, `31:45`, `24 fps`, `15` ch, `44` cuts/60s): Tactile floating cutouts with realistic drop shadows, organic film grain, glowing high-contrast dark geopolitical maps, glowing halation typography over silhouetted silicon chips (`00:27`, `00:33`), and beat-locked visual pops.
5. **MagnatesMedia** — `dsDcQmJHwQc` (*The INSANE Truth About OpenAI*, `1.29M` views, `39:38`, `12` ch, `14` cuts/60s): High-stakes 30-second opening hooks, true multi-plane 2.5D photo parallax (`00:21`, `00:33`, `00:39`), 3D-tilted dark ChatGPT UI drifting through embers (`00:51`), and clean glowing dark chapter cards (`00:57`).
6. **Welch Labs** — `UZDiGooFs54` (*The moment we stopped understanding AI [AlexNet]*, `2.57M` views, `17:38`, `10` ch, `10` cuts/60s): **3D breakthrough (`00:21`):** Luminous translucent wireframe neural-tensor volumes suspended on pure pitch black with glowing cyan internal activation clouds; plus intuitive step-by-step `[Attention → MLP]` & token-embedding animations (`00:39–00:69`).

### User Feedback & Brutal Diagnosis of Episode 02's Childish 3D
- **User Critique:** Episode 02's 3D scenes (`final_verify_sheet.jpg` @ `03:27`, `06:28`, `08:37`) looked *"like child stuff"* next to the photorealistic Google Flow cinema and 1080p B-roll.
- **Root Cause:** Modeling skyscrapers and houses out of single smooth untextured cyan/orange `box(...)` primitives under bright pastel daylight creates an unmistakable wooden-toy-block / Minecraft look.
- **Permanent Fix (`v3.0.0`):** Banned primitive box-city dioramas forever. Reserved `Sculta` + Three.js strictly for precision hardware, silicon packages, server blades, and Welch Labs wireframe neural tensors rendered in 4 new dark cinema presets (`dark_silicon`, `welch_tensor`, `coldfusion_exploded`, `lemmino_void`) with auto-synthesized procedural Canvas PBR roughness/bump maps, reflective floor particle lattices, internal activation point clouds, volumetric backlight glow, and 35mm organic film grain.

### Concrete Code & Craft Upgrades Shipped in `v3.0.0`
- Overhauled `resources/sculta_stage.html` & `references/sculta-3d-documentary-guide.md` (`v3.0`) to Dark-Tech PBR & Welch Tensor 3D cinema.
- Upgraded `resources/zem_motion_studio.js` (`v3.0`) with `drawFilmGrain`, `drawColdFusionTimeline`, `drawLemminoChapterCard`, `drawLemminoArchivalDrift`, `drawVoxPaperZoom`, `drawVoxProgressiveChart`, `drawJohnnyHarrisCutoutStage`, `drawMagnatesParallax25D`, `drawWelchLabsExplainer` (`gpu_parallel`, `self_attention`, `jagged_frontier`), and `drawNullPointStinger`.
- Upgraded `scripts/compose_zem_audio.py` (`v3.0`) with `coldfusion_synth` (warm analog detuned ambient synth pad) + `lemmino_minimal` moods, `94%`-depth LEMMiNO `silence_drop` reveals, and `terminal_blip`, `beat_pop`, `data_sweep`, `glitch_cut` SFX.
- Added `tech_noir` layout to `resources/thumbnail_template.html` & `references/thumbnail-system.md` (`v3.0`).
- Added **Mode C — Dark-Tech AI & Systems Documentary** blending rules to `SKILL.md` & `references/zemtv-editing-bible.md`, and archived the full audit in `audits/2026-12-20_ref6_ai_tech_doc_blueprint/FORENSIC_ANALYSIS.md`.




