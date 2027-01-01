function drawEgg(n, p, t) {
  const w = viewWidth, Y = (h) => groundY - 22 - h, ink = '#3a2a24';
  const E = (x, y, rx, ry, c, line, rot = 0) => { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); ctx.fillStyle = c; ctx.fill(); if (line) { ctx.strokeStyle = ink; ctx.lineWidth = line; ctx.stroke(); } };
  const P = (c, pts, line) => { ctx.beginPath(); for (const q of pts) ctx.lineTo(...q); ctx.closePath(); ctx.fillStyle = c; ctx.fill(); if (line) { ctx.strokeStyle = ink; ctx.lineWidth = line; ctx.stroke(); } };
  const L = (c, wd, pts) => { ctx.beginPath(); for (const q of pts) ctx.lineTo(...q); ctx.strokeStyle = c; ctx.lineWidth = wd; ctx.stroke(); };
  const chick = (x, y, r, flap = 0, shut = false) => {
    for (const s of [-1, 1]) { L('#d98a3a', 3, [[x + s * r * .35, y + r * .8], [x + s * r * .4, y + r * 1.3]]); E(x + s * r * .95, y + r * .15 - flap * r * .6, r * .28, r * .45, '#fffdf8', 2, s * (-.5 - flap)); }
    E(x, y, r, r, '#fffdf8', 2.5);
    for (const s of [-1, 1]) { if (shut) L(ink, 2, [[x + s * r * .35 - 3, y - r * .2], [x + s * r * .35 + 3, y - r * .2]]); else E(x + s * r * .35, y - r * .2, r * .11, r * .11, ink); E(x + s * r * .6, y + r * .08, r * .16, r * .1, '#f8c9c4'); }
    E(x, y + r * .05, r * .22, r * .16, '#d98a3a');
  };
  const curve = (c, d) => { ctx.fillStyle = c; ctx.fill(new Path2D(d)); };
  const at = (x, y, fn) => { ctx.save(); ctx.translate(x, y); fn(); ctx.restore(); };
  /* a chick seen from the side, facing right, the way it walks */
  const chickSide = (x, y, r, step) => at(x, y, () => {
    for (const s of [-1, 1]) L('#d98a3a', 2.5, [[s * 3, r * .8], [s * 3 + s * step * 4, r * 1.35], [s * 3 + s * step * 4 + 5, r * 1.35]]);
    P('#fffdf8', [[-r * .7, -r * .1], [-r * 1.45, -r * .55], [-r * .85, r * .45]], 2);
    E(0, 0, r, r * .9, '#fffdf8', 2.5); E(r * .35, -r * .55, r * .7, r * .7, '#fffdf8', 2.5); E(r * .2, -r * .12, r * .55, r * .4, '#fffdf8');
    P('#d98a3a', [[r * .98, -r * .7], [r * 1.5, -r * .48], [r * .98, -r * .3]], 1.5);
    E(r * .62, -r * .68, 2, 2.2, ink); E(r * .6, -r * .35, r * .16, r * .1, '#f8c9c4'); E(-r * .2, r * .12, r * .42, r * .28, '#f3ead8', 2, .35);
  });
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  /* grain husks blown across like leaves; some settle on the floor */
  for (let i = 0; i < 26; i++) {
    const v = (t * (0.09 + (i % 5) * 0.015) + i * 0.137) % 1.25, land = i % 4 === 0;
    let x = -20 + v * (w + 40), y = Y(420) + (i * 47) % 380 + Math.sin(v * 14 + i) * 16, a = t * 3 + i, alpha = 1;
    if (land) { const f = Math.min(1, v / 0.6); x = -20 + Math.min(v, 0.6) * (w + 40); y = lerp(Y(300), groundY + 20 + (i * 13) % 60, f); if (f === 1) { a = i; alpha = Math.max(0, 1 - (v - 0.6) / 0.6); } }
    ctx.globalAlpha = alpha; E(x, y, 6, 2.6, i % 2 ? '#f0c75a' : '#f7e3a6', 1, a); ctx.globalAlpha = 1;
  }
  const by = Y(410);
  let name;
  if (n === 0) { name = '孵蛋接力';
    const cx = w * 0.5, b = by - 14;
    E(cx, b + 8, 56, 13, '#b39447');
    /* a loose heap: every egg leans its own way and they hatch in a shuffled order */
    [[-14, -20, -.35, 3], [22, -15, .5, 0], [-36, 2, -.7, 4], [37, 3, .3, 2], [3, -1, -.12, 1], [-17, 7, .85, 5]].forEach(([dx, dy, tilt, order]) => {
      const x = cx + dx, y = b + dy, k = clamp(p * 8 - order, 0, 1);
      const shake = k === 0 && p * 8 > order - 0.8 ? Math.sin(t * 38) * 0.14 : 0;
      if (k === 0) { E(x, y - 5, 12 + (order % 2), 16 + (order % 3), '#f7ecd2', 2.2, tilt + shake); return; }
      chick(x + tilt * 5, y - 8 - k * 9, 11);
      at(x, y - 2, () => { ctx.rotate(tilt * 0.5); P('#f7ecd2', [[-14, -6], [-8, -12], [-3, -4], [4, -13], [14, -7], [11, 7], [0, 12], [-11, 7]], 2.2); });
    });
    for (let i = -4; i <= 4; i++) L('#d9bb6a', 2.5, [[cx + i * 12 - 12, b + 6 + (i % 2) * 3], [cx + i * 12 + 12, b + 14 - (i % 2) * 4]]);
  }
  if (n === 1) { name = '小雞走繩';
    const y0 = Y(520), rope = (x) => y0 + Math.sin((x / w) * Math.PI) * 24;
    L('#e4cd9b', 3, Array.from({ length: 21 }, (_, i) => [i * w / 20, rope(i * w / 20)]));
    for (let i = 0; i < 4; i++) {
      let x = -20 + p * (w + 150) - i * 42, y = rope(clamp(x, 0, w)) - 17 + Math.sin(t * 12 + i) * 2, flap = 0;
      if (i === 3 && p > 0.6) { const f = (p - 0.6) / 0.4; x = -20 + 0.6 * (w + 150) - 126 + Math.sin(f * 9) * 18; y = rope(x) - 17 + f * 210; flap = Math.abs(Math.sin(f * 30)); }
      chick(x, y, 13, flap);
    }
  }
  if (n === 2) { name = '公雞報曉';
    const x = w * 0.3, y = Y(360), hop = clamp(p * 4, 0, 1), cy = y + (1 - hop) * 90 - Math.sin(hop * Math.PI) * 40, crow = p > 0.35;
    if (crow) { ctx.globalAlpha = Math.min(0.35, (p - 0.35)); const sw = clamp((p - 0.35) * 1.8, 0, 1) * w * 1.5; P('#ffdf8a', [[x, y - 60], [x + sw, Y(620)], [x + sw, groundY + 120], [x - 20, groundY + 40]]); ctx.globalAlpha = 1; }
    P('#5a3d23', [[x - 34, y + 30], [x + 40, y + 30], [x + 40, y + 39], [x - 34, y + 39]]);
    at(x, cy, () => {
      for (const s of [-4, 10]) { L('#e9a93a', 3.5, [[s, 14], [s, 30]]); L('#e9a93a', 2.5, [[s - 6, 31], [s, 28], [s + 7, 31]]); }
      /* long curved tail feathers */
      curve('#1f4d48', 'M-14 -6 C-30 -62 -66 -50 -62 4 C-52 -30 -36 -30 -12 8 Z');
      curve('#2f6b5c', 'M-16 0 C-40 -40 -70 -22 -56 24 C-52 -6 -36 -10 -14 14 Z');
      curve('#163a3a', 'M-16 4 C-34 -20 -54 0 -40 30 C-40 10 -30 6 -12 16 Z');
      curve('#b4532f', 'M-24 -2 C-22 -18 2 -10 14 -16 C34 -14 36 12 18 20 C-4 30 -24 16 -24 -2 Z');
      curve('#8c3b25', 'M-14 2 C2 -6 18 0 14 12 C6 22 -12 16 -14 2 Z');
      ctx.translate(0, crow ? -3 : 0); if (crow) { ctx.translate(20, -20); ctx.rotate(-0.28); ctx.translate(-20, 20); }
      curve('#e9a93a', 'M4 -12 C8 -34 14 -46 24 -46 C36 -44 32 -24 36 -6 L30 -10 L28 2 L22 -8 L16 2 L12 -10 Z');
      curve('#d6423a', 'M16 -42 C12 -52 20 -54 21 -48 C20 -60 30 -58 28 -49 C32 -57 40 -52 34 -42 Z');
      E(25, -36, 11, 11, '#e9a93a');
      curve('#d6423a', 'M31 -30 C28 -20 36 -16 38 -24 L36 -31 Z');
      P('#f7d065', [[34, -41], [49, crow ? -46 : -35], [35, -34]]);
      if (crow) P('#f7d065', [[34, -34], [46, -31], [33, -29]]);
      if (crow) L(ink, 2, [[25, -39], [31, -38]]); else { E(28, -39, 3, 3, '#fff'); E(28.6, -39, 1.9, 1.9, ink); }
    });
    if (crow) for (const [dx, dy] of [[56, -52], [60, -40], [52, -64]]) L('#fff3c4', 2, [[x + dx, cy + dy], [x + dx + 9, cy + dy - 3]]);
  }
  if (n === 3) { name = '母雞帶小雞經過';
    /* along the beam in the lower part of the view, either way like the wind */
    const y = Y(215) - 12, x = -40 + p * (w + 260), bob = -Math.abs(Math.sin(t * 7)) * 4;
    ctx.save(); if (window.__left) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    for (let i = 0; i < 5; i++) chickSide(x - 66 - i * 30, y - 6 - Math.abs(Math.sin(t * 9 + i)) * 6, 10, Math.sin(t * 9 + i));
    for (const s of [-8, 10]) { const f = x + s + Math.sin(t * 7 + s) * 6; L('#e9a93a', 4, [[x + s, y - 10], [f, y + 12]]); L('#e9a93a', 3, [[f, y + 12], [f + 8, y + 13]]); }
    at(x, y - 24 + bob, () => {
      curve('#a8663a', 'M-20 -6 C-34 -34 -46 -30 -44 -26 C-38 -20 -44 -14 -48 -12 C-40 -8 -44 0 -46 2 C-34 4 -26 10 -18 8 Z');
      curve('#c98c55', 'M-28 -2 C-26 -22 -4 -16 12 -22 C18 -34 20 -46 32 -46 C44 -44 42 -30 40 -18 C42 12 22 24 2 24 C-18 24 -30 14 -28 -2 Z');
      curve('#d6423a', 'M24 -43 C22 -52 29 -52 30 -47 C31 -56 39 -53 36 -46 C42 -50 44 -43 38 -40 Z');
      curve('#d6423a', 'M40 -28 C38 -20 45 -18 45 -25 L43 -29 Z');
      P('#f7d065', [[41, -37], [53, -32], [41, -28]]);
      E(34, -36, 3, 3, ink); E(35, -37, 1, 1, '#fff');
      curve('#a8663a', 'M-18 -4 C0 -12 22 -4 16 8 C6 18 -14 14 -18 -4 Z');
      curve('#8f5330', 'M-10 6 C0 8 8 6 16 4 C10 16 -4 14 -10 6 Z');
    });
    ctx.restore();
  }
  if (n === 4) { name = '關燈與螢火蟲';
    const lamps = [[0.52, 215], [0.24, 410], [0.74, 610]].map(([u, h]) => [w * u, Y(h) + 52]);
    /* out from the top down, back on from the bottom up */
    const lit = [p < 0.22 || p > 0.86, p < 0.16 || p > 0.91, p < 0.1 || p > 0.96];
    const dark = 0.82 * clamp(p < 0.5 ? (p - 0.05) / 0.2 : (0.98 - p) / 0.14, 0, 1);
    ctx.fillStyle = `rgba(8,12,34,${dark})`; ctx.fillRect(0, 0, w, viewHeight);
    ctx.globalAlpha = dark * 0.22; for (const s of [0, 1]) P('#bcd6ff', [[s ? w : 0, Y(390)], [s ? w : 0, Y(330)], [w / 2 + (s ? -40 : 40), groundY + 30], [w / 2 + (s ? 50 : -50), groundY + 30]]); ctx.globalAlpha = 1;
    lamps.forEach(([x, y], i) => { if (lit[i] && dark > 0) { const g = ctx.createRadialGradient(x, y, 0, x, y, 70); g.addColorStop(0, `rgba(255,205,110,${dark})`); g.addColorStop(1, 'rgba(255,205,110,0)'); ctx.fillStyle = g; ctx.fillRect(x - 70, y - 70, 140, 140); } });
    if (p > 0.24 && p < 0.86) {
      const blink = Math.sin(t * 5) > 0.75;
      for (const [x, y] of [[w * 0.2, groundY - 24], [w * 0.82, groundY - 30]]) for (const s of [-1, 1]) if (!blink) E(x + s * 6, y, 2, 2, '#8f93a8'); else L('#8f93a8', 1.3, [[x + s * 6 - 3, y], [x + s * 6 + 3, y]]);
    }
    if (dark > 0.4) {
      const eye = (x, y, r, c) => { E(x, y, r, r, c); E(x, y, r * 0.3, r * 0.65, '#101408'); E(x + r * 0.35, y - r * 0.4, r * 0.2, r * 0.2, '#fff'); };
      /* cat */
      const u = (window.__demo + 0.1) % 1, cx2 = -30 + u * (w + 60);
      for (const d of [-4, 4]) eye(cx2 + 20 + d, Y(215) - 29, 2.6, '#c8ff5a');
      /* owl */
      const tt = 10 + t, turn = Math.sin(tt * 0.9) * 8, ox = w * 0.54, oy = Y(300) - 51;
      if (tt % 3.7 >= 0.18) for (const d of [-8, 8]) eye(ox + turn + d, oy, 5, '#ffc93c');
    }
    const f = clamp((p - 0.3) / 0.6, 0, 1);
    /* one small swarm, drawn in one of three ways */
    if (p > 0.3 && p < 0.92) for (let i = 0; i < 9; i++) {
      const a = i * 2.4 + t * 2.2, x = -50 + f * (w + 100) + Math.cos(a) * (8 + (i % 3) * 11), y = Y(400) - Math.sin(f * Math.PI * 2) * 40 + Math.sin(a * 1.3) * (7 + (i % 4) * 6);
      const v = window.__fly || 'A', on = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.9);
      if (v === 'A') E(x, y, 2.4, 2.4, on > 0.25 ? '#f1ff8a' : '#6d7440');
      if (v === 'B') { for (let k = 5; k > 0; k--) { const b2 = a - k * 0.16; ctx.globalAlpha = 0.5 - k * 0.08; E(x - k * 4, y + (Math.sin(b2 * 1.3) - Math.sin(a * 1.3)) * 10, 2 - k * 0.25, 2 - k * 0.25, '#e4ff6a'); } ctx.globalAlpha = 1; E(x, y, 2.6, 2.6, '#f6ffb0'); }
      if (v === 'C') { const flap = Math.sin(t * 25 + i * 3) * 0.35; ctx.globalAlpha = 0.4 + on * 0.6;
        for (const s2 of [-1, 1]) E(x + s2 * 4, y - 3, 4, 2.2, '#dfe8ff', 0, s2 * (-0.5 - flap)); E(x, y + 2, 3, 4.5, '#eaff62'); ctx.globalAlpha = 1; E(x, y - 3, 2.6, 2.4, '#3a2a24'); }
    }
  }
  ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = '#000000aa'; ctx.fillRect(w / 2 - 90, 100, 180, 32);
  ctx.fillStyle = '#fff'; ctx.fillText(name, w / 2, 122);
  ctx.restore();
}
