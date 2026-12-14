# ZemTV Editing, Pacing, Script & Visual Sourcing Bible

Derived directly from frame-by-frame dissection of 4 flagship 2026 ZemTV uploads (`uecbYMKiW2M`, `imLzDt_Imh4`, `VTzBevGNqPM`, `euGW4EWOE1Q`) plus 24-video thumbnail grid telemetry.

---

## 1. Exact Pacing & Cut Telemetry
| Segment | Target Cut Rhythm | Visual Rule |
|---|---|---|
| **Cold Open (`0:00–0:58`)** | **`2.6–4.0s` / cut** (`15–23` cuts in 60s) | Never let a frame sit flat. Alternate dramatic aerial → satellite zoom → close-up anomaly → 3D/AI flash → open-loop question teases. |
| **Brand Stinger (`0:58–1:00`)** | **`2.0s`** | Minimal matte charcoal texture (`#0A0E12`), subtle grain, centered emerald-and-gold channel badge (`M` for MERIDIAN), sub-bass hit + whoosh. |
| **Body Acts (`1:00–14:30`)** | **`3.1–4.5s` median shot** (max `7.5s` only during continuous 3D camera orbit or animated schematic build) | Every spoken beat gets a purposeful visual shift. Never leave static stock footage looping longer than `5s`. |
| **Outro (`14:30–15:30`)** | **`4.5–6.0s`** | Pull back to majestic golden/blue-hour aerials + final reflective thesis + direct debate question for comments. |

---

## 2. The 7-Layer Visual Decision Matrix (When to Use What)

### Layer 1: Audited Real `1080p` Documentary & News B-Roll (`30–45%`)
- **Use when:** Showing real modern places (Dubai skyline, construction cranes, real rivers, NASA rockets), authentic historical newsreels, press conferences, or **everyday physical analogies** (thumb squeezing a garden hose to explain hydraulic pressure; traffic jam for congestion).
- **Where to source cleanly (zero watermarks):**
  1. **Pexels & Pixabay** (100% royalty-free 1080p/4K aerials, nature, construction, everyday analogies).
  2. **Wikimedia Commons & NASA / USGS / NOAA Public Domain Archives** (historical photos, space/earth footage, official engineering video).
  3. **Internet Archive (`archive.org`) & Prelinger Archives** (1950s–1990s industrial, Soviet, Cold War, aviation, and archival newsreels).
  4. **Clean Documentary/Drone 1080p Pools (Transformative Fair Use):** Short `2–4s` excerpts, **100% muted**, color-matched, visually verified on contact sheets, credited in end manifest. Hard-ban any clip with channel logos, stock watermarks, burned-in captions, or talking-head vloggers.

### Layer 2: Google Flow (`Veo 3.1 - Lite`) AI Cinema (`15–30%`)
- **Use when:** The narrative calls for something **physically impossible to film**:
  - Historical moments with zero footage (1877 Congo expedition canoes, 1975 Banqiao control room crisis, 1969 family watching Apollo 11).
  - Unbuilt future megastructures (finished 1,008m Jeddah Tower piercing the clouds, future luxury sky terrace).
  - Extreme environments (deep inside Earth's crust, underwater canyon abyss, inside a dam breach).
- **Editing treatment:** Mute Flow audio (`-an`), crop-upscale `1.07×` Lanczos (`720p → 1080p`) to remove any subtle edge artifacts, apply adaptive `setpts` (`1.05×–1.25×`) for smooth cinematic motion.

### Layer 3: `Sculta` (`v0.4.7`) + Three.js 3D Animated Cutaways (`10–18%`)
- **Use when:** Explaining **how a physical structure or mechanism actually works or fails** — skyscraper Y-buttressed cores, 110m foundation piles vs 50m piles, turbodrill bits inside bedrock, concrete pumps reaching 600m+, jammed dam sluice gates, elevator counterweights, submarine pressure hulls.
- **Why it beats flat diagrams:** Real rotating 3D geometry with depth shadows, smooth orbital camera moves, glowing crimson failure zones, and crisp white/gold vector callout pins.

### Layer 4: Dark-Emerald Motion Boards & Persistent Scoreboards (`12–18%`)
- **Use when:**
  - Introducing a key person/entity (cutout portrait right + warm serif name/title left on `#071A14` dark emerald matte!).
  - Comparing 2 rivals or stats (`Burj Khalifa 828m` vs `Jeddah Tower 1,008m`; `Congo 1.25M ft³/s` vs `Mississippi 590K ft³/s`).
  - Tracking progress across the whole video with a **Persistent Visual Scoreboard** (e.g., Floor/Height Progress Ruler from `0m → 1,008m`, or Depth Gauge `0 km → 15 km`).
  - Everyday physical scale stacks (stacking landmarks or `300+` cars on a crane hook).

### Layer 5: `Nano Banana 3` High-Res Plates (`2.5D` Animated) (`8–12%`)
- **Use when:** You need hyper-detailed **photorealistic cutaway artwork** (underground geological strata showing concrete piles penetrating coastal limestone & saltwater sand; anatomical interior views) OR **stylized hero plates** animated via smooth 2.5D Ken Burns zoom + animated vector rulers/arrows/labels. Also powers **100% of Thumbnail Base Artworks** (`0 credits` in Flow or via `image-generator`).

### Layer 6: Tactical Desaturated Satellite Maps (`5–8%`)
- **Use when:** Introducing any geography, distance (`1,800 km from Dubai to Jeddah`), border, storm trajectory, river basin, or aerial building footprint.
- **Signature Look:** Cold desaturated silver-slate/navy terrain + glowing animated dashed crimson (`#E51A1A`) or electric cyan (`#38BDF8`) route lines + pulsing target rings + crisp monospace/condensed place labels.

### Layer 7: Torn-Paper Archival Frames & Yellow Highlighted Proof Docs (`4–8%`)
- **Use when:** Proving a shocking claim with Reuters articles, engineering journals, Wikipedia ranking tables, declassified reports, or historical dates.
- **Signature Look:** Cream torn-paper framing taped at corners with translucent masking tape on dark charcoal, OR angled crisp white report card with an **animated safety-yellow (`#FFD400`) marker sweep** highlighting the exact money/casualty/engineering quote!

---

## 3. Script Craft Checklist (English Adaptation)
- **Zero fluff, zero repetitive throat-clearing.** Every sentence must advance curiosity, scale, tension, or explanation.
- **Dual Units Always:** State metric AND imperial seamlessly (`1,008 meters — over 3,300 feet`; `110 meters, or 360 feet deep`) so global US/UK/EU/Asia English audiences feel instantly grounded.
- **Conversational Intrigue:** Use short, punchy twist sentences (*"On paper, it looked unstoppable. In reality, one hidden force almost killed it before floor sixty-four."*) and natural rhetorical pivots (*"So how do you pump wet concrete higher than the world's tallest cloud line before it turns to stone inside the pipe?"*).
- **Word Calibration (`en-US-AndrewMultilingualNeural`, `+4%`, `-1Hz`):**
  - `10 min` ≈ `1,500 words`
  - **`15 min` ≈ `2,200 – 2,350 words`** (Target Sweet Spot!)
  - `18 min` ≈ `2,700 words`
