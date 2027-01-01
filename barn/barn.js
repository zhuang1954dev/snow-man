/* inside a tall wooden barn, flat like the rest of the game: floors of lofts one above another,
   rafters at the top. Heights are measured up from the floor. */
function drawFarmRoom(down) {
  const w = viewWidth, floor = groundY + down - 22, side = clamp(w * 0.14, 44, 130),
    Y = (h) => floor - h;
  const rect = (x, y, bw, bh, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, bw, bh); };
  const poly = (color, ...pts) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (const p of pts) ctx.lineTo(...p);
    ctx.fill();
  };
  const line = (color, wide, ...pts) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = wide;
    ctx.beginPath();
    for (const p of pts) ctx.lineTo(...p);
    ctx.stroke();
  };
  /* one vanishing point in the middle of the screen; a thing goes back towards it */
  const vx = w / 2, vy = viewHeight * 0.5, k = (side * 2) / w,
    back = ([x, y], d = k) => [x + (vx - x) * d, y + (vy - y) * d];
  /* a box seen from the front: the faces that the eye can see, then the front */
  const box3 = (x, y, bw, bh, d, front, top, flank) => {
    const a = [x, y - bh], b = [x + bw, y - bh], c = [x + bw, y], e = [x, y];
    if (x > vx) poly(flank, a, e, back(e, d), back(a, d));
    if (x + bw < vx) poly(flank, b, c, back(c, d), back(b, d));
    if (y - bh > vy) poly(top, a, b, back(b, d), back(a, d));
    if (y < vy) poly('#1d140d', e, c, back(c, d), back(e, d));
    rect(x, y - bh, bw, bh, front);
  };
  ctx.save();
  ctx.lineCap = 'round';
  /* back wall of upright boards */
  rect(0, 0, w, viewHeight, '#3a2a20');
  for (let x = side, i = 0; x < w - side; x += 24, i++) {
    rect(x, 0, Math.min(22, w - side - x), floor, ['#3d2c1e', '#37281b', '#42301f'][i % 3]);
  }
  const bale = (x, y, bw = 40) => {
    box3(x, y, bw, 22, 0.09, '#a98940', '#d2b363', '#765d2a');
    rect(x, y - 22, bw, 4, '#c2a254');
    for (const f of [0.25, 0.72]) rect(x + bw * f, y - 22, 3, 22, '#6f5527');
  };
  const heap = (x, y, r) => {
    ctx.fillStyle = '#b39447';
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.42, 0, Math.PI, TAU);
    ctx.fill();
    for (let i = -3; i <= 3; i++) line('#c9ab5c', 1.2, [x + i * r * 0.22, y - 2], [x + i * r * 0.38, y - 1 + (i % 2) * 3]);
  };
  const ladder = (x, y, tall) => {
    for (const s of [0, 20]) line('#7a5635', 3.5, [x + s, y], [x + s + 7, y - tall]);
    for (let h = 12; h < tall; h += 15) line('#7a5635', 3, [x + (7 * h) / tall, y - h], [x + 20 + (7 * h) / tall, y - h]);
  };
  const barrel = (x, y) => {
    const body = (color, half) => poly(color, [x - half + 3, y], [x - half, y - 16], [x - half + 3, y - 32], [x + half - 3, y - 32], [x + half, y - 16], [x + half - 3, y]);
    ctx.fillStyle = '#00000040';
    ctx.beginPath();
    ctx.ellipse(x + 4, y, 19, 5, 0, 0, TAU);
    ctx.fill();
    body('#5a3d23', 15);
    poly('#7a5632', [x - 7, y], [x - 9, y - 16], [x - 7, y - 32], [x + 3, y - 32], [x + 5, y - 16], [x + 3, y]);
    for (const h of [6, 26]) rect(x - 13, y - h, 26, 3, '#2a211b');
    ctx.fillStyle = '#8a663f';
    ctx.beginPath();
    ctx.ellipse(x, y - 32, 12, 4, 0, 0, TAU);
    ctx.fill();
  };
  const sack = (x, y) => {
    poly('#8d7657', [x - 13, y], [x - 10, y - 18], [x - 4, y - 24], [x + 4, y - 24], [x + 10, y - 18], [x + 13, y]);
    rect(x - 5, y - 27, 10, 4, '#5e4b35');
  };
  /* a loft standing out from the back wall, from x0 to x1: posts, a deep floor and a railing */
  const loft = (x0, x1, h) => {
    const y = Y(h), d = 0.16;
    poly('#00000040', back([x0, y + 11], d), back([x1, y + 11], d), back([x1, y + 70], d), back([x0, y + 70], d));
    for (let x = x0 + 4; x < x1; x += Math.max(60, (x1 - x0 - 10) / 2)) {
      line('#4a3220', 5, back([x + 3, y + 40], d), back([x + 3, y + 8], d));
      box3(x, y + 82, 8, 72, 0.04, '#5d4129', '#5d4129', '#3f2c1b');
      line('#5d4129', 4, [x + 5, y + 36], [x + 28, y + 11]);
    }
    const rail = (dd, color) => {
      for (let x = x0 + 6; x < x1; x += 46) line(color, 4, back([x, y], dd), back([x, y - 26], dd));
      line(color, 5, back([x0, y - 26], dd), back([x1, y - 26], dd));
    };
    rail(d, '#4e3622');
    box3(x0, y + 12, x1 - x0, 12, d, '#7a5635', '#a07848', '#543a24');
    if (y > vy)
      for (let x = x0 + 24; x < x1; x += 24) line('#7d5b38', 1, [x, y], back([x, y], d));
    rect(x0, y, x1 - x0, 3, '#b08652');
    rail(0, '#7a5635');
  };
  /* floors, repeating the three arrangements of the picture */
  const mid = side, far = w - side, span = far - mid;
  ladder(mid + span * 0.08, floor, 120);
  loft(mid, mid + span * 0.62, 120);
  bale(mid + 14, Y(120)); bale(mid + 56, Y(120)); bale(mid + 34, Y(142));
  loft(mid + span * 0.4, far, 300);
  ladder(far - 62, Y(120), 180);
  bale(far - 52, Y(300)); barrel(far - 72, Y(300)); heap(mid + span * 0.55, Y(300), 24);
  loft(mid, mid + span * 0.55, 500);
  bale(mid + 10, Y(500)); bale(mid + 52, Y(500)); sack(mid + 112, Y(500));
  ladder(mid + span * 0.18, Y(300), 200);
  loft(mid, far, 720);
  bale(far - 100, Y(720)); bale(far - 58, Y(720)); bale(far - 78, Y(742)); heap(mid + 44, Y(720), 30);
  ladder(mid + span * 0.6, Y(720), 130);
  loft(mid + span * 0.3, far, 850);
  /* side walls of logs running back into the barn */
  const top = Math.max(-40, Y(1040));
  for (const s of [0, 1]) {
    const edge = s ? w : 0, x = (u) => lerp(edge, vx, u * k);
    /* a point on this wall: u is how far back, y its height at the front */
    const at = (u, y) => [x(u), y + (vy - y) * u * k];
    poly(s ? '#4a3220' : '#543a25', [edge, 0], [x(1), 0], [x(1), floor], [edge, floor + 60]);
    ctx.save();
    ctx.beginPath();
    ctx.rect(s ? x(1) : 0, Math.max(0, top), side, viewHeight);
    ctx.clip();
    for (let h = -72; Y(h) + vy > 0 && h < 1100; h += 30) {
      const a = Y(h + 30), b = Y(h);
      poly(s ? '#553a25' : '#61432c', at(0, a + 2), at(1, a + 2), at(1, b), at(0, b));
      poly(s ? '#6a492f' : '#785539', at(0, a + 2), at(1, a + 2), at(1, a + 10), at(0, a + 10));
      line('#24180f', 3, at(0, b), at(1, b));
    }
    ctx.restore();
    /* windows set into the wall, and the light they let in */
    for (const h of s ? [170, 620] : [330, 770]) {
      const q = (u, up) => at(u, Y(h + up));
      poly('#2a1c12', q(0.2, -4), q(0.75, -4), q(0.75, 66), q(0.2, 66));
      poly('#9fbccb', q(0.27, 2), q(0.68, 2), q(0.68, 58), q(0.27, 58));
      line('#2a1c12', 3, q(0.27, 30), q(0.68, 30));
      line('#2a1c12', 3, q(0.47, 2), q(0.47, 58));
      const p = q(0.5, 40), dir = s ? -1 : 1;
      poly('#ffe3a818', q(0.5, 58), q(0.5, 2), [p[0] + dir * w * 0.4, Y(h - 120)], [p[0] + dir * w * 0.55, Y(h - 70)]);
    }
    rect(x(1) - 4, Math.max(0, top), 8, floor - top, '#6a492e');
    rect(s ? x(1) + 2 : x(1) - 4, Math.max(0, top), 3, floor - top, '#3a281a');
  }
  /* the big beams across the front, with iron brackets and rope wound around */
  for (const [h, rope] of [[215, 0.72], [410, 0.3], [610, 0.66], [960, 0.35]]) {
    const y = Y(h);
    rect(0, y + 18, w, 16, '#0000002c');
    box3(-30, y + 18, w + 60, 18, 0.05, '#6d4a2d', '#a17a4a', '#4d3420');
    if (y + 18 < vy) poly('#3f2a19', [0, y + 18], [w, y + 18], back([w, y + 18], 0.05), back([0, y + 18], 0.05));
    rect(0, y, w, 4, '#8d6740');
    for (const x of [side * 0.55, w - side * 0.55]) {
      rect(x - 5, y - 2, 10, 22, '#2f3032');
      fillDot(x, y + 4, 1.6, '#8a8d90'); fillDot(x, y + 14, 1.6, '#8a8d90');
    }
    line('#6d4a2d', 9, [side, y + 62], [side + 40, y + 16]);
    line('#6d4a2d', 9, [w - side, y + 62], [w - side - 40, y + 16]);
    const rx = w * rope;
    for (let i = 0; i < 4; i++) line('#b49766', 2.5, [rx + i * 4, y - 2], [rx + i * 4 + 2, y + 20]);
    line('#b49766', 2.5, [rx + 7, y + 20], [rx + 7, y + 92]);
    heap(w * (1 - rope), y, 26);
  }
  /* lanterns */
  for (const [u, h] of [[0.24, 410], [0.74, 610], [0.52, 215]]) {
    const x = w * u, y = Y(h) + 52,
      g = ctx.createRadialGradient(x, y, 0, x, y, 62);
    g.addColorStop(0, '#ffc86655'); g.addColorStop(1, '#ffc86600');
    ctx.fillStyle = g;
    ctx.fillRect(x - 62, y - 62, 124, 124);
    line('#2f2016', 2, [x, y - 34], [x, y - 12]);
    rect(x - 9, y - 13, 18, 4, '#2f3032');
    rect(x - 7, y - 9, 14, 18, '#ffd27a');
    rect(x - 1, y - 9, 2, 18, '#2f3032');
    rect(x - 9, y + 9, 18, 4, '#2f3032');
  }
  /* rafters and the inside of the roof */
  const eave = Y(1040), peak = Y(1210);
  rect(0, 0, w, Math.max(0, eave), '#2c1f16');
  for (let y = eave; y > -20; y -= 18) rect(0, y, w, 2, '#3b2a1c');
  for (const u of [0.04, 0.27]) {
    line('#6d4a2d', 12, [w * u, eave], [w / 2, peak]);
    line('#6d4a2d', 12, [w * (1 - u), eave], [w / 2, peak]);
  }
  line('#6d4a2d', 10, [w / 2, peak], [w / 2, eave]);
  if (eave > -20) { rect(0, eave - 8, w, 18, '#6d4a2d'); rect(0, eave - 8, w, 4, '#86603b'); }
  /* the ground floor: boards running back, strewn with straw */
  const foot = floor - 16;
  poly('#6a5034', [0, floor + 60], [side, foot], [w - side, foot], [w, floor + 60], [w, viewHeight], [0, viewHeight]);
  for (let i = -8; i <= 8; i++) {
    const x = vx + i * 44;
    line('#4c3824', 2, [x, foot], [vx + (x - vx) * 2.4, viewHeight + 40]);
  }
  rect(side, foot - 3, w - side * 2, 5, '#33231650');
  for (let i = 0; i < 190; i++) {
    const x = scatter(i, 97) * w, y = floor + 14 + scatter(i, 98) * (viewHeight - floor - 16);
    line(i % 2 ? '#a5894a' : '#8a703e', 1.5, [x, y], [x + 8, y + (scatter(i, 99) - 0.5) * 5]);
  }
  sack(far - 20, floor); barrel(far - 46, floor); barrel(far - 76, floor);
  bale(4, floor, 54); bale(w - 58, floor + 70, 56); bale(8, floor + 130, 60);
  heap(w * 0.72, floor + 110, 44); heap(w * 0.3, floor + 60, 34);
  ctx.restore();
}
