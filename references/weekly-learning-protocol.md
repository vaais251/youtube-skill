# Weekly Continuous Learning Protocol (`zem-english-doc`)

This skill is a **living production system** designed to get sharper every single week. Whenever a scheduled weekly learning session runs (e.g., via `/schedule` or `/learn`), execute this exact 5-step upgrade loop.

---

## Step 1: Automated Outlier & Trend Harvest (5 min)
Run the bundled channel auditor across `@ZemTV.Official` and top English documentary benchmark peers (`@ferntv`, `@LEMMiNO`, `@RealLifeLore`, `@neoexplains`, `@JohnnyHarris`, `@Veritasium`, `@MagnatesMedia`):
```powershell
python "<skill_dir>/scripts/weekly_channel_audit.py" --out "<skill_dir>/audits/<YYYY-MM-DD>"
```
This script automatically:
- Fetches the latest `15` uploads from each tracked channel via `yt-dlp`.
- Computes each upload's **view velocity & outlier ratio** (views ÷ channel recent median).
- Downloads a fresh **Thumbnail Wall (`weekly_thumbs_wall.jpg`)** of the top 12 breakout uploads across ZemTV & English peers.
- Flags the **#1 newest breakout video** for deep frame-by-frame dissection.

## Step 2: Frame-by-Frame Dissection of 1–2 Weekly Outliers (10 min)
Pick the **newest ZemTV upload** + the **#1 English peer outlier** from the audit report:
1. Extract `scdet` cut cadence (total cuts, first-60s cut interval, median shot length) and `loudnorm` loudness/LRA telemetry.
2. Render dense `1 frame / 1.5s` Cold Open sheets (`0:00–1:30`) and `1 frame / 8s` body sheets, and inspect them with `read_file`.
3. Listen to the first `60s` hook audio via `read_file` to catch new hook phrasings, music stems, or SFX trends.

## Step 3: Tooling & Ecosystem Radar (5 min)
Run targeted `search_web` checks for breakthroughs in our core stack:
- **`wrong-nebula/sculta`** releases & companion zero-GPU engines (**`jolteon`** PBR renderer, **`bonedry`** procedural animation, **`hullyeah`** mesh conditioning).
- **Google Flow (`Veo` / `Nano Banana`)**, **Gemini**, and **Google Vids** new capabilities or model updates.
- **Free/Open Neural TTS** upgrades (new `edge-tts` voices, `Kokoro`, `Chatterbox`, Gemini Studio Audio).

## Step 4: Concrete Skill Upgrade (Not Just Notes!)
Every learning session MUST produce at least **1 concrete, tested improvement** to the skill itself — e.g.:
- Adding a new visual transition, map shader, or torn-paper template to `resources/zem_motion_studio.js`.
- Adding a new parametric 3D template to `references/sculta-3d-documentary-guide.md` or upgrading `resources/sculta_stage.html`.
- Updating pacing/hook/thumbnail rules in `references/zemtv-editing-bible.md` or `references/thumbnail-system.md`.
- Upgrading audio stems/SFX in `scripts/compose_zem_audio.py`.

## Step 5: Versioned Documentation & GitHub Sync
1. Append a dated entry (`Session XXX — YYYY-MM-DD`) to `LEARNING_LOG.md` documenting what was audited, exact telemetry metrics, and what changed.
2. Bump `CHANGELOG.md` (minor bump `1.x.0` for new visual/tool capabilities; patch bump `1.x.y` for pacing/prompt/audio refinements).
3. Sync the global skill folder (`~/.gemini/config/skills/zem-english-doc/`) with the workspace Git repository (`zem-english-doc/`) and commit cleanly so the user can push directly to GitHub (`git push`).
