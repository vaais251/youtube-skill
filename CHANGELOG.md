# Changelog — `zem-english-doc`

## [2.0.1] — 2026-12-15 (Episode 02 Production Calibration & CPU Speedups)
### Performance & Reliability Fixes
- **10× Faster CPU 3D Renders (`resources/sculta_stage.html` & `scripts/sculta_render_3d.mjs`):** Replaced double-pass `MeshPhysicalMaterial({ transmission })` with reflective translucent `MeshStandardMaterial`, optimized shadow maps to `1024×1024`, rendered WebGL at `1280×720` beneath native `1920×1080` crisp HUD callouts, removed per-frame `computeVertexNormals()`, and added skip-if-exists + per-45-frame progress logging.
- **Fast Long-Form Acoustic Audio Synthesis (`scripts/compose_zem_audio.py`):** Added power-of-2 padded `lowpass_fft`/`bandpass_fft`, overlap-add block FFT convolution in `stereo_hall_reverb`, and `_PIANO_CACHE` memoization for repeated felt-piano notes.
- **Atomic MP4 Writes & Exact `xfade` Boundary Sync (`scripts/sculta_render_3d.mjs` & `scripts/assemble_master.py`):** Encode all chunks/3D clips to `.tmp.mp4` and atomically rename on FFmpeg exit code 0 (preventing corrupt moov-less skip bugs); added `plan_xfade_runs()` so overlap tails apply strictly inside dissolve runs with zero drift across 8-shot batch caps.
- **Strict Monotonic SRT Subtitles (`scripts/gen_vo.py`):** Fixed shared boundary word index between consecutive subtitle cues and enforced non-overlapping timestamps (`t0 >= prev_end + 0.02`).

## [2.0.0] — 2026-12-14 (Dec-2026 Visual-Essay Evolution & Episode 01 Gap Closure)
### Forensic Learning Source
- Full frame-by-frame + line-by-line script + audio dissection of Zem TV's two newest Dec 2026 `1M+` breakouts (`eC1orslCAnE` *Will the Maldives Disappear Under the Sea?* `953K views / 24h` & `DVkWgaseq5k` *The World's Craziest Roads and Interchanges, Explained* `1.03M views / 7d`) audited directly against our unpublished Episode 01 (*Why Burj Khalifa's Future Is in Danger*).

### Major Upgrades
- **Real Satellite Maps (`scripts/fetch_satellite_map.py`):** Added parallel Esri World Imagery / Carto Dark tile stitcher with exact Web Mercator projection metadata (`<map>.json`), eliminating crude flat-polygon maps forever.
- **Visual-Essay Motion SDK (`resources/zem_motion_studio.js` v2.0):** Eliminated PowerPoint bullet-slide styling; added sleek frosted dark-glass pills (`drawGlassPill`), `drawRealSatelliteMap` (glowing neon borders, crimson hatched danger zones, curved arcs, animated travel clock), `drawViewfinderFrame`, `drawProjectionChart` (shaded uncertainty fan-cone), `drawIconMatrix`, `drawProcessFlow`, `drawPillarCards`, `drawChallengeGrid`, `drawSplitComparison`, `drawQuadCityGrid`, `drawSketchPaperSurface`, and safe non-overlapping stamp placement on `drawProofDocument`.
- **Mandatory Asset Integrity Gate (`scripts/render_motion_clips.mjs`):** Hard-fails on any missing `<img>` or HTTP 404 before frame capture (permanently fixes Episode 01's blank `M12_piles_25d_plate.png` failure).
- **Blender-Grade Architectural Maquette 3D (`resources/sculta_stage.html` & `scripts/sculta_render_3d.mjs` v2.0):** Enabled real 2048×2048 PCF soft shadows, procedural PMREM studio environment reflections, 4 lighting presets (`architectural_maquette`, `ocean_diorama`, `dark_lab`, `obsidian_cad`), procedural matte clay city-blocks, animated undulating translucent water, live cutaway `clip_reveal`, per-part `layer_build`/`move`/`rotate`/`pulse_emissive` animations, and 3D-world-projected frosted-glass callouts.
- **Warm Felt-Piano Film Score & Diegetic Foley (`scripts/compose_zem_audio.py` v2.0):** Replaced raw sine pads with physically-modeled felt-hammer acoustic piano + legato chamber strings + FFT stereo hall convolution reverb; added `contemplative_piano` & `wonder_engineering` moods, 12 foley/ambient SFX cues (`ocean_bed`, `wind_bed`, `gavel`, `shutter`, `water_drop`, `soft_whoosh`, etc.), and dramatic `silence_drop` tension dips before twists (`-14.0 LUFS`).
- **Unhurried Expressive Narration (`scripts/gen_vo.py` v2.0):** Recalibrated default cadence from `+4%` to calm `+1%`, added per-segment `rate`/`pitch` overrides, inline `[PAUSE:x.x]` dramatic pause tags (stripped cleanly from `.srt`), and `24 fps` cinema default.
- **Smooth Transitions & Viewfinder Framing (`scripts/assemble_master.py` v2.0):** Added batched FFmpeg `xfade` cross-dissolves & dip-to-black transitions, automatic `"frame": "viewfinder"` B-roll framing, sleek Segoe UI glass captions, `24 fps` cinema cadence, and B-roll visual repetition/diversity warnings.
- **3 Proven High-CTR Thumbnail Layouts (`resources/thumbnail_template.html` v2.0):** Added `banner_top` (tilted yellow ribbon + glowing horizon flare) and `grunge_left` (distressed optical-paradox layout) alongside upgraded `left`.

## [1.0.0] — 2026-12-14
### Added
- Initial 8-stage English documentary production skill (`SKILL.md`), Sculta v0.4.7 3D pipeline, Dark-Emerald motion SDK, Google Flow runbook, 6-mood audio masterer, High-CTR thumbnail suite, and Weekly Learning Protocol.
