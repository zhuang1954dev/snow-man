const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const root = path.join(__dirname, 'mock');
  const srv = http.createServer((q, s) => {
    let p = decodeURIComponent(q.url.split('?')[0]); if (p === '/') p = '/index.html';
    try { const d = fs.readFileSync(path.join(root, p)); s.setHeader('content-type', { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' }[path.extname(p)]); s.end(d); } catch { s.statusCode = 404; s.end(); }
  }).listen(8765);
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
  await pg.goto('http://localhost:8765/'); await pg.waitForTimeout(800);
  await pg.evaluate(() => { reached = 100; toggleLook(LOOKS.find((l) => l.id === 'chick')); 
    const x = viewWidth * 0.6; let p = null;
    for (const r of [20, 18, 16]) { const q = createBall(x, groundAt(x) - r - 3, r); q.rot = 0; q.age = 9; q.off = 0; q.below = p; if (p) q.y = p.y - (p.r + r) * 0.83; balls.push(q); p = q; } });
  await pg.waitForTimeout(700);
  await pg.waitForTimeout(300);
  await pg.screenshot({ path: path.join(__dirname, 'barn-ground.png') });
  await pg.evaluate(() => { setInterval(() => { cameraY = 600; cameraV = 0; cameraWait = 99; }, 4); });
  await pg.waitForTimeout(500);
  await pg.screenshot({ path: path.join(__dirname, 'barn-high.png') });
  await pg.evaluate(() => { for (const q of [0]) {} });
  console.log(errs); await b.close(); srv.close();
})();
