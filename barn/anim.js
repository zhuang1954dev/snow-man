const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
(async () => {
  const root = path.join(__dirname, 'mock');
  const srv = http.createServer((q, s) => {
    let p = q.url.split('?')[0]; if (p === '/') p = '/index.html';
    try { const d = fs.readFileSync(path.join(root, p)); s.setHeader('content-type', { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' }[path.extname(p)]); s.end(d); } catch { s.statusCode = 404; s.end(); }
  }).listen(8766);
  const b = await chromium.launch(), pg = await b.newPage({ viewport: { width: 390, height: 844 } });
  const errs = []; pg.on('pageerror', (e) => errs.push(e.message));
  await pg.goto('http://localhost:8766/'); await pg.waitForTimeout(500);
  await pg.evaluate(() => {
    window.frame = () => {};
    const C = (window.cv = document.createElement('canvas')), g = C.getContext('2d');
    const P = (color, ...pts) => { g.fillStyle = color; g.beginPath(); pts.forEach((p) => g.lineTo(...p)); g.fill(); };
    const L = (color, w, ...pts) => { g.strokeStyle = color; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pts.forEach((p) => g.lineTo(...p)); g.stroke(); };
    const E = (x, y, rx, ry, color, a = 0) => { g.fillStyle = color; g.beginPath(); g.ellipse(x, y, rx, ry, a, 0, 7); g.fill(); };
    const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
    const W = 240, H = 180, beam = 132;
    const room = () => {
      for (let x = 0, i = 0; x < W; x += 24, i++) { R(x, 0, 24, H, '#3a2a20'); R(x, 0, 22, H, ['#3d2c1e', '#37281b', '#42301f'][i % 3]); }
      R(0, beam, W, 16, '#6d4a2d'); R(0, beam, W, 4, '#8d6740'); R(0, beam + 16, W, 12, '#0000002c');
    };
    const anims = [
      ['1 貓走屋樑', (u) => {
        const x = -30 + u * 300, s = Math.sin(u * 60);
        [-16, -8, 8, 16].forEach((d, i) => L('#d98d45', 4, [x + d, beam - 10], [x + d + (i % 2 ? s : -s) * 4, beam - 1]));
        L('#d98d45', 5, [x - 18, beam - 16], [x - 28, beam - 24], [x - 24 + s * 3, beam - 38]);
        E(x, beam - 16, 21, 11, '#e89c50'); E(x + 19, beam - 28, 11, 10, '#e89c50');
        for (const d of [-7, 7]) P('#e89c50', [x + 19 + d, beam - 30], [x + 19 + d, beam - 45], [x + 19 + d / 4, beam - 36]);
        for (const d of [-4, 4]) E(x + 20 + d, beam - 29, 1.6, 2, '#2a1c12');
      }],
      ['2 老鼠竄過', (u) => {
        for (let i = 0; i < 3; i++) {
          const v = u * 2.4 - i * 0.28; if (v < 0 || v > 1) continue;
          const x = 260 - v * 290, hop = Math.abs(Math.sin(v * 30)) * 3, y = beam - 7 - hop;
          L('#c99a9a', 2, [x + 10, y + 2], [x + 20, y - 2], [x + 25, y + 3]);
          E(x, y, 12, 7, '#9b928b'); E(x - 11, y - 1, 6, 5, '#9b928b'); E(x - 7, y - 7, 4, 4, '#c99a9a'); E(x - 14, y - 2, 1.3, 1.3, '#1d140d'); E(x - 17, y + 1, 1.5, 1.5, '#c99a9a');
        }
      }],
      ['3 貓頭鷹眨眼轉頭', (u) => {
        const x = 120, y = beam, turn = Math.sin(u * 6.28) * 8, shut = (u > 0.3 && u < 0.36) || (u > 0.8 && u < 0.86);
        E(x, y - 24, 20, 25, '#8a6a4a'); E(x, y - 18, 13, 17, '#b59a74');
        for (const s of [-1, 1]) E(x + s * 17, y - 22, 6, 17, '#6f5238', s * -0.2);
        E(x + turn * 0.4, y - 50, 20, 17, '#8a6a4a');
        for (const s of [-1, 1]) {
          P('#8a6a4a', [x + turn * 0.4 + s * 18, y - 55], [x + turn * 0.4 + s * 17, y - 74], [x + turn * 0.4 + s * 5, y - 63]);
          E(x + turn + s * 8, y - 51, 8, 8, '#e8dcc0');
          if (shut) L('#2a1c12', 2, [x + turn + s * 8 - 5, y - 51], [x + turn + s * 8 + 5, y - 51]); else { E(x + turn + s * 8, y - 51, 4.5, 4.5, '#e9a93a'); E(x + turn + s * 8, y - 51, 2.2, 2.2, '#1d140d'); }
        }
        P('#d9923a', [x + turn - 3, y - 45], [x + turn + 3, y - 45], [x + turn, y - 38]);
      }],
      ['4 燕子飛過', (u) => {
        for (let i = 0; i < 3; i++) {
          const x = -30 + ((u + i * 0.13) % 1) * 300, y = 40 + i * 26 + Math.sin((u + i * 0.3) * 12.6) * 12, f = Math.sin(u * 75 + i * 2) * 11;
          P('#1c2233', [x - 16, y], [x - 25, y - 5], [x - 20, y], [x - 25, y + 5]);
          E(x, y, 13, 5, '#2b3350'); E(x + 3, y + 2, 9, 3, '#e8dcc8'); E(x + 11, y - 1, 5, 4.5, '#2b3350'); E(x + 13, y + 1, 2, 2, '#c4563a');
          P('#222a42', [x - 5, y - 1], [x - 10, y - 8 - f], [x + 7, y - 2]);
        }
      }],
      ['5 滑輪吊乾草', (u) => {
        const y = 62 + (Math.cos(u * 6.28) + 1) * 30, sway = Math.sin(u * 18.8) * 3;
        R(0, 10, W, 10, '#6d4a2d');
        E(120, 26, 10, 10, '#2f3032'); E(120, 26, 3, 3, '#8a8d90');
        L('#b49766', 2.5, [130, 26], [130, beam - 2]);
        L('#b49766', 2.5, [110, 26], [110 + sway, y]);
        L('#b49766', 2, [86 + sway, y + 18], [110 + sway, y], [134 + sway, y + 18]);
        R(80 + sway, y + 18, 60, 30, '#a98940'); R(80 + sway, y + 18, 60, 6, '#c2a254');
        for (const d of [14, 42]) R(80 + sway + d, y + 18, 4, 30, '#6f5527');
      }],
      ['6 吊燈搖晃＋光塵', (u) => {
        const a = Math.sin(u * 6.28) * 0.35, x = 120 + Math.sin(a) * 80, y = 10 + Math.cos(a) * 80;
        const gl = g.createRadialGradient(x, y, 0, x, y, 80); gl.addColorStop(0, '#ffc86677'); gl.addColorStop(1, '#ffc86600');
        g.fillStyle = gl; g.fillRect(0, 0, W, H);
        L('#1d140d', 2, [120, 0], [x, y - 14]);
        g.save(); g.translate(x, y); g.rotate(-a);
        R(-11, -15, 22, 5, '#2f3032'); R(-8, -10, 16, 22, '#ffd27a'); R(-1, -10, 2, 22, '#2f3032'); R(-11, 12, 22, 5, '#2f3032'); g.restore();
        for (let i = 0; i < 30; i++) E((i * 83) % W + Math.sin(u * 6.28 + i) * 6, ((i * 47) % 130 + u * 130) % 130, 1.4, 1.4, '#ffe3a899');
      }],
    ];
    window.tiles = (u) => {
      C.width = 500; C.height = 636; g.fillStyle = '#17120e'; g.fillRect(0, 0, C.width, C.height);
      anims.forEach(([name, draw], i) => {
        g.save(); g.translate(6 + (i % 2) * 248, 6 + Math.floor(i / 2) * 210);
        g.fillStyle = '#eee3d0'; g.font = '16px sans-serif'; g.fillText(name, 4, 18);
        g.translate(0, 26); g.beginPath(); g.rect(0, 0, W, H); g.clip(); room(); draw(u); g.restore();
      });
      return C.toDataURL();
    };
    /* the transformation: a burst of smoke hides the change, both ways, over six seconds */
    const saved = ctx;
    window.magic = (s) => {
      C.width = 300; C.height = 420; ctx = g;
      const on = s >= 0.6 && s < 5.4;
      worn = on ? ['chick', 'shell', 'grass', 'corn'] : [];
      R(0, 0, 300, 420, '#17120e');
      for (let x = 0, i = 0; x < 300; x += 24, i++) R(x, 0, 22, 370, ['#3d2c1e', '#37281b', '#42301f'][i % 3]);
      R(0, 370, 300, 50, '#6a5034');
      g.save(); g.translate(150, 368); g.scale(3.4, 3.4);
      for (const q of mannequin) { q.sq = 0; }
      withMannequin(() => drawSnowman(mannequin[0], s));
      g.restore();
      for (const at of [0.6, 5.4]) {
        const d = (s - at) / 0.55; if (Math.abs(d) >= 1) continue;
        const k = 1 - Math.abs(d);
        for (let i = 0; i < 26; i++) {
          const a = i * 2.4, far = (18 + (i % 5) * 22) * (0.55 + 0.6 * (d + 1) / 2);
          g.globalAlpha = Math.min(1, k * 2.2);
          E(150 + Math.cos(a) * far * 0.8, 215 + Math.sin(a) * far * 1.7, (22 + (i % 3) * 14) * (0.4 + k), (22 + (i % 3) * 14) * (0.4 + k), i % 3 ? "#f1ece4" : "#dcd3c8");
          if (i < 3) E(150, 110 + i * 105, 72 * (0.4 + k), 72 * (0.4 + k), "#f1ece4");
        }
        for (let i = 0; i < 10; i++) {
          const a = i * 0.63 + d * 2, far = 70 + 70 * (d + 1) / 2, x = 150 + Math.cos(a) * far, y = 230 + Math.sin(a) * far * 1.2, z = 5 + 9 * k;
          P('#ffd866', [x, y - z], [x + z * 0.3, y - z * 0.3], [x + z, y], [x + z * 0.3, y + z * 0.3], [x, y + z], [x - z * 0.3, y + z * 0.3], [x - z, y], [x - z * 0.3, y - z * 0.3]);
        }
        g.globalAlpha = 1;
      }
      ctx = saved;
      return C.toDataURL();
    };
  });
  for (const [name, n, call] of [['t', 48, (i) => `tiles(${i / 48})`], ['m', 78, (i) => `magic(${i / 12})`]])
    for (let i = 0; i < n; i++) {
      const url = await pg.evaluate(call(i));
      fs.mkdirSync(path.join(__dirname, 'fr'), { recursive: true });
      fs.writeFileSync(path.join(__dirname, 'fr', `${name}${String(i).padStart(3, '0')}.png`), Buffer.from(url.split(',')[1], 'base64'));
    }
  console.log(errs); await b.close(); srv.close();
})();
