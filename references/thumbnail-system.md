# Locked Zem-English High-CTR Thumbnail System (`1280×720`)

Reverse-engineered directly from ZemTV's 24-thumbnail 2026 visual grid (`900K–4.3M` views/video) and adapted cleanly for an elite English documentary channel.

---

## 1. The 5 Non-Negotiable Laws
1. **Curiosity-Gap Text ≠ Video Title:** The thumbnail creates an emotional/visual hook (`2–5 words MAX`), while the YouTube title explains the intrigue.
   - *Video Title:* `Why Burj Khalifa's Future Is in Danger`
   - *Thumbnail A:* `BURJ KHALIFA` / `GAME OVER?` (White + Safety Yellow)
   - *Thumbnail B:* `1,008M` / `NEW KING` (Crimson badge + Yellow)
   - *Thumbnail C:* `12 YEARS` / `TOO LATE?` (Yellow + Red)
2. **Locked 3-Color High-Contrast Palette:**
   - **Pure White (`#FFFFFF`)** — Subject / setup line
   - **Electric Safety Yellow (`#FFD400`)** — Emotional hook / punchline (or black text inside a solid `#FFD400` pill box!)
   - **Crimson Alert Red (`#E51A1A`)** — Danger / failure / superlative badge (`WORST IN HISTORY`, `FAILED!`, `GAME OVER?`)
3. **Left-Third Typographic Lock (`0–42%` width):**
   - Stacked ultra-bold condensed ALL-CAPS (`Impact` / `Anton` / `Oswald Heavy` / `Arial Black`), tight line-height (`0.94`), thick black stroke/shadow, resting over a smooth left-side dark gradient scrim so text pops even at **`180px` mobile width**.
   - **Right `55–60%` belongs exclusively to ONE jaw-dropping focal subject** (never cluttered collages!).
4. **The Signature Curved Red Arrow (White-Outlined):**
   - When highlighting a single impossible anomaly (e.g., the taller Jeddah Tower spire eclipsing Burj Khalifa, a 110m deep foundation cutaway, a sealed rusty hatch), sweep a crisp curved `#E51A1A` arrow with a `3px` white outline directly from the text toward the focal point.
5. **Zero Presenter Face Rule:**
   - 100% faceless packaging unless the episode is explicitly about a famous historical/world figure (e.g., MBS, Kim Jong-un, Einstein).

---

## 2. Generating & Auditing the 3-Variant A/B/C Suite
Always generate **3 distinct Nano Banana (`16:9 · 2k`) text-free hero artworks** (`Variant A`, `Variant B`, `Variant C`), then composite locked typography, gradient scrims, optional badges/arrows, and a **`180px` mobile feed consistency proof matrix** via:
```powershell
node "<skill_dir>/scripts/render_thumbnails.mjs" --config "<project>/thumbnails_config.json"
```
Inspect both the individual `1280×720` PNGs and `thumbnail_consistency_matrix.png` with `read_file` before delivery — verify every word is legible in 0.3 seconds at mobile feed scale!
