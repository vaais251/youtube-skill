# ZemTV Evolution 2.0 — Editing, Scripting, Pacing & Visual-Essay Bible

Upgraded from Session 001 (4 mid-2026 videos) + **Session 002 (Dec 2026 1M+ breakouts: `eC1orslCAnE` *Will the Maldives Disappear Under the Sea?* `953K/24h` & `DVkWgaseq5k` *World's Craziest Roads & Interchanges, Explained* `1.03M/7d`)**.

---

## 1. Two Proven Documentary Pacing Modes (Both `23.98 / 24 fps` Cinema Cadence!)

Never force every topic into one frantic cut speed. Match the pacing mode to the premise:

| Dimension | Mode A — Deep Mystery / Science Visual Essay (`Maldives`) | Mode B — Multi-Marvel Engineering Anthology (`Craziest Roads`) |
|---|---|---|
| **Best Topics** | Single deep mystery, climate/geography threat, mega-engineering deep dive, hidden history | Top-N marvels, craziest structures, global engineering comparisons |
| **Cold Open** | `75–90s` hypnotic cinema opening → names subject at ~`0:25` → poses **counter-intuitive paradox** at `1:10` → Stinger at `1:28` | `28–30s` rapid-fire trailer montage (`1.5–2.5s`/shot) teasing all 6–7 marvels → Stinger right at `0:28.5`! |
| **Cut Cadence** | Smooth `0.4–0.6s` cross-dissolves + continuous `6–12s` animated 3D simulations & charts (`39` hard cuts, constant internal motion) | High-energy `22` cuts in first `60s` (`2.73s/cut`), `4.09s` median shot across `176` cuts |
| **Audio Score** | `contemplative_piano` (`-14.5` to `-14.0 LUFS`): warm felt piano + chamber strings + long breathing pauses | `wonder_engineering` (`-13.5 LUFS`): curious rhythmic arps + bright strings + crisp diegetic foley (waves, trains, jets, gavel) |
| **Narrative Spine** | One continuous logical domino chain (*Origin → Physics → Hidden Crisis → Paradox Payoff → 3 Fixes + Limits → Poetic Thesis*) | 6–7 self-contained `2-min` micro-documentaries (*Hook → Map Zoom → Constraint → 3D Build → Human Twist → Payoff*) |

---

## 2. The 8-Layer Visual Craft Matrix (`v2.0` — Zero PowerPoint Slides!)

1. **Unified 3D Hero Diorama (`Sculta + Three.js` Maquette — `12–25%`):**
   - **Rule:** Build ONE charming, cohesive 3D diorama (`architectural_maquette` or `ocean_diorama` or `dark_lab`) with **soft PCF shadows + PMREM studio reflections** and reuse/evolve it throughout the episode to show physical mechanisms happening live (water rising, sand eroding, ramps stacking level-by-level, thermal expansion beakers, floating ice cubes).
2. **Real Mercator Satellite Maps (`fetch_satellite_map.py` — `8–12%`):**
   - Real high-res Esri World Imagery tiles (`dark_satellite` or `ocean_satellite`) — **NEVER flat hand-coded polygons!**
   - Layer multi-pass glowing neon coastline/border traces (`#38BDF8` / `#FFFFFF`), crimson hatched danger zones, glowing curved routes, and live animated travel-time radial clocks.
3. **Human Storytelling AI Cinema (`Google Flow Veo 3.1` — `15–25%`):**
   - Prioritize **human drama & historical reenactments** alongside impossible architecture: engineers debating over blueprint tables, courtroom gavel rulings, 1960s newsroom headlines, archival expeditions, studio producers — makes faceless documentaries feel deeply human!
4. **Viewfinder-Framed Real `1080p` B-Roll & Archival Footage (`30–40%`):**
   - Whenever mixing varied newsreels, stock clips, or historical footage, apply `"frame": "viewfinder"` (blurred matching backdrop + inset `1680×945` frame + crisp white corner brackets + sleek frosted-glass caption pill) so every clip looks unified.
   - **Visual Diversity Rule:** Never reuse the same B-roll video file within 25 seconds or more than 4 times total.
5. **Sleek Dark-Glass Data & Concept Infographics (`10–15%`):**
   - **Strictly BANNED:** PowerPoint bullet lists!
   - **Use Instead:**
     - `drawProjectionChart` (line + shaded uncertainty fan-cone)
     - `drawIconMatrix` (`ONE BOX = ONE YEAR` visual frequency shift)
     - `drawProcessFlow` (glowing dark-glass mechanism nodes + animated flow particles)
     - `drawPillarCards` (3–4 vertical rounded photo cards)
     - `drawChallengeGrid` (4 numbered dark-glass icon cards `01–04`)
     - `drawSplitComparison` (50/50 split-screen real comparisons)
     - `drawQuadCityGrid` (2×2 dimmed-to-illuminated global zoom-out grid)
6. **Tactile Sketch-Paper Physics Diagrams (`3–6%`):**
   - Clean off-white paper canvas (`drawSketchPaperSurface`) with fine graph texture & animated ink curves for tide cycles, cross-sections, and geological sediment buildup.
7. **2.5D Animated `Nano Banana 3` Hero Cutaways (`5–10%`):**
   - Photorealistic underwater cliffs, subterranean soil cross-sections, or anatomical interiors animated with smooth push-ins + subtle glass callouts (verified by `render_motion_clips.mjs` Asset Integrity Gate so zero blank frames ever slip through!).
8. **Torn-Paper Proof Docs (`3–5%`):**
   - Real primary-source headlines/reports taped over a blurred documentary backdrop with animated safety-yellow highlighter sweep (stamp strictly positioned in bottom-right clear margin).

---

## 3. Typography Hierarchy Inside the Video
- **BANNED inside video body:** Giant blocky `Impact` all-caps banners and thick neon yellow rectangles.
- **LOCKED inside video body:** Sleek modern geometric sans-serif (`Segoe UI Semibold / Inter / Bahnschrift`), crisp white `24–28px` title + muted cyan/slate `16–18px` subtitle inside a subtle frosted dark-glass pill (`rgba(13, 24, 34, 0.80)`) with a thin `4px` left accent bar — OR bare clean tracked uppercase stat pins (`6.8 KM²`, `559 CONCRETE PILLARS`, `13 STOREYS`) floating cleanly over maps and 3D models.

---

## 4. Script Craft Rules (`v2.0`)
1. **The "But → Therefore" Domino Rule:** Every paragraph must logically trigger the next via friction, irony, or curiosity — never an encyclopedia list.
2. **Hold Back the Name / Twist:** In the Cold Open, describe the impossible stakes for 20–25 seconds BEFORE naming the place/subject (`"This country is... [PAUSE:0.65] the Maldives."`).
3. **Plant a Counter-Intuitive Paradox Early:** Ask one question in the Cold Open that contradicts common sense (*"If the sea is rising, why are some islands actually getting BIGGER?"*), then pay it off dramatically in Act 3/4!
4. **Kitchen-Table Physics First:** Before using any technical term (`thermal expansion`, `freshwater lens`, `coral bleaching`, `turning radius`), visualize it with an everyday object (`cold vs warm glass`, `floating ice cube`, `one human arm's length`, `plate of tangled noodles`).
5. **Never Give a Naive Ending — Show Honest Limits + Human Twist + Poetic Thesis:** Every engineering fix has a real trade-off; every engineering marvel has a human story (courtroom fight, underwater meeting, police standoff); end with a crisp global zoom-out and one unforgettable poetic final sentence.
6. **Voice Cadence:** Calm, warm baritone (`en-US-AndrewMultilingualNeural`, `rate="+1%"`, `pitch="-1Hz"`), `~2,100–2,350` words for `14:30–16:00`, using `[PAUSE:0.65]`–`[PAUSE:0.95]` before major reveals so the felt-piano score breathes!
