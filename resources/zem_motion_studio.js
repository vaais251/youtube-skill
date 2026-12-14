/**
 * zem_motion_studio.js — Reusable 1920x1080 ZemTV-Inspired Documentary Motion SDK
 * Signature Visual Language:
 *   - Dark Emerald Matte (#071A14) + Obsidian (#0A0F14) + Warm Gold (#F5C542) + Safety Yellow (#FFD400) + Crimson (#E51A1A) + Electric Cyan (#38BDF8)
 *   - Torn-paper scrapbook archival frames with corner masking tape
 *   - Angled Reuters / engineering report proof cards with animated yellow highlighter sweep
 *   - Desaturated tactical satellite maps with animated dashed crimson/cyan flight paths
 *   - Side-by-side engineering stat/height comparisons & persistent scale scoreboards
 *   - 2.5D Ken Burns Nano Banana plates with animated vector rulers & curved arrows
 *   - 2-second MERIDIAN channel brand stinger
 */

export const ZEM = {
  W: 1920,
  H: 1080,
  COLORS: {
    emeraldBg: '#071A14',
    emeraldGlow: '#0F382B',
    obsidianBg: '#090E14',
    obsidianGlow: '#152230',
    paper: '#F4EFE4',
    paperDark: '#E6DEC8',
    ink: '#14171A',
    white: '#FFFFFF',
    muted: '#B8C4CC',
    gold: '#F5C542',
    yellow: '#FFD400',
    crimson: '#E51A1A',
    cyan: '#38BDF8',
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
    return 1 - Math.pow(2, -10 * t) * Math.cos(t * Math.PI * 3.5);
  },

  drawEmeraldBoard(ctx, t = 0, variant = 'emerald') {
    const { W, H, COLORS } = ZEM;
    const isObs = variant === 'obsidian';
    const g = ctx.createRadialGradient(W * 0.52, H * 0.46, 60, W * 0.5, H * 0.5, W * 0.68);
    g.addColorStop(0, isObs ? COLORS.obsidianGlow : COLORS.emeraldGlow);
    g.addColorStop(1, isObs ? COLORS.obsidianBg : COLORS.emeraldBg);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Subtle animated architectural grid
    ctx.save();
    ctx.strokeStyle = isObs ? 'rgba(120,175,220,0.055)' : 'rgba(95,210,165,0.055)';
    ctx.lineWidth = 1;
    const step = 64;
    const ox = (t * 6) % step;
    for (let x = -step + ox; x < W + step; x += step) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y < H + step; y += step) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }
    ctx.restore();

    // Soft cinema vignette
    const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.35, W / 2, H / 2, W * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.62)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  },

  drawHeader(ctx, title, subtitle = '', badge = '', p = 1) {
    const ep = ZEM.easeOut(p);
    ctx.save();
    ctx.globalAlpha = ep;
    const yOff = (1 - ep) * 18;
    let y = 78 + yOff;
    if (badge) {
      ctx.font = '800 18px "Segoe UI", Arial, sans-serif';
      const bw = ctx.measureText(badge.toUpperCase()).width + 28;
      ctx.fillStyle = ZEM.COLORS.gold;
      ctx.fillRect(92, y - 24, bw, 32);
      ctx.fillStyle = '#0A1210';
      ctx.fillText(badge.toUpperCase(), 106, y - 2);
      y += 50;
    }
    if (title) {
      ctx.font = '900 54px "Impact", "Arial Black", "Segoe UI", sans-serif';
      ctx.fillStyle = ZEM.COLORS.white;
      ctx.shadowColor = 'rgba(0,0,0,0.65)';
      ctx.shadowBlur = 14;
      ctx.fillText(title.toUpperCase(), 92, y);
      ctx.shadowBlur = 0;
      y += 38;
    }
    if (subtitle) {
      ctx.font = '600 24px "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = ZEM.COLORS.muted;
      ctx.fillText(subtitle, 92, y);
    }
    ctx.restore();
  },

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
      const ir = img.naturalWidth / img.naturalHeight;
      const tr = w / h;
      let sx = 0, sy = 0, sw = img.naturalWidth, sh = img.naturalHeight;
      if (ir > tr) { sw = img.naturalHeight * tr; sx = (img.naturalWidth - sw) / 2; }
      else { sh = img.naturalWidth / tr; sy = (img.naturalHeight - sh) / 2; }
      ctx.drawImage(img, sx, sy, sw, sh, -w / 2, -h / 2, w, h);
    }
    if (caption) {
      ctx.font = '700 22px "Consolas", "Courier New", monospace';
      ctx.fillStyle = '#222222';
      ctx.fillText(caption.toUpperCase(), -w / 2 + 6, h / 2 + 34);
    }
    ZEM.drawMaskingTape(ctx, -w / 2 - 2, -h / 2 - 4, -34, 110, 28);
    ZEM.drawMaskingTape(ctx, w / 2 + 2, -h / 2 - 4, 34, 110, 28);
    ctx.restore();
  },

  drawProofDocument(ctx, opts, t) {
    // Angled primary-source article / report card with animated yellow marker highlighter
    const { source, date, headline, paragraphs, highlightIdx = 1, highlightText = '', stamp = '' } = opts;
    ZEM.drawEmeraldBoard(ctx, t, 'obsidian');
    const enter = ZEM.easeOut(ZEM.prog(t, 0, 0.7));
    const zoom = ZEM.lerp(0.96, 1.04, ZEM.clamp(t / 7.0));
    const cardW = 1280, cardH = 740;
    ctx.save();
    ctx.translate(ZEM.W / 2, ZEM.H / 2 + (1 - enter) * 45);
    ctx.scale(zoom, zoom);
    ctx.rotate((ZEM.lerp(-1.8, -0.4, ZEM.clamp(t / 7.0)) * Math.PI) / 180);

    ZEM.drawTornPaperRect(ctx, -cardW / 2, -cardH / 2, cardW, cardH, 29, '#F7F4EC');

    // Masthead bar
    ctx.fillStyle = '#181A1C';
    ctx.fillRect(-cardW / 2 + 56, -cardH / 2 + 52, cardW - 112, 4);
    ctx.font = '800 22px "Georgia", serif';
    ctx.fillStyle = '#B81D18';
    ctx.fillText((source || 'REUTERS ARCHIVE').toUpperCase(), -cardW / 2 + 56, -cardH / 2 + 40);
    ctx.font = '600 18px "Consolas", monospace';
    ctx.fillStyle = '#555A60';
    ctx.textAlign = 'right';
    ctx.fillText(date || 'VERIFIED REPORT', cardW / 2 - 56, -cardH / 2 + 40);
    ctx.textAlign = 'left';

    // Headline
    ctx.font = '700 44px "Georgia", serif';
    ctx.fillStyle = '#111315';
    const hLines = ZEM.wrapText(ctx, headline, cardW - 120);
    let cy = -cardH / 2 + 120;
    for (const ln of hLines) {
      ctx.fillText(ln, -cardW / 2 + 56, cy);
      cy += 52;
    }
    ctx.fillStyle = '#D5CFC0';
    ctx.fillRect(-cardW / 2 + 56, cy - 20, cardW - 112, 2);
    cy += 24;

    // Body paragraphs + animated safety-yellow highlighter sweep!
    ctx.font = '400 28px "Georgia", serif';
    const hlProg = ZEM.easeInOut(ZEM.prog(t, 1.1, 1.8));
    paragraphs.forEach((para, idx) => {
      const lines = ZEM.wrapText(ctx, para, cardW - 120);
      lines.forEach((ln, li) => {
        if (idx === highlightIdx) {
          const lineP = ZEM.clamp(hlProg * lines.length - li, 0, 1);
          const lw = ctx.measureText(ln).width;
          if (lineP > 0) {
            ctx.fillStyle = 'rgba(255, 212, 0, 0.78)';
            ctx.fillRect(-cardW / 2 + 52, cy - 28, (lw + 10) * lineP, 36);
          }
        }
        ctx.fillStyle = idx === highlightIdx ? '#0B0D0F' : '#3C4045';
        ctx.fillText(ln, -cardW / 2 + 56, cy);
        cy += 42;
      });
      cy += 20;
    });

    if (stamp) {
      const sp = ZEM.spring(ZEM.prog(t, 2.2, 0.5));
      ctx.save();
      ctx.translate(cardW / 2 - 240, cardH / 2 - 120);
      ctx.rotate(-0.22);
      ctx.scale(0.5 + 0.5 * sp, 0.5 + 0.5 * sp);
      ctx.globalAlpha = ZEM.clamp(sp, 0, 0.88);
      ctx.strokeStyle = '#C91D1D';
      ctx.lineWidth = 7;
      ctx.strokeRect(-165, -42, 330, 84);
      ctx.font = '900 44px "Impact", "Arial Black", sans-serif';
      ctx.fillStyle = '#C91D1D';
      ctx.textAlign = 'center';
      ctx.fillText(stamp.toUpperCase(), 0, 16);
      ctx.restore();
    }
    ctx.restore();
  },

  drawCurvedArrow(ctx, x1, y1, cx, cy, x2, y2, p = 1, color = '#E51A1A') {
    const ep = ZEM.easeOut(p);
    if (ep <= 0.02) return;
    ctx.save();
    ctx.lineCap = 'round';
    const steps = Math.max(8, Math.floor(40 * ep));
    const pt = (u) => ({
      x: (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * cx + u * u * x2,
      y: (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * cy + u * u * y2,
    });
    // White outer outline
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const q = pt((i / 40) * ep);
      i === 0 ? ctx.moveTo(q.x, q.y) : ctx.lineTo(q.x, q.y);
    }
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 14;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 8;
    ctx.stroke();

    if (ep > 0.75) {
      const tip = pt(ep);
      const prev = pt(Math.max(0, ep - 0.04));
      const ang = Math.atan2(tip.y - prev.y, tip.x - prev.x);
      ctx.translate(tip.x, tip.y);
      ctx.rotate(ang);
      ctx.beginPath();
      ctx.moveTo(14, 0);
      ctx.lineTo(-22, -16);
      ctx.lineTo(-14, 0);
      ctx.lineTo(-22, 16);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.strokeStyle = '#FFFFFF';
      ctx.lineWidth = 3.5;
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  },

  drawKenBurnsPlate(ctx, img, t, dur, opts = {}) {
    const { z0 = 1.02, z1 = 1.14, dx0 = 0, dx1 = -24, dy0 = 0, dy1 = -12, darkScrim = 0.25 } = opts;
    const f = ZEM.clamp(t / Math.max(0.1, dur));
    const zoom = ZEM.lerp(z0, z1, f);
    const dx = ZEM.lerp(dx0, dx1, f);
    const dy = ZEM.lerp(dy0, dy1, f);
    ctx.save();
    ctx.fillStyle = '#05080B';
    ctx.fillRect(0, 0, ZEM.W, ZEM.H);
    if (img && img.complete && img.naturalWidth > 0) {
      const ir = img.naturalWidth / img.naturalHeight;
      const cr = ZEM.W / ZEM.H;
      let dw = ZEM.W, dh = ZEM.H;
      if (ir > cr) dw = ZEM.H * ir;
      else dh = ZEM.W / ir;
      ctx.translate(ZEM.W / 2 + dx, ZEM.H / 2 + dy);
      ctx.scale(zoom, zoom);
      ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    }
    ctx.restore();
    if (darkScrim > 0) {
      const g = ctx.createLinearGradient(0, 0, 0, ZEM.H);
      g.addColorStop(0, `rgba(5,10,12,${darkScrim * 0.7})`);
      g.addColorStop(0.5, `rgba(5,10,12,${darkScrim * 0.2})`);
      g.addColorStop(1, `rgba(5,10,12,${darkScrim * 1.1})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, ZEM.W, ZEM.H);
    }
  },

  drawBrandStinger(ctx, t, brandName = 'MERIDIAN', monogram = 'M', tagline = 'ENGINEERING • MYSTERIES • WORLD SCALE') {
    const { W, H } = ZEM;
    // Charcoal matte grunge background
    const g = ctx.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, W * 0.65);
    g.addColorStop(0, '#13241D');
    g.addColorStop(0.55, '#09100D');
    g.addColorStop(1, '#040607');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H);

    // Pop-in emerald & gold square badge (exact 2s ZemTV stinger energy!)
    const pop = ZEM.spring(ZEM.prog(t, 0.08, 0.55));
    const fadeOut = 1 - ZEM.prog(t, 1.65, 0.35);
    ctx.save();
    ctx.globalAlpha = ZEM.clamp(fadeOut, 0, 1);
    ctx.translate(W / 2, H / 2 - 24);
    const sc = 0.4 + 0.6 * pop;
    ctx.scale(sc, sc);

    // Outer subtle emerald halo
    const halo = ctx.createRadialGradient(0, 0, 20, 0, 0, 210);
    halo.addColorStop(0, 'rgba(34, 197, 134, 0.32)');
    halo.addColorStop(1, 'rgba(34, 197, 134, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(0, 0, 210, 0, Math.PI * 2); ctx.fill();

    // Rounded badge
    const s = 176, r = 34;
    ctx.beginPath();
    ctx.roundRect(-s / 2, -s / 2, s, s, r);
    const bg = ctx.createLinearGradient(-s / 2, -s / 2, s / 2, s / 2);
    bg.addColorStop(0, '#1FA364');
    bg.addColorStop(1, '#0D5C38');
    ctx.fillStyle = bg;
    ctx.shadowColor = 'rgba(0,0,0,0.65)';
    ctx.shadowBlur = 32;
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(245, 197, 66, 0.85)';
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Monogram
    ctx.font = '900 108px "Impact", "Arial Black", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(monogram, 0, 6);
    ctx.restore();

    // Brand wordmark + tagline
    const tp = ZEM.easeOut(ZEM.prog(t, 0.38, 0.5));
    ctx.save();
    ctx.globalAlpha = tp * ZEM.clamp(fadeOut, 0, 1);
    ctx.textAlign = 'center';
    ctx.font = '900 54px "Segoe UI", Arial, sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(brandName.split('').join(' '), W / 2, H / 2 + 128 + (1 - tp) * 18);
    ctx.font = '700 18px "Consolas", monospace';
    ctx.fillStyle = ZEM.COLORS.gold;
    ctx.fillText(tagline, W / 2, H / 2 + 168 + (1 - tp) * 18);
    ctx.restore();
  },

  drawChapterCard(ctx, title, subtitle = '', kicker = '', t = 0, dur = 3.0) {
    ZEM.drawEmeraldBoard(ctx, t, 'obsidian');
    const pIn = ZEM.easeOut(ZEM.prog(t, 0.05, 0.55));
    const pOut = 1 - ZEM.prog(t, dur - 0.45, 0.45);
    ctx.save();
    ctx.globalAlpha = pIn * ZEM.clamp(pOut, 0, 1);
    ctx.textAlign = 'center';
    if (kicker) {
      ctx.font = '800 22px "Consolas", monospace';
      ctx.fillStyle = ZEM.COLORS.gold;
      ctx.fillText(kicker.toUpperCase(), ZEM.W / 2, ZEM.H / 2 - 78 + (1 - pIn) * 16);
    }
    ctx.font = '900 96px "Impact", "Arial Black", sans-serif';
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = 'rgba(0,0,0,0.7)';
    ctx.shadowBlur = 24;
    ctx.fillText(title.toUpperCase(), ZEM.W / 2, ZEM.H / 2 + 16 + (1 - pIn) * 24);
    ctx.shadowBlur = 0;

    // Gold rule
    const rw = 260 * pIn;
    ctx.fillStyle = ZEM.COLORS.gold;
    ctx.fillRect(ZEM.W / 2 - rw / 2, ZEM.H / 2 + 44, rw, 5);

    if (subtitle) {
      ctx.font = '600 30px "Segoe UI", Arial, sans-serif';
      ctx.fillStyle = ZEM.COLORS.muted;
      ctx.fillText(subtitle.toUpperCase(), ZEM.W / 2, ZEM.H / 2 + 102 + (1 - pIn) * 16);
    }
    ctx.restore();
  },

  drawYearStamp(ctx, label, p = 1) {
    const ep = ZEM.easeOut(p);
    ctx.save();
    ctx.globalAlpha = ep;
    ctx.font = '900 42px "Impact", "Arial Black", sans-serif';
    const w = ctx.measureText(label).width + 36;
    ctx.fillStyle = 'rgba(8, 16, 14, 0.82)';
    ctx.fillRect(76, ZEM.H - 122, w, 58);
    ctx.fillStyle = ZEM.COLORS.gold;
    ctx.fillRect(76, ZEM.H - 122, 6, 58);
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(label, 96, ZEM.H - 78);
    ctx.restore();
  },

  wrapText(ctx, text, maxW) {
    const words = String(text || '').split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const cand = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(cand).width > maxW && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = cand;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  },
};
