/**
 * zem_motion_studio.js (v3.0.0) — Elite 6-Channel AI/Tech & Investigative Documentary Motion SDK
 * Evolved from forensic dissection of:
 *   - Dec 2026 Zem TV 1M+ breakouts (Maldives 953K/24h & Craziest Roads 1.03M)
 *   - Six AI/Tech Documentary Masters (56.3M+ views): ColdFusion, LEMMiNO, Vox,
 *     Johnny Harris, MagnatesMedia, and Welch Labs!
 *
 * v3.0.0 Additions:
 *   - drawFilmGrain              : Tactile organic 35mm grain overlay (Johnny Harris / MagnatesMedia)
 *   - drawColdFusionTimeline     : Chronological dark-tech era scrubber + glowing milestone bar
 *   - drawLemminoArchivalDrift   : Pitch-black void + 3D-tilted archival/terminal cards + bokeh pull-out
 *   - drawLemminoChapterCard     : Ultra-minimalist pitch-black wide-tracked chapter titles + dust motes
 *   - drawVoxPaperZoom           : Tilted shallow-DOF research paper macro zoom + yellow highlighter sweep
 *   - drawVoxProgressiveChart    : Layer-by-layer animated charts (axes -> baseline -> inflection -> callouts)
 *   - drawJohnnyHarrisCutoutStage: Tactile grained canvas + floating layered cutouts w/ soft drop shadows
 *   - drawMagnatesParallax25D    : True multi-plane foreground/background 2.5D photo parallax + haze
 *   - drawWelchLabsExplainer     : Dark-canvas visual intuition (gpu_parallel, self_attention, jagged_frontier)
 *   - drawNullPointStinger       : Minimalist NULL POINT (Ø + glowing amber dot + precision crosshairs)
 */

