// Deterministic headless Chromium -> ffmpeg frame-pipe renderer for fornhere/cop-adam-short projects
// Usage: node samples/render_cop_adam.mjs <projectDir> <outMp4> [audioWav] [width] [height] [fps] [durationSec]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';

const [
  ,
  ,
  projectDirArg,
  outMp4Arg = 'out/sample.mp4',
  audioPathArg = '',
  wArg = '540',
  hArg = '960',
  fpsArg = '24',
  durArg = '11.5',
] = process.argv;

if (!projectDirArg) {
  console.error('Usage: node render_cop_adam.mjs <projectDir> <outMp4> [audioWav] [w] [h] [fps] [dur]');
  process.exit(1);
}

const ROOT = path.resolve(projectDirArg);
const OUT = path.resolve(outMp4Arg);
const AUDIO = audioPathArg ? path.resolve(audioPathArg) : '';
const W = Number(wArg) || 540;
const H = Number(hArg) || 960;
const FPS = Number(fpsArg) || 24;
const DUR = Number(durArg) || 11.5;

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
  '.wav': 'audio/wav',
  '.mp3': 'audio/mpeg',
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
  console.error('Chrome/Chromium binary not found! Set CHROME=/path/to/chrome');
  process.exit(1);
}

const server = http.createServer((req, res) => {
  const cleanPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const rel = cleanPath === '/' ? 'index.html' : cleanPath.replace(/^\/+/, '');
  const full = path.resolve(ROOT, rel);
  if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404);
    res.end('Not found');
    return;
  }
  const ext = path.extname(full).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(full).pipe(res);
});

await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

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
    '--autoplay-policy=no-user-gesture-required',
  ],
});

try {
  const page = await browser.newPage();
  await page.setViewport({ width: W, height: H, deviceScaleFactor: 1 });

  page.on('pageerror', (err) => console.error('[PAGE ERROR]', err.message));
  page.on('console', (msg) => {
    if (msg.type() === 'error') console.error('[CONSOLE ERROR]', msg.text());
  });

  const url = `http://127.0.0.1:${port}/index.html?w=${W}&h=${H}`;
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 60000 });
  await page.waitForFunction(() => Boolean(window.__rcDirector && window.__timelines?.main), {
    timeout: 60000,
  });

  // Scale the 1080x1920 logical DOM (#root) cleanly into WxH viewport so 76-84px captions & top HUD stay 100% proportional!
  await page.evaluate(
    ({ w, h }) => {
      const root = document.getElementById('root');
      if (root) {
        const sx = w / 1080;
        const sy = h / 1920;
        root.style.width = '1080px';
        root.style.height = '1920px';
        root.style.transform = `scale(${sx}, ${sy})`;
        root.style.transformOrigin = '0 0';
      }
    },
    { w: W, h: H }
  );

  await page.evaluate(() => document.fonts && document.fonts.ready);

  fs.mkdirSync(path.dirname(OUT), { recursive: true });
  const totalFrames = Math.round(DUR * FPS);

  const ffArgs = [
    '-v', 'error',
    '-y',
    '-f', 'image2pipe',
    '-framerate', String(FPS),
    '-vcodec', 'mjpeg',
    '-i', '-',
  ];

  if (AUDIO && fs.existsSync(AUDIO)) {
    ffArgs.push('-ss', '0', '-t', String(DUR), '-i', AUDIO);
    ffArgs.push('-map', '0:v:0', '-map', '1:a:0', '-c:a', 'aac', '-b:a', '128k', '-shortest');
  }

  ffArgs.push(
    '-c:v', 'libx264',
    '-crf', '21',
    '-preset', 'veryfast',
    '-pix_fmt', 'yuv420p',
    '-movflags', '+faststart',
    OUT
  );

  const ff = spawn('ffmpeg', ffArgs, { stdio: ['pipe', 'inherit', 'inherit'] });
  const ffDone = new Promise((resolve, reject) => {
    ff.on('error', reject);
    ff.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg exited ${code}`))));
  });

  const t0 = Date.now();
  for (let f = 0; f < totalFrames; f++) {
    const t = f / FPS;
    await page.evaluate((timeSec) => {
      window.__timelines.main.time(timeSec);
    }, t);

    const jpg = await page.screenshot({ type: 'jpeg', quality: 90 });
    if (!ff.stdin.write(jpg)) {
      await new Promise((r) => ff.stdin.once('drain', r));
    }

    if (f % 24 === 0 || f === totalFrames - 1) {
      const pct = (((f + 1) / totalFrames) * 100).toFixed(0);
      const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`[render] ${f + 1}/${totalFrames} (${pct}%) - ${elapsed}s`);
    }
  }

  ff.stdin.end();
  await ffDone;
  console.log(`DONE: ${OUT} (${totalFrames} frames in ${((Date.now() - t0) / 1000).toFixed(1)}s)`);
} finally {
  await browser.close();
  server.close();
}
