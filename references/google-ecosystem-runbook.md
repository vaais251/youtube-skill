# Google Ecosystem Runbook: Google Flow (`Veo 3.1` + `Nano Banana 3`), Gemini & Google Vids

---

## 1. Google Flow (`https://flow.google.com`) — AI Cinema & Hero Artworks

### Authentication Protocol
- Launch a dedicated `browser` subagent (`Model: "flash"`) to `https://labs.google/fx/tools/flow` (redirects to `https://flow.google.com`).
- **Auth Gate Rule:** If redirected to `accounts.google.com`, the browser subagent MUST pause immediately (never attempt to bypass login). Notify the user so they can sign in directly inside the browser pane, then resume **that exact same subagent `conversationId`** via `send_message`.
- Create one clean `New project` per documentary episode. Verify **Visible watermarking** is **Off** (PRO tier) and record starting credit balance.

### Credit-Disciplined Generation Matrix
| Role | Flow Mode | Model | Settings | Credit Cost | Target Per 15-Min Video |
|---|---|---|---|---:|---|
| **Thumbnails & Cutaway Plates** | `Image` | **`Nano Banana 3`** | `16:9 · 2k · x1` | **`0 credits`** | `3` thumb bases + `4–6` cutaway plates |
| **Impossible-to-Film AI Cinema** | `Video → Ingredients` | **`Veo 3.1 - Lite`** | `16:9 · 720p · 8s · x1` | **`10 credits`** | `12–18` clips (`120–180` cr total) |
| **Consistent Historical Characters / Sets** | `Video → Ingredients` | **`Veo 3.1 - Lite`** | Attach 1–2 Nano Banana character/room reference images! | **`10 credits`** | Keeps 1975 control room / engineers / futuristic tower 100% consistent across cuts! |

### Documentary Cinema Prompt Formula (`v2.0` — Human Storytelling + Megastructures!)
Don't waste Google Flow credits on repetitive generic drone flybys! Forensic analysis of Dec 2026 `1M+` breakouts (*Craziest Roads* & *Maldives*) proves the highest-retention AI cinema shots are **Human Drama & Historical Reenactments** paired with impossible physical views:
- **Human Storytelling Reenactments:** Engineers debating around an architectural blueprint table (`07:30`, `09:36`, `13:12`), a 1960s journalist unfolding a newspaper with an exact headline (`10:48`), a 1970s federal judge slamming a gavel over a Stay Order (`13:30`), 800 AD travelers leading horses across tidal mudflats (`06:00`), or a producer at a vintage mixing board (`12:18`).
- **Impossible Physical Cinema:** Underwater erupting seamounts, giant photorealistic coral-reef cliff cutaways, future completed megastructures above the clouds.

Always anchor AI clips so they cut invisibly next to real `1080p` documentary footage:
1. **Single Physically Motivated Camera Move:** `slow sweeping aerial drone orbit`, `slow smooth gimbal push-in`, `steady telephoto tripod shot`, `slow vertical crane ascent`. Never ask for fast whip pans or jump cuts.
2. **Time-of-Day & Color Polarity:** `golden-hour desert haze`, `moody blue-hour coastal twilight`, `overcast 1975 archival storm lighting with tungsten control-room practicals`, `warm 1970s courtroom wood-panel lighting`.
3. **Hygiene Suffix:** `photorealistic 35mm documentary cinema, natural lens depth of field, no text, no logos, no subtitles, no film borders.` *(Exception: only request explicit readable text on an in-world newspaper/court document when generating a deliberate historical print prop with Nano Banana 3 first, then animating via Veo Ingredients!)*

### Post-Download Processing
- Stage downloaded MP4s in `<project>/flow_clips/` (`F01_...mp4`..`F18_...mp4`).
- Audit **every** clip via `make_contacts.py` + `read_file`.
- In `assemble_master.py`, strip Flow audio (`-an`) and apply clean `1.07×` edge crop + Lanczos `1080p` upscale (`scale=2060:1158:flags=lanczos,crop=1920:1080:70:32,unsharp=3:3:0.35:3:3:0.0`).

---

## 2. Nano Banana (`image-generator` & Flow `Nano Banana 3`) → 2.5D Animation
When a beat needs ultra-specific visual clarity rather than full video motion (e.g., an underground geological cross-section, brain-on-chip macro, whale interior, or dramatic before/after skyscraper skyline):
1. Generate clean **text-free** `16:9` high-resolution artwork via `image-generator` (local Nano Banana) or Flow `Image → Nano Banana 3` (`0 credits`).
2. Never put static stills raw on screen! Animate every Nano Banana plate in `render_motion_clips.mjs` with **2.5D Ken Burns slow push/pan + animated vector depth rulers + glowing callouts + subtle atmospheric vignette**.

---

## 3. Gemini (`gemini.google.com` / Google AI Studio) Integration
Use Gemini as an optional creative & audio force multiplier when authenticated:
- **Alternative Hook & Title Stress-Testing:** Feed the verified research dossier to generate 10 curiosity-gap title/thumbnail angle variants scored on specificity and emotional intrigue.
- **Fact & Counter-Argument Audit:** Ask Gemini to cross-check engineering numbers, dates, and scholarly caveats before locking `script.json`.
- **Optional Studio TTS Upgrade:** Google AI Studio / Gemini native audio generation (`Charon`, `Fenrir`, `Orus`) can replace or complement `edge-tts` for ultra-expressive Cold Open hooks when desired.

---

## 4. Google Vids (`vids.google.com`) Integration
Google Vids complements our FFmpeg/Sculta master pipeline in two high-value workflows:
1. **Cloud Storyboard & Script-to-Scene Review:** Import our finalized script + key Nano Banana plates / Veo clips into a Google Vids deck when the user wants interactive browser review, team commenting, or quick Drive-backed rough-cut sharing.
2. **Stock Asset & Promo Derivative Export:** Use Google Vids' licensed Google Workspace stock clips/templates for fast teaser trailers, channel intros, or Shorts cutdowns synced to Google Drive.
- **Final Broadcast Master Rule:** Always render the final `1920×1080` `30 fps` YouTube master through our deterministic local `assemble_master.py` + `compose_zem_audio.py` pipeline so exact `-13.5 LUFS` loudness, `3.2s` median cut rhythm, Sculta 3D renders, and zero-drift verbatim `.srt` subtitles are mathematically guaranteed.
