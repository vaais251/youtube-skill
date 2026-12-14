#!/usr/bin/env node
/**
 * zem-english-doc v2.0 — 1080p24/30 Motion Boards, Real Satellite Maps, Visual Essays & Proof Docs Renderer.
 * Drives <project>/motion_clips.html (importing /sdk/zem_motion_studio.js) via headless Chrome CDP.
 *
 * v2.0 Quality Gates:
 *   - Verifies ALL preloaded images succeeded (hard-fails if window.__MISSING_ASSETS__ is non-empty
 *     or any <img> failed to load — eliminates blank-plate renders forever!).
 *   - Default 24 fps cinema cadence (configurable via --fps 24 | 30).
 *
 * Usage:
 *   node render_motion_clips.mjs --project "<project_dir>" [--preview] [--only "<id>"] [--fps 24]
 */
import http from 'http';
import fs from 'fs';
import path from 'path';
import { spawn, spawnSync } from 'child_process';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const RES_DIR = path.join(__dirname, '..', 'resources');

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

function findFfmpeg() {
  const py = spawnSync('python', ['-c', 'import imageio_ffmpeg; print(imageio_ffmpeg.get_ffmpeg_exe())'], { encoding: 'utf-8' });
  if (py.status === 0 && py.stdout.trim()) return py.stdout.trim();
  throw new Error('imageio_ffmpeg not found');
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
};

async function main() {
  const proj = path.resolve(getArg('--project') || '.');
  const preview = process.argv.includes('--preview');
  const onlyId = getArg('--only');
  const fps = Number(getArg('--fps') || 24);
  const htmlPath = path.join(proj, 'motion_clips.html');
  if (!fs.existsSync(htmlPath)) throw new Error(`Missing ${htmlPath}`);

  const prevDir = path.join(proj, 'motion_previews');
  const outDir = path.join(proj, 'motion_clips');
  fs.mkdirSync(prevDir, { recursive: true });
  fs.mkdirSync(outDir, { recursive: true });

  const notFound = [];
  const server = http.createServer((req, res) => {
    const clean = decodeURIComponent((req.url || '/').split('?')[0]);
    let fp = null;
    if (clean === '/' || clean === '/motion_clips.html') fp = htmlPath;
    else if (clean.startsWith('/sdk/')) fp = path.join(RES_DIR, clean.slice('/sdk/'.length));
    else fp = path.join(proj, clean.replace(/^\/+/, ''));
    if (!fp || !fs.existsSync(fp) || fs.statSync(fp).isDirectory()) {
      if (clean !== '/favicon.ico') notFound.push(clean);
      res.writeHead(404); res.end('Not found'); return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;

  const userDataDir = path.join(proj, '.chrome_motion');
  fs.mkdirSync(userDataDir, { recursive: true });
  const debugPort = 9580 + Math.floor(Math.random() * 180);
  const proc = spawn(findChrome(), [
    '--headless=new', '--no-sandbox', '--disable-gpu-sandbox', '--hide-scrollbars',
    '--window-size=1920,1080', `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${userDataDir}`, `http://127.0.0.1:${port}/motion_clips.html`
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 60; i++) {
    await new Promise(r => setTimeout(r, 180));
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
  const evalJS = async (expression) => {
    const r = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
    if (r.exceptionDetails) throw new Error('JS Error: ' + JSON.stringify(r.exceptionDetails));
    return r.result?.value;
  };

  try {
    await send('Page.enable');
    await send('Emulation.setDeviceMetricsOverride', { width: 1920, height: 1080, deviceScaleFactor: 1, mobile: false });
    let ready = false;
    for (let i = 0; i < 120; i++) {
      if (await evalJS('Boolean(window.__MOTION_READY__)')) { ready = true; break; }
      await new Promise(r => setTimeout(r, 150));
    }
    if (!ready) throw new Error('Timed out waiting for window.__MOTION_READY__');

    // Mandatory Asset Integrity Gate (fixes silent blank-plate bug!)
    const missing = await evalJS('window.__MISSING_ASSETS__ || []');
    if (missing.length > 0 || notFound.length > 0) {
      throw new Error(`ASSET LOAD GATE FAILED! Missing assets: ${JSON.stringify(missing)} | HTTP 404s: ${JSON.stringify(notFound)}`);
    }

    const clips = (await evalJS('window.MOTION_CLIPS || []')).filter(c => !onlyId || c.id === onlyId);
    const ffmpegExe = preview ? null : findFfmpeg();

    for (const c of clips) {
      if (preview) {
        const pt = typeof c.preview_t === 'number' ? c.preview_t : Number((c.dur * 0.65).toFixed(2));
        await evalJS(`window.renderClip(${JSON.stringify(c.id)}, ${pt})`);
        const cap = await send('Page.captureScreenshot', { format: 'png' });
        const outPng = path.join(prevDir, `${c.id}.png`);
        fs.writeFileSync(outPng, Buffer.from(cap.data, 'base64'));
        console.log(`[PREVIEW] ${c.id} @ ${pt}s -> ${outPng}`);
        continue;
      }

      const outMp4 = path.join(outDir, `${c.id}.mp4`);
      const totalFrames = Math.max(1, Math.round(c.dur * fps));
      console.log(`[RENDER] ${c.id} (${totalFrames} frames @ ${fps}fps)...`);
      const ff = spawn(ffmpegExe, [
        '-y', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(fps), '-i', '-',
        '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
        '-an', outMp4
      ], { stdio: ['pipe', 'ignore', 'pipe'] });
      let errBuf = '';
      ff.stderr.on('data', d => { errBuf += d.toString(); });

      for (let f = 0; f < totalFrames; f++) {
        const t = f / fps;
        await evalJS(`window.renderClip(${JSON.stringify(c.id)}, ${t.toFixed(4)})`);
        const cap = await send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
        const buf = Buffer.from(cap.data, 'base64');
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      }
      ff.stdin.end();
      const code = await new Promise(r => ff.on('close', r));
      if (code !== 0) throw new Error(`FFmpeg failed on ${c.id}:\n${errBuf.slice(-400)}`);
      console.log(`  [OK] ${outMp4} (${(fs.statSync(outMp4).size / 1e6).toFixed(2)} MB)`);
    }
  } finally {
    ws.close();
    proc.kill();
    server.close();
  }
}

main().catch(err => { console.error(err); process.exit(1); });
