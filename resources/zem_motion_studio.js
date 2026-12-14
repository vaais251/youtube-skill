/**
 * zem_motion_studio.js (v2.0.0) — Elite Visual-Essay & Investigative Documentary Motion SDK
 * Upgraded from forensic frame-by-frame dissection of Dec 2026 Zem TV 1M+ breakouts
 * (Maldives Disappear 953K/24h & Craziest Roads 1.03M) + Vox/Fern craft standards.
 *
 * Core Craft Laws (v2.0.0):
 *   1. ZERO PowerPoint bullet slides — communicate with diagrams, maps, split comparisons,
 *      icon matrices, animated charts, and real photographic cards.
 *   2. Modern sleek typography inside the video (Segoe UI / Inter / Bahnschrift) inside
 *      frosted dark-glass pills — save heavy Impact/condensed display strictly for thumbnails & big titles.
 *   3. Real Mercator-projected satellite earth maps (from fetch_satellite_map.py) with
 *      glowing neon border traces, hatched danger zones, curved arcs, and animated clocks.
 *   4. Viewfinder-framed archival footage (blurred backdrop + crisp L-brackets + glass caption).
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
};
