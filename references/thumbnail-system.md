# Locked Zem-English `v2.0` High-CTR Thumbnail System (`1280×720`)

Upgraded from Session 001 (24-thumb grid) + **Session 002 (Dec 2026 1M+ breakouts: `eC1orslCAnE` *Maldives* `953K/24h` & `DVkWgaseq5k` *Craziest Roads* `1.03M/7d`)**.

---

## 1. Three Proven High-CTR Layouts (Pick Best Fit for A/B/C Testing!)

### Layout 1 — `banner_top` (Ref 1 *Maldives* `953K in 24h` — Best for Epic Places / Catastrophe / Big Question)
- **Visual Plate:** Symmetrical, hyper-dramatic centered focal landmark (e.g., densely packed island surrounded by stormy sea, solitary megastructure piercing storm clouds) occupying the lower `58%` with moody sky above.
- **Typography:** Massive glossy gradient **PURE WHITE** centered subject word (`166px`, e.g., `MALDIVES`) + slightly tilted (`-1.6°`) solid **`#FFD400` YELLOW RIBBON** (`92px` bold black italic, e.g., `WILL IT SINK?`) + warm golden horizon sun flare glowing right underneath the ribbon!
- **Config example:** `"align": "banner_top"`, `"lines": [{"text": "MALDIVES", "color": "white"}, {"text": "WILL IT SINK?", "ribbon": "yellow"}]`

### Layout 2 — `grunge_left` (Ref 2 *Craziest Roads* `1.03M` — Best for Optical Paradoxes & Impossible Engineering)
- **Visual Plate:** ONE surreal, scroll-stopping optical paradox on the right `55%` (e.g., car driving onto a paved road disappearing straight under ocean waves; airplane crossing a busy highway) — **NO red arrow needed when the image itself is the visual hook!**
- **Typography:** Giant weathered 3-line stacked left-third display headline (`128px`) alternating crisp metallic White + glowing Amber-Gold middle punchline (`THIS ROAD` / `VANISHES` / `TWICE A DAY?`) with subtle film grain texture.
- **Config example:** `"align": "grunge_left"`, `"lines": [{"text": "THIS ROAD", "color": "white"}, {"text": "VANISHES", "color": "yellow"}, {"text": "TWICE A DAY?", "color": "white"}]`

### Layout 3 — `left` + Signature Curved Red Arrow (Classic Engineering Mystery / Hidden Anomaly)
- **Visual Plate:** Right `58%` shows a dramatic comparison or underground cutaway where the viewer's eye needs guidance to ONE specific detail.
- **Typography:** Left-third stacked condensed (`White` + `#FFD400` Yellow + optional `#E51A1A` Crimson badge) + crisp white-outlined curved red arrow aimed straight at the impossible anomaly.

### Layout 4 — `tech_noir` (`v3.0` — ColdFusion / Welch Labs / NULL POINT AI & Tech Documentaries!)
- **Visual Plate:** High-contrast dark obsidian focal image on the right `55%` (e.g., glowing macro silicon chip, luminous wireframe neural brain, dark monolithic server hall, or dramatic human-vs-machine visual contrast) with subtle cyan/amber rim light.
- **Typography:** Ultra-crisp heavy sans-serif (`Segoe UI Black / Arial Black`, zero clunky black outline stroke — clean deep drop shadow) alternating pure **White** + electric **Cyan (`#38BDF8`)** or **Amber-Gold (`#FFD400`)** punchline (`70 YEARS` / `TO DETONATE` or `THE SUDDEN` / `RISE OF AI`).
- **Config example:** `"align": "tech_noir"`, `"lines": [{"text": "70 YEARS", "color": "white"}, {"text": "IN THE DARK", "color": "cyan"}]`

---

## 2. Universal Non-Negotiable Laws
1. **Curiosity-Gap Text ≠ Video Title** (`2–5 words MAX` in thumbnail; title supplies full intrigue).
2. **Zero Clutter / Zero Collages:** Exactly **ONE** jaw-dropping focal visual per thumbnail.
3. **Zero Presenter Face** unless the video is explicitly about a famous public/historical figure.
4. **Always A/B/C Test Across Different Layouts:** Render Variant A (`banner_top`), Variant B (`grunge_left`), and Variant C (`left` + arrow) from 3 bespoke `Nano Banana 3` `2K` (`0-credit`) plates, then verify instant `0.3s` legibility on the **`180px` mobile feed matrix**:
```powershell
node "<skill_dir>/scripts/render_thumbnails.mjs" --config "<project>/thumbnails_config.json"
```