export const ZEM = {
  W: 1920,
  H: 1080,
  FONT_UI: '"Segoe UI", "Inter", "Bahnschrift", Arial, sans-serif',
  FONT_COND: '"Bahnschrift", "Segoe UI Semibold", "Arial Narrow", sans-serif',
  FONT_DISPLAY: '"Impact", "Arial Black", "Segoe UI Black", sans-serif',
  FONT_MONO: '"Consolas", "Cascadia Mono", "Courier New", monospace',
  FONT_SERIF: '"Georgia", "Times New Roman", serif',

  COLORS: {
    obsidianBg: '#070E14',
    obsidianGlow: '#102433',
    slateDeep: '#0B1620',
    emeraldBg: '#071A14',
    emeraldGlow: '#0F382B',
    paper: '#F4F1E8',
    paperDark: '#E6E0D0',
    ink: '#171C21',
    white: '#FFFFFF',
    muted: '#B2C3D0',
    dim: '#6F8494',
    gold: '#F5C542',
    yellow: '#FFD400',
    amber: '#F59E0B',
    crimson: '#E82B2B',
    cyan: '#38BDF8',
    teal: '#2DD4BF',
  },

  clamp: (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)),
  lerp: (a, b, t) => a + (b - a) * t,
  easeOut: (t) => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3),
  easeInOut: (t) => {
    t = Math.max(0, Math.min(1, t));
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  },
  prog: (t, t0, dur) => Math.max(0, Math.min(1, (t - t0) / Math.max(0.001, dur))),
  spring: (t) => {
    t = Math.max(0, Math.min(1, t));
    if (t === 0 || t === 1) return t;
    return 1 - Math.pow(2, -10 * t) * Math.cos(t * Math.PI * 3.2);
  },

  /**
   * Asset preloader that records failures in window.__MISSING_ASSETS__ so render_motion_clips.mjs
   * NEVER silently renders a blank frame!
   */
  loadImages(manifest) {
    window.__MISSING_ASSETS__ = window.__MISSING_ASSETS__ || [];
    const loaded = {};
    const promises = Object.entries(manifest).map(([key, src]) => new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => { loaded[key] = img; resolve(); };
      img.onerror = () => {
        window.__MISSING_ASSETS__.push({ key, src });
        loaded[key] = null;
        resolve();
      };
      img.src = src;
    }));
    return Promise.all(promises).then(() => loaded);
  },

  // ---------------------------------------------------------------------------
  // 1. STUDIO BACKGROUNDS & MODERN GLASS HUD ELEMENTS
  // ---------------------------------------------------------------------------

  drawStudioBoard(ctx, t = 0, variant = 'obsidian') {
    const { W, H, COLORS } = ZEM;
    const palettes = {
      obsidian: [COLORS.obsidianGlow, COLORS.obsidianBg, 'rgba(56,189,248,0.045)'],
      emerald: [COLORS.emeraldGlow, COLORS.emeraldBg, 'rgba(45,212,191,0.045)'],
      navy: ['#14283D', '#060C14', 'rgba(120,190,255,0.045)'],
      warm_noir: ['#26201A', '#0B0908', 'rgba(245,197,66,0.04)'],
    };
    const [c0, c1, gridCol] = palettes[variant] || palettes.obsidian;
    const g = ctx.createRadialGradient(W * 0.5, H * 0.44, 80, W * 0.5, H * 0.5, W * 0.72);
    g.addColorStop(0, c0);
    g.addColorStop(1, c1);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Subtle slow-drifting technical grid
    ctx.save();
    ctx.strokeStyle = gridCol;
    ctx.lineWidth = 1;
    const step = 72;
    const ox = (t * 4) % step;
    for (let x = -step + ox; x < W + step; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H + step; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.restore();

    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.36, W / 2, H / 2, W * 0.74);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.58)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  },

  // Backward-compatible alias
  drawEmeraldBoard(ctx, t = 0, variant = 'obsidian') {
    ZEM.drawStudioBoard(ctx, t, variant);
  },

  /**
   * Sleek Dec-2026 ZemTV / Vox Frosted Dark-Glass Pill (replaces bulky Impact banners!)
   * Example: "+1 METER" / "sea level" or "SEA LEVEL RISING" / "slowly - every single day"
   */
  drawGlassPill(ctx, x, y, title, subtitle = '', opts = {}) {
    const { accent = '#38BDF8', p = 1, align = 'left', maxWidth = 760 } = opts;
    const ep = ZEM.easeOut(p);
    if (ep <= 0.01) return;

    ctx.save();
    ctx.globalAlpha = ep;
    ctx.font = `700 28px ${ZEM.FONT_UI}`;
    const w1 = ctx.measureText(title).width;
    ctx.font = `500 18px ${ZEM.FONT_UI}`;
    const w2 = subtitle ? ctx.measureText(subtitle).width : 0;
    const bw = Math.min(maxWidth, Math.max(w1, w2) + 46);
    const bh = subtitle ? 76 : 50;
    const bx = align === 'center' ? x - bw / 2 : (align === 'right' ? x - bw : x);
    const by = y + (1 - ep) * 10;

    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
    ctx.fillStyle = 'rgba(13, 24, 34, 0.80)';
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, 8);
    ctx.fill();
    ctx.shadowBlur = 0;

    ctx.strokeStyle = 'rgba(255,255,255,0.12)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    // Thin vertical left accent bar
    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.roundRect(bx, by + 6, 4, bh - 12, 2);
    ctx.fill();

    ctx.textAlign = 'left';
    ctx.font = `700 26px ${ZEM.FONT_UI}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(title, bx + 20, by + (subtitle ? 34 : 33));
    if (subtitle) {
      ctx.font = `500 17px ${ZEM.FONT_UI}`;
      ctx.fillStyle = '#B8CAD6';
      ctx.fillText(subtitle, bx + 20, by + 60);
    }
    ctx.restore();
  },

  drawHeader(ctx, title, subtitle = '', badge = '', p = 1) {
    const ep = ZEM.easeOut(p);
    ctx.save();
    ctx.globalAlpha = ep;
    const yOff = (1 - ep) * 14;
    let y = 76 + yOff;
    if (badge) {
      ctx.font = `700 15px ${ZEM.FONT_MONO}`;
      const bw = ctx.measureText(badge.toUpperCase()).width + 24;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(88, y - 22, bw, 28, 4);
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7DD3FC';
      ctx.fillText(badge.toUpperCase(), 100, y - 3);
      y += 44;
    }
    if (title) {
      ctx.font = `800 44px ${ZEM.FONT_UI}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 12;
      ctx.fillText(title, 88, y);
      ctx.shadowBlur = 0;
      y += 34;
    }
    if (subtitle) {
      ctx.font = `500 22px ${ZEM.FONT_UI}`;
      ctx.fillStyle = ZEM.COLORS.muted;
      ctx.fillText(subtitle, 88, y);
    }
    ctx.restore();
  },

  // ---------------------------------------------------------------------------
  // 2. REAL MERCATOR SATELLITE MAP ENGINE (Zero Flat MS-Paint Polygons!)
  // ---------------------------------------------------------------------------

  projectLatLon(lat, lon, meta) {
    const clamped = Math.max(-85.05112878, Math.min(85.05112878, lat));
    const siny = Math.max(-0.9999, Math.min(0.9999, Math.sin((clamped * Math.PI) / 180)));
    const n = Math.pow(2, meta.zoom) * (meta.tile_size || 256);
    const wx = ((lon + 180) / 360) * n;
    const wy = (0.5 - Math.log((1 + siny) / (1 - siny)) / (4 * Math.PI)) * n;
    return { x: wx - meta.origin_world_x, y: wy - meta.origin_world_y };
  },

  /**
   * Renders a real high-res satellite map image + exact Mercator-projected glowing borders,
   * hatched danger zones, curved arcs, pins, and optional animated radial travel-time clock!
   */
  drawRealSatelliteMap(ctx, img, meta, opts, t, dur = 6.0) {
    const { W, H } = ZEM;
    const f = ZEM.easeInOut(ZEM.clamp(t / Math.max(0.1, dur)));
    const z0 = opts.z0 ?? 1.0, z1 = opts.z1 ?? 1.18;
    const zoom = ZEM.lerp(z0, z1, f);
    const panX = ZEM.lerp(opts.panX0 ?? 0, opts.panX1 ?? 0, f);
    const panY = ZEM.lerp(opts.panY0 ?? 0, opts.panY1 ?? 0, f);

    ctx.fillStyle = '#060D14';
    ctx.fillRect(0, 0, W, H);
    if (!img || !img.complete || img.naturalWidth === 0) return;

    const scaleBase = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    ctx.save();
    ctx.translate(W / 2 + panX, H / 2 + panY);
    ctx.scale(scaleBase * zoom, scaleBase * zoom);
    ctx.translate(-img.naturalWidth / 2, -img.naturalHeight / 2);

    ctx.drawImage(img, 0, 0);

    const toPt = (coord) => {
      if (meta && typeof coord.lat === 'number' && typeof coord.lon === 'number') {
        return ZEM.projectLatLon(coord.lat, coord.lon, meta);
      }
      return { x: coord.x * img.naturalWidth, y: coord.y * img.naturalHeight };
    };

    // 1. Glowing neon polygon borders & optional hatched danger zones (Ref 2 Gibraltar/Spain/Faroe style!)
    for (const poly of (opts.polygons || [])) {
      const p = ZEM.easeInOut(ZEM.prog(t, poly.t0 ?? 0.3, poly.dur ?? 1.4));
      if (p <= 0.01 || !poly.points?.length) continue;
      const pts = poly.points.map(toPt);
      const col = poly.color || '#38BDF8';

      ctx.save();
      if (poly.fill) {
        ctx.globalAlpha = ZEM.easeOut(ZEM.prog(t, (poly.t0 ?? 0.3) + 0.35, 0.7)) * (poly.fillAlpha ?? 0.32);
        ctx.beginPath();
        pts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.closePath();
        ctx.fillStyle = poly.fill;
        ctx.fill();
        // Diagonal danger hatch (like Rock of Gibraltar red hatch!)
        if (poly.hatched) {
          ctx.clip();
          ctx.strokeStyle = col;
          ctx.lineWidth = 3 / (scaleBase * zoom);
          ctx.globalAlpha = 0.55;
          for (let d = -img.naturalHeight; d < img.naturalWidth + img.naturalHeight; d += 18) {
            ctx.beginPath(); ctx.moveTo(d, 0); ctx.lineTo(d + img.naturalHeight, img.naturalHeight); ctx.stroke();
          }
        }
      }
      ctx.restore();

      // Animated neon perimeter draw-on
      ctx.save();
      const totalPts = pts.length + (poly.closed !== false ? 1 : 0);
      const drawCount = Math.max(2, Math.floor(totalPts * p));
      ctx.beginPath();
      for (let i = 0; i < drawCount; i++) {
        const pt = pts[i % pts.length];
        i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y);
      }
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.shadowColor = col;
      ctx.shadowBlur = 18;
      ctx.strokeStyle = col;
      ctx.lineWidth = (poly.width ?? 4.5) / (scaleBase * zoom);
      ctx.stroke();
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = (poly.coreWidth ?? 1.6) / (scaleBase * zoom);
      ctx.stroke();
      ctx.restore();
    }

    // 2. Curved animated route/flight/tunnel lines (solid or dashed)
    for (const rt of (opts.routes || [])) {
      const p = ZEM.easeInOut(ZEM.prog(t, rt.t0 ?? 0.5, rt.dur ?? 1.8));
      if (p <= 0.01) continue;
      const a = toPt(rt.from), b = toPt(rt.to);
      const bend = rt.bend ?? -0.18;
      const mx = (a.x + b.x) / 2 - (b.y - a.y) * bend;
      const my = (a.y + b.y) / 2 + (b.x - a.x) * bend;
      const steps = 60;
      const lim = Math.max(2, Math.floor(steps * p));
      const q = (u) => ({
        x: (1 - u) * (1 - u) * a.x + 2 * (1 - u) * u * mx + u * u * b.x,
        y: (1 - u) * (1 - u) * a.y + 2 * (1 - u) * u * my + u * u * b.y,
      });
      ctx.save();
      ctx.beginPath();
      for (let i = 0; i <= lim; i++) {
        const pt = q(i / steps);
        i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y);
      }
      if (rt.dashed) ctx.setLineDash([16 / (scaleBase * zoom), 12 / (scaleBase * zoom)]);
      ctx.shadowColor = rt.color || '#E82B2B';
      ctx.shadowBlur = 14;
      ctx.strokeStyle = rt.color || '#E82B2B';
      ctx.lineWidth = (rt.width ?? 5) / (scaleBase * zoom);
      ctx.lineCap = 'round';
      ctx.stroke();
      ctx.setLineDash([]);
      // Glowing leading spark
      const head = q(lim / steps);
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(head.x, head.y, 6 / (scaleBase * zoom), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 3. Clean tracked map pins & pulsing rings
    for (const pin of (opts.pins || [])) {
      const ep = ZEM.easeOut(ZEM.prog(t, pin.t0 ?? 0.2, 0.5));
      if (ep <= 0.01) continue;
      const pt = toPt(pin);
      const col = pin.color || '#38BDF8';
      const inv = 1 / (scaleBase * zoom);
      ctx.save();
      ctx.globalAlpha = ep;
      const pulse = 1 + 0.55 * ((t * 1.1) % 1);
      ctx.strokeStyle = col;
      ctx.globalAlpha = ep * (1 - ((t * 1.1) % 1)) * 0.7;
      ctx.lineWidth = 2.5 * inv;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 14 * pulse * inv, 0, Math.PI * 2); ctx.stroke();

      ctx.globalAlpha = ep;
      ctx.fillStyle = col;
      ctx.beginPath(); ctx.arc(pt.x, pt.y, 7 * inv, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 2.2 * inv;
      ctx.stroke();

      if (pin.label) {
        ctx.font = `800 ${Math.round(24 * inv)}px ${ZEM.FONT_UI}`;
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(0,0,0,0.9)';
        ctx.shadowBlur = 10 * inv;
        ctx.fillText(pin.label.toUpperCase(), pt.x + 16 * inv, pt.y + 8 * inv);
        if (pin.sub) {
          ctx.font = `600 ${Math.round(16 * inv)}px ${ZEM.FONT_MONO}`;
          ctx.fillStyle = col;
          ctx.fillText(pin.sub, pt.x + 16 * inv, pt.y + 30 * inv);
        }
      }
      ctx.restore();
    }

    ctx.restore();

    // Cinema edge vignette + optional HUD glass pill + optional radial travel clock
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.55)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);

    if (opts.pill) {
      ZEM.drawGlassPill(ctx, 76, 60, opts.pill.title, opts.pill.sub || '', {
        accent: opts.pill.accent || '#38BDF8',
        p: ZEM.prog(t, 0.25, 0.55),
      });
    }
    if (opts.clock) {
      const ck = opts.clock;
      const cp = ZEM.easeInOut(ZEM.prog(t, ck.t0 ?? 1.0, ck.dur ?? 1.8));
      const val = Math.round(ZEM.lerp(ck.from ?? 64, ck.to ?? 16, cp));
      const cx = ck.x ?? W - 210, cy = ck.y ?? 180, r = 56;
      ctx.save();
      ctx.fillStyle = 'rgba(10, 20, 30, 0.84)';
      ctx.beginPath(); ctx.arc(cx, cy, r + 10, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      ctx.fillStyle = ck.color || '#E82B2B';
      ctx.beginPath(); ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r - 4, -Math.PI / 2, -Math.PI / 2 + (val / 60) * Math.PI * 2);
      ctx.closePath(); ctx.fill();
      ctx.font = `800 32px ${ZEM.FONT_UI}`;
      ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center';
      ctx.fillText(`${val} MIN`, cx, cy + r + 42);
      ctx.restore();
    }
  },

  // ---------------------------------------------------------------------------
  // 3. VIEWFINDER-FRAMED FOOTAGE & ARCHIVAL PHOTO (Ref 1 Signature Unifier!)
  // ---------------------------------------------------------------------------

  drawViewfinderFrame(ctx, img, opts, t, dur = 5.0) {
    const { W, H } = ZEM;
    const zoom = ZEM.lerp(1.0, 1.08, ZEM.clamp(t / Math.max(0.1, dur)));
    const padX = opts.padX ?? 116, padY = opts.padY ?? 76;
    const fw = W - padX * 2, fh = H - padY * 2;

    // Blurred moody matching backdrop
    ctx.save();
    ctx.fillStyle = '#071018';
    ctx.fillRect(0, 0, W, H);
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.filter = 'blur(26px) brightness(0.32) saturate(0.75)';
      ZEM._drawCover(ctx, img, 0, 0, W, H, 1.12);
      ctx.filter = 'none';
    }
    ctx.restore();

    // Inner framed media with drop shadow
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.72)';
    ctx.shadowBlur = 42;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = '#0B1218';
    ctx.fillRect(padX, padY, fw, fh);
    ctx.shadowBlur = 0;

    ctx.beginPath();
    ctx.rect(padX, padY, fw, fh);
    ctx.clip();
    if (img && img.complete && img.naturalWidth > 0) {
      ZEM._drawCover(ctx, img, padX, padY, fw, fh, zoom);
    }
    ctx.restore();

    // Crisp minimal white corner L-brackets
    const bLen = 22, gap = 6;
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.72)';
    ctx.lineWidth = 2.2;
    const corners = [
      [padX - gap, padY - gap, 1, 1],
      [padX + fw + gap, padY - gap, -1, 1],
      [padX - gap, padY + fh + gap, 1, -1],
      [padX + fw + gap, padY + fh + gap, -1, -1],
    ];
    for (const [cx, cy, dx, dy] of corners) {
      ctx.beginPath();
      ctx.moveTo(cx, cy + dy * bLen);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx + dx * bLen, cy);
      ctx.stroke();
    }
    ctx.restore();

    if (opts.caption) {
      ZEM.drawGlassPill(ctx, padX + 26, padY + fh - 102, opts.caption, opts.sub || '', {
        accent: opts.accent || '#FFFFFF',
        p: ZEM.prog(t, 0.3, 0.5),
      });
    }
  },

  // ---------------------------------------------------------------------------
  // 4. DATA & VISUAL-ESSAY INFOGRAPHICS (Ref 1 Maldives Masterclass Suite!)
  // ---------------------------------------------------------------------------

  /**
   * Animated Projection Line Chart with Shaded Uncertainty Fan-Cone (Ref 1 05:24–05:42)
   */
  drawProjectionChart(ctx, opts, t) {
    ZEM.drawStudioBoard(ctx, t, 'navy');
    const { W, H } = ZEM;
    const x0 = 180, y0 = 180, cw = 1520, ch = 680;
    const x1 = x0 + cw, y1 = y0 + ch;
    const [xMin, xMax] = opts.xRange || [1990, 2100];
    const [yMin, yMax] = opts.yRange || [0, 100];
    const mapX = (v) => x0 + ((v - xMin) / (xMax - xMin)) * cw;
    const mapY = (v) => y1 - ((v - yMin) / (yMax - yMin)) * ch;

    // Header
    ctx.save();
    ctx.font = `700 26px ${ZEM.FONT_UI}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText((opts.title || 'PROJECTION MODEL').toUpperCase(), W / 2, 108);
    ctx.restore();

    // Subtle horizontal grid + labels
    ctx.save();
    ctx.font = `500 17px ${ZEM.FONT_MONO}`;
    for (const yv of (opts.yTicks || [0, 25, 50, 75, 100])) {
      const py = mapY(yv);
      ctx.strokeStyle = 'rgba(255,255,255,0.08)';
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x0, py); ctx.lineTo(x1, py); ctx.stroke();
      ctx.fillStyle = '#8FA6B8';
      ctx.textAlign = 'right';
      ctx.fillText(`${yv}${opts.yUnit || ''}`, x0 - 18, py + 6);
    }
    for (const xv of (opts.xTicks || [1992, 2020, 2040, 2060, 2080, 2100])) {
      const px = mapX(xv);
      ctx.fillStyle = '#8FA6B8';
      ctx.textAlign = 'center';
      ctx.fillText(String(xv), px, y1 + 36);
    }
    ctx.restore();

    // Historical line draw-on
    const hist = opts.historical || [];
    const pHist = ZEM.easeInOut(ZEM.prog(t, 0.3, 1.8));
    if (hist.length >= 2 && pHist > 0.01) {
      ctx.save();
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#38BDF8'; ctx.shadowBlur = 12;
      ctx.beginPath();
      const last = hist.length - 1;
      const curIdx = pHist * last;
      for (let i = 0; i <= Math.floor(curIdx); i++) {
        const px = mapX(hist[i][0]), py = mapY(hist[i][1]);
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      const lo = Math.floor(curIdx), hi = Math.min(last, lo + 1), frac = curIdx - lo;
      const lx = mapX(ZEM.lerp(hist[lo][0], hist[hi][0], frac));
      const ly = mapY(ZEM.lerp(hist[lo][1], hist[hi][1], frac));
      ctx.lineTo(lx, ly);
      ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(lx, ly, 7, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Fan-cone uncertainty projection band
    const fan = opts.fan; // { start:[x,y], low:[x,y], high:[x,y], label, sub, lowLabel, highLabel }
    const pFan = ZEM.easeInOut(ZEM.prog(t, 2.2, 1.8));
    if (fan && pFan > 0.01) {
      const sx = mapX(fan.start[0]), sy = mapY(fan.start[1]);
      const ex = mapX(ZEM.lerp(fan.start[0], fan.high[0], pFan));
      const eyHi = mapY(ZEM.lerp(fan.start[1], fan.high[1], pFan));
      const eyLo = mapY(ZEM.lerp(fan.start[1], fan.low[1], pFan));

      ctx.save();
      const grad = ctx.createLinearGradient(sx, sy, ex, eyHi);
      grad.addColorStop(0, 'rgba(245, 158, 11, 0.14)');
      grad.addColorStop(1, 'rgba(245, 158, 11, 0.48)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(sx, sy); ctx.lineTo(ex, eyHi); ctx.lineTo(ex, eyLo); ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, eyHi); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(ex, eyLo); ctx.stroke();

      if (pFan > 0.65) {
        const lp = ZEM.easeOut((pFan - 0.65) / 0.35);
        ctx.globalAlpha = lp;
        const lblX = sx + (ex - sx) * 0.44;
        const lblY = eyHi + (eyLo - eyHi) * 0.22 - 42;
        ctx.font = `700 22px ${ZEM.FONT_UI}`;
        ctx.fillStyle = '#FFD400';
        ctx.textAlign = 'center';
        ctx.fillText(fan.label || 'PROJECTION RANGE', lblX, lblY);
        if (fan.sub) {
          ctx.font = `500 16px ${ZEM.FONT_UI}`;
          ctx.fillStyle = '#E2E8F0';
          ctx.fillText(fan.sub, lblX, lblY + 24);
        }
        ctx.textAlign = 'left';
        ctx.font = `700 22px ${ZEM.FONT_UI}`;
        if (fan.highLabel) ctx.fillText(fan.highLabel, ex + 16, eyHi + 8);
        if (fan.lowLabel) ctx.fillText(fan.lowLabel, ex + 16, eyLo + 8);
      }
      ctx.restore();
    }
  },

  /**
   * Visual Icon-Matrix Explainer (Ref 1 05:48: "SEA FLOODING • ONE BOX = ONE YEAR")
   */
  drawIconMatrix(ctx, opts, t) {
    ZEM.drawStudioBoard(ctx, t, 'navy');
    const { W } = ZEM;
    ctx.save();
    ctx.font = `700 28px ${ZEM.FONT_UI}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText((opts.title || 'FREQUENCY COMPARISON').toUpperCase(), W / 2, 180);
    ctx.restore();

    const rows = opts.rows || [];
    rows.forEach((row, ri) => {
      const y = 390 + ri * 220;
      const cols = row.total || 10;
      const box = 74, gap = 16;
      const startX = 480;

      ctx.save();
      ctx.font = `700 24px ${ZEM.FONT_UI}`;
      ctx.fillStyle = row.labelColor || '#94A3B8';
      ctx.textAlign = 'right';
      ctx.fillText(row.label.toUpperCase(), startX - 48, y + 46);
      ctx.restore();

      const activeSet = new Set(row.activeIndices || []);
      for (let i = 0; i < cols; i++) {
        const active = activeSet.has(i);
        const delay = (row.t0 ?? (0.4 + ri * 1.4)) + i * 0.09;
        const p = ZEM.spring(ZEM.prog(t, delay, 0.45));
        const bx = startX + i * (box + gap);
        ctx.save();
        ctx.translate(bx + box / 2, y + box / 2);
        ctx.scale(0.6 + 0.4 * ZEM.clamp(p, 0, 1.08), 0.6 + 0.4 * ZEM.clamp(p, 0, 1.08));
        ctx.globalAlpha = ZEM.clamp(p, 0, 1);
        ctx.beginPath();
        ctx.roundRect(-box / 2, -box / 2, box, box, 12);
        ctx.fillStyle = active ? (row.activeBg || '#F59E0B') : 'rgba(30, 50, 68, 0.72)';
        ctx.fill();
        ctx.strokeStyle = active ? 'rgba(255,255,255,0.45)' : 'rgba(148,163,184,0.22)';
        ctx.lineWidth = 1.6;
        ctx.stroke();

        if (active) {
          // Crisp minimalist wave / alert glyph
          ctx.strokeStyle = '#0B141E';
          ctx.lineWidth = 4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(-18, 2);
          ctx.bezierCurveTo(-10, -10, -2, 12, 6, 0);
          ctx.bezierCurveTo(12, -8, 16, 4, 20, 0);
          ctx.stroke();
        }
        ctx.restore();
      }
    });
  },

  /**
   * Minimalist Dark-Glass Technical Process Flow Diagram (Ref 1 06:48–06:54 Desalination)
   */
  drawProcessFlow(ctx, opts, t) {
    ZEM.drawStudioBoard(ctx, t, 'obsidian');
    const nodes = opts.nodes || []; // [{ id, x, y, w, h, title, sub, color, t0 }]
    const edges = opts.edges || []; // [{ from, to, label, color, t0 }]
    const byId = Object.fromEntries(nodes.map((n) => [n.id, n]));

    if (opts.title) ZEM.drawHeader(ctx, opts.title, opts.subtitle || '', opts.badge || '', ZEM.prog(t, 0.05, 0.5));

    // Draw animated dashed particle connectors
    for (const e of edges) {
      const a = byId[e.from], b = byId[e.to];
      if (!a || !b) continue;
      const ep = ZEM.easeInOut(ZEM.prog(t, e.t0 ?? 0.6, 0.7));
      if (ep <= 0.01) continue;
      const sx = a.x + (a.x < b.x ? a.w / 2 : (a.x > b.x ? -a.w / 2 : 0));
      const sy = a.y + (a.y < b.y ? a.h / 2 : (a.y > b.y ? -a.h / 2 : 0));
      const ex = b.x + (a.x < b.x ? -b.w / 2 : (a.x > b.x ? b.w / 2 : 0));
      const ey = b.y + (a.y < b.y ? -b.h / 2 : (a.y > b.y ? b.h / 2 : 0));
      const cx = ZEM.lerp(sx, ex, ep), cy = ZEM.lerp(sy, ey, ep);

      ctx.save();
      ctx.strokeStyle = e.color || '#38BDF8';
      ctx.lineWidth = 3;
      ctx.setLineDash([10, 8]);
      ctx.lineDashOffset = -t * 42;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(cx, cy); ctx.stroke();
      ctx.setLineDash([]);
      if (e.label && ep > 0.7) {
        ctx.font = `600 16px ${ZEM.FONT_MONO}`;
        ctx.fillStyle = e.color || '#94A3B8';
        ctx.textAlign = 'center';
        ctx.fillText(e.label, (sx + ex) / 2, (sy + ey) / 2 - 14);
      }
      ctx.restore();
    }

    // Draw dark-glass module cards
    for (const n of nodes) {
      const np = ZEM.easeOut(ZEM.prog(t, n.t0 ?? 0.2, 0.55));
      if (np <= 0.01) continue;
      const col = n.color || '#38BDF8';
      ctx.save();
      ctx.globalAlpha = np;
      ctx.translate(n.x, n.y + (1 - np) * 16);
      ctx.fillStyle = 'rgba(13, 28, 40, 0.86)';
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-n.w / 2, -n.h / 2, n.w, n.h, 14);
      ctx.fill(); ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = `700 22px ${ZEM.FONT_UI}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(n.title.toUpperCase(), 0, n.sub ? -4 : 7);
      if (n.sub) {
        ctx.font = `500 16px ${ZEM.FONT_UI}`;
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(n.sub, 0, 22);
      }
      ctx.restore();
    }
  },

  /**
   * 3-Card or 4-Card Vertical Rounded Photo Pillars (Ref 1 07:54 & 13:42)
   */
  drawPillarCards(ctx, cards, opts, t) {
    ZEM.drawStudioBoard(ctx, t, opts.bg || 'obsidian');
    const { W } = ZEM;
    if (opts.title) {
      ctx.save();
      ctx.font = `700 36px ${ZEM.FONT_UI}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.fillText(opts.title, W / 2, 138);
      ctx.restore();
    }
    const n = cards.length;
    const cw = n <= 3 ? 340 : 285, ch = 540, gap = 36;
    const totalW = n * cw + (n - 1) * gap;
    const startX = (W - totalW) / 2;
    const y = 210;

    cards.forEach((c, i) => {
      const p = ZEM.easeOut(ZEM.prog(t, c.t0 ?? (0.25 + i * 0.55), 0.6));
      if (p <= 0.01) return;
      const x = startX + i * (cw + gap);
      const oy = (1 - p) * 42;
      ctx.save();
      ctx.globalAlpha = p;
      ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 28; ctx.shadowOffsetY = 12;
      ctx.beginPath();
      ctx.roundRect(x, y + oy, cw, ch, 18);
      ctx.fillStyle = '#0F1F2C';
      ctx.fill();
      ctx.shadowBlur = 0;

      ctx.save();
      ctx.clip();
      if (c.img && c.img.complete && c.img.naturalWidth > 0) {
        ZEM._drawCover(ctx, c.img, x, y + oy, cw, ch, 1.02 + 0.05 * ZEM.clamp(t / 6));
      }
      ctx.restore();

      ctx.strokeStyle = 'rgba(255,255,255,0.22)';
      ctx.lineWidth = 1.8;
      ctx.stroke();

      ctx.font = `700 24px ${ZEM.FONT_UI}`;
      ctx.fillStyle = '#E2E8F0';
      ctx.textAlign = 'center';
      ctx.fillText(c.label, x + cw / 2, y + oy + ch + 46);
      ctx.restore();
    });
  },

  /**
   * 4-Card Numbered Dark-Glass Challenge Grid (Ref 1 13:00)
   */
  drawChallengeGrid(ctx, items, opts, t) {
    ZEM.drawStudioBoard(ctx, t, 'obsidian');
    const { W } = ZEM;
    ctx.save();
    ctx.font = `700 32px ${ZEM.FONT_UI}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText((opts.title || 'KEY ENGINEERING CHALLENGES').toUpperCase(), W / 2, 240);
    ctx.restore();

    const n = items.length;
    const cw = 300, ch = 340, gap = 34;
    const startX = (W - (n * cw + (n - 1) * gap)) / 2;
    const y = 340;
    items.forEach((it, i) => {
      const p = ZEM.easeOut(ZEM.prog(t, it.t0 ?? (0.2 + i * 0.45), 0.55));
      if (p <= 0.01) return;
      const x = startX + i * (cw + gap);
      const oy = (1 - p) * 28;
      const col = it.color || '#38BDF8';
      ctx.save();
      ctx.globalAlpha = p;
      ctx.fillStyle = 'rgba(15, 29, 42, 0.88)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.24)';
      ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(x, y + oy, cw, ch, 16); ctx.fill(); ctx.stroke();

      ctx.textAlign = 'center';
      ctx.font = `700 20px ${ZEM.FONT_MONO}`;
      ctx.fillStyle = col;
      ctx.fillText(`0${i + 1}`, x + cw / 2, y + oy + 52);

      // Bold minimalist symbol / metric
      ctx.font = `800 64px ${ZEM.FONT_UI}`;
      ctx.fillStyle = col;
      ctx.fillText(it.glyph || '●', x + cw / 2, y + oy + 166);

      ctx.font = `700 26px ${ZEM.FONT_UI}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(it.label, x + cw / 2, y + oy + 258);
      if (it.sub) {
        ctx.font = `500 17px ${ZEM.FONT_UI}`;
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(it.sub, x + cw / 2, y + oy + 292);
      }
      ctx.restore();
    });
  },

  /**
   * 50/50 Vertical Split-Screen Comparison (Ref 1 08:30, 10:06, 12:06)
   */
  drawSplitComparison(ctx, imgL, imgR, opts, t, dur = 5.0) {
    const { W, H } = ZEM;
    const z = ZEM.lerp(1.0, 1.07, ZEM.clamp(t / Math.max(0.1, dur)));
    const half = W / 2;

    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, half - 2, H); ctx.clip();
    if (imgL && imgL.complete && imgL.naturalWidth > 0) ZEM._drawCover(ctx, imgL, 0, 0, half, H, z);
    ctx.restore();

    ctx.save();
    ctx.beginPath(); ctx.rect(half + 2, 0, half - 2, H); ctx.clip();
    if (imgR && imgR.complete && imgR.naturalWidth > 0) ZEM._drawCover(ctx, imgR, half, 0, half, H, z);
    ctx.restore();

    // Crisp vertical seam
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(half - 2, 0, 4, H);

    if (opts.leftLabel) {
      ZEM.drawGlassPill(ctx, half / 2, H - 126, opts.leftLabel, opts.leftSub || '', {
        align: 'center', accent: opts.leftColor || '#38BDF8', p: ZEM.prog(t, 0.25, 0.5),
      });
    }
    if (opts.rightLabel) {
      ZEM.drawGlassPill(ctx, half + half / 2, H - 126, opts.rightLabel, opts.rightSub || '', {
        align: 'center', accent: opts.rightColor || '#FFD400', p: ZEM.prog(t, 0.65, 0.5),
      });
    }
  },

  /**
   * 2x2 Animated Quad-Grid City/Case Reveal (Ref 1 14:06–14:12: dimmed -> lights up one-by-one!)
   */
  drawQuadCityGrid(ctx, tiles, t, dur = 6.0) {
    const { W, H } = ZEM;
    const pad = 12, tw = (W - pad * 3) / 2, th = (H - pad * 3) / 2;
    ctx.fillStyle = '#060B10';
    ctx.fillRect(0, 0, W, H);

    tiles.slice(0, 4).forEach((tile, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const x = pad + col * (tw + pad), y = pad + row * (th + pad);
      const lit = ZEM.easeOut(ZEM.prog(t, tile.t0 ?? (0.5 + i * 0.9), 0.55));
      ctx.save();
      ctx.beginPath(); ctx.roundRect(x, y, tw, th, 8); ctx.clip();
      if (tile.img && tile.img.complete && tile.img.naturalWidth > 0) {
        const z = 1.0 + 0.05 * lit;
        ZEM._drawCover(ctx, tile.img, x, y, tw, th, z);
      }
      // Dark overlay fades away when this quadrant illuminates
      ctx.fillStyle = `rgba(6, 12, 18, ${ZEM.lerp(0.76, 0.08, lit)})`;
      ctx.fillRect(x, y, tw, th);
      ctx.restore();

      if (lit > 0.15 && tile.label) {
        ctx.save();
        ctx.globalAlpha = lit;
        ctx.font = `800 32px ${ZEM.FONT_UI}`;
        ctx.fillStyle = '#FFFFFF';
        ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 12;
        ctx.fillText(tile.label.toUpperCase(), x + 28, y + th - 30);
        ctx.restore();
      }
    });
  },

  /**
   * Tactile Off-White Sketch-Paper Diagram Surface (Ref 2 04:12–04:18, 05:42–05:54)
   */
  drawSketchPaperSurface(ctx) {
    const { W, H } = ZEM;
    const g = ctx.createRadialGradient(W / 2, H / 2, 120, W / 2, H / 2, W * 0.72);
    g.addColorStop(0, '#F5F4F0');
    g.addColorStop(1, '#DCD9D0');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.strokeStyle = 'rgba(30,40,50,0.045)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.restore();
  },

  // ---------------------------------------------------------------------------
  // 5. ARCHIVAL TORN-PAPER PROOF DOCS, ARROWS, KEN BURNS & BRAND STINGER
  // ---------------------------------------------------------------------------

  drawTornPaperRect(ctx, x, y, w, h, seed = 7, fill = '#F4EFE4') {
    const rand = (i) => {
      const s = Math.sin(i * 127.1 + seed * 311.7) * 43758.5453;
      return s - Math.floor(s);
    };
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,0.62)';
    ctx.shadowBlur = 32;
    ctx.shadowOffsetY = 14;
    ctx.beginPath();
    const stepsX = 36, stepsY = 22;
    ctx.moveTo(x, y);
    for (let i = 1; i <= stepsX; i++) ctx.lineTo(x + (w * i) / stepsX, y + (rand(i) - 0.5) * 6);
    for (let i = 1; i <= stepsY; i++) ctx.lineTo(x + w + (rand(100 + i) - 0.5) * 6, y + (h * i) / stepsY);
    for (let i = 1; i <= stepsX; i++) ctx.lineTo(x + w - (w * i) / stepsX, y + h + (rand(200 + i) - 0.5) * 6);
    for (let i = 1; i <= stepsY; i++) ctx.lineTo(x + (rand(300 + i) - 0.5) * 6, y + h - (h * i) / stepsY);
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
    ctx.restore();
  },

  drawMaskingTape(ctx, cx, cy, angleDeg, len = 115, wid = 30) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((angleDeg * Math.PI) / 180);
    ctx.fillStyle = 'rgba(232, 222, 192, 0.72)';
    ctx.fillRect(-len / 2, -wid / 2, len, wid);
    ctx.strokeStyle = 'rgba(255,255,255,0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(-len / 2, -wid / 2, len, wid);
    ctx.restore();
  },

  drawTornPaperPhoto(ctx, img, x, y, w, h, caption = '', angleDeg = -1.2, p = 1) {
    const ep = ZEM.easeOut(p);
    ctx.save();
    ctx.globalAlpha = ep;
    ctx.translate(x + w / 2, y + h / 2 + (1 - ep) * 40);
    ctx.rotate((angleDeg * Math.PI) / 180);
    const pad = 18;
    const capH = caption ? 48 : 0;
    ZEM.drawTornPaperRect(ctx, -w / 2 - pad, -h / 2 - pad, w + pad * 2, h + pad * 2 + capH, 13);
    if (img && img.complete && img.naturalWidth > 0) {
      ZEM._drawCover(ctx, img, -w / 2, -h / 2, w, h, 1.0);
    }
    if (caption) {
      ctx.font = `700 20px ${ZEM.FONT_MONO}`;
      ctx.fillStyle = '#222222';
      ctx.fillText(caption.toUpperCase(), -w / 2 + 6, h / 2 + 34);
    }
    ZEM.drawMaskingTape(ctx, -w / 2 - 2, -h / 2 - 4, -34, 110, 28);
    ZEM.drawMaskingTape(ctx, w / 2 + 2, -h / 2 - 4, 34, 110, 28);
    ctx.restore();
  },

  drawProofDocument(ctx, opts, t) {
    const { source, date, headline, paragraphs, highlightIdx = 1, stamp = '', bgImg = null } = opts;
    if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
      ctx.save();
      ctx.filter = 'blur(18px) brightness(0.28) saturate(0.45)';
      ZEM._drawCover(ctx, bgImg, 0, 0, ZEM.W, ZEM.H, 1.08);
      ctx.filter = 'none';
      ctx.restore();
    } else {
      ZEM.drawStudioBoard(ctx, t, 'obsidian');
    }

    const enter = ZEM.easeOut(ZEM.prog(t, 0, 0.7));
    const zoom = ZEM.lerp(0.95, 1.04, ZEM.clamp(t / 7.0));
    const cardW = 1280, cardH = 780;
    ctx.save();
    ctx.translate(ZEM.W / 2, ZEM.H / 2 + (1 - enter) * 40);
    ctx.scale(zoom, zoom);
    ctx.rotate((ZEM.lerp(-1.6, -0.35, ZEM.clamp(t / 7.0)) * Math.PI) / 180);

    ZEM.drawTornPaperRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 29, '#F7F4EC');

    ctx.fillStyle = '#181A1C';
    ctx.fillRect(-cardW / 2 + 56, -cardH / 2 + 52, cardW - 112, 4);
    ctx.font = `800 22px ${ZEM.FONT_SERIF}`;
    ctx.fillStyle = '#B81D18';
    ctx.fillText((source || 'PRIMARY SOURCE ARCHIVE').toUpperCase(), -cardW / 2 + 56, -cardH / 2 + 40);
    ctx.font = `600 18px ${ZEM.FONT_MONO}`;
    ctx.fillStyle = '#555A60';
    ctx.textAlign = 'right';
    ctx.fillText(date || 'VERIFIED REPORT', cardW / 2 - 56, -cardH / 2 + 40);
    ctx.textAlign = 'left';

    ctx.font = `700 42px ${ZEM.FONT_SERIF}`;
    ctx.fillStyle = '#111315';
    const hLines = ZEM.wrapText(ctx, headline, cardW - 120);
    let cy = -cardH / 2 + 114;
    for (const ln of hLines) { ctx.fillText(ln, -cardW / 2 + 56, cy); cy += 50; }
    ctx.fillStyle = '#D5CFC0';
    ctx.fillRect(-cardW / 2 + 56, cy - 18, cardW - 112, 2);
    cy += 24;

    ctx.font = `400 27px ${ZEM.FONT_SERIF}`;
    const hlProg = ZEM.easeInOut(ZEM.prog(t, 1.0, 1.7));
    paragraphs.forEach((para, idx) => {
      const lines = ZEM.wrapText(ctx, para, cardW - 120);
      lines.forEach((ln, li) => {
        if (idx === highlightIdx) {
          const lineP = ZEM.clamp(hlProg * lines.length - li, 0, 1);
          const lw = ctx.measureText(ln).width;
          if (lineP > 0) {
            ctx.fillStyle = 'rgba(255, 212, 0, 0.78)';
            ctx.fillRect(-cardW / 2 + 52, cy - 27, (lw + 10) * lineP, 35);
          }
        }
        ctx.fillStyle = idx === highlightIdx ? '#0B0D0F' : '#3C4045';
        ctx.fillText(ln, -cardW / 2 + 56, cy);
        cy += 40;
      });
      cy += 18;
    });

    if (stamp) {
      // Positioned cleanly in bottom-right margin below body text (never overlaps text!)
      const sp = ZEM.spring(ZEM.prog(t, 2.0, 0.45));
      const sy = Math.min(cardH / 2 - 66, Math.max(cy + 28, cardH / 2 - 96));
      ctx.save();
      ctx.translate(cardW / 2 - 220, sy);
      ctx.rotate(-0.14);
      ctx.scale(0.55 + 0.45 * sp, 0.55 + 0.45 * sp);
      ctx.globalAlpha = ZEM.clamp(sp, 0, 0.9);
      ctx.strokeStyle = '#C91D1D'; ctx.lineWidth = 6;
      ctx.strokeRect(-155, -36, 310, 72);
      ctx.font = `900 38px ${ZEM.FONT_DISPLAY}`;
      ctx.fillStyle = '#C91D1D'; ctx.textAlign = 'center';
      ctx.fillText(stamp.toUpperCase(), 0, 14);
      ctx.restore();
    }
    ctx.restore();
  },

  drawCurvedArrow(ctx, x1, y1, cx, cy, x2, y2, p = 1, color = '#E82B2B') {
    const ep = ZEM.easeOut(p);
    if (ep <= 0.02) return;
    ctx.save();
    ctx.lineCap = 'round';
    const steps = Math.max(8, Math.floor(40 * ep));
    const pt = (u) => ({
      x: (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * cx + u * u * x2,
      y: (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * cy + u * u * y2,
    });
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const q = pt((i / 40) * ep);
      i === 0 ? ctx.moveTo(q.x, q.y) : ctx.lineTo(q.x, q.y);
    }
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 12; ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = 7; ctx.stroke();
    if (ep > 0.75) {
      const tip = pt(ep), prev = pt(Math.max(0, ep - 0.04));
      ctx.translate(tip.x, tip.y);
      ctx.rotate(Math.atan2(tip.y - prev.y, tip.x - prev.x));
      ctx.beginPath();
      ctx.moveTo(14, 0); ctx.lineTo(-20, -14); ctx.lineTo(-12, 0); ctx.lineTo(-20, 14); ctx.closePath();
      ctx.fillStyle = color; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
      ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  },

  drawKenBurnsPlate(ctx, img, t, dur, opts = {}) {
    const { z0 = 1.02, z1 = 1.12, dx0 = 0, dx1 = -20, dy0 = 0, dy1 = -10, darkScrim = 0.22 } = opts;
    const f = ZEM.clamp(t / Math.max(0.1, dur));
    ctx.save();
    ctx.fillStyle = '#05080B';
    ctx.fillRect(0, 0, ZEM.W, ZEM.H);
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.translate(ZEM.lerp(dx0, dx1, f), ZEM.lerp(dy0, dy1, f));
      ZEM._drawCover(ctx, img, 0, 0, ZEM.W, ZEM.H, ZEM.lerp(z0, z1, f));
    }
    ctx.restore();
    if (darkScrim > 0) {
      const g = ctx.createLinearGradient(0, 0, 0, ZEM.H);
      g.addColorStop(0, `rgba(5,10,14,${darkScrim * 0.65})`);
      g.addColorStop(0.5, `rgba(5,10,14,${darkScrim * 0.15})`);
      g.addColorStop(1, `rgba(5,10,14,${darkScrim * 1.05})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, ZEM.W, ZEM.H);
    }
  },

  drawBrandStinger(ctx, t, brandName = 'MERIDIAN', monogram = 'M', tagline = 'ENGINEERING • SCIENCE • WORLD SCALE') {
    const { W, H } = ZEM;
    const g = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.65);
    g.addColorStop(0, '#122620'); g.addColorStop(0.55, '#080F0D'); g.addColorStop(1, '#040607');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    const pop = ZEM.spring(ZEM.prog(t, 0.08, 0.55));
    const fadeOut = 1 - ZEM.prog(t, 1.65, 0.35);
    ctx.save();
    ctx.globalAlpha = ZEM.clamp(fadeOut, 0, 1);
    ctx.translate(W / 2, H / 2 - 22);
    const sc = 0.45 + 0.55 * pop;
    ctx.scale(sc, sc);

    const halo = ctx.createRadialGradient(0, 0, 20, 0, 0, 210);
    halo.addColorStop(0, 'rgba(45, 212, 191, 0.28)'); halo.addColorStop(1, 'rgba(45, 212, 191, 0)');
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, 210, 0, Math.PI * 2); ctx.fill();

    const s = 172, r = 34;
    ctx.beginPath(); ctx.roundRect(-s / 2, -s / 2, s, s, r);
    const bg = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
    bg.addColorStop(0, '#1CA368'); bg.addColorStop(1, '#0C5838');
    ctx.fillStyle = bg; ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 32; ctx.fill();
    ctx.lineWidth = 3.5; ctx.strokeStyle = 'rgba(245, 197, 66, 0.85)'; ctx.stroke();
    ctx.shadowBlur = 0;

    ctx.font = `900 104px ${ZEM.FONT_DISPLAY}`;
    ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(monogram, 0, 5);
    ctx.restore();

    const tp = ZEM.easeOut(ZEM.prog(t, 0.36, 0.5));
    ctx.save();
    ctx.globalAlpha = tp * ZEM.clamp(fadeOut, 0, 1);
    ctx.textAlign = 'center';
    ctx.font = `800 46px ${ZEM.FONT_UI}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(brandName.split('').join(' '), W / 2, H / 2 + 124 + (1 - tp) * 16);
    ctx.font = `600 16px ${ZEM.FONT_MONO}`;
    ctx.fillStyle = ZEM.COLORS.gold;
    ctx.fillText(tagline, W / 2, H / 2 + 160 + (1 - tp) * 16);
    ctx.restore();
  },

  drawChapterCard(ctx, title, subtitle = '', kicker = '', t = 0, dur = 2.8) {
    ZEM.drawStudioBoard(ctx, t, 'obsidian');
    const pIn = ZEM.easeOut(ZEM.prog(t, 0.05, 0.5));
    const pOut = 1 - ZEM.prog(t, dur - 0.42, 0.42);
    ctx.save();
    ctx.globalAlpha = pIn * ZEM.clamp(pOut, 0, 1);
    ctx.textAlign = 'center';
    if (kicker) {
      ctx.font = `700 19px ${ZEM.FONT_MONO}`;
      ctx.fillStyle = ZEM.COLORS.cyan;
      ctx.fillText(kicker.toUpperCase(), ZEM.W / 2, ZEM.H / 2 - 72 + (1 - pIn) * 14);
    }
    ctx.font = `800 76px ${ZEM.FONT_UI}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(0,0,0,0.65)'; ctx.shadowBlur = 22;
    ctx.fillText(title, ZEM.W / 2, ZEM.H / 2 + 12 + (1 - pIn) * 20);
    ctx.shadowBlur = 0;

    const rw = 220 * pIn;
    ctx.fillStyle = ZEM.COLORS.gold;
    ctx.fillRect(ZEM.W / 2 - rw / 2, ZEM.H / 2 + 40, rw, 4);

    if (subtitle) {
      ctx.font = `500 26px ${ZEM.FONT_UI}`;
      ctx.fillStyle = ZEM.COLORS.muted;
      ctx.fillText(subtitle, ZEM.W / 2, ZEM.H / 2 + 94 + (1 - pIn) * 14);
    }
    ctx.restore();
  },

  _drawCover(ctx, img, x, y, w, h, zoom = 1.0) {
    const ir = img.naturalWidth / img.naturalHeight;
    const tr = w / h;
    let dw = w, dh = h;
    if (ir > tr) dw = h * ir;
    else dh = w / ir;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    ctx.scale(zoom, zoom);
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  },

  wrapText(ctx, text, maxW) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const cand = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(cand).width > maxW && cur) { lines.push(cur); cur = w; }
      else cur = cand;
    }
    if (cur) lines.push(cur);
    return lines;
  },

  // ---------------------------------------------------------------------------
  // 6. v3.0 SIX-CHANNEL AI & TECH DOCUMENTARY MODULE SUITE
  //    (ColdFusion · LEMMiNO · Vox · Johnny Harris · MagnatesMedia · Welch Labs)
  // ---------------------------------------------------------------------------

  _grainCanvas: null,
  drawFilmGrain(ctx, t = 0, alpha = 0.042) {
    if (!ZEM._grainCanvas) {
      const gc = document.createElement('canvas');
      gc.width = 160; gc.height = 160;
      const gctx = gc.getContext('2d');
      const img = gctx.createImageData(160, 160);
      for (let i = 0; i < img.data.length; i += 4) {
        const s = Math.sin(i * 12.9898 + 78.233) * 43758.5453;
        const v = Math.floor((s - Math.floor(s)) * 255);
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 255;
      }
      gctx.putImageData(img, 0, 0);
      ZEM._grainCanvas = gc;
    }
    ctx.save();
    ctx.globalAlpha = alpha;
    const pat = ctx.createPattern(ZEM._grainCanvas, 'repeat');
    const ox = Math.floor((t * 179) % 160), oy = Math.floor((t * 107) % 160);
    ctx.translate(-ox, -oy);
    ctx.fillStyle = pat;
    ctx.fillRect(ox, oy, ZEM.W, ZEM.H);
    ctx.restore();
  },

  _drawDustMotes(ctx, t, count = 48, color = 'rgba(210,226,242,0.28)') {
    ctx.save();
    ctx.fillStyle = color;
    for (let i = 0; i < count; i++) {
      const s1 = Math.sin(i * 127.1 + 3.1) * 43758.5453;
      const s2 = Math.sin(i * 269.5 + 17.7) * 43758.5453;
      const s3 = Math.sin(i * 419.2 + 51.3) * 43758.5453;
      const f1 = s1 - Math.floor(s1), f2 = s2 - Math.floor(s2), f3 = s3 - Math.floor(s3);
      const x = ((f1 * ZEM.W + t * (8 + f3 * 16)) % (ZEM.W + 40)) - 20;
      const y = ((f2 * ZEM.H - t * (5 + f1 * 12) + ZEM.H * 4) % (ZEM.H + 40)) - 20;
      const r = 1.1 + f3 * 2.2;
      ctx.globalAlpha = 0.14 + 0.35 * (0.5 + 0.5 * Math.sin(t * 1.4 + i));
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },

  _drawSpacedText(ctx, text, cx, y, spacing = 10, align = 'center') {
    const chars = [...String(text || '')];
    const ws = chars.map((ch) => ctx.measureText(ch).width);
    const total = ws.reduce((a, b) => a + b, 0) + spacing * Math.max(0, chars.length - 1);
    let x = align === 'center' ? cx - total / 2 : (align === 'right' ? cx - total : cx);
    ctx.textAlign = 'center';
    for (let i = 0; i < chars.length; i++) {
      ctx.fillText(chars[i], x + ws[i] / 2, y);
      x += ws[i] + spacing;
    }
    return total;
  },

  /**
   * 1. COLDFUSION — Dark-Mode Chronological Tech-History Timeline & Era Scrubber
   * opts: { title, subtitle, kicker, eras: [{ year, label, sub, stat, color, active, t0 }], activeIdx, progressEnd }
   */
  drawColdFusionTimeline(ctx, opts, t, dur = 7.0) {
    const { W, H } = ZEM;
    // Deep ColdFusion obsidian-charcoal radial canvas
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 60, W * 0.5, H * 0.5, W * 0.72);
    bg.addColorStop(0, '#0D1724');
    bg.addColorStop(0.6, '#060A10');
    bg.addColorStop(1, '#030508');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle precision coordinate grid + crosshairs
    ctx.save();
    ctx.strokeStyle = 'rgba(120,170,220,0.045)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 80) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 80) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.restore();

    ZEM._drawDustMotes(ctx, t, 36, 'rgba(56,189,248,0.22)');

    // Header
    const hp = ZEM.easeOut(ZEM.prog(t, 0.05, 0.55));
    ctx.save();
    ctx.globalAlpha = hp;
    if (opts.kicker) {
      ctx.font = `700 16px ${ZEM.FONT_MONO}`;
      ctx.fillStyle = opts.accent || '#38BDF8';
      ZEM._drawSpacedText(ctx, opts.kicker.toUpperCase(), W / 2, 118, 5, 'center');
    }
    ctx.font = `800 50px ${ZEM.FONT_UI}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.fillText(opts.title || 'THE SEVENTY-YEAR FUSE', W / 2, 178 + (1 - hp) * 14);
    if (opts.subtitle) {
      ctx.font = `500 22px ${ZEM.FONT_UI}`;
      ctx.fillStyle = '#8FA6BC';
      ctx.fillText(opts.subtitle, W / 2, 218 + (1 - hp) * 10);
    }
    ctx.restore();

    // Horizontal chronological timeline rail
    const xL = 150, xR = W - 150, railY = 560;
    const eras = opts.eras || [];
    const n = Math.max(1, eras.length);
    const scrub = ZEM.easeInOut(ZEM.prog(t, 0.35, Math.max(1.5, dur - 1.2))) * (opts.progressEnd ?? 1.0);

    // Track base
    ctx.save();
    ctx.strokeStyle = 'rgba(148, 163, 184, 0.22)';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(xL, railY); ctx.lineTo(xR, railY); ctx.stroke();

    // Glowing active beam
    const bx = ZEM.lerp(xL, xR, scrub);
    const rg = ctx.createLinearGradient(xL, 0, bx, 0);
    rg.addColorStop(0, '#38BDF8');
    rg.addColorStop(0.65, '#818CF8');
    rg.addColorStop(1, '#F59E0B');
    ctx.shadowColor = '#38BDF8'; ctx.shadowBlur = 18;
    ctx.strokeStyle = rg;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(xL, railY); ctx.lineTo(bx, railY); ctx.stroke();
    ctx.shadowBlur = 0;

    // Leading glow spark
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(bx, railY, 7, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // Milestone nodes alternating cleanly above & below
    eras.forEach((era, i) => {
      const frac = n === 1 ? 0.5 : i / (n - 1);
      const nx = ZEM.lerp(xL, xR, frac);
      const p = ZEM.easeOut(ZEM.prog(t, era.t0 ?? (0.4 + frac * (dur - 2.0)), 0.55));
      if (p <= 0.01) return;
      const above = i % 2 === 0;
      const col = era.color || '#38BDF8';
      const stemH = above ? -128 : 128;

      ctx.save();
      ctx.globalAlpha = p;

      // Vertical connector hairline
      ctx.strokeStyle = col;
      ctx.globalAlpha = p * 0.65;
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(nx, railY); ctx.lineTo(nx, railY + stemH * p); ctx.stroke();

      // Node ring
      ctx.globalAlpha = p;
      ctx.fillStyle = '#060A10';
      ctx.beginPath(); ctx.arc(nx, railY, 11, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = col; ctx.lineWidth = 3.5; ctx.stroke();
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath(); ctx.arc(nx, railY, 4, 0, Math.PI * 2); ctx.fill();

      // Dark-glass milestone card
      const cw = 320, ch = era.stat ? 156 : 122;
      const cx = ZEM.clamp(nx - cw / 2, 48, W - cw - 48);
      const cy = above ? (railY + stemH - ch - 10) : (railY + stemH + 10);

      ctx.shadowColor = 'rgba(0,0,0,0.6)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
      ctx.fillStyle = 'rgba(11, 18, 28, 0.90)';
      ctx.beginPath(); ctx.roundRect(cx, cy, cw, ch, 10); ctx.fill();
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'transparent';
      ctx.strokeStyle = era.highlight ? col : 'rgba(148,163,184,0.22)';
      ctx.lineWidth = era.highlight ? 2.2 : 1.2;
      ctx.stroke();

      // Top accent line
      ctx.fillStyle = col;
      ctx.fillRect(cx + 16, cy, 68, 3);

      ctx.textAlign = 'left';
      ctx.font = `700 18px ${ZEM.FONT_MONO}`;
      ctx.fillStyle = col;
      ctx.fillText(era.year, cx + 18, cy + 32);

      ctx.font = `700 22px ${ZEM.FONT_UI}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(era.label, cx + 18, cy + 64);

      if (era.sub) {
        ctx.font = `400 15px ${ZEM.FONT_UI}`;
        ctx.fillStyle = '#9BB0C4';
        const lines = ZEM.wrapText(ctx, era.sub, cw - 36);
        lines.slice(0, 2).forEach((ln, li) => ctx.fillText(ln, cx + 18, cy + 90 + li * 20));
      }
      if (era.stat) {
        ctx.font = `800 17px ${ZEM.FONT_MONO}`;
        ctx.fillStyle = '#F59E0B';
        ctx.fillText(era.stat, cx + 18, cy + ch - 16);
      }
      ctx.restore();
    });

    if (opts.footer) {
      ctx.save();
      ctx.font = `500 15px ${ZEM.FONT_MONO}`;
      ctx.fillStyle = 'rgba(148,163,184,0.58)';
      ctx.textAlign = 'center';
      ctx.fillText(opts.footer, W / 2, H - 44);
      ctx.restore();
    }
    ZEM.drawFilmGrain(ctx, t, 0.036);
  },

  /**
   * 2. LEMMiNO — Pitch-Black Minimalist Wide-Tracked Chapter Title Card (02_LEMMiNO signature!)
   */
  drawLemminoChapterCard(ctx, opts, t, dur = 3.2) {
    const { W, H } = ZEM;
    ctx.fillStyle = '#040507';
    ctx.fillRect(0, 0, W, H);
    const rg = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.55);
    rg.addColorStop(0, 'rgba(30, 42, 58, 0.22)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);

    ZEM._drawDustMotes(ctx, t, 42, 'rgba(215,225,235,0.22)');

    const pIn = ZEM.easeOut(ZEM.prog(t, 0.08, 0.72));
    const pOut = 1 - ZEM.easeInOut(ZEM.prog(t, dur - 0.55, 0.55));
    const alpha = pIn * ZEM.clamp(pOut, 0, 1);
    const driftScale = ZEM.lerp(0.97, 1.03, ZEM.clamp(t / Math.max(0.1, dur)));

    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(W / 2, H / 2);
    ctx.scale(driftScale, driftScale);

    // Subtle numeral / act tag
    if (opts.numeral) {
      ctx.font = `600 18px ${ZEM.FONT_MONO}`;
      ctx.fillStyle = opts.accent || '#F59E0B';
      ZEM._drawSpacedText(ctx, String(opts.numeral).toUpperCase(), 0, -76, 8, 'center');
    }

    // Wide-tracked ultra-clean white uppercase title
    ctx.font = `700 58px ${ZEM.FONT_UI}`;
    ctx.fillStyle = '#F8FAFC';
    ctx.shadowColor = 'rgba(255,255,255,0.16)';
    ctx.shadowBlur = 22;
    ZEM._drawSpacedText(ctx, String(opts.title || 'CHAPTER').toUpperCase(), 0, 4, 14, 'center');
    ctx.shadowBlur = 0;

    // Razor-thin expanding hairline rule
    const lineW = 360 * ZEM.easeOut(ZEM.prog(t, 0.25, 0.85));
    const lg = ctx.createLinearGradient(-lineW / 2, 0, lineW / 2, 0);
    lg.addColorStop(0, 'rgba(255,255,255,0)');
    lg.addColorStop(0.5, opts.accent || 'rgba(245,158,11,0.85)');
    lg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.strokeStyle = lg;
    ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(-lineW / 2, 34); ctx.lineTo(lineW / 2, 34); ctx.stroke();

    if (opts.subtitle) {
      ctx.font = `400 22px ${ZEM.FONT_UI}`;
      ctx.fillStyle = '#94A3B8';
      ZEM._drawSpacedText(ctx, opts.subtitle, 0, 78, 3, 'center');
    }
    ctx.restore();
    ZEM.drawFilmGrain(ctx, t, 0.032);
  },

  /**
   * 3. LEMMiNO — Pitch-Black 3D-Drifting Archival Terminal / Evidence Card + Crimson Underline & Bokeh Pull-Out
   * Mirrors Cicada 3301 (00:09, 00:21, 00:45, 00:51): dark tilted card, crimson underline sweep, dramatic pull-out!
   */
  drawLemminoArchivalDrift(ctx, opts, t, dur = 7.0) {
    const { W, H } = ZEM;
    ctx.fillStyle = '#040507';
    ctx.fillRect(0, 0, W, H);
    const rg = ctx.createRadialGradient(W * 0.5, H * 0.48, 30, W * 0.5, H * 0.5, W * 0.6);
    rg.addColorStop(0, 'rgba(24, 30, 40, 0.35)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);

    ZEM._drawDustMotes(ctx, t, 45, 'rgba(220,230,240,0.20)');

    const f = ZEM.clamp(t / Math.max(0.1, dur));
    const pullP = opts.pullOut ? ZEM.easeInOut(ZEM.prog(t, opts.pullOut.t0 ?? (dur * 0.58), 0.75)) : 0;

    // Render tilted dark archival card (blurs cleanly when pullOut triggers!)
    ctx.save();
    if (pullP > 0.02) {
      ctx.filter = `blur(${(pullP * 10).toFixed(1)}px) brightness(${ZEM.lerp(1.0, 0.34, pullP).toFixed(2)})`;
    }
    const cx = W / 2 + ZEM.lerp(-28, 22, f);
    const cy = H / 2 + ZEM.lerp(18, -14, f);
    const rotDeg = ZEM.lerp(opts.rot0 ?? -3.2, opts.rot1 ?? 1.2, f);
    const sc = ZEM.lerp(opts.z0 ?? 0.94, opts.z1 ?? 1.07, f);
    ctx.translate(cx, cy);
    ctx.rotate((rotDeg * Math.PI) / 180);
    ctx.scale(sc, sc);

    const cw = 1120, ch = 660;
    ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 64; ctx.shadowOffsetY = 24;
    ctx.fillStyle = opts.cardBg || '#080B10';
    ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'transparent';

    // Crisp LEMMiNO 2px stark white border
    ctx.strokeStyle = 'rgba(248,250,252,0.88)';
    ctx.lineWidth = 2.4;
    ctx.strokeRect(-cw / 2, -ch / 2, cw, ch);

    // Optional terminal / archive header bar
    ctx.fillStyle = 'rgba(255,255,255,0.06)';
    ctx.fillRect(-cw / 2 + 2, -ch / 2 + 2, cw - 4, 48);
    ctx.font = `700 17px ${ZEM.FONT_MONO}`;
    ctx.fillStyle = opts.headerColor || '#EF4444';
    ctx.textAlign = 'left';
    ctx.fillText(opts.header || 'ARCHIVE RECORD // VERIFIED LOG', -cw / 2 + 28, -ch / 2 + 32);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#94A3B8';
    ctx.fillText(opts.timestamp || '2026', cw / 2 - 28, -ch / 2 + 32);

    // Body lines + animated crimson underline sweep on target line(s)
    ctx.textAlign = 'left';
    const lines = opts.lines || [];
    const ulSet = new Set(opts.underlineIndices || []);
    const ulProg = ZEM.easeInOut(ZEM.prog(t, opts.underlineT0 ?? 1.2, 1.3));
    let ly = -ch / 2 + 124;
    lines.forEach((ln, idx) => {
      const isMono = opts.mono !== false;
      ctx.font = ln.bold
        ? `700 ${ln.size || 30}px ${isMono ? ZEM.FONT_MONO : ZEM.FONT_UI}`
        : `400 ${ln.size || 27}px ${isMono ? ZEM.FONT_MONO : ZEM.FONT_UI}`;
      const text = typeof ln === 'string' ? ln : ln.text;
      const wrapped = ZEM.wrapText(ctx, text, cw - 96);
      wrapped.forEach((wln, wi) => {
        ctx.fillStyle = (typeof ln === 'object' && ln.color) ? ln.color : (ulSet.has(idx) ? '#FFFFFF' : '#CBD5E1');
        ctx.fillText(wln, -cw / 2 + 48, ly);
        if (ulSet.has(idx) && ulProg > 0.01) {
          const lineP = ZEM.clamp(ulProg * wrapped.length - wi, 0, 1);
          const tw = ctx.measureText(wln).width;
          ctx.fillStyle = opts.underlineColor || '#E82B2B';
          ctx.fillRect(-cw / 2 + 48, ly + 8, tw * lineP, 4);
        }
        ly += (ln.size || 27) + 18;
      });
      ly += 14;
    });

    if (opts.stampText) {
      ctx.font = `700 18px ${ZEM.FONT_MONO}`;
      ctx.fillStyle = opts.underlineColor || '#E82B2B';
      ctx.fillText(opts.stampText, -cw / 2 + 48, ch / 2 - 36);
    }
    ctx.restore();

    // LEMMiNO 00:51 Foreground Bokeh Pull-Out Quote!
    if (opts.pullOut && pullP > 0.02) {
      ctx.save();
      ctx.globalAlpha = pullP;
      ctx.translate(W / 2, H / 2 + (1 - pullP) * 18);
      ctx.textAlign = 'center';
      if (opts.pullOut.kicker) {
        ctx.font = `700 18px ${ZEM.FONT_MONO}`;
        ctx.fillStyle = opts.pullOut.color || '#EF4444';
        ZEM._drawSpacedText(ctx, opts.pullOut.kicker.toUpperCase(), 0, -56, 6, 'center');
      }
      ctx.font = `700 44px ${ZEM.FONT_MONO}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.95)'; ctx.shadowBlur = 24;
      const qLines = ZEM.wrapText(ctx, opts.pullOut.text, 1480);
      qLines.forEach((ql, qi) => ctx.fillText(ql, 0, qi * 58));
      ctx.restore();
    }

    ZEM.drawFilmGrain(ctx, t, 0.036);
  },

  /**
   * 4. VOX — Tilted Shallow-DOF Research Paper Macro Zoom + Translucent Highlighter Sweep (03_Vox 00:27–00:33)
   */
  drawVoxPaperZoom(ctx, opts, t, dur = 6.5) {
    const { W, H } = ZEM;
    ctx.fillStyle = '#181A1C';
    ctx.fillRect(0, 0, W, H);

    const f = ZEM.easeInOut(ZEM.clamp(t / Math.max(0.1, dur)));
    const zoom = ZEM.lerp(opts.z0 ?? 1.0, opts.z1 ?? 1.18, f);
    const panY = ZEM.lerp(opts.panY0 ?? 35, opts.panY1 ?? -42, f);
    const rot = (ZEM.lerp(opts.rot0 ?? -2.2, opts.rot1 ?? -0.6, f) * Math.PI) / 180;

    ctx.save();
    ctx.translate(W / 2, H / 2 + panY);
    ctx.rotate(rot);
    ctx.scale(zoom, zoom);

    // Authentic academic paper sheet (arXiv / Nature / NeurIPS)
    const pw = 1340, ph = 980;
    ctx.shadowColor = 'rgba(0,0,0,0.72)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 18;
    ctx.fillStyle = '#F4F2EC';
    ctx.fillRect(-pw / 2, -ph / 2, pw, ph);
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.shadowColor = 'transparent';

    // Subtle paper grain / hairline margin
    ctx.strokeStyle = 'rgba(20, 25, 30, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-pw / 2 + 44, -ph / 2 + 44, pw - 88, ph - 88);

    // Paper header / journal tag
    ctx.textAlign = 'left';
    ctx.font = `700 17px ${ZEM.FONT_MONO}`;
    ctx.fillStyle = '#64748B';
    ctx.fillText(opts.journal || 'ARXIV PREPRINT • COMPUTER SCIENCE', -pw / 2 + 78, -ph / 2 + 86);
    ctx.textAlign = 'right';
    ctx.fillText(opts.date || 'JUNE 2017', pw / 2 - 78, -ph / 2 + 86);

    // Title + Authors centered in classic academic serif
    ctx.textAlign = 'center';
    ctx.font = `700 44px ${ZEM.FONT_SERIF}`;
    ctx.fillStyle = '#0F172A';
    const tLines = ZEM.wrapText(ctx, opts.paperTitle || 'Attention Is All You Need', pw - 180);
    let cy = -ph / 2 + 158;
    for (const ln of tLines) { ctx.fillText(ln, 0, cy); cy += 52; }

    if (opts.authors) {
      ctx.font = `italic 21px ${ZEM.FONT_SERIF}`;
      ctx.fillStyle = '#475569';
      const aLines = ZEM.wrapText(ctx, opts.authors, pw - 200);
      cy += 4;
      for (const al of aLines) { ctx.fillText(al, 0, cy); cy += 28; }
    }

    ctx.fillStyle = '#CBD5E1';
    ctx.fillRect(-pw / 2 + 78, cy + 8, pw - 156, 2);
    cy += 46;

    // Paragraphs with Vox translucent neon-yellow highlighter sweep on exact target phrase!
    ctx.textAlign = 'left';
    ctx.font = `400 26px ${ZEM.FONT_SERIF}`;
    const hlProg = ZEM.easeInOut(ZEM.prog(t, opts.hlT0 ?? 0.9, opts.hlDur ?? 1.8));
    const hlIdx = opts.highlightIdx ?? 1;
    const hlCol = opts.highlightColor || 'rgba(255, 224, 30, 0.72)';

    (opts.paragraphs || []).forEach((para, pi) => {
      const wLines = ZEM.wrapText(ctx, para, pw - 168);
      wLines.forEach((ln, li) => {
        if (pi === hlIdx && hlProg > 0.01) {
          const lp = ZEM.clamp(hlProg * wLines.length - li, 0, 1);
          const lw = ctx.measureText(ln).width;
          if (lp > 0) {
            ctx.fillStyle = hlCol;
            ctx.fillRect(-pw / 2 + 76, cy - 26, (lw + 14) * lp, 34);
          }
        }
        ctx.fillStyle = pi === hlIdx ? '#090D12' : '#475569';
        ctx.fillText(ln, -pw / 2 + 82, cy);
        cy += 38;
      });
      cy += 18;
    });
    ctx.restore();

    // Shallow-DOF macro optical vignette (softens top & bottom edges like a real macro lens!)
    const dof = ctx.createLinearGradient(0, 0, 0, H);
    dof.addColorStop(0, 'rgba(6, 10, 16, 0.65)');
    dof.addColorStop(0.18, 'rgba(6, 10, 16, 0.0)');
    dof.addColorStop(0.82, 'rgba(6, 10, 16, 0.0)');
    dof.addColorStop(1, 'rgba(6, 10, 16, 0.72)');
    ctx.fillStyle = dof;
    ctx.fillRect(0, 0, W, H);

    if (opts.callout) {
      ZEM.drawGlassPill(ctx, 84, H - 134, opts.callout.title, opts.callout.sub || '', {
        accent: opts.callout.accent || '#F59E0B',
        p: ZEM.prog(t, opts.callout.t0 ?? 2.2, 0.55),
      });
    }
    ZEM.drawFilmGrain(ctx, t, 0.032);
  },

  /**
   * 5. VOX — Progressive Data Chart Builder (NEVER dumps a static chart! Builds axes -> baseline -> curve/bars -> callouts!)
   * Supports chartType: 'log_line' | 'multi_line' | 'hbar' | 'vbar'
   */
  drawVoxProgressiveChart(ctx, opts, t, dur = 7.0) {
    const { W, H } = ZEM;
    // Matte dark-editorial canvas (ColdFusion + Vox blend)
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 50, W * 0.5, H * 0.5, W * 0.72);
    bg.addColorStop(0, '#101924');
    bg.addColorStop(1, '#05090F');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Stage 1: Title & Source (0.0 -> 0.5s)
    const hp = ZEM.easeOut(ZEM.prog(t, 0.05, 0.5));
    ctx.save();
    ctx.globalAlpha = hp;
    ctx.textAlign = 'left';
    if (opts.badge) {
      ctx.font = `700 15px ${ZEM.FONT_MONO}`;
      ctx.fillStyle = opts.accent || '#38BDF8';
      ctx.fillText(opts.badge.toUpperCase(), 110, 74);
    }
    ctx.font = `800 40px ${ZEM.FONT_UI}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(opts.title || 'PROGRESSIVE DATA VISUALIZATION', 110, 122);
    if (opts.subtitle) {
      ctx.font = `500 20px ${ZEM.FONT_UI}`;
      ctx.fillStyle = '#94A3B8';
      ctx.fillText(opts.subtitle, 110, 156);
    }
    ctx.restore();

    const type = opts.chartType || 'multi_line';
    const x0 = opts.x0 ?? 220, y0 = 210, cw = opts.cw ?? 1540, ch = opts.ch ?? 670;
    const x1 = x0 + cw, y1 = y0 + ch;

    // Stage 2: Axes & Grid fade-in (0.2 -> 0.9s)
    const axP = ZEM.easeOut(ZEM.prog(t, 0.2, 0.7));

    if (type === 'hbar') {
      const items = opts.items || []; // [{ label, value, display, color, highlight, t0 }]
      const maxV = opts.maxVal || Math.max(...items.map((it) => it.value), 1);
      const rowH = Math.min(72, ch / Math.max(1, items.length));
      const barH = Math.min(44, rowH * 0.62);
      const labelW = opts.labelW ?? 390;
      const bx0 = x0 + labelW;
      const bwMax = x1 - bx0 - 110;

      // Vertical reference gridlines
      ctx.save();
      ctx.globalAlpha = axP;
      ctx.font = `500 15px ${ZEM.FONT_MONO}`;
      for (const tick of (opts.xTicks || [0, maxV * 0.25, maxV * 0.5, maxV * 0.75, maxV])) {
        const tx = bx0 + (tick / maxV) * bwMax;
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(tx, y0); ctx.lineTo(tx, y1); ctx.stroke();
        ctx.fillStyle = '#64748B'; ctx.textAlign = 'center';
        ctx.fillText(`${Math.round(tick)}${opts.unit || ''}`, tx, y1 + 28);
      }
      ctx.restore();

      // Bars grow sequentially
      items.forEach((it, idx) => {
        const bp = ZEM.easeOut(ZEM.prog(t, it.t0 ?? (0.55 + idx * 0.32), 0.75));
        if (bp <= 0.01) return;
        const ry = y0 + idx * rowH + (rowH - barH) / 2;
        const bw = (it.value / maxV) * bwMax * bp;
        const col = it.color || (it.highlight ? '#38BDF8' : '#475569');

        ctx.save();
        ctx.globalAlpha = ZEM.clamp(bp * 1.4, 0, 1);
        ctx.textAlign = 'right';
        ctx.font = it.highlight ? `700 20px ${ZEM.FONT_UI}` : `500 19px ${ZEM.FONT_UI}`;
        ctx.fillStyle = it.highlight ? '#FFFFFF' : '#CBD5E1';
        ctx.fillText(it.label, bx0 - 22, ry + barH * 0.68);

        if (it.highlight) { ctx.shadowColor = col; ctx.shadowBlur = 18; }
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.roundRect(bx0, ry, Math.max(4, bw), barH, [2, 8, 8, 2]); ctx.fill();
        ctx.shadowBlur = 0;

        ctx.textAlign = 'left';
        ctx.font = `700 20px ${ZEM.FONT_MONO}`;
        ctx.fillStyle = it.highlight ? '#FFFFFF' : '#94A3B8';
        ctx.fillText(it.display || `${it.value}${opts.unit || ''}`, bx0 + bw + 14, ry + barH * 0.68);
        ctx.restore();
      });
    } else if (type === 'vbar') {
      const items = opts.items || []; // [{ label, value, subVal, display, color, highlight, hatched, t0 }]
      const maxV = opts.maxVal || Math.max(...items.map((it) => it.value), 1);
      const colW = cw / Math.max(1, items.length);
      const barW = Math.min(110, colW * 0.56);

      ctx.save();
      ctx.globalAlpha = axP;
      ctx.font = `500 15px ${ZEM.FONT_MONO}`;
      for (const tick of (opts.yTicks || [0, maxV * 0.25, maxV * 0.5, maxV * 0.75, maxV])) {
        const ty = y1 - (tick / maxV) * ch;
        ctx.strokeStyle = 'rgba(255,255,255,0.08)';
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x0, ty); ctx.lineTo(x1, ty); ctx.stroke();
        ctx.fillStyle = '#64748B'; ctx.textAlign = 'right';
        ctx.fillText(`${opts.prefix || ''}${tick}${opts.unit || ''}`, x0 - 16, ty + 5);
      }
      ctx.restore();

      items.forEach((it, idx) => {
        const bp = ZEM.easeOut(ZEM.prog(t, it.t0 ?? (0.55 + idx * 0.30), 0.75));
        if (bp <= 0.01) return;
        const cx = x0 + (idx + 0.5) * colW;
        const bh = (it.value / maxV) * ch * bp;
        const col = it.color || (it.highlight ? '#38BDF8' : '#334155');
        ctx.save();
        if (it.highlight) { ctx.shadowColor = col; ctx.shadowBlur = 20; }
        ctx.fillStyle = col;
        ctx.beginPath(); ctx.roundRect(cx - barW / 2, y1 - bh, barW, Math.max(4, bh), [8, 8, 2, 2]); ctx.fill();
        ctx.shadowBlur = 0;

        if (it.hatched) {
          ctx.save();
          ctx.beginPath(); ctx.roundRect(cx - barW / 2, y1 - bh, barW, Math.max(4, bh), [8, 8, 2, 2]); ctx.clip();
          ctx.strokeStyle = 'rgba(255,255,255,0.28)'; ctx.lineWidth = 2;
          for (let d = -bh; d < barW + bh; d += 14) {
            ctx.beginPath(); ctx.moveTo(cx - barW / 2 + d, y1); ctx.lineTo(cx - barW / 2 + d + bh, y1 - bh); ctx.stroke();
          }
          ctx.restore();
        }
        ctx.textAlign = 'center';
        ctx.font = `700 18px ${ZEM.FONT_MONO}`;
        ctx.fillStyle = it.highlight ? '#FFFFFF' : '#CBD5E1';
        ctx.fillText(it.display || `${opts.prefix || ''}${it.value}${opts.unit || ''}`, cx, y1 - bh - 12);
        ctx.font = `600 17px ${ZEM.FONT_UI}`;
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(it.label, cx, y1 + 32);
        ctx.restore();
      });
    } else {
      // 'log_line' or 'multi_line' progressive line builder
      const [xMin, xMax] = opts.xRange || [2012, 2026];
      const [yMin, yMax] = opts.yRange || [0, 100];
      const isLog = type === 'log_line';
      const mapX = (v) => x0 + ((v - xMin) / Math.max(0.0001, xMax - xMin)) * cw;
      const mapY = (v) => {
        if (isLog) {
          const lv = Math.log10(Math.max(1e-9, v));
          const l0 = Math.log10(Math.max(1e-9, yMin));
          const l1 = Math.log10(Math.max(1e-9, yMax));
          return y1 - ((lv - l0) / Math.max(0.0001, l1 - l0)) * ch;
        }
        return y1 - ((v - yMin) / Math.max(0.0001, yMax - yMin)) * ch;
      };

      // Axes & horizontal grid
      ctx.save();
      ctx.globalAlpha = axP;
      ctx.strokeStyle = 'rgba(255,255,255,0.22)'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x0, y1); ctx.lineTo(x1, y1); ctx.stroke();

      ctx.font = `500 16px ${ZEM.FONT_MONO}`;
      for (const ytk of (opts.yTicks || [])) {
        const val = typeof ytk === 'object' ? ytk.v : ytk;
        const lbl = typeof ytk === 'object' ? ytk.label : `${opts.prefix || ''}${ytk}${opts.unit || ''}`;
        const py = mapY(val);
        ctx.strokeStyle = 'rgba(255,255,255,0.07)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x0, py); ctx.lineTo(x1, py); ctx.stroke();
        ctx.fillStyle = '#7E95AA'; ctx.textAlign = 'right';
        ctx.fillText(lbl, x0 - 16, py + 5);
      }
      for (const xtk of (opts.xTicks || [])) {
        const val = typeof xtk === 'object' ? xtk.v : xtk;
        const lbl = typeof xtk === 'object' ? xtk.label : String(xtk);
        const px = mapX(val);
        ctx.fillStyle = '#7E95AA'; ctx.textAlign = 'center';
        ctx.fillText(lbl, px, y1 + 34);
      }
      ctx.restore();

      // Optional horizontal threshold line (e.g. "16h Reliability Ceiling" or "All of France: 451 TWh")
      if (opts.threshold) {
        const tp = ZEM.easeOut(ZEM.prog(t, opts.threshold.t0 ?? 1.8, 0.7));
        if (tp > 0.01) {
          const ty = mapY(opts.threshold.y);
          ctx.save();
          ctx.globalAlpha = tp;
          ctx.setLineDash([10, 8]);
          ctx.strokeStyle = opts.threshold.color || '#EF4444';
          ctx.lineWidth = 2.4;
          ctx.beginPath(); ctx.moveTo(x0, ty); ctx.lineTo(ZEM.lerp(x0, x1, tp), ty); ctx.stroke();
          ctx.setLineDash([]);
          ctx.font = `700 17px ${ZEM.FONT_MONO}`;
          ctx.fillStyle = opts.threshold.color || '#EF4444';
          ctx.textAlign = 'left';
          ctx.fillText(opts.threshold.label, x0 + 16, ty - 10);
          ctx.restore();
        }
      }

      // Draw each series progressively
      for (const ser of (opts.series || [])) {
        const sp = ZEM.easeInOut(ZEM.prog(t, ser.t0 ?? 0.7, ser.dur ?? 2.4));
        const pts = ser.points || [];
        if (pts.length < 2 || sp <= 0.01) continue;
        const col = ser.color || '#38BDF8';

        ctx.save();
        if (ser.dashed) ctx.setLineDash([10, 8]);
        ctx.strokeStyle = col;
        ctx.lineWidth = ser.width || 4.5;
        ctx.lineJoin = 'round'; ctx.lineCap = 'round';
        ctx.shadowColor = col; ctx.shadowBlur = ser.dashed ? 0 : 16;

        const maxIdx = sp * (pts.length - 1);
        const lo = Math.floor(maxIdx), hi = Math.min(pts.length - 1, lo + 1), frac = maxIdx - lo;
        ctx.beginPath();
        for (let i = 0; i <= lo; i++) {
          const px = mapX(pts[i][0]), py = mapY(pts[i][1]);
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        }
        const lx = mapX(ZEM.lerp(pts[lo][0], pts[hi][0], frac));
        const ly = mapY(ZEM.lerp(pts[lo][1], pts[hi][1], frac));
        ctx.lineTo(lx, ly);
        ctx.stroke();
        ctx.shadowBlur = 0;
        ctx.setLineDash([]);

        // Leading glowing dot
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(lx, ly, 6.5, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.stroke();

        // Point annotations
        for (let i = 0; i <= lo; i++) {
          const pMeta = pts[i][2];
          if (!pMeta) continue;
          const px = mapX(pts[i][0]), py = mapY(pts[i][1]);
          ctx.fillStyle = col;
          ctx.beginPath(); ctx.arc(px, py, 5.5, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();

          ctx.font = `700 18px ${ZEM.FONT_UI}`;
          ctx.fillStyle = '#FFFFFF';
          ctx.textAlign = pMeta.align || 'left';
          ctx.fillText(pMeta.label, px + (pMeta.dx ?? 14), py + (pMeta.dy ?? -14));
          if (pMeta.sub) {
            ctx.font = `600 14px ${ZEM.FONT_MONO}`;
            ctx.fillStyle = col;
            ctx.fillText(pMeta.sub, px + (pMeta.dx ?? 14), py + (pMeta.dy ?? -14) + 20);
          }
        }
        ctx.restore();
      }
    }

    // Stage 4: Key insight / caveat floating pill
    if (opts.callout) {
      ZEM.drawGlassPill(ctx, opts.callout.x ?? 110, opts.callout.y ?? (H - 134), opts.callout.title, opts.callout.sub || '', {
        accent: opts.callout.accent || '#F59E0B',
        p: ZEM.prog(t, opts.callout.t0 ?? 3.6, 0.55),
      });
    }
    if (opts.source) {
      ctx.save();
      ctx.font = `500 14px ${ZEM.FONT_MONO}`;
      ctx.fillStyle = 'rgba(148,163,184,0.55)';
      ctx.textAlign = 'right';
      ctx.fillText(`SOURCE: ${opts.source}`, W - 110, H - 38);
      ctx.restore();
    }
    ZEM.drawFilmGrain(ctx, t, 0.032);
  },

  /**
   * 6. JOHNNY HARRIS — Floating Cutout / Lab Profile Stage with Tactile Grain & Beat-Synced Pops
   * opts: { title, kicker, cards: [{ img, name, role, stat, accent, x, y, w, h, rot, t0 }], links: [[i,j,label]] }
   */
  drawJohnnyHarrisCutoutStage(ctx, opts, t, dur = 7.0) {
    const { W, H } = ZEM;
    // Tactile dark charcoal paper-grain backdrop
    const bg = ctx.createRadialGradient(W * 0.5, H * 0.45, 60, W * 0.5, H * 0.5, W * 0.72);
    bg.addColorStop(0, '#141B24');
    bg.addColorStop(1, '#070A0F');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle topo/paper hairline grid
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.035)';
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 64) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 64) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.restore();

    if (opts.title) ZEM.drawHeader(ctx, opts.title, opts.subtitle || '', opts.kicker || '', ZEM.prog(t, 0.05, 0.45));

    const cards = opts.cards || [];

    // Dashed editorial connector lines between floating cutouts
    for (const lnk of (opts.links || [])) {
      const a = cards[lnk[0]], b = cards[lnk[1]];
      if (!a || !b) continue;
      const lp = ZEM.easeInOut(ZEM.prog(t, lnk[3] ?? 1.4, 0.65));
      if (lp <= 0.01) continue;
      ctx.save();
      ctx.strokeStyle = lnk[4] || 'rgba(245, 197, 66, 0.65)';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([10, 8]);
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(ZEM.lerp(a.x, b.x, lp), ZEM.lerp(a.y, b.y, lp));
      ctx.stroke();
      ctx.setLineDash([]);
      if (lnk[2] && lp > 0.75) {
        ctx.font = `700 16px ${ZEM.FONT_MONO}`;
        ctx.fillStyle = '#F5C542';
        ctx.textAlign = 'center';
        ctx.fillText(lnk[2], (a.x + b.x) / 2, (a.y + b.y) / 2 - 12);
      }
      ctx.restore();
    }

    // Floating layered cards with soft drop shadows & beat-synced spring pops!
    cards.forEach((c, i) => {
      const sp = ZEM.spring(ZEM.prog(t, c.t0 ?? (0.3 + i * 0.55), 0.48));
      if (sp <= 0.01) return;
      const cw = c.w || 350, ch = c.h || 430;
      const bob = Math.sin(t * 1.4 + i * 1.8) * 5;
      const col = c.accent || '#38BDF8';

      ctx.save();
      ctx.translate(c.x, c.y + bob);
      ctx.rotate(((c.rot ?? (i % 2 === 0 ? -1.4 : 1.4)) * Math.PI) / 180);
      const sc = 0.72 + 0.28 * ZEM.clamp(sp, 0, 1.06);
      ctx.scale(sc, sc);
      ctx.globalAlpha = ZEM.clamp(sp, 0, 1);

      // Deep realistic floating drop shadow
      ctx.shadowColor = 'rgba(0,0,0,0.78)';
      ctx.shadowBlur = 46;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 26;
      ctx.fillStyle = '#0D1520';
      ctx.beginPath(); ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 14); ctx.fill();
      ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;

      // Top image cutout window
      const imgH = ch - 134;
      ctx.save();
      ctx.beginPath(); ctx.roundRect(-cw / 2 + 8, -ch / 2 + 8, cw - 16, imgH, 10); ctx.clip();
      if (c.img && c.img.complete && c.img.naturalWidth > 0) {
        ZEM._drawCover(ctx, c.img, -cw / 2 + 8, -ch / 2 + 8, cw - 16, imgH, 1.04 + 0.04 * (t / dur));
      } else {
        const g = ctx.createLinearGradient(-cw / 2, -ch / 2, cw / 2, imgH);
        g.addColorStop(0, '#162436'); g.addColorStop(1, '#091018');
        ctx.fillStyle = g; ctx.fillRect(-cw / 2 + 8, -ch / 2 + 8, cw - 16, imgH);
        ctx.font = `800 54px ${ZEM.FONT_UI}`; ctx.fillStyle = col; ctx.textAlign = 'center';
        ctx.fillText(c.monogram || c.name.slice(0, 2).toUpperCase(), 0, -ch / 2 + imgH * 0.56);
      }
      ctx.restore();

      // Tactile crisp card rim + colored tag bar
      ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(-cw / 2, -ch / 2, cw, ch, 14); ctx.stroke();
      ctx.fillStyle = col;
      ctx.fillRect(-cw / 2 + 18, -ch / 2 + imgH + 22, 46, 4);

      ctx.textAlign = 'left';
      ctx.font = `800 26px ${ZEM.FONT_UI}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText(c.name, -cw / 2 + 18, -ch / 2 + imgH + 56);

      if (c.role) {
        ctx.font = `500 16px ${ZEM.FONT_UI}`;
        ctx.fillStyle = '#94A3B8';
        ctx.fillText(c.role, -cw / 2 + 18, -ch / 2 + imgH + 82);
      }
      if (c.stat) {
        ctx.font = `700 18px ${ZEM.FONT_MONO}`;
        ctx.fillStyle = col;
        ctx.fillText(c.stat, -cw / 2 + 18, ch / 2 - 18);
      }
      ctx.restore();
    });

    ZEM.drawFilmGrain(ctx, t, 0.048);
  },

  /**
   * 7. MAGNATESMEDIA — True Multi-Plane 2.5D Photo Parallax + Atmospheric Mist + Kinetic Hook Headline
   * layers: { bgImg, fgImg (optional transparent PNG or inset hero plate) }
   */
  drawMagnatesParallax25D(ctx, layers, opts, t, dur = 6.0) {
    const { W, H } = ZEM;
    const f = ZEM.clamp(t / Math.max(0.1, dur));
    const bgZ = ZEM.lerp(opts.bgZ0 ?? 1.02, opts.bgZ1 ?? 1.12, f);
    const fgZ = ZEM.lerp(opts.fgZ0 ?? 1.04, opts.fgZ1 ?? 1.24, f);
    const bgX = ZEM.lerp(opts.bgDx0 ?? 0, opts.bgDx1 ?? -18, f);
    const fgX = ZEM.lerp(opts.fgDx0 ?? 0, opts.fgDx1 ?? 36, f);

    ctx.fillStyle = '#04060A';
    ctx.fillRect(0, 0, W, H);

    // Back plane (slow movement + subtle atmospheric depth blur)
    if (layers.bgImg && layers.bgImg.complete && layers.bgImg.naturalWidth > 0) {
      ctx.save();
      ctx.filter = opts.bgBlur ? `blur(${opts.bgBlur}px) brightness(0.68)` : 'brightness(0.76) contrast(1.08)';
      ctx.translate(bgX, 0);
      ZEM._drawCover(ctx, layers.bgImg, 0, 0, W, H, bgZ);
      ctx.filter = 'none';
      ctx.restore();
    }

    // Midground drifting atmospheric mist / embers
    ZEM._drawDustMotes(ctx, t, 55, opts.emberColor || 'rgba(245, 180, 66, 0.34)');

    // Foreground plane moving at 2.2x differential parallax speed!
    if (layers.fgImg && layers.fgImg.complete && layers.fgImg.naturalWidth > 0) {
      ctx.save();
      ctx.translate(fgX, ZEM.lerp(12, -16, f));
      if (opts.fgFramed) {
        const fw = opts.fgW || 920, fh = opts.fgH || 540;
        const fx = (opts.fgX ?? W * 0.5) - fw / 2, fy = (opts.fgY ?? H * 0.46) - fh / 2;
        ctx.shadowColor = 'rgba(0,0,0,0.85)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 22;
        ctx.beginPath(); ctx.roundRect(fx, fy, fw, fh, 12); ctx.fillStyle = '#000'; ctx.fill();
        ctx.shadowBlur = 0; ctx.clip();
        ZEM._drawCover(ctx, layers.fgImg, fx, fy, fw, fh, fgZ);
      } else {
        ctx.shadowColor = 'rgba(0,0,0,0.75)'; ctx.shadowBlur = 40;
        ZEM._drawCover(ctx, layers.fgImg, 0, 0, W, H, fgZ);
      }
      ctx.restore();
    }

    // Cinema bottom gradient scrim + MagnatesMedia bold kinetic hook stat
    const scrim = ctx.createLinearGradient(0, H * 0.45, 0, H);
    scrim.addColorStop(0, 'rgba(4,6,10,0)');
    scrim.addColorStop(1, 'rgba(4,6,10,0.88)');
    ctx.fillStyle = scrim;
    ctx.fillRect(0, H * 0.45, W, H * 0.55);

    if (opts.headline) {
      const hp = ZEM.easeOut(ZEM.prog(t, opts.headlineT0 ?? 0.35, 0.55));
      ctx.save();
      ctx.globalAlpha = hp;
      ctx.textAlign = 'center';
      if (opts.kicker) {
        ctx.font = `700 18px ${ZEM.FONT_MONO}`;
        ctx.fillStyle = opts.accent || '#F59E0B';
        ZEM._drawSpacedText(ctx, opts.kicker.toUpperCase(), W / 2, H - 170 + (1 - hp) * 16, 6, 'center');
      }
      ctx.font = `800 62px ${ZEM.FONT_UI}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.shadowColor = 'rgba(0,0,0,0.9)'; ctx.shadowBlur = 24;
      ctx.fillText(opts.headline, W / 2, H - 104 + (1 - hp) * 18);
      if (opts.sub) {
        ctx.font = `500 24px ${ZEM.FONT_UI}`;
        ctx.fillStyle = '#CBD5E1';
        ctx.fillText(opts.sub, W / 2, H - 60 + (1 - hp) * 12);
      }
      ctx.restore();
    }
    ZEM.drawFilmGrain(ctx, t, 0.042);
  },

  /**
   * 8. WELCH LABS — Dark-Canvas Visual Intuition Engine ('gpu_parallel' | 'self_attention' | 'jagged_frontier')
   */
  drawWelchLabsExplainer(ctx, mode, opts, t, dur = 8.0) {
    const { W, H } = ZEM;
    ctx.fillStyle = '#04060A';
    ctx.fillRect(0, 0, W, H);
    const rg = ctx.createRadialGradient(W * 0.5, H * 0.5, 40, W * 0.5, H * 0.5, W * 0.65);
    rg.addColorStop(0, 'rgba(30, 58, 108, 0.22)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, W, H);

    if (opts.title) ZEM.drawHeader(ctx, opts.title, opts.subtitle || '', opts.badge || 'TECHNICAL INTUITION', ZEM.prog(t, 0.05, 0.45));

    if (mode === 'gpu_parallel') {
      // Left: Serial CPU (4 cores processing sequentially one-by-one) vs Right: Parallel GPU (256 glowing tensor cores firing in unison!)
      const leftX = 140, rightX = 880, topY = 270;

      // CPU Panel
      ctx.save();
      ctx.fillStyle = 'rgba(13, 20, 30, 0.86)';
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.roundRect(leftX, topY, 580, 590, 14); ctx.fill(); ctx.stroke();
      ctx.font = `700 22px ${ZEM.FONT_MONO}`; ctx.fillStyle = '#94A3B8'; ctx.textAlign = 'left';
      ctx.fillText('CPU // SERIAL EXECUTION', leftX + 28, topY + 46);
      ctx.font = `500 16px ${ZEM.FONT_UI}`; ctx.fillStyle = '#64748B';
      ctx.fillText('Few complex cores • One step after another', leftX + 28, topY + 74);

      const cpuStep = Math.floor(t * 2.4) % 4;
      for (let i = 0; i < 4; i++) {
        const bx = leftX + 48 + (i % 2) * 255, by = topY + 130 + Math.floor(i / 2) * 190;
        const active = i === cpuStep;
        ctx.fillStyle = active ? 'rgba(245, 158, 11, 0.22)' : 'rgba(30, 41, 59, 0.65)';
        ctx.strokeStyle = active ? '#F59E0B' : 'rgba(148,163,184,0.22)';
        ctx.lineWidth = active ? 2.8 : 1.4;
        ctx.beginPath(); ctx.roundRect(bx, by, 225, 155, 10); ctx.fill(); ctx.stroke();
        ctx.font = `700 20px ${ZEM.FONT_MONO}`; ctx.fillStyle = active ? '#F59E0B' : '#475569';
        ctx.textAlign = 'center';
        ctx.fillText(`CORE 0${i + 1}`, bx + 112, by + 76);
        ctx.font = `500 14px ${ZEM.FONT_MONO}`;
        ctx.fillText(active ? 'COMPUTING...' : 'WAITING', bx + 112, by + 104);
      }
      const cpuOps = Math.floor(t * 4);
      ctx.textAlign = 'left'; ctx.font = `700 20px ${ZEM.FONT_MONO}`; ctx.fillStyle = '#F59E0B';
      ctx.fillText(`OPERATIONS DONE: ${cpuOps}`, leftX + 28, topY + 556);
      ctx.restore();

      // GPU Panel
      ctx.save();
      ctx.fillStyle = 'rgba(10, 20, 34, 0.90)';
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.45)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(rightX, topY, 900, 590, 14); ctx.fill(); ctx.stroke();
      ctx.font = `700 22px ${ZEM.FONT_MONO}`; ctx.fillStyle = '#38BDF8'; ctx.textAlign = 'left';
      ctx.fillText('NVIDIA GPU // MASSIVE PARALLEL MATRIX', rightX + 28, topY + 46);
      ctx.font = `500 16px ${ZEM.FONT_UI}`; ctx.fillStyle = '#93C5FD';
      ctx.fillText('Thousands of simple cores multiplying neural weights simultaneously', rightX + 28, topY + 74);

      const cols = 24, rows = 12, pad = 6;
      const gx0 = rightX + 32, gy0 = topY + 106;
      const cellW = (900 - 64 - (cols - 1) * pad) / cols;
      const cellH = (400 - (rows - 1) * pad) / rows;
      const wave = ZEM.prog(t, 0.8, 1.4);
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const cx = gx0 + c * (cellW + pad), cy = gy0 + r * (cellH + pad);
          const pulse = 0.55 + 0.45 * Math.sin(t * 6.0 - (c * 0.25 + r * 0.35));
          const lit = wave > 0.05 ? ZEM.clamp(wave * 1.6 - (c / cols) * 0.4, 0, 1) : 0;
          ctx.fillStyle = lit > 0.1
            ? `rgba(56, 189, 248, ${(0.22 + 0.72 * pulse * lit).toFixed(2)})`
            : 'rgba(30, 41, 59, 0.5)';
          ctx.fillRect(cx, cy, cellW, cellH);
        }
      }
      const gpuOps = Math.floor(Math.max(0, t - 0.6) * 288 * 14);
      ctx.textAlign = 'left'; ctx.font = `700 20px ${ZEM.FONT_MONO}`; ctx.fillStyle = '#38BDF8';
      ctx.fillText(`GPU OPS: ${gpuOps.toLocaleString()}`, rightX + 28, topY + 556);
      ctx.textAlign = 'right'; ctx.font = `700 18px ${ZEM.FONT_MONO}`; ctx.fillStyle = '#2DD4BF';
      ctx.fillText('ALEXNET 2012: 2× GTX 580 • ERROR 26.2% → 15.3%', rightX + 872, topY + 556);
      ctx.restore();
    } else if (mode === 'self_attention') {
      // Welch Labs Self-Attention: All tokens attending to every other token simultaneously vs sequential bottleneck!
      const tokens = opts.tokens || ['The', 'machine', 'that', 'read', 'every', 'book', 'solved', 'it'];
      const n = tokens.length;
      const startX = 190, endX = W - 190, tokY = 670;
      const xs = tokens.map((_, i) => ZEM.lerp(startX, endX, i / Math.max(1, n - 1)));

      // Top lane: Legacy sequential RNN bottleneck (0.3 -> 2.4s)
      const rnnP = ZEM.easeOut(ZEM.prog(t, 0.25, 1.8));
      ctx.save();
      ctx.globalAlpha = rnnP * ZEM.lerp(1.0, 0.32, ZEM.prog(t, 2.8, 0.8));
      ctx.font = `700 18px ${ZEM.FONT_MONO}`; ctx.fillStyle = '#94A3B8'; ctx.textAlign = 'left';
      ctx.fillText('PRE-2017 RECURRENT MODELS (RNN) — ONE WORD AT A TIME (CANNOT PARALLELIZE)', 140, 276);
      for (let i = 0; i < n; i++) {
        const ax = xs[i], ay = 340;
        const active = Math.floor(t * 2.2) % n === i;
        ctx.fillStyle = active ? 'rgba(239,68,68,0.28)' : 'rgba(20,28,40,0.85)';
        ctx.strokeStyle = active ? '#EF4444' : 'rgba(148,163,184,0.32)';
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.roundRect(ax - 62, ay - 24, 124, 48, 8); ctx.fill(); ctx.stroke();
        ctx.font = `600 20px ${ZEM.FONT_MONO}`; ctx.fillStyle = '#E2E8F0'; ctx.textAlign = 'center';
        ctx.fillText(tokens[i], ax, ay + 7);
        if (i < n - 1) {
          ctx.strokeStyle = 'rgba(148,163,184,0.45)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(ax + 66, ay); ctx.lineTo(xs[i + 1] - 66, ay); ctx.stroke();
        }
      }
      ctx.restore();

      // Bottom hero: 2017 Transformer Parallel Self-Attention glowing Bezier web!
      const tfP = ZEM.easeOut(ZEM.prog(t, 1.8, 1.4));
      if (tfP > 0.01) {
        ctx.save();
        ctx.globalAlpha = tfP;
        ctx.font = `700 20px ${ZEM.FONT_MONO}`; ctx.fillStyle = '#38BDF8'; ctx.textAlign = 'left';
        ctx.fillText('2017 TRANSFORMER — PARALLEL SELF-ATTENTION (EVERY TOKEN SEES EVERY TOKEN AT ONCE)', 140, 476);

        // Glowing weighted self-attention arcs above the tokens
        const focusIdx = opts.focusIdx ?? (n - 1);
        for (let i = 0; i < n; i++) {
          for (let j = i + 1; j < n; j++) {
            const isHero = (j === focusIdx && (i === 1 || i === 5 || i === 6)) || (i === 1 && j === 6);
            const ap = ZEM.easeInOut(ZEM.prog(t, 2.2 + (i + j) * 0.06, 0.9));
            if (ap <= 0.01) continue;
            const dist = Math.abs(xs[j] - xs[i]);
            const arcH = 55 + dist * 0.24;
            const mx = (xs[i] + xs[j]) / 2, my = tokY - 30 - arcH;
            ctx.beginPath();
            ctx.moveTo(xs[i], tokY - 30);
            ctx.quadraticCurveTo(mx, my, xs[j], tokY - 30);
            ctx.strokeStyle = isHero ? '#F59E0B' : 'rgba(56, 189, 248, 0.28)';
            ctx.lineWidth = isHero ? 4.0 : 1.4;
            if (isHero) { ctx.shadowColor = '#F59E0B'; ctx.shadowBlur = 16; } else { ctx.shadowBlur = 0; }
            ctx.stroke();
          }
        }
        ctx.shadowBlur = 0;

        // Token cards + numerical embedding strips underneath (Welch Labs 00:63!)
        tokens.forEach((tok, i) => {
          const ax = xs[i];
          const isKey = i === 1 || i === 6 || i === n - 1;
          ctx.fillStyle = isKey ? 'rgba(245, 158, 11, 0.18)' : 'rgba(14, 24, 38, 0.92)';
          ctx.strokeStyle = isKey ? '#F59E0B' : '#38BDF8';
          ctx.lineWidth = isKey ? 2.6 : 1.8;
          ctx.beginPath(); ctx.roundRect(ax - 66, tokY - 28, 132, 56, 10); ctx.fill(); ctx.stroke();
          ctx.font = `700 22px ${ZEM.FONT_MONO}`; ctx.fillStyle = '#FFFFFF'; ctx.textAlign = 'center';
          ctx.fillText(tok, ax, tokY + 8);

          // Subtle numeric vector embedding readout underneath each token
          const embP = ZEM.easeOut(ZEM.prog(t, 2.6 + i * 0.08, 0.5));
          if (embP > 0.05) {
            ctx.globalAlpha = tfP * embP * 0.72;
            ctx.font = `500 13px ${ZEM.FONT_MONO}`; ctx.fillStyle = '#7DD3FC';
            const v1 = (Math.sin(i * 3.1 + 1) * 0.9).toFixed(2);
            const v2 = (Math.cos(i * 2.4 + 2) * 0.9).toFixed(2);
            ctx.fillText(`[${v1}, ${v2}]`, ax, tokY + 52);
            ctx.globalAlpha = tfP;
          }
        });

        // Formula pill bottom center
        ZEM.drawGlassPill(ctx, W / 2, H - 140, 'Attention(Q, K, V) = softmax( QKᵀ / √dₖ ) · V', 'Unlocked parallel training across giant GPU clusters • Trained in 2017 for ~$670–$900', {
          align: 'center', accent: '#38BDF8', p: ZEM.prog(t, 3.4, 0.6), maxWidth: 960,
        });
        ctx.restore();
      }
    } else if (mode === 'jagged_frontier') {
      // Polar Radar Web comparing Frontier AI vs Human Baseline (IMO Gold 96.5% vs Analog Clock 50.6% vs Home Robot 12%)
      const cx = W * 0.5, cy = H * 0.57, R = 330;
      const axes = opts.axes || [
        { label: 'PhD Science (GPQA)', ai: 96.5, human: 69.7 },
        { label: 'Frontier Coding', ai: 95.0, human: 85.0 },
        { label: 'Humanity’s Last Exam', ai: 74.3, human: 85.0 },
        { label: 'Computer Use (OSWorld)', ai: 72.6, human: 95.0 },
        { label: 'Analog Clock Reading', ai: 50.6, human: 90.1 },
        { label: 'Household Robots', ai: 12.0, human: 98.0 },
        { label: 'Open Erdős Math', ai: 10.0, human: 40.0 },
      ];
      const n = axes.length;
      const gP = ZEM.easeOut(ZEM.prog(t, 0.2, 0.7));

      // Concentric web rings
      ctx.save();
      ctx.globalAlpha = gP;
      for (const frac of [0.25, 0.5, 0.75, 1.0]) {
        ctx.strokeStyle = 'rgba(148,163,184,0.16)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(cx, cy, R * frac, 0, Math.PI * 2); ctx.stroke();
      }
      axes.forEach((ax, i) => {
        const ang = -Math.PI / 2 + (i / n) * Math.PI * 2;
        const ex = cx + Math.cos(ang) * R, ey = cy + Math.sin(ang) * R;
        ctx.strokeStyle = 'rgba(148,163,184,0.22)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(ex, ey); ctx.stroke();
        const lx = cx + Math.cos(ang) * (R + 46), ly = cy + Math.sin(ang) * (R + 34);
        ctx.font = `700 18px ${ZEM.FONT_UI}`; ctx.fillStyle = '#E2E8F0';
        ctx.textAlign = Math.cos(ang) > 0.2 ? 'left' : (Math.cos(ang) < -0.2 ? 'right' : 'center');
        ctx.fillText(ax.label, lx, ly);
      });
      ctx.restore();

      // Human polygon (dashed teal)
      const hP = ZEM.easeInOut(ZEM.prog(t, 0.9, 1.2));
      if (hP > 0.01) {
        ctx.save();
        ctx.beginPath();
        axes.forEach((ax, i) => {
          const ang = -Math.PI / 2 + (i / n) * Math.PI * 2;
          const r = (ax.human / 100) * R * hP;
          const px = cx + Math.cos(ang) * r, py = cy + Math.sin(ang) * r;
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.fillStyle = 'rgba(45, 212, 191, 0.10)'; ctx.fill();
        ctx.setLineDash([8, 6]); ctx.strokeStyle = '#2DD4BF'; ctx.lineWidth = 2.6; ctx.stroke();
        ctx.restore();
      }

      // Jagged AI Frontier polygon (glowing electric blue + amber/red drops)
      const aP = ZEM.easeInOut(ZEM.prog(t, 2.0, 1.5));
      if (aP > 0.01) {
        ctx.save();
        ctx.beginPath();
        axes.forEach((ax, i) => {
          const ang = -Math.PI / 2 + (i / n) * Math.PI * 2;
          const r = (ax.ai / 100) * R * aP;
          const px = cx + Math.cos(ang) * r, py = cy + Math.sin(ang) * r;
          i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
        });
        ctx.closePath();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.24)'; ctx.fill();
        ctx.shadowColor = '#38BDF8'; ctx.shadowBlur = 18;
        ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 3.8; ctx.stroke();
        ctx.shadowBlur = 0;

        axes.forEach((ax, i) => {
          const ang = -Math.PI / 2 + (i / n) * Math.PI * 2;
          const r = (ax.ai / 100) * R * aP;
          const px = cx + Math.cos(ang) * r, py = cy + Math.sin(ang) * r;
          const weak = ax.ai < 55;
          ctx.fillStyle = weak ? '#EF4444' : '#38BDF8';
          ctx.beginPath(); ctx.arc(px, py, 7, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();
          if (aP > 0.7) {
            ctx.font = `700 16px ${ZEM.FONT_MONO}`;
            ctx.fillStyle = weak ? '#FCA5A5' : '#BAE6FD';
            ctx.textAlign = 'center';
            ctx.fillText(`${ax.ai}%`, px, py - 14);
          }
        });
        ctx.restore();
      }

      // Legend pill
      ZEM.drawGlassPill(ctx, 100, H - 130, 'BLUE = FRONTIER AI (2026)  •  TEAL DASHED = HUMAN BASELINE', 'Gold medals in olympiad math — yet 50.6% on analog clocks & 12% on household tasks', {
        accent: '#EF4444', p: ZEM.prog(t, 3.2, 0.6), maxWidth: 880,
      });
    }
    ZEM.drawFilmGrain(ctx, t, 0.032);
  },

  /**
   * 9. NULL POINT — Signature Channel Brand Stinger (matches channel_branding/banner.jpeg & logo.jpeg!)
   * Crisp white circle + 45° diagonal slash + glowing amber center vertex + precision coordinate crosshairs.
   */
  drawNullPointStinger(ctx, t, opts = {}) {
    const { W, H } = ZEM;
    const dur = opts.dur || 2.2;
    const bg = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.65);
    bg.addColorStop(0, '#0E151D');
    bg.addColorStop(0.55, '#070B0F');
    bg.addColorStop(1, '#030507');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Subtle precision coordinate crosshairs (matching banner.jpeg!)
    const gridA = ZEM.easeOut(ZEM.prog(t, 0.05, 0.5)) * (1 - ZEM.prog(t, dur - 0.35, 0.35));
    ctx.save();
    ctx.globalAlpha = gridA * 0.28;
    ctx.strokeStyle = '#94A3B8'; ctx.lineWidth = 1.2;
    const marks = [[480, 320, '0.00°'], [1440, 320, 'x:00.0'], [480, 760, 'y:00.0'], [1440, 760, '45°']];
    for (const [mx, my, lbl] of marks) {
      ctx.beginPath(); ctx.moveTo(mx - 14, my); ctx.lineTo(mx + 14, my); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(mx, my - 14); ctx.lineTo(mx, my + 14); ctx.stroke();
      ctx.font = `500 15px ${ZEM.FONT_MONO}`; ctx.fillStyle = '#94A3B8'; ctx.textAlign = 'left';
      ctx.fillText(lbl, mx + 12, my - 8);
    }
    ctx.restore();

    const fadeOut = 1 - ZEM.prog(t, dur - 0.35, 0.35);
    const circP = ZEM.easeOut(ZEM.prog(t, 0.06, 0.52));
    const slashP = ZEM.easeOut(ZEM.prog(t, 0.26, 0.38));
    const dotP = ZEM.spring(ZEM.prog(t, 0.44, 0.40));
    const textP = ZEM.easeOut(ZEM.prog(t, 0.38, 0.48));

    ctx.save();
    ctx.globalAlpha = ZEM.clamp(fadeOut, 0, 1);

    // Emblem left-of-wordmark (exact banner composition!)
    const ex = W / 2 - 330, ey = H / 2 - 12, R = 52;
    ctx.save();
    ctx.translate(ex, ey);
    // Circle draw-on
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 8.5;
    ctx.beginPath();
    ctx.arc(0, 0, R, -Math.PI * 0.75, -Math.PI * 0.75 + Math.PI * 2 * circP);
    ctx.stroke();

    // 45° diagonal slash draw-on
    if (slashP > 0.01) {
      const L = R * 1.38;
      ctx.beginPath();
      ctx.moveTo(-L * 0.707 * slashP, L * 0.707 * slashP);
      ctx.lineTo(L * 0.707 * slashP, -L * 0.707 * slashP);
      ctx.stroke();
    }

    // Glowing amber NULL POINT center vertex
    if (dotP > 0.01) {
      const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 42 * ZEM.clamp(dotP, 0, 1));
      halo.addColorStop(0, 'rgba(245, 158, 11, 0.75)');
      halo.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(0, 0, 42, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#F59E0B';
      ctx.beginPath(); ctx.arc(0, 0, 9.5 * ZEM.clamp(dotP, 0, 1.15), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();

    // Wide-tracked NULL POINT wordmark + subtitle
    ctx.globalAlpha = textP * ZEM.clamp(fadeOut, 0, 1);
    ctx.font = `800 68px ${ZEM.FONT_UI}`;
    ctx.fillStyle = '#FFFFFF';
    ZEM._drawSpacedText(ctx, opts.brandName || 'NULL POINT', W / 2 + 54, H / 2 + 4 + (1 - textP) * 14, 16, 'center');

    ctx.font = `500 21px ${ZEM.FONT_MONO}`;
    ctx.fillStyle = '#94A3B8';
    ZEM._drawSpacedText(ctx, opts.tagline || 'DOCUMENTARIES ON AI & TECHNOLOGY', W / 2 + 12, H / 2 + 64 + (1 - textP) * 10, 4, 'center');
    ctx.restore();
    ZEM.drawFilmGrain(ctx, t, 0.03);
  },
};
