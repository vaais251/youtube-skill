# `Sculta` (`v0.4.7`) + Three.js `v3.0` Cinema Dark-Tech 3D Cookbook (Zero Toy Blocks!)

Overhauled in **Session 003 (2026-12-20)** after auditing Episode 02's pastel clay 3D dioramas (`03:27`, `06:28`, `08:37`) against **ColdFusion** (`nVtb2vNUOdU`), **Welch Labs** (`UZDiGooFs54`), **LEMMiNO** (`I2O7blSSzpI`), **Johnny Harris** (`k_zz3239DA0`), and **MagnatesMedia** (`dsDcQmJHwQc`).

---

## 1. THE NON-NEGOTIABLE "ZERO CHILDISH TOY BLOCKS" LAW
> **NEVER** model cities, neighborhoods, coastlines, buildings, trees, or human environments out of primitive untextured `Sculta` boxes (`box(...)` skyscrapers + orange slab roofs)! On camera, flat pastel low-poly blocks instantly look childish next to real 1080p footage and Google Flow cinema.

**Use the Right Visual Engine for Each Subject:**
| Subject Type | BANNED | REQUIRED (`v3.0`) |
|---|---|---|
| Cities, coastlines, factories, data center exteriors, people, historical rooms | Primitive Sculta box dioramas | **Google Flow (`Veo 3.1`)**, **MagnatesMedia 2.5D Photo Parallax**, or **real audited 1080p B-roll** |
| Silicon GPUs, wafers, chip packages, server blade stacks, precision hardware cutaways | Pastel clay studio (`architectural_maquette`) | **`Sculta` + `sculta_stage.html v3.0`** in **`dark_silicon`** or **`coldfusion_exploded`** with procedural PBR textures & reflective floor lattice! |
| Neural networks, tensor volumes, attention layers, scaling manifolds | Chunky opaque colored cubes | **`Sculta` + `welch_tensor`** (pitch-black void + translucent wireframe volumes + glowing internal activation point clouds, Welch Labs `00:21`!) OR **`ZEM.drawWelchLabsExplainer`**! |
| Research papers, code logs, leaked messages, archival evidence | Flat static slides | **LEMMiNO 3D Archival Drift** (`ZEM.drawLemminoArchivalDrift`) or **Vox Macro Paper Zoom** (`ZEM.drawVoxPaperZoom`)! |

---

## 2. Four New `v3.0` Dark Cinema Studio Presets (`shot.bg`)
Every `v3.0` dark preset automatically synthesizes **procedural PBR Canvas roughness & bump micro-textures** (etched silicon wafer circuitry for `die`/`chip`/`wafer`/`pcb`/`core`/`board` parts; brushed anodized metal for chassis/frames), adds **drifting atmospheric motes**, **precision technical registration crosshairs**, and **subtle 35mm organic film grain**:

1. **`"dark_silicon"`** *(ColdFusion `00:21` & Johnny Harris `00:27`)*:
   - Obsidian `#04070D` void + glossy reflective micro-etched floor + luminous particle dot lattice directly underneath the floating hardware + amber/cyan specular rim lighting!
2. **`"welch_tensor"`** *(Welch Labs `00:21` AlexNet tensor volumes)*:
   - Pure pitch-black `#020408` void + translucent glass wireframe neural blocks (`opacity: 0.16`) + crisp luminous edges (`0.68`) + **automatic internal glowing activation point cloud** rendered inside every mesh's bounding volume!
3. **`"coldfusion_exploded"`** *(ColdFusion `00:45` exploded GPU)*:
   - High-contrast dark hardware void built for multi-layer `move` animations (`delta: [0, +1.2, 0]`, `[0, -1.2, 0]`) separating PCB, silicon die, HBM memory stacks, and heatsink in mid-air!
4. **`"lemmino_void"`** *(LEMMiNO `Cicada 3301`)*:
   - Deep charcoal `#050608` void + single dramatic overhead key pool + subtle red/silver rim accent + slow dust motes.

---

## 3. High-Precision Hardware Modeling Rules (`Sculta-Pipe`)
To ensure even precision hardware looks museum-grade (never blocky):
- **Add Fine Multi-Tier Detail:** Never leave a chip as 1 box! Layer: dark matte organic substrate PCB → micro-beveled metallic heatspreader frame → recessed glowing central silicon die → surrounding HBM memory stack arrays (`for i in range(8)`) → perimeter micro-capacitor rings (`for i in range(24)`).
- **Name Every Layer for Exploded/Pulse Motion:** e.g. `pcb_substrate`, `silicon_die`, `hbm_stacks`, `capacitor_ring`, `heatsink_shroud`, `interconnect_bus` — then animate them with `move` (exploded view) and `pulse_emissive` (active compute/data flow!).
- **Strict Visual Gate:** Always run `--preview` and inspect EVERY PNG with `read_file`. If ANY frame looks simplistic, pastel, or toy-like, reject it immediately!
```powershell
node "<skill_dir>/scripts/sculta_render_3d.mjs" --project "<project>" --preview
node "<skill_dir>/scripts/sculta_render_3d.mjs" --project "<project>" --fps 24
```
