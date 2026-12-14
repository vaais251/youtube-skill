# `Sculta` (`v0.4.7`) Headless 3D Documentary Cookbook

Introduced via Matthew Berman's *"The End of Blender"* (`NoVkKb_01b0`), **`wrong-nebula/sculta`** is a `~1.7 MB` pure-Rust zero-GPU headless 3D polyhedral engine built specifically for AI agents.

- **Installed Native Windows Path:** `%LOCALAPPDATA%\sculta\bin\sculta.exe` (MCP server: `sculta-mcp.exe`)
- **Zero-Install Fallback:** `npx -y sculta-3d`
- **Speed on CPU-Only Hardware (Intel UHD 620):** `~15–25 ms` per multi-part watertight `.glb` + `.svg` blueprint + `.png` studio render!

---

## 1. Documentary Role of Sculta
Never waste GPU hours or brittle Blender `bpy` scripts for architectural, geological, or mechanical explainers. Use `Sculta` whenever the script explains:
1. **Structural Cross-Sections & Foundations** (e.g., Y-shaped skyscraper buttressed core, 270 foundation piles descending 110m into bedrock, dam wall + spillways).
2. **Height / Scale Comparisons** (e.g., true-to-scale 3D Burj Khalifa `828m` vs Jeddah Tower `1,008m` vs Empire State Building standing side by side on a clean dark grid).
3. **Mechanical Systems** (e.g., Kola turbodrill bit, concrete pump shaft, Carbon-fiber UltraRope elevator cab & counterweight, sluice gate gearboxes, jet turbine stages).
4. **Vector Technical Blueprints** (`sculta draw --out blueprint.svg`) embedded directly into Dark-Emerald or Torn-Paper motion boards!

---

## 2. Production Workflow (`Sculta` → `Three.js` 1080p30 Animation)

### Step A: Write Clean Parametric `.sculta` Models (`<project>/sculta/<model>.sculta`)
Follow strict `Sculta-Pipe` rules:
- Always pass `--strict --scene` so **all** named parts export with PBR materials (`WT=ok NM=0`).
- Prefix temporary boolean cutters with `_` (`_cut = ...`) so they stay excluded from `--scene`.
- Make boolean cutters slightly taller/wider than target solids (avoid coplanar grazing).
- Overlap joined solids slightly (`0.02` units) when calling `add()`.
- Give every color a distinct material name (`mat("steel_core", ...)` vs `mat("glass_wing", ...)`).
- Use `alpha=0.25` for translucent glass/water casings and `emissive=(1.0, 0.25, 0.15), emissive_strength=2.2` for glowing danger/stress/alert highlights!

### Step B: Define 3D Camera & Overlay Choreography (`<project>/sculta_shots.json`)
Each shot entry defines:
- `id`: Output filename stem (`S3D_01_tower_comparison`)
- `sculta_file`: Path to `.sculta` source (`sculta/towers_compare.sculta`)
- `dur`: Exact duration in seconds (`6.5`)
- `bg`: Background style (`"emerald_grid"` `#071A14` | `"obsidian_blueprint"` `#0A0F14` | `"earth_strata"` `#14100C`)
- `camera`: Start & end spherical orbit `[radius, azimuthDeg, elevationDeg]` + `target: [x, y, z]`
- `turntable_deg`: Optional continuous rotation of the model (`0` to `360`)
- `wireframe_reveal`: Optional blueprint-to-solid transition (`true`/`false`)
- `title`, `subtitle`, `badge`: Crisp top-left editorial typography
- `callouts`: Array of timed 2D screen-space HUD pins (`{ "t": 1.2, "x": 0.68, "y": 0.28, "label": "1,008 METERS", "sub": "3,307 FT • WORLD RECORD", "color": "#FFD400" }`)

### Step C: Preview & Render at 1080p30
```powershell
node "<skill_dir>/scripts/sculta_render_3d.mjs" --project "<project>" --preview
# Inspect EVERY preview PNG in <project>/sculta_previews/ with read_file!
node "<skill_dir>/scripts/sculta_render_3d.mjs" --project "<project>"
```
Outputs clean `1920×1080` `30 fps` `yuv420p` BT.709 `.mp4` clips in `<project>/sculta_clips/` ready to drop straight into `edl_audited.json`!

---

## 3. Useful `Sculta-Pipe` Documentary Snippets

### Tapered Tri-Wing Skyscraper (Y-Shaped Buttressed Core)
```sculta
# Tri-petal aerodynamic skyscraper inspired by Jeddah Tower / Burj Khalifa
def wing(h, len_r, w, ang) = box(len_r, w, h, at=(len_r/2, 0, h/2)) | rot(0, 0, ang)

core = cyl(0.55, 10.0, segs=24, z0=0)
  | mat("titanium_core", color=(0.76, 0.80, 0.86), metallic=0.85, roughness=0.25)

tier1 = union([wing(4.5, 2.2, 0.62, 0), wing(4.2, 2.2, 0.62, 120), wing(3.9, 2.2, 0.62, 240)])
  | mat("glass_lower", color=(0.24, 0.62, 0.78), metallic=0.35, roughness=0.18)

tier2 = union([wing(7.2, 1.5, 0.48, 0), wing(6.8, 1.5, 0.48, 120), wing(6.3, 1.5, 0.48, 240)])
  | mat("glass_mid", color=(0.35, 0.74, 0.88), metallic=0.40, roughness=0.15)

spire = cone(0.32, 0.04, 3.2, segs=18, z0=7.0)
  | mat("gold_spire", color=(0.95, 0.76, 0.28), metallic=0.92, roughness=0.20)
```

### Deep Pile Foundation Cutaway (110m vs 50m Soil Strata)
```sculta
# Half-sliced bedrock cutaway exposing deep concrete foundation piles
strata_top = box(12, 5, 1.8, at=(0, 2.5, -0.9))
  | mat("sand_salt", color=(0.72, 0.56, 0.36), roughness=0.9)
strata_mid = box(12, 5, 2.4, at=(0, 2.5, -3.0))
  | mat("coral_limestone", color=(0.48, 0.38, 0.30), roughness=0.88)
strata_deep = box(12, 5, 2.6, at=(0, 2.5, -5.5))
  | mat("deep_bedrock", color=(0.26, 0.22, 0.20), roughness=0.92)

pile_cap = box(4.2, 2.4, 0.45, at=(-2.4, 0.0, 0.1))
  | mat("concrete_raft", color=(0.74, 0.75, 0.76), roughness=0.75)

# 110m Deep Piles (Jeddah)
piles_jeddah = [cyl(0.11, 6.2, segs=12, at=(-4.0 + i*0.55, -0.5 + (j*0.55), -3.1)) for i in range(7) for j in range(3)]
  | mat("deep_piles", color=(0.92, 0.72, 0.25), metallic=0.35, roughness=0.45)

# 50m Piles (Burj comparison)
pile_cap_b = box(3.2, 2.0, 0.40, at=(3.2, 0.0, 0.1))
  | mat("concrete_raft_b", color=(0.62, 0.65, 0.68), roughness=0.75)
piles_burj = [cyl(0.10, 2.8, segs=12, at=(2.0 + i*0.60, -0.4 + (j*0.55), -1.4)) for i in range(5) for j in range(3)]
  | mat("burj_piles", color=(0.35, 0.72, 0.85), metallic=0.35, roughness=0.45)
```
