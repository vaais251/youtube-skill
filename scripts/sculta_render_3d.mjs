#!/usr/bin/env node
/**
 * zem-english-doc v2.0 — Sculta v0.4.7 + Three.js Architectural Maquette 3D Renderer (1080p24/30).
 *
 * 1. Compiles every .sculta model in <project>/sculta_shots.json via native sculta.exe
 *    (--strict --scene) into watertight multi-part .glb + studio quad .png + vector blueprint .svg!
 * 2. Drives upgraded resources/sculta_stage.html (real PCF soft shadows, procedural PMREM studio
 *    reflections, 4 studio presets, rising animated water, per-part layer_build / cutaway animations,
 *    and 3D-world-projected frosted-glass callouts).
 * 3. Default cinema framerate: 24 fps (configurable via --fps 24 | 30).
 *
 * Usage:
 *   node sculta_render_3d.mjs --project "<project_dir>" [--preview] [--only "<id>"] [--fps 24]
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

function findSculta() {
  const cands = [
    path.join(process.env.LOCALAPPDATA || '', 'sculta', 'bin', 'sculta.exe'),
    'sculta',
  ];
  for (const c of cands) {
    if (c === 'sculta' || fs.existsSync(c)) {
      const r = spawnSync(c, ['--version'], { encoding: 'utf-8' });
      if (r.status === 0) return c;
    }
  }
  throw new Error('sculta binary not found. Install v0.4.7+ into %LOCALAPPDATA%\\sculta\\bin\\sculta.exe');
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
  throw new Error('imageio_ffmpeg not available');
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.glb': 'model/gltf-binary',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json; charset=utf-8',
};

async function main() {
  const proj = path.resolve(getArg('--project') || '.');
  const preview = process.argv.includes('--preview');
  const onlyId = getArg('--only');
  const fps = Number(getArg('--fps') || 24);
  const shotsPath = path.join(proj, 'sculta_shots.json');
  if (!fs.existsSync(shotsPath)) throw new Error(`Missing ${shotsPath}`);

  const shots = JSON.parse(fs.readFileSync(shotsPath, 'utf-8').replace(/^\uFEFF/, ''))
    .filter(s => !onlyId || s.id === onlyId);

  const scultaExe = findSculta();
  const buildDir = path.join(proj, 'sculta_build');
  const prevDir = path.join(proj, 'sculta_previews');
  const clipsDir = path.join(proj, 'sculta_clips');
  fs.mkdirSync(buildDir, { recursive: true });
  fs.mkdirSync(prevDir, { recursive: true });
  fs.mkdirSync(clipsDir, { recursive: true });

  const compiledGlbs = new Map();
  for (const s of shots) {
    if (!s.sculta_file) continue;
    const srcAbs = path.resolve(proj, s.sculta_file);
    if (compiledGlbs.has(srcAbs)) continue;
    const stem = path.basename(srcAbs, path.extname(srcAbs));
    const glb = path.join(buildDir, `${stem}.glb`);
    const quad = path.join(buildDir, `${stem}_quad.png`);
    const svg = path.join(buildDir, `${stem}_blueprint.svg`);
    const r = spawnSync(scultaExe, ['eval', '--strict', '--scene', '--out', glb, '--render', quad, '--draw', svg, srcAbs], { encoding: 'utf-8' });
    if (r.status !== 0) {
      throw new Error(`Sculta compile FAILED on ${srcAbs}:\n${r.stderr || r.stdout}`);
    }
    console.log(`[SCULTA OK] ${stem}.glb -> ${(r.stdout || '').trim().split('\n')[0]}`);
    compiledGlbs.set(srcAbs, `/build/${stem}.glb`);
  }

  const server = http.createServer((req, res) => {
    const clean = (req.url || '/').split('?')[0];
    let fp = null;
    if (clean === '/' || clean === '/stage.html') fp = path.join(RES_DIR, 'sculta_stage.html');
    else if (clean.startsWith('/vendor/')) fp = path.join(RES_DIR, 'vendor', clean.slice('/vendor/'.length));
    else if (clean.startsWith('/build/')) fp = path.join(buildDir, clean.slice('/build/'.length));
    if (!fp || !fs.existsSync(fp)) { res.writeHead(404); res.end('Not found'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp).toLowerCase()] || 'application/octet-stream' });
    fs.createReadStream(fp).pipe(res);
  });
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const port = server.address().port;

  const userDataDir = path.join(proj, '.chrome_sculta');
  fs.mkdirSync(userDataDir, { recursive: true });
  const debugPort = 9450 + Math.floor(Math.random() * 200);
  const proc = spawn(findChrome(), [
    '--headless=new', '--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-webgl',
    '--ignore-gpu-blocklist', '--hide-scrollbars', '--window-size=1920,1080',
    `--remote-debugging-port=${debugPort}`, `--user-data-dir=${userDataDir}`,
    `http://127.0.0.1:${port}/stage.html`
  ], { stdio: 'ignore' });

  let wsUrl = null;
  for (let i = 0; i < 60; i++) {
    await new Promise(r => setTimeout(r, 200));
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
    for (let i = 0; i < 40; i++) {
      if (await evalJS('Boolean(window.__SCULTA_STAGE_READY__)')) break;
      await new Promise(r => setTimeout(r, 150));
    }

    const ffmpegExe = preview ? null : findFfmpeg();

    for (const s of shots) {
      const srcAbs = s.sculta_file ? path.resolve(proj, s.sculta_file) : null;
      const payload = { ...s, glb_url: srcAbs ? compiledGlbs.get(srcAbs) : null };
      await evalJS(`window.loadShot(${JSON.stringify(payload)})`);

      if (preview) {
        const midT = typeof s.preview_t === 'number' ? s.preview_t : Number((s.dur || 6.0) * 0.72);
        await evalJS(`window.renderAt(${midT})`);
        const shot = await send('Page.captureScreenshot', { format: 'png' });
        const outPng = path.join(prevDir, `${s.id}.png`);
        fs.writeFileSync(outPng, Buffer.from(shot.data, 'base64'));
        console.log(`[PREVIEW] ${s.id} @ ${midT}s -> ${outPng}`);
        continue;
      }

      const outMp4 = path.join(clipsDir, `${s.id}.mp4`);
      const tmpMp4 = path.join(clipsDir, `${s.id}.tmp.mp4`);
      if (!onlyId && fs.existsSync(outMp4) && fs.statSync(outMp4).size > 150_000) {
        console.log(`[SKIP 3D] ${s.id} already rendered (${(fs.statSync(outMp4).size / 1e6).toFixed(2)} MB)`);
        continue;
      }
      const totalFrames = Math.max(1, Math.round((s.dur || 6.0) * fps));
      console.log(`[RENDER 3D] ${s.id} (${totalFrames} frames @ ${fps}fps)...`);
      const ff = spawn(ffmpegExe, [
        '-y', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-framerate', String(fps), '-i', '-',
        '-c:v', 'libx264', '-preset', 'fast', '-crf', '18', '-pix_fmt', 'yuv420p',
        '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
        '-an', tmpMp4
      ], { stdio: ['pipe', 'ignore', 'pipe'] });

      let errBuf = '';
      ff.stderr.on('data', d => { errBuf += d.toString(); });

      for (let f = 0; f < totalFrames; f++) {
        const t = f / fps;
        await evalJS(`window.renderAt(${t.toFixed(4)})`);
        const cap = await send('Page.captureScreenshot', { format: 'jpeg', quality: 92 });
        const buf = Buffer.from(cap.data, 'base64');
        if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
        if ((f + 1) % 45 === 0 || f === totalFrames - 1) {
          console.log(`    frame ${f + 1}/${totalFrames}`);
        }
      }
      ff.stdin.end();
      const code = await new Promise(r => ff.on('close', r));
      if (code !== 0) {
        try { fs.unlinkSync(tmpMp4); } catch {}
        throw new Error(`FFmpeg failed on ${s.id}:\n${errBuf.slice(-500)}`);
      }
      fs.renameSync(tmpMp4, outMp4);
      console.log(`  [OK] ${outMp4} (${(fs.statSync(outMp4).size / 1e6).toFixed(2)} MB)`);
    }
  } finally {
    ws.close();
    proc.kill();
    server.close();
  }
}

main().catch(err => { console.error(err); process.exit(1); });
