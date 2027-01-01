/* 小雞主題：小雞與三件配件、飼料地面，以及解鎖時的變身 */
const CHICK_INK = '#3a2a24',
  FEED_COLOR = '#d9a441';

/* what is on the ground: chicken feed with this theme, snow otherwise */
const groundFill = () => wornLook('theme')?.feed ?? SNOW_COLOR;

/* the outline, wings, feet and curl of a round white chick, around the middle of its ball */
function drawChickFront(a, t, turn, flap, head) {
  const r = a.r;
  ctx.save();
  ctx.strokeStyle = CHICK_INK;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.lineWidth = r * 0.09;
  ctx.save();
  ctx.rotate(a.rot);
  traceBall(r, a.s);
  ctx.restore();
  ctx.stroke();
  ctx.rotate(turn);
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(s * r * 0.9, r * 0.12);
    ctx.scale(s, 1);
    ctx.rotate(-flap + Math.sin(t * 2 + a.s[0]) * 0.05);
    ctx.fillStyle = CHICK.color;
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
  ctx.restore();
}

function faceChick(r, shut) {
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

/* a broken egg shell perched to one side of the head */
function drawShellHat(r) {
  ctx.save();
  ctx.translate(r * 0.42, -r * 0.9);
  ctx.rotate(0.5);
  ctx.scale(0.62, 0.62);
  ctx.translate(0, r * 0.75);
  ctx.fillStyle = '#fffdf6';
  ctx.beginPath();
  ctx.moveTo(-r * 0.7, -r * 0.68);
  ctx.bezierCurveTo(-r * 0.72, -r * 1.62, r * 0.72, -r * 1.62, r * 0.7, -r * 0.68);
  for (const [x, y] of [
    [0.5, -0.86],
    [0.3, -0.66],
    [0.08, -0.88],
    [-0.14, -0.66],
    [-0.34, -0.86],
    [-0.52, -0.66],
  ])
    ctx.lineTo(r * x, r * y);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = CHICK_INK;
  ctx.lineWidth = r * 0.08;
  ctx.stroke();
  ctx.restore();
}

/* an ear of corn, held where a hand is */
function drawCorn(r) {
  ctx.save();
  ctx.translate(r * 0.55, -r * 0.28);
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

/* the moment the theme is found, every snowman turns into chicks and back, behind puffs of smoke */
const MORPH_SECONDS = 6,
  MORPH_SWAPS = [0.6, 5.4];

let morph = null; /* seconds into the transformation, or null */

function updateMorph(dt) {
  if (morph === null) return;
  morph += dt;
  if (morph >= MORPH_SECONDS) morph = null;
}

/* a snowman as it looks right now, which during the transformation is not what is worn */
function drawFigure(b, t) {
  const c = morph === null ? [] : stackFrom(b);
  if (c.length < 2) return drawSnowman(b, t);
  const outfit = worn;
  if (morph >= MORPH_SWAPS[0] && morph < MORPH_SWAPS[1]) worn = [CHICK.id, ...CHICK.gear];
  drawSnowman(b, t);
  worn = outfit;
  if (!reducedMotion) for (const at of MORPH_SWAPS) drawPuff(c, (morph - at) / 0.55);
}

/* smoke and starlight over a whole snowman; d runs from -1 to 1 around the moment of the change */
function drawPuff(c, d) {
  if (Math.abs(d) >= 1) return;
  const k = 1 - Math.abs(d),
    base = c[0],
    top = c[c.length - 1],
    head = top.y - top.r * 1.4,
    tall = base.y + base.r - head,
    y = head + tall / 2,
    u = tall / 310;
  const dot = (x, y, r, color) => fillDot(x, y, r * u * (0.4 + k), color);
  ctx.save();
  ctx.globalAlpha = Math.min(1, k * 2.2);
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4,
      far = (18 + (i % 5) * 22) * (0.55 + (0.6 * (d + 1)) / 2) * u;
    dot(
      base.x + Math.cos(a) * far * 0.8,
      y + Math.sin(a) * far * 1.7,
      22 + (i % 3) * 14,
      i % 3 ? '#f1ece4' : '#dcd3c8',
    );
    if (i < 3) dot(base.x, y + (i - 1) * 105 * u, 72, '#f1ece4');
  }
  ctx.fillStyle = '#ffd866';
  for (let i = 0; i < 10; i++) {
    const a = i * 0.63 + d * 2,
      far = (70 + (70 * (d + 1)) / 2) * u,
      x = base.x + Math.cos(a) * far,
      sy = y + Math.sin(a) * far * 1.2,
      z = (5 + 9 * k) * u;
    ctx.beginPath();
    for (let q = 0; q < 8; q++) {
      const w = (q * TAU) / 8,
        l = q % 2 ? z * 0.42 : z;
      ctx.lineTo(x + Math.cos(w) * l, sy + Math.sin(w) * l);
    }
    ctx.fill();
  }
  ctx.restore();
}
