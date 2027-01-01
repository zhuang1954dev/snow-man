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
    for (let i = 0; i < 5; i++) {
      const x = w * (0.16 + i * 0.17), k = clamp(p * 7 - i, 0, 1), b = by - 16;
      if (k > 0) chick(x, b - k * 18, 13);
      P('#f7ecd2', [[x - 15, b - 6], [x - 8, b - 12], [x - 2, b - 5], [x + 5, b - 13], [x + 15, b - 6], [x + 13, b + 10], [x, b + 17], [x - 13, b + 10]], 2.5);
      if (k === 0) E(x, b - 4, 15, 20, '#f7ecd2', 2.5);
      else P('#f7ecd2', [[x - 13 + k * 10, b - 30 - k * 24], [x + k * 10, b - 42 - k * 24], [x + 13 + k * 10, b - 28 - k * 24], [x + 4 + k * 10, b - 33 - k * 24]], 2);
    }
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
    P('#5a3d23', [[x - 40, y + 30], [x + 44, y + 30], [x + 44, y + 40], [x - 40, y + 40]], 2);
    for (const [dx, dy, c] of [[-38, -18, '#c4563a'], [-40, -2, '#e08a3a'], [-34, 10, '#c4563a']]) E(x + dx, cy + dy, 24, 8, c, 2, 0.6);
    for (const s of [-7, 9]) L('#e9a93a', 3.5, [[x + s, cy + 14], [x + s, cy + 30]]);
    E(x, cy, 30, 23, '#fffdf8', 2.5); E(x + 20, cy - 24 - (crow ? 5 : 0), 14, 15, '#fffdf8', 2.5);
    for (const d of [-7, 0, 7]) E(x + 20 + d, cy - 40 - (crow ? 5 : 0), 5, 7, '#e0483f', 1.5);
    E(x + 25, cy - 27 - (crow ? 5 : 0), 2.4, 2.4, ink);
    P('#e9a93a', [[x + 33, cy - 28], [x + 48, cy - (crow ? 40 : 22)], [x + 33, cy - 21]], 2);
    if (crow) P('#e9a93a', [[x + 33, cy - 20], [x + 45, cy - 18], [x + 32, cy - 15]], 1.5);
    E(x - 4, cy + 2, 14, 10, '#f3ead8', 2, 0.3);
  }
  if (n === 3) { name = '母雞帶小雞經過';
    const y = groundY - 6, x = -40 + p * (w + 260);
    for (let i = 0; i < 5; i++) chick(x - 66 - i * 34, y - 6 - Math.abs(Math.sin(t * 9 + i)) * 7, 11);
    const b = y - 22 - Math.abs(Math.sin(t * 7)) * 5;
    for (const s of [-9, 9]) L('#e9a93a', 4, [[x + s, b + 20], [x + s + Math.sin(t * 7 + s) * 6, y + 14]]);
    P('#b9784a', [[x - 22, b - 8], [x - 48, b - 30], [x - 40, b + 6]], 2.5);
    E(x, b, 34, 27, '#c98c55', 2.5); E(x + 26, b - 26, 16, 16, '#c98c55', 2.5);
    for (const d of [-5, 5]) E(x + 26 + d, b - 42, 5, 6, '#e0483f', 1.5);
    E(x + 31, b - 29, 2.5, 2.5, ink); P('#e9a93a', [[x + 40, b - 29], [x + 51, b - 24], [x + 39, b - 19]], 2);
    E(x - 4, b + 3, 17, 12, '#a86a3c', 2, 0.25);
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
      for (const [x, y] of [[w * 0.2, groundY - 24], [w * 0.62, Y(300) - 16], [w * 0.82, groundY - 30]]) for (const s of [-1, 1]) if (!blink) E(x + s * 6, y, 2.6, 2.6, '#fff6d8'); else L('#fff6d8', 1.5, [[x + s * 6 - 3, y], [x + s * 6 + 3, y]]);
    }
    const f = clamp((p - 0.3) / 0.6, 0, 1);
    if (p > 0.3 && p < 0.92) for (let i = 0; i < 22; i++) {
      const x = -60 + f * (w + 260) - (i * 53) % 220 + Math.sin(t * 3 + i) * 14, y = Y(460) + (i * 71) % 360 + Math.cos(t * 2.4 + i * 2) * 18;
      const g = ctx.createRadialGradient(x, y, 0, x, y, 11); g.addColorStop(0, '#f4ff9a'); g.addColorStop(1, '#d8ff6a00'); E(x, y, 11, 11, g); E(x, y, 2, 2, '#ffffe0');
    }
  }
  ctx.font = 'bold 18px sans-serif'; ctx.textAlign = 'center';
  ctx.fillStyle = '#000000aa'; ctx.fillRect(w / 2 - 90, 100, 180, 32);
  ctx.fillStyle = '#fff'; ctx.fillText(name, w / 2, 122);
  ctx.restore();
}
