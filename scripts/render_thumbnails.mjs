#!/usr/bin/env node
/**
 * zem-english-doc — Locked High-CTR A/B/C Thumbnail Suite + 180px Mobile Feed Consistency Matrix.
 *
 * Usage:
 *   node render_thumbnails.mjs --config "<project>/thumbnails_config.json"
 */
import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_HTML = path.join(__dirname, '..', 'resources', 'thumbnail_template.html');

function getArg(flag) {
  const i = process.argv.indexOf(flag);
  return i >= 0 && i + 1 < process.argv.length ? process.argv[i + 1] : null;
}

function findChrome() {
  for (const c of [
    String.raw`C:\Program Files\Google\Chrome\Application\chrome.exe`,
    String.raw`C:\Program Files (x86)\Google\Chrome\Application\chrome.exe`,
    String.raw`C:\Program Files\Microsoft\Edge\Application\msedge.exe`,
  ]) if (fs.existsSync(c)) return c;
  throw new Error('Chrome/Edge not found');
}

const MIME = { '.html': 'text/html; charset=utf-8', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };

async function main() {
  const cfgPath = getArg('--config');
  if (!cfgPath || !fs.existsSync(cfgPath)) throw new Error('Pass --config <thumbnails_config.json>');
  const cfg = JSON.parse(fs.readFileSync(cfgPath, 'utf-8').replace(/^\uFEFF/, ''));
  const variants = cfg.variants || [];
  const fileMap = new Map();
  variants.forEach((v, i) => {
    const ext = path.extname(v.bg).toLowerCase() || '.png';
    v._route = `/bg_${i}${ext}`;
    fileMap.set(v._route, path.resolve(v.bg));
  });

  const server = http.createServer((req, res) => {
    const clean = (req.url || '/').split('?')[0];
    if (clean === '/' || clean === '/template.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      fs.createReadStream(TEMPLATE_HTML).pipe(res);
      return;
    }
    if (clean === '/matrix.html') {
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
      res.end(buildMatrixHtml(cfg));
      return;
    }
    if (fileMap.has(clean)) {
      const fp = fileMap.get(clean);
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
      return;
    }
    res.writeHead(404); res.end('Not found');
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;

  const userDataDir = path.join(path.dirname(path.resolve(cfgPath)), '.chrome_thumbs');
  fs.mkdirSync(userDataDir, { recursive: true });
  const debugPort = 9750 + Math.floor(Math.random() * 140);
  const proc = spawn(findChrome(), [
    '--headless=new', '--no-sandbox', '--disable-gpu-sandbox', '--hide-scrollbars',
    '--window-size=1280,720', `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${userDataDir}`, 'about:blank',
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 60; i++) {
    await new Promise(r => setTimeout(r, 150));
    try {
      const targets = await (await fetch(`http://127.0.0.1:${debugPort}/json/list`)).json();
      const page = targets.find(t => t.type === 'page' && t.webSocketDebuggerUrl);
      if (page) { wsUrl = page.webSocketDebuggerUrl; break; }
    } catch {}
  }
  if (!wsUrl) throw new Error('Chrome DevTools connection failed');

  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let msgId = 0;
  const pending = new Map();
  ws.onmessage = ev => {
    const d = JSON.parse(ev.data);
    if (d.id && pending.has(d.id)) {
      const { res, rej } = pending.get(d.id);
      pending.delete(d.id);
      if (d.error) rej(new Error(d.error.message)); else res(d.result);
    }
  };
  const send = (method, params = {}) => new Promise((res, rej) => {
    const id = ++msgId;
    pending.set(id, { res, rej });
    ws.send(JSON.stringify({ id, method, params }));
  });

  try {
    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1280, height: 720, deviceScaleFactor: 1, mobile: false });

    for (let i = 0; i < variants.length; i++) {
      const v = variants[i];
      const qs = new URLSearchParams({
        bg: v._route,
        align: v.align || 'left',
        badge: v.badge || '',
        badgeStyle: v.badgeStyle || 'red',
        ...(v.size ? { size: String(v.size) } : {}),
        lines: JSON.stringify(v.lines || []),
        ...(v.arrow ? { arrow: v.arrow } : {}),
      });
      await send('Page.navigate', { url: `http://127.0.0.1:${port}/template.html?${qs.toString()}` });
      await new Promise(r => setTimeout(r, 800));
      const shot = await send('Page.captureScreenshot', { format: 'png' });
      const outAbs = path.resolve(v.out);
      fs.mkdirSync(path.dirname(outAbs), { recursive: true });
      fs.writeFileSync(outAbs, Buffer.from(shot.data, 'base64'));
      v._outRoute = `/out_${i}.png`;
      fileMap.set(v._outRoute, outAbs);
      console.log(`[THUMB ${v.id}] Saved ${outAbs}`);
    }

    if (cfg.matrix_out) {
      await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 920, deviceScaleFactor: 1, mobile: false });
      await send('Page.navigate', { url: `http://127.0.0.1:${port}/matrix.html` });
      await new Promise(r => setTimeout(r, 800));
      const mshot = await send('Page.captureScreenshot', { format: 'png' });
      const matAbs = path.resolve(cfg.matrix_out);
      fs.mkdirSync(path.dirname(matAbs), { recursive: true });
      fs.writeFileSync(matAbs, Buffer.from(mshot.data, 'base64'));
      console.log(`[MATRIX] Saved mobile + desktop feed proof -> ${matAbs}`);
    }
  } finally {
    ws.close();
    proc.kill();
    server.close();
  }
}

