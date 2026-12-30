// Deterministic sharded headless Chromium -> ffmpeg renderer for thuann-vn 3D episodes
// Supports:
//   stills mode: node render_shard.cjs stills <outDir> <lang> <w> <h> <t1,t2,...>
//   shard mode:  node render_shard.cjs shard <outMp4> <lang> <w> <h> <fps> <shardIdx> <totalShards>
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const puppeteer = require('puppeteer-core');

const ROOT = __dirname;
const [, , MODE = 'stills', OUT = 'out', LANG = 'en', W = '1080', H = '1920', FPS_OR_TIMES = '30', SHARD_IDX = '0', TOTAL_SHARDS = '1'] = process.argv;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.css': 'text/css',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
};

const CHROME =
  process.env.CHROME ||
  [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser',
  ].find((p) => fs.existsSync(p));

if (!CHROME) {
  console.error('Chrome binary not found. Set CHROME=/path/to/chrome');
  process.exit(1);
}

(async () => {
  const srv = http.createServer((req, res) => {
    const clean = decodeURIComponent((req.url || '/').split('?')[0]);
    const rel = clean === '/' ? 'episode.html' : clean.replace(/^\/+/, '');
    const full = path.resolve(ROOT, rel);
    if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
      res.writeHead(404);
      return res.end('Not found');
    }
    const ext = path.extname(full).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(full).pipe(res);
  });

  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;

  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: 'new',
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-unsafe-swiftshader',
      '--ignore-gpu-blocklist',
    ],
  });

  try {
    const page = await browser.newPage();
    await page.setViewport({ width: +W, height: +H, deviceScaleFactor: 1 });
    page.on('requestfailed', (r) => console.error('[REQ FAIL]', r.url()));
    page.on('pageerror', (e) => console.error('[PAGE ERROR]', e.message));
    page.on('console', (m) => {
      if (m.type() === 'error') console.error('[CONSOLE ERROR]', m.text());
    });

    const url = `http://127.0.0.1:${port}/episode.html?w=${W}&h=${H}&lang=${LANG}`;
    await page.goto(url, { waitUntil: 'networkidle0', timeout: 180000 });
    await page.waitForFunction(() => window.ready === true, { timeout: 180000 });

    const dur = await page.evaluate(() => window.DUR);
    console.log(`[episode] ready | lang=${LANG} | ${W}x${H} | dur=${dur.toFixed(2)}s`);

    if (MODE === 'stills') {
      fs.mkdirSync(OUT, { recursive: true });
      const times = FPS_OR_TIMES.split(',').map((s) => Number(s.trim())).filter((v) => !Number.isNaN(v));
      for (let i = 0; i < times.length; i++) {
        const t = Math.min(dur - 0.05, Math.max(0, times[i]));
        const dataUrl = await page.evaluate((sec) => window.frame(sec), t);
        const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
        const fname = path.join(OUT, `still_${String(i + 1).padStart(2, '0')}_${t.toFixed(1)}s.jpg`);
        fs.writeFileSync(fname, buf);
        console.log(`[still] ${i + 1}/${times.length} -> ${path.basename(fname)} (${(buf.length / 1024).toFixed(0)} KB)`);
      }
    } else {
      const fps = Number(FPS_OR_TIMES) || 30;
      const totalFrames = Math.ceil(dur * fps);
      const sIdx = Number(SHARD_IDX) || 0;
      const sTot = Math.max(1, Number(TOTAL_SHARDS) || 1);
      const startF = Math.floor((sIdx * totalFrames) / sTot);
      const endF = Math.floor(((sIdx + 1) * totalFrames) / sTot);
      const count = endF - startF;

      console.log(`[shard ${sIdx + 1}/${sTot}] frames ${startF}..${endF - 1} (${count} frames of ${totalFrames} total @ ${fps}fps)`);
      fs.mkdirSync(path.dirname(path.resolve(OUT)), { recursive: true });

      const ff = spawn(
        'ffmpeg',
        [
          '-v', 'error', '-y',
          '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-',
          '-c:v', 'libx264', '-crf', '18', '-preset', 'veryfast', '-pix_fmt', 'yuv420p',
          '-movflags', '+faststart',
          path.resolve(OUT),
        ],
        { stdio: ['pipe', 'inherit', 'inherit'] }
      );
      const ffDone = new Promise((res, rej) => {
        ff.on('error', rej);
        ff.on('close', (code) => (code === 0 ? res() : rej(new Error(`ffmpeg exited ${code}`))));
      });

      const t0 = Date.now();
      for (let i = 0; i < count; i++) {
        const f = startF + i;
        const t = f / fps;
        const dataUrl = await page.evaluate((sec) => window.frame(sec), t);
        const buf = Buffer.from(dataUrl.split(',')[1], 'base64');
        if (!ff.stdin.write(buf)) {
          await new Promise((r) => ff.stdin.once('drain', r));
        }

        if (i === 0 || (i + 1) % 10 === 0 || i === count - 1) {
          const done = i + 1;
          const pct = ((done / count) * 100).toFixed(1);
          const elapsed = (Date.now() - t0) / 1000;
          const rate = done / Math.max(0.1, elapsed);
          const eta = Math.max(0, (count - done) / Math.max(0.01, rate));
          const etaStr = `${Math.floor(eta / 60)}m${String(Math.round(eta % 60)).padStart(2, '0')}s`;
          console.log(`[shard ${sIdx + 1}/${sTot}] ${done}/${count} frames (${pct}%) | elapsed ${elapsed.toFixed(0)}s | ETA ${etaStr}`);
        }
      }
      ff.stdin.end();
      await ffDone;
      console.log(`[shard ${sIdx + 1}/${sTot}] DONE -> ${OUT} in ${((Date.now() - t0) / 1000).toFixed(1)}s`);
    }
  } finally {
    await browser.close();
    srv.close();
  }
})().catch((e) => {
  console.error(e);
  process.exit(1);
});
