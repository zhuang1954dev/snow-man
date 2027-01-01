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

/* inside the farmhouse: plank walls, a window, a lamp, hay and a wooden floor */
function drawFarmRoom(down) {
  const w = viewWidth, floor = groundY + down - 22;
  const box = (x, y, bw, bh, color, line = '#5c3a22') => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, bw, bh);
    if (!line) return;
    ctx.strokeStyle = line;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, bw, bh);
  };
  ctx.save();
  ctx.lineJoin = ctx.lineCap = 'round';
  box(0, 0, w, viewHeight, '#b9824f', null);
  for (let x = 0, i = 0; x < w; x += 46, i++) {
    box(x, 0, 46, floor, ['#bd8753', '#b27a48', '#c4905b'][i % 3], null);
    box(x, 0, 3, floor, '#7d5230', null);
    ctx.strokeStyle = '#9a673b';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let k = 0; k < 8; k++) {
      const gx = x + 10 + scatter(i * 8 + k, 91) * 28,
        gy = floor - k * 120 - scatter(i * 8 + k, 92) * 80;
      ctx.moveTo(gx, gy);
      ctx.quadraticCurveTo(gx + 5, gy - 30, gx, gy - 62);
    }
    ctx.stroke();
    for (let k = 0; k < 3; k++) {
      const ky = floor - 60 - k * 300 - scatter(i * 3 + k, 93) * 200;
      ctx.fillStyle = '#7d5230';
      ctx.beginPath();
      ctx.ellipse(x + 24, ky, 5, 9, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    for (const ny of [floor - 14, floor - 506]) fillDot(x + 23, ny, 2.5, '#5c3a22');
  }
  /* beams of the roof */
  const beam = floor - 520;
  box(-4, beam, w + 8, 20, '#8a5a34');
  for (const x of [8, w - 24]) box(x, beam + 20, 16, floor - beam - 20, '#8a5a34');
  /* window with the daylight outside */
  const wx = w * 0.52, wy = floor - 350, ww = w * 0.34, wh = 120;
  box(wx, wy, ww, wh, '#bfe6f5');
  fillDot(wx + ww * 0.7, wy + wh * 0.3, 15, '#ffe58a');
  ctx.fillStyle = '#b4df8b';
  ctx.beginPath();
  ctx.moveTo(wx, wy + wh);
  ctx.quadraticCurveTo(wx + ww * 0.4, wy + wh * 0.45, wx + ww, wy + wh * 0.8);
  ctx.lineTo(wx + ww, wy + wh);
  ctx.fill();
  box(wx + ww / 2 - 2, wy, 4, wh, '#8a5a34', null);
  box(wx, wy + wh / 2 - 2, ww, 4, '#8a5a34', null);
  box(wx - 8, wy + wh, ww + 16, 10, '#8a5a34');
  for (const s of [0, 1]) {
    const cx = s ? wx + ww : wx;
    ctx.fillStyle = '#f0787a';
    ctx.beginPath();
    ctx.moveTo(cx - 14, wy - 8);
    ctx.lineTo(cx + 14, wy - 8);
    ctx.quadraticCurveTo(cx + (s ? 4 : -4), wy + 40, cx + (s ? 14 : -14), wy + wh - 10);
    ctx.lineTo(cx + (s ? -2 : 2), wy + wh - 20);
    ctx.fill();
  }
  box(wx - 22, wy - 14, ww + 44, 8, '#8a5a34');
  /* shelf with jars and eggs */
  const sx = w * 0.1, sy = floor - 250;
  box(sx, sy, w * 0.28, 9, '#8a5a34');
  box(sx + 10, sy - 28, 22, 28, '#d9f0f3');
  box(sx + 10, sy - 34, 22, 7, '#e8836b');
  for (const x of [52, 68, 84]) {
    ctx.fillStyle = '#fffaf0';
    ctx.strokeStyle = '#5c3a22';
    ctx.beginPath();
    ctx.ellipse(sx + x, sy - 9, 7, 9, 0, 0, TAU);
    ctx.fill();
    ctx.stroke();
  }
  /* hanging lamp */
  const lx = w * 0.27, ly = floor - 390;
  box(lx - 1, beam + 20, 2, ly - beam - 20, '#6d503a', null);
  const g = ctx.createRadialGradient(lx, ly + 16, 0, lx, ly + 16, 90);
  g.addColorStop(0, '#ffe9a0aa');
  g.addColorStop(1, '#ffe9a000');
  ctx.fillStyle = g;
  ctx.fillRect(lx - 90, ly - 74, 180, 180);
  ctx.fillStyle = '#e8836b';
  ctx.beginPath();
  ctx.moveTo(lx - 28, ly + 16);
  ctx.quadraticCurveTo(lx, ly - 22, lx + 28, ly + 16);
  ctx.fill();
  fillDot(lx, ly + 20, 7, '#fff3b8');
  /* hay bales against the wall */
  const bale = (x, y, bw) => {
    box(x, y - 48, bw, 48, '#e9bd4f', '#8f6a24');
    ctx.lineWidth = 1.5;
    for (let i = 0; i < bw * 0.9; i++) {
      const sx = x + 3 + scatter(i, 94) * (bw - 12),
        sy = y - 44 + scatter(i, 95) * 40;
      ctx.strokeStyle = ['#fbe08a', '#c29332', '#f6d16a'][i % 3];
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(sx + 9, sy + (scatter(i, 96) - 0.5) * 6);
      ctx.stroke();
    }
    ctx.strokeStyle = '#d7a93f';
    ctx.beginPath();
    for (let i = 0; i < 9; i++) {
      const sy = y - 44 + i * 5;
      ctx.moveTo(x, sy);
      ctx.lineTo(x - 5 - (i % 3) * 3, sy - 3);
      ctx.moveTo(x + bw, sy);
      ctx.lineTo(x + bw + 5 + (i % 2) * 4, sy + 2);
    }
    ctx.stroke();
    for (const f of [0.28, 0.72]) box(x + bw * f, y - 48, 4, 48, '#a4523a', null);
  };
  bale(-14, floor, 104);
  bale(84, floor, 70);
  bale(0, floor - 48, 90);
  bale(6, floor - 96, 58);
  bale(w - 96, floor, 112);
  bale(w - 70, floor - 48, 80);
  /* floor boards */
  box(-4, floor, w + 8, viewHeight - floor + 4, '#9c6b40');
  for (let i = 0, y = floor + 34; y < viewHeight; y += 34, i++) {
    box(0, y, w, 2, '#7d5230', null);
    for (let x = (i % 2) * 70 + 40; x < w; x += 140) box(x, y - 34, 2, 34, '#7d5230', null);
  }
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