function buildMatrixHtml(cfg) {
  const dur = cfg.duration_label || '15:20';
  const title = cfg.video_title || 'Why Burj Khalifa\'s Future Is in Danger';
  const brand = cfg.brand || 'MERIDIAN';
  const desktop = cfg.variants.map(v => `
    <div class="card">
      <div class="thumb"><img src="${v._outRoute}" /><span class="dur">${dur}</span></div>
      <div class="meta"><b>Variant ${v.id}:</b> ${v.label || ''}</div>
    </div>`).join('');
  const mobile = cfg.variants.map(v => `
    <div class="m-card">
      <div class="m-thumb"><img src="${v._outRoute}" /><span class="m-dur">${dur}</span></div>
      <div class="m-info"><div class="m-title">${title}</div><div class="m-ch">${brand} • 1.8M views • 2 days ago</div></div>
    </div>`).join('');
  return `<!DOCTYPE html><html><head><style>
    body{margin:0;padding:34px 44px;background:#0f0f0f;color:#fff;font-family:"Segoe UI",Arial,sans-serif;}
    h2{margin:0 0 18px;font-size:22px;color:#ffd400;letter-spacing:1px;text-transform:uppercase;}
    .grid{display:grid;grid-template-columns:repeat(3,1fr);gap:24px;margin-bottom:38px;}
    .thumb{position:relative;border-radius:12px;overflow:hidden;aspect-ratio:16/9;background:#000;}
    .thumb img{width:100%;height:100%;object-fit:cover;display:block;}
    .dur{position:absolute;right:8px;bottom:8px;background:rgba(0,0,0,0.85);padding:3px 7px;border-radius:4px;font-size:13px;font-weight:700;}
    .meta{margin-top:10px;font-size:15px;color:#ccc;}
    .m-row{display:flex;gap:30px;}
    .m-card{display:flex;gap:12px;width:430px;background:#181818;padding:12px;border-radius:12px;}
    .m-thumb{position:relative;width:180px;height:101px;border-radius:8px;overflow:hidden;flex-shrink:0;}
    .m-thumb img{width:100%;height:100%;object-fit:cover;}
    .m-dur{position:absolute;right:4px;bottom:4px;background:rgba(0,0,0,0.86);padding:2px 5px;border-radius:3px;font-size:11px;font-weight:700;}
    .m-title{font-size:14px;font-weight:700;line-height:1.3;margin-bottom:6px;}
    .m-ch{font-size:12px;color:#aaa;}
  </style></head><body>
    <h2>Desktop Home Feed Preview (1280×720 Master Variants)</h2>
    <div class="grid">${desktop}</div>
    <h2>180px Mobile Up-Next Feed Legibility Proof</h2>
    <div class="m-row">${mobile}</div>
  </body></html>`;
}

main().catch(e => { console.error(e); process.exit(1); });
