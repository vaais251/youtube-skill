# `Sculta` (`v0.4.7`) + Three.js `v2.0` Architectural Maquette 3D Cookbook

Upgraded in Session 002 after auditing Dec 2026 `1M+` breakouts (`Maldives` & `Craziest Roads`) against Episode 01's blocky dark-grid renders.

---

## 1. Why `v2.0` 3D Looks Like Blender Studio Cinema (On Zero-GPU CPU!)
Episode 01's 3D looked flat and blocky because `sculta_stage.html v1.0` had **no shadow maps, no environment reflections, no animated mechanisms, and bulky Impact labels on an empty dark grid**.

`sculta_stage.html v2.0` transforms the exact same fast `20ms` Sculta `.glb` geometry into Blender-grade architectural maquettes by enabling:
1. **Real Soft Shadows (`PCFSoftShadowMap`, 2048×2048)** onto a matte studio ground or seabed plane.
2. **Procedural Studio PMREM Environment Map:** Instant realistic studio reflections on glass, water, steel, and concrete — zero external HDRIs, zero GPU required.
3. **4 Cinematic Studio Presets (`shot.bg`):**
   - `"architectural_maquette"` *(Default for bridges, interchanges, towers, cities)*: Warm daylight sky + matte sand/stone floor + optional procedural `city_blocks: { count: 75, r_min: 5, r_max: 15 }` urban context!
   - `"ocean_diorama"` *(Islands, coastlines, dams, ports, subsea tunnels)*: Bright ocean horizon + seabed + live undulating translucent `water` plane!
   - `"dark_lab"` *(Physics beakers, chemical/thermal/mechanical cutaways)*: Deep slate-navy studio + semi-glossy tabletop + dramatic cyan/amber rim lighting!
   - `"obsidian_cad"` *(Deep underground strata / precision engineering CAD)*: Refined dark technical stage with soft shadows + subtle floor grid + thin edge lines.
4. **Live Mechanism Animations (`shot.animations`, `shot.water`, `shot.clip_reveal`):**
   - **Never render frozen statues!** Every 3D shot must animate the mechanism:
     - `water: { y0: 0.35, y1: 1.45, color: 0x36c2ce, opacity: 0.74, wave_amp: 0.04 }` — rises/falls with organic ripples!
     - `clip_reveal: { axis: "y", from: 0.0, to: 8.5, t0: 0.4, dur: 3.5 }` — live cutaway cross-section sweep!
     - `animations: [{ part: "level2", type: "layer_build", axis: "slide_up", dist: 2.0, t0: 1.0, dur: 1.1 }]` — builds complex structures layer-by-layer (just like Spaghetti Junction & Nanpu Bridge!).
     - `type: "move"` (`delta: [x,y,z]`), `type: "rotate"` (`delta_deg: [0,360,0]`), `type: "pulse_emissive"` (glowing crimson stress zone).
5. **3D-World-Space Projected Minimalist Callouts:**
   - Pass `"world": [wx, wy, wz]` on any callout to lock its leader pin to an exact 3D point as the camera orbits, and set `"minimal": true` for sleek bare architectural labels (`559 CONCRETE PILLARS`, `13 STOREYS`, `TOP LEVEL: 90 FT`).

---

## 2. The "One Hero Diorama, 6+ Variations" Rule
Just like Zem TV's Maldives episode reused ONE cohesive coral-island 3D model across 11 scenes (rising water, freshwater lens, wave attenuation, eroding shoreline, seawall corrosion, floating city, twilight mood), design **1 flagship `.sculta` hero model** per episode with clean, logical named parts (`terrain`, `seabed`, `structure_core`, `level_1`, `level_2`, `water_layer`, `danger_zone`), then shoot **multiple distinct camera angles & animation states** from it!

---

## 3. `Sculta-Pipe` Syntax & Modeling Hygiene
- Always compile via `sculta eval --strict --scene` (`WT=ok NM=0`).
- **List Comprehensions:** Use a SINGLE `for i in range(n)` loop with `i % cols` and `floor(i / cols)` (nested `for ... for ...` is unsupported).
- **Curved Ribbons & Ramps:** Prefer sliced `torus(...)` or multi-segment extruded `loft` / `sweep` over tight-radius `arc_tube(...)`.
- **Distinct Part Names:** Give every animatable element its own top-level variable name (no leading `_`), because `sculta_stage.html` animates parts directly by their `.sculta` variable name!
- **Preview First, Render at `24 fps`:**
```powershell
node "<skill_dir>/scripts/sculta_render_3d.mjs" --project "<project>" --preview
node "<skill_dir>/scripts/sculta_render_3d.mjs" --project "<project>" --fps 24
```
