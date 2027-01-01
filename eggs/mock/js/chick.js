/* 草稿：小雞主題 */
const chicks = () => wornLook('theme')?.id === 'chick';

const CHICK_INK = '#3a2a24';

function paintChick() {}

/* a round white chick in a thick outline: little wings, flat orange feet, a curl on the head */
function drawChickFront(a, shut, t, flap, head) {
  const r = a.r;
  ctx.strokeStyle = CHICK_INK;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.lineWidth = r * 0.09;
  ctx.save();
  ctx.rotate(a.rot);
  traceBall(r, a.s);
  ctx.restore();
  ctx.stroke();
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(s * r * 0.9, r * 0.12);
    ctx.scale(s, 1);
    ctx.rotate(-flap + Math.sin(t * 2 + a.s[0]) * 0.05);
    ctx.fillStyle = '#fffdf8';
    ctx.beginPath();
    ctx.moveTo(-r * 0.04, -r * 0.2);
    ctx.quadraticCurveTo(r * 0.42, r * 0.02, r * 0.14, r * 0.3);
    ctx.quadraticCurveTo(-r * 0.02, r * 0.38, -r * 0.18, r * 0.28);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
    ctx.fillStyle = '#d98a3a';
    ctx.beginPath();
    ctx.ellipse(s * r * 0.34, r * 0.98, r * 0.22, r * 0.11, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
  if (head) {
    ctx.beginPath();
    ctx.moveTo(-r * 0.04, -r * 0.98);
    ctx.quadraticCurveTo(-r * 0.22, -r * 1.32, -r * 0.36, -r * 1.18);
    ctx.moveTo(-r * 0.04, -r * 0.98);
    ctx.quadraticCurveTo(r * 0.02, -r * 1.36, r * 0.18, -r * 1.3);
    ctx.stroke();
  }
}

function faceChick(r, shut) {
  ctx.strokeStyle = CHICK_INK;
  ctx.lineCap = 'round';
  for (const s of [-1, 1]) {
    ctx.fillStyle = '#f2a0a088';
    ctx.beginPath();
    ctx.ellipse(s * r * 0.58, r * 0.14, r * 0.13, r * 0.08, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = CHICK_INK;
    ctx.beginPath();
    ctx.ellipse(s * r * 0.38, -r * 0.04, r * 0.085, r * (shut(s) ? 0.02 : 0.095), 0, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = '#d98a3a';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.05, r * 0.2, r * 0.15, 0, 0, TAU);
  ctx.fill();
}

/* a broken egg shell on the head */
function drawShellHat(r) {
  /* perched to one side, clear of the face on the hood */
  ctx.save();
  ctx.translate(r * 0.42, -r * 0.9);
  ctx.rotate(0.5);
  ctx.scale(0.62, 0.62);
  ctx.translate(0, r * 0.75);
  ctx.fillStyle = '#fffdf6';
  ctx.beginPath();
  ctx.moveTo(-r * 0.7, -r * 0.68);
  ctx.bezierCurveTo(-r * 0.72, -r * 1.62, r * 0.72, -r * 1.62, r * 0.7, -r * 0.68);
  for (const [x, y] of [[0.5, -0.86], [0.3, -0.66], [0.08, -0.88], [-0.14, -0.66], [-0.34, -0.86], [-0.52, -0.66]])
    ctx.lineTo(r * x, r * y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = CHICK_INK;
  ctx.lineWidth = r * 0.08;
  ctx.stroke();
  for (const [x, y] of [[-0.3, -1.08], [0.2, -1.18], [0.38, -0.98]])
    fillDot(r * x, r * y, r * 0.05, '#cfc0a2');
  ctx.restore();
}

/* an ear of corn held at the tip of the wing */
function drawCorn(r) {
  ctx.save();
  ctx.translate(r * 1.02, r * 0.16);
  ctx.rotate(0.3);
  ctx.fillStyle = '#f2b52c';
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.16, r * 0.2, r * 0.46, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = CHICK_INK;
  ctx.lineWidth = r * 0.07;
  ctx.stroke();
  for (let i = -3; i <= 2; i++)
    for (const x of [-0.08, 0.08]) fillDot(r * x, r * (i * 0.13 - 0.08), r * 0.05, '#fbd45a');
  ctx.fillStyle = '#6fa04a';
  for (const s of [-1, 1]) {
    ctx.beginPath();
    ctx.moveTo(0, r * 0.4);
    ctx.quadraticCurveTo(s * r * 0.44, r * 0.14, s * r * 0.24, -r * 0.26);
    ctx.quadraticCurveTo(s * r * 0.12, r * 0.12, 0, r * 0.4);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();
}

/* the farm behind the chicks */
function decorateFarmFar() {}

function decorateFarmNear(c, top) {
  c.strokeStyle = '#e9ddc4';
  c.lineWidth = 3;
  c.beginPath();
  for (const h of [8, 16])
    for (let x = 0; x <= viewWidth; x += 20) c.lineTo(x || -1, top(x) - h), x === 0 && c.moveTo(0, top(0) - h);
  c.stroke();
  for (let x = 6; x < viewWidth; x += 28) {
    c.fillStyle = '#f3e9d2';
    c.fillRect(x, top(x) - 22, 5, 26);
  }
  for (let i = 0; i < 16; i++) {
    const x = scatter(i, 71) * viewWidth, y = top(x) + 6 + scatter(i, 72) * 14;
    c.fillStyle = ['#f6f1e4', '#f2a4ae', '#f7d55c'][i % 3];
    for (let k = 0; k < 5; k++) {
      c.beginPath();
      c.arc(x + Math.cos((k * TAU) / 5) * 3, y + Math.sin((k * TAU) / 5) * 3, 2.2, 0, TAU);
      c.fill();
    }
    c.fillStyle = '#d98b2b';
    c.beginPath();
    c.arc(x, y, 1.8, 0, TAU);
    c.fill();
  }
  drawFarmhouse(c, viewWidth * 0.46, top(viewWidth * 0.46) + 8, clamp(viewWidth * 0.17, 62, 100));
}

function drawRoundTree(c, x, y, z) {
  c.fillStyle = '#b08560';
  c.fillRect(x - z * 0.03, y - z * 0.3, z * 0.06, z * 0.36);
  c.fillStyle = '#86c766';
  c.beginPath();
  for (const [dx, dy, s] of [[0, -0.6, 0.22], [-0.15, -0.42, 0.17], [0.15, -0.42, 0.17]]) {
    c.moveTo(x + (dx + s) * z, y + dy * z);
    c.arc(x + dx * z, y + dy * z, s * z, 0, TAU);
  }
  c.fill();
}

const FARM_SKIES = [
  { top: [160, 216, 239], low: [214, 240, 246] },
  { top: [102, 166, 220], low: [188, 220, 240] },
  { top: [96, 132, 190], low: [240, 190, 150] },
  { top: [52, 66, 126], low: [150, 112, 150] },
  { top: [5, 6, 12], low: [21, 20, 42] },
];

function drawFarmSun() {
  const r = clamp(Math.min(viewWidth, viewHeight) * 0.09, 30, 60),
    x = viewWidth * 0.74, y = viewHeight * 0.24 + sinkOf(0),
    g = ctx.createRadialGradient(x, y, r, x, y, r * 2.4);
  g.addColorStop(0, '#fff0b088');
  g.addColorStop(1, '#fff0b000');
  ctx.save();
  ctx.globalAlpha = showOf(0);
  skyDisc(x, y, r * 2.4, g);
  skyDisc(x, y, r, '#ffe58a');
  ctx.restore();
}

/* the farmhouse the chicks live by */
function drawFarmhouse(c, x, y, z) {
  c.save();
  c.translate(x, y);
  c.scale(z, z);
  c.lineJoin = 'round';
  c.lineWidth = 0.025;
  c.strokeStyle = '#8a6a58';
  const shape = (color, ...pts) => {
    c.fillStyle = color;
    c.beginPath();
    for (const p of pts) c.lineTo(...p);
    c.closePath();
    c.fill();
    c.stroke();
  };
  shape('#c9876a', [0.32, -0.8], [0.32, -1.12], [0.48, -1.12], [0.48, -0.66]);
  shape('#fff1d4', [-0.72, 0], [-0.72, -0.62], [0.72, -0.62], [0.72, 0]);
  shape('#e8836b', [-0.88, -0.58], [-0.46, -1.06], [0.46, -1.06], [0.88, -0.58]);
  shape('#8a5a34', [-0.13, 0], [-0.13, -0.38], [0.13, -0.38], [0.13, 0]);
  for (const wx of [-0.52, 0.3]) {
    shape('#aee0f2', [wx, -0.18], [wx, -0.44], [wx + 0.22, -0.44], [wx + 0.22, -0.18]);
    c.beginPath();
    c.moveTo(wx + 0.11, -0.44);
    c.lineTo(wx + 0.11, -0.18);
    c.moveTo(wx, -0.31);
    c.lineTo(wx + 0.22, -0.31);
    c.stroke();
  }
  shape('#aee0f2', [-0.1, -0.74], [-0.1, -0.9], [0.1, -0.9], [0.1, -0.74]);
  c.restore();
}

/* one farm animal seen from the side, facing right, standing at the origin; about 40 wide */
function drawAnimal(kind, step) {
  const coat = { pig: '#f7b7ba', sheep: '#fffaf0', cow: '#fffdf8', dog: '#dfae72', duck: '#ffd95c', cat: '#f3a75a' }[kind];
  ctx.strokeStyle = CHICK_INK;
  ctx.lineWidth = 1.8;
  ctx.lineCap = ctx.lineJoin = 'round';
  const blob = (x, y, rx, ry, color = coat, turn = 0) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, turn, 0, TAU);
    ctx.fill();
    ctx.stroke();
  };
  const small = kind === 'duck' || kind === 'cat';
  ctx.beginPath();
  (small ? [-6, 4] : [-12, -5, 5, 11]).forEach((x, i) => {
    ctx.moveTo(x, -9);
    ctx.lineTo(x + (i % 2 ? step : -step), 0);
  });
  ctx.stroke();
  if (kind === 'dog' || kind === 'cat') {
    ctx.beginPath();
    ctx.moveTo(small ? -10 : -16, -14);
    ctx.quadraticCurveTo(small ? -20 : -25, -18, small ? -16 : -21, -29);
    ctx.stroke();
  }
  if (kind === 'sheep')
    for (const [x, y] of [[-12, -16], [-7, -24], [2, -26], [10, -21], [9, -12], [-1, -9], [-10, -10]])
      blob(x, y, 7, 7);
  if (kind === 'sheep') fillDot(-1, -17, 11, coat);
  else blob(small ? -2 : -1, small ? -12 : -16, small ? 12 : 18, small ? 9 : 11);
  if (kind === 'cow') {
    blob(-8, -19, 6, 4.5, '#5a4640');
    blob(3, -11, 4.5, 3.5, '#5a4640');
  }
  const hx = small ? 10 : 16, hy = small ? -22 : -24;
  if (kind === 'pig' || kind === 'cat')
    for (const s of [-1, 1]) {
      ctx.fillStyle = coat;
      ctx.beginPath();
      ctx.moveTo(hx + s * 8, hy - 3);
      ctx.lineTo(hx + s * 7, hy - 13);
      ctx.lineTo(hx + s * 1, hy - 8);
      ctx.fill();
      ctx.stroke();
    }
  blob(hx, hy, 9.5, 9, kind === 'sheep' ? '#e9cdb4' : coat);
  if (kind === 'cow') {
    blob(hx - 9, hy - 6, 4, 2.5, coat, 0.5);
    blob(hx + 9, hy - 6, 4, 2.5, coat, -0.5);
    blob(hx + 1, hy + 4, 7, 4.5, '#f7b7ba');
  }
  if (kind === 'dog') blob(hx - 8, hy - 1, 3.5, 7, '#a9754a', 0.3);
  if (kind === 'sheep') blob(hx - 2, hy - 8, 6, 4, coat);
  if (kind === 'pig') blob(hx + 4, hy + 2, 5, 4, '#ef9aa0');
  if (kind === 'duck') blob(hx + 10, hy + 2, 5, 2.8, '#ef9338');
  for (const s of [-3.5, 3.5]) fillDot(hx + s, hy - 2, 1.5, CHICK_INK);
}

const ANIMALS = ['cow', 'pig', 'sheep', 'dog', 'duck', 'cat'];

/* one animal at a time strolls past, behind the game */
function drawFarmAnimals(t, y) {
  const every = 16, seconds = 12, n = Math.floor(t / every),
    u = (t - n * every) / seconds;
  const walk = (kind, x, dir, step) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir * 1.25, 1.25);
    drawAnimal(kind, step);
    ctx.restore();
  };
  if (window.__lineup)
    return window.__lineup.forEach(([k, x, d]) => walk(k, x * viewWidth, d, 2));
  if (reducedMotion || u > 1) return;
  const dir = n % 2 ? -1 : 1;
  walk(ANIMALS[n % ANIMALS.length], lerp(-50, viewWidth + 50, dir > 0 ? u : 1 - u), dir, Math.sin(t * 7) * 3);
}

/* inside a tall wooden barn, flat like the rest of the game: floors of lofts one above another,
   rafters at the top. Heights are measured up from the floor. */
const BARN_SECTION = 860;

function drawFarmRoom(down, t = 0) {
  if (reducedMotion) t = 0;
  const w = viewWidth, floor = groundY + down - 22, side = clamp(w * 0.14, 44, 130),
    Y = (h) => floor - h,
    first = Math.max(0, Math.floor((floor - viewHeight) / BARN_SECTION) - 1),
    last = Math.max(0, Math.floor((floor + 200) / BARN_SECTION));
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
  const box3 = (x, y, bw, bh, d, front, top, flank, under) => {
    const a = [x, y - bh], b = [x + bw, y - bh], c = [x + bw, y], e = [x, y];
    if (x > vx) poly(flank, a, e, back(e, d), back(a, d));
    if (x + bw < vx) poly(flank, b, c, back(c, d), back(b, d));
    if (y - bh > vy) poly(top, a, b, back(b, d), back(a, d));
    if (y < vy && under) poly(under, e, c, back(c, d), back(e, d));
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
    box3(x0, y + 12, x1 - x0, 12, d, '#7a5635', '#a07848', '#543a24', '#2c1f14');
    if (y > vy)
      for (let x = x0 + 24; x < x1; x += 24) line('#7d5b38', 1, [x, y], back([x, y], d));
    rect(x0, y, x1 - x0, 3, '#b08652');
    rail(0, '#7a5635');
  };
  /* floors, repeating the three arrangements of the picture */
  const mid = side, far = w - side, span = far - mid;
  for (let n = first; n <= last; n++) {
  const base = n * BARN_SECTION;
  ladder(mid + span * 0.08, Y(base), 120);
  loft(mid, mid + span * 0.62, base + 120);
  bale(mid + 14, Y(base + 120)); bale(mid + 56, Y(base + 120)); bale(mid + 34, Y(base + 142));
  loft(mid + span * 0.4, far, base + 300);
  ladder(far - 62, Y(base + 120), 180);
  bale(far - 52, Y(base + 300)); barrel(far - 72, Y(base + 300)); heap(mid + span * 0.55, Y(base + 300), 24);
  loft(mid, mid + span * 0.55, base + 500);
  bale(mid + 10, Y(base + 500)); bale(mid + 52, Y(base + 500)); sack(mid + 112, Y(base + 500));
  ladder(mid + span * 0.18, Y(base + 300), 200);
  loft(mid, far, base + 720);
  bale(far - 100, Y(base + 720)); bale(far - 58, Y(base + 720)); bale(far - 78, Y(base + 742)); heap(mid + 44, Y(base + 720), 30);
  ladder(mid + span * 0.6, Y(base + 720), 130);
  }
  /* side walls of logs running back into the barn */
  const top = -40;
  for (const s of [0, 1]) {
    const edge = s ? w : 0, x = (u) => lerp(edge, vx, u * k);
    /* a point on this wall: u is how far back, y its height at the front */
    const at = (u, y) => [x(u), y + (vy - y) * u * k];
    poly(s ? '#4a3220' : '#543a25', [edge, 0], [x(1), 0], [x(1), floor], [edge, floor + 60]);
    ctx.save();
    ctx.beginPath();
    ctx.rect(s ? x(1) : 0, Math.max(0, top), side, viewHeight);
    ctx.clip();
    for (let h = Math.max(-72, Math.floor((floor - viewHeight * 1.6) / 30) * 30); h < floor + viewHeight; h += 30) {
      const a = Y(h + 30), b = Y(h);
      poly(s ? '#553a25' : '#61432c', at(0, a + 2), at(1, a + 2), at(1, b), at(0, b));
      poly(s ? '#6a492f' : '#785539', at(0, a + 2), at(1, a + 2), at(1, a + 10), at(0, a + 10));
      line('#24180f', 3, at(0, b), at(1, b));
    }
    ctx.restore();
    /* windows set into the wall, and the light they let in */
    for (let n = first; n <= last; n++)
    for (const h of (s ? [170, 620] : [330, 770]).map((v) => v + n * BARN_SECTION)) {
      const q = (u, up) => at(u, Y(h + up));
      poly('#2a1c12', q(0.2, -4), q(0.75, -4), q(0.75, 66), q(0.2, 66));
      poly('#9fbccb', q(0.27, 2), q(0.68, 2), q(0.68, 58), q(0.27, 58));
      line('#2a1c12', 3, q(0.27, 30), q(0.68, 30));
      line('#2a1c12', 3, q(0.47, 2), q(0.47, 58));
      /* a cloud passing outside */
      const c = (t * 0.06 + h * 0.01) % 1;
      ctx.globalAlpha = Math.sin(c * Math.PI);
      const cu = 0.3 + c * 0.34;
      for (const [du, up, r] of [[0, 42, 3.5], [0.04, 45, 4.5], [0.08, 42, 3.5]]) fillDot(...q(cu + du, up), r, '#f4f7f8');
      ctx.globalAlpha = 1;
      const p = q(0.5, 40), dir = s ? -1 : 1;
      poly('#ffe3a818', q(0.5, 58), q(0.5, 2), [p[0] + dir * w * 0.4, Y(h - 120)], [p[0] + dir * w * 0.55, Y(h - 70)]);
    }
    rect(x(1) - 4, Math.max(0, top), 8, floor - top, '#6a492e');
    rect(s ? x(1) + 2 : x(1) - 4, Math.max(0, top), 3, floor - top, '#3a281a');
  }
  /* the big beams across the front, with iron brackets and rope wound around */
  const beams = [];
  for (let n = first; n <= last; n++)
    for (const [h, rope] of [[215, 0.72], [410, 0.3], [610, 0.66], [850, 0.35]]) beams.push([h + n * BARN_SECTION, rope]);
  for (const [h, rope] of beams) {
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
  /* lanterns, swinging a little, their flames flickering */
  for (let n = first; n <= last; n++)
    for (const [u, h] of [[0.24, 410], [0.74, 610], [0.52, 215]]) {
      const top = Y(h + n * BARN_SECTION) + 18, sway = Math.sin(t * 1.6 + h) * 0.17,
        flick = 1 + Math.sin(t * 11 + h) * 0.08 + Math.sin(t * 23) * 0.05;
      ctx.save();
      ctx.translate(w * u, top);
      ctx.rotate(sway);
      const g = ctx.createRadialGradient(0, 34, 0, 0, 34, 62 * flick);
      g.addColorStop(0, '#ffc86666'); g.addColorStop(1, '#ffc86600');
      ctx.fillStyle = g;
      ctx.fillRect(-70, -36, 140, 140);
      line('#2f2016', 2, [0, 0], [0, 22]);
      rect(-9, 21, 18, 4, '#2f3032');
      rect(-7, 25, 14, 18, '#ffd27a');
      rect(-1, 25, 2, 18, '#2f3032');
      rect(-9, 43, 18, 4, '#2f3032');
      ctx.restore();
    }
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
  drawBarnLife(t, floor, first, last);
  ctx.restore();
}

/* the snow of this theme is chicken feed */
const groundFill = () => (chicks() ? '#d9a441' : SNOW_COLOR);

/* kernels strewn over the feed, always in the same places */
function drawKernels(top) {
  for (let i = 0, n = Math.round(viewWidth * 1.1); i < n; i++) {
    const x = scatter(i, 81) * viewWidth,
      up = top(x),
      y = up + scatter(i, 82) * Math.max(2, groundAt(x) + 5 - up);
    ctx.fillStyle = ['#f7d774', '#c4862c', '#efc04f', '#a96f2a'][i % 4];
    ctx.beginPath();
    ctx.ellipse(x, y, 3, 1.9, scatter(i, 83) * 3, 0, TAU);
    ctx.fill();
  }
}

/* a chick that is being fed, or is rolling through the feed, bows to peck */
const peckOf = (b, t) =>
  !b.below && (held?.b === b || b.pecking) ? Math.max(0, Math.sin(t * 11)) : 0;

/* the roof of the farmhouse, left behind on the way up */
function drawRoof(y) {
  ctx.save();
  ctx.fillStyle = '#e8836b';
  ctx.strokeStyle = '#5c3a22';
  ctx.lineWidth = 3;
  ctx.fillRect(-4, y - 26, viewWidth + 8, 30);
  ctx.strokeRect(-4, y - 26, viewWidth + 8, 30);
  for (let x = 16; x < viewWidth + 20; x += 32) {
    ctx.beginPath();
    ctx.arc(x, y + 4, 16, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = '#c9876a';
  ctx.fillRect(viewWidth * 0.16, y - 82, 38, 56);
  ctx.strokeRect(viewWidth * 0.16, y - 82, 38, 56);
  ctx.restore();
}

/* the things that move in the barn. Some stay, some come by now and then */
function drawBarnLife(t, floor, first, last) {
  const w = viewWidth;
  const P = (color, ...pts) => { ctx.fillStyle = color; ctx.beginPath(); pts.forEach((p) => ctx.lineTo(...p)); ctx.fill(); };
  const L = (color, wide, ...pts) => { ctx.strokeStyle = color; ctx.lineWidth = wide; ctx.beginPath(); pts.forEach((p) => ctx.lineTo(...p)); ctx.stroke(); };
  const E = (x, y, rx, ry, color, a = 0) => { ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, a, 0, TAU); ctx.fill(); };
  /* how far through a visit, which comes every so often and takes this long */
  const visit = (every, takes, at) => {
    const u = window.__demo ? (window.__demo + at) % 1 : ((t + at * every) % every) / takes;
    return !reducedMotion && u < 1 ? u : null;
  };
  for (let n = first; n <= last; n++) {
    const y = (h) => floor - h - n * BARN_SECTION;
    /* a cat walks along a beam */
    let u = visit(23, 9, 0.1);
    if (u !== null) {
      const x = -30 + u * (w + 60), s = Math.sin(t * 9), b = y(215);
      [-16, -8, 8, 16].forEach((d, i) => L('#d98d45', 4, [x + d, b - 10], [x + d + (i % 2 ? s : -s) * 4, b - 1]));
      L('#d98d45', 5, [x - 18, b - 16], [x - 28, b - 24], [x - 24 + s * 3, b - 38]);
      E(x, b - 16, 21, 11, '#e89c50'); E(x + 19, b - 28, 11, 10, '#e89c50');
      for (const d of [-7, 7]) P('#e89c50', [x + 19 + d, b - 30], [x + 19 + d, b - 45], [x + 19 + d / 4, b - 36]);
      for (const d of [-4, 4]) E(x + 20 + d, b - 29, 1.6, 2, '#2a1c12');
    }
    /* mice scurry along another */
    u = visit(17, 4, 0.5);
    if (u !== null)
      for (let i = 0; i < 3; i++) {
        const v = u * 1.6 - i * 0.16;
        if (v < 0 || v > 1) continue;
        const x = w + 30 - v * (w + 60), b = y(410) - 7 - Math.abs(Math.sin(v * 40)) * 3;
        L('#c99a9a', 2, [x + 10, b + 2], [x + 20, b - 2], [x + 25, b + 3]);
        E(x, b, 12, 7, '#9b928b'); E(x - 11, b - 1, 6, 5, '#9b928b'); E(x - 7, b - 7, 4, 4, '#c99a9a'); E(x - 14, b - 2, 1.3, 1.3, '#1d140d');
      }
    /* an owl sits on the third, blinking and turning its head */
    {
      const x = w * 0.54, b = y(300), turn = Math.sin(t * 0.9) * 8, shut = t % 3.7 < 0.18;
      E(x, b - 24, 20, 25, '#8a6a4a'); E(x, b - 18, 13, 17, '#b59a74');
      for (const s of [-1, 1]) E(x + s * 17, b - 22, 6, 17, '#6f5238', s * -0.2);
      E(x + turn * 0.4, b - 50, 20, 17, '#8a6a4a');
      for (const s of [-1, 1]) {
        P('#8a6a4a', [x + turn * 0.4 + s * 18, b - 55], [x + turn * 0.4 + s * 17, b - 74], [x + turn * 0.4 + s * 5, b - 63]);
        E(x + turn + s * 8, b - 51, 8, 8, '#e8dcc0');
        if (shut) L('#2a1c12', 2, [x + turn + s * 8 - 5, b - 51], [x + turn + s * 8 + 5, b - 51]);
        else { E(x + turn + s * 8, b - 51, 4.5, 4.5, '#e9a93a'); E(x + turn + s * 8, b - 51, 2.2, 2.2, '#1d140d'); }
      }
      P('#d9923a', [x + turn - 3, b - 45], [x + turn + 3, b - 45], [x + turn, b - 38]);
    }
    /* swallows fly through */
    u = visit(19, 6, 0.75);
    if (u !== null)
      for (let i = 0; i < 3; i++) {
        const v = u * 1.4 - i * 0.14, x = -30 + v * (w + 60), b = y(360 - i * 30) + Math.sin(v * 12) * 12, f = Math.sin(t * 16 + i * 2) * 11;
        P('#1c2233', [x - 16, b], [x - 25, b - 5], [x - 20, b], [x - 25, b + 5]);
        E(x, b, 13, 5, '#39446a'); E(x + 3, b + 2, 9, 3, '#e8dcc8'); E(x + 11, b - 1, 5, 4.5, '#39446a'); E(x + 13, b + 1, 2, 2, '#c4563a');
        P('#2c3556', [x - 5, b - 1], [x - 10, b - 8 - f], [x + 7, b - 2]);
      }
    /* a pulley hauls a bale up and down */
    {
      const x = w * 0.34, from = y(410) + 18, b = y(360) + (Math.cos(t * 0.7) + 1) * 32, sway = Math.sin(t * 2) * 3;
      E(x, from + 10, 10, 10, '#2f3032'); E(x, from + 10, 3, 3, '#8a8d90');
      L('#b49766', 2.5, [x - 10, from + 10], [x - 10 + sway, b]);
      L('#b49766', 2, [x - 34 + sway, b + 18], [x - 10 + sway, b], [x + 14 + sway, b + 18]);
      ctx.fillStyle = '#a98940'; ctx.fillRect(x - 40 + sway, b + 18, 60, 30);
      ctx.fillStyle = '#c2a254'; ctx.fillRect(x - 40 + sway, b + 18, 60, 6);
      ctx.fillStyle = '#6f5527';
      for (const d of [14, 42]) ctx.fillRect(x - 40 + sway + d, b + 18, 4, 30);
    }
  }
  /* dust floating in the light, and bits of straw drifting down */
  const still = reducedMotion ? 0 : t;
  for (let i = 0; i < 46; i++)
    E(scatter(i, 111) * w + Math.sin(still * 0.6 + i) * 8, (scatter(i, 112) * viewHeight + still * (4 + (i % 5))) % viewHeight, 1.3, 1.3, '#ffe3a877');
  for (let i = 0; i < 9; i++) {
    const x = scatter(i, 113) * w + Math.sin(still * 0.9 + i * 2) * 22,
      b = (scatter(i, 114) * viewHeight + still * (14 + (i % 4) * 5)) % viewHeight,
      a = still * (0.6 + (i % 3) * 0.3) + i;
    L('#d2b363', 1.6, [x - Math.cos(a) * 6, b - Math.sin(a) * 6], [x + Math.cos(a) * 6, b + Math.sin(a) * 6]);
  }
}
