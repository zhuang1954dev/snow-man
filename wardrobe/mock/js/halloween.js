/* 萬聖節：選了主題後，山坡、天空與換裝畫面都換成萬聖節的樣子 */
const spooky = () => !!wornLook('theme') && !chicks();

const HILLS = {
  winter: {
    far: ['#242628', '#4b4e51', ['#2a2c2f', '#222426'], '#45484b'],
    near: ['#2a2c2e', '#66696b', ['#313537', '#25282a'], '#74777a'],
    ground: ['#35322e', '#2e2b28', '#272523'],
  },
  farm: {
    far: ['#c3e6a0', '#e8f6d8', ['#000', '#000'], '#fff'],
    near: ['#b4df8b', '#dcf0c4', ['#000', '#000'], '#fff'],
    ground: ['#a9d97c', '#9bd06e', '#8dc562'],
  },
  halloween: {
    far: ['#2b2136', '#5b4d66', ['#33283f', '#33283f'], '#5b4d66'],
    near: ['#2c2230', '#75667c', ['#1f1726', '#1f1726'], '#75667c'],
    ground: ['#38291f', '#30231d', '#281d1a'],
  },
};

/* where the glow of the lanterns and of the windows flickers, noted while the hills are painted */
let glows = [];

/* a bare tree, forking a few times */
function drawDeadTree(c, x, y, z, ink, sd) {
  c.strokeStyle = ink;
  c.lineCap = 'round';
  const branch = (bx, by, a, long, wide, depth, seed) => {
    const ex = bx + Math.sin(a) * long,
      ey = by - Math.cos(a) * long,
      bend = (scatter(seed, 41) - 0.5) * long * 0.4;
    c.lineWidth = wide;
    c.beginPath();
    c.moveTo(bx, by);
    c.quadraticCurveTo((bx + ex) / 2 + bend, (by + ey) / 2, ex, ey);
    c.stroke();
    if (!depth) return;
    for (const s of [-1, 1])
      branch(
        ex,
        ey,
        a + s * (0.35 + scatter(seed + s, 42) * 0.45),
        long * (0.58 + scatter(seed + s, 43) * 0.2),
        wide * 0.6,
        depth - 1,
        seed * 2 + s + 3,
      );
  };
  branch(x, y, Math.sin(sd) * 0.12, z * 0.36, z * 0.055, 4, sd);
}

/* an old house with a crooked tower and lit windows */
function drawHauntedHouse(c, x, y, z) {
  c.save();
  c.translate(x, y);
  c.scale(z, z);
  c.fillStyle = '#1b1422';
  const shape = (...pts) => {
    c.beginPath();
    for (const p of pts) c.lineTo(...p);
    c.fill();
  };
  shape([-0.42, 0.12], [-0.42, -0.4], [0.3, -0.4], [0.3, 0.12]);
  shape([-0.52, -0.38], [-0.1, -0.7], [0.38, -0.38]);
  shape([0.12, 0.12], [0.1, -0.78], [0.42, -0.8], [0.42, 0.12]);
  shape([0.03, -0.76], [0.29, -1.22], [0.5, -0.79]);
  shape([-0.34, -0.45], [-0.34, -0.74], [-0.24, -0.74], [-0.24, -0.45]);
  const lit = [
    [-0.3, -0.27, 0.12, 0.16],
    [-0.05, -0.27, 0.12, 0.16],
    [0.21, -0.66, 0.11, 0.19],
    [0.21, -0.24, 0.11, 0.16],
  ];
  for (const [wx, wy, w, h] of lit) {
    c.fillStyle = '#f0a848';
    c.fillRect(wx, wy, w, h);
    c.fillStyle = '#1b1422';
    c.fillRect(wx + w / 2 - 0.01, wy, 0.02, h);
    c.fillRect(wx, wy + h * 0.45, w, 0.02);
  }
  c.restore();
  glows.push({ x: x + 0.05 * z, y: y - 0.3 * z, r: z * 0.75, a: 0.22 });
}

function drawTombstone(c, x, y, z, i) {
  c.save();
  c.translate(x, y);
  c.rotate((scatter(i, 44) - 0.5) * 0.3);
  c.fillStyle = '#6a6273';
  c.beginPath();
  if (i % 3 === 1) {
    c.rect(-z * 0.1, -z, z * 0.2, z * 1.2);
    c.rect(-z * 0.34, -z * 0.76, z * 0.68, z * 0.2);
    c.fill();
  } else {
    c.moveTo(-z * 0.33, z * 0.2);
    c.lineTo(-z * 0.33, -z * 0.55);
    c.arc(0, -z * 0.55, z * 0.33, Math.PI, 0);
    c.lineTo(z * 0.33, z * 0.2);
    c.fill();
    c.fillStyle = '#4d4656';
    c.fillRect(-z * 0.17, -z * 0.56, z * 0.34, z * 0.07);
    c.fillRect(-z * 0.12, -z * 0.38, z * 0.24, z * 0.07);
  }
  c.restore();
}

/* pumpkins on the hill, most of them carved and lit from inside */
function drawHillPumpkin(c, x, y, r, lit) {
  c.save();
  c.translate(x, y);
  c.fillStyle = '#5f6b3c';
  c.fillRect(-r * 0.1, -r * 1.1, r * 0.22, r * 0.4);
  for (const [dx, w, color] of [
    [-0.55, 0.55, '#b4602a'],
    [0.55, 0.55, '#b4602a'],
    [-0.28, 0.55, '#cb7332'],
    [0.28, 0.55, '#cb7332'],
    [0, 0.45, '#dc8840'],
  ]) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(dx * r, 0, w * r, r * 0.8, 0, 0, TAU);
    c.fill();
  }
  if (lit) {
    c.fillStyle = '#ffd978';
    c.beginPath();
    for (const s of [-1, 1]) {
      c.moveTo(s * r * 0.16, -r * 0.08);
      c.lineTo(s * r * 0.34, -r * 0.42);
      c.lineTo(s * r * 0.54, -r * 0.08);
    }
    c.moveTo(-r * 0.6, r * 0.12);
    for (const [px, py] of [
      [-0.3, 0.24],
      [-0.15, 0.14],
      [0, 0.26],
      [0.15, 0.14],
      [0.3, 0.24],
      [0.6, 0.12],
      [0.3, 0.52],
      [-0.3, 0.52],
    ])
      c.lineTo(px * r, py * r);
    c.fill();
    glows.push({ x, y, r: r * 3.4, a: 0.3 });
  }
  c.restore();
}

/* what stands on the hills besides the trees; each is called before its hill is filled in */
function decorateFarHill(c, top, big) {
  const x = viewWidth * 0.47;
  drawHauntedHouse(c, x, top(x) + 3, clamp(big * 0.62, 66, 112));
}

function decorateNearHill(c, top) {
  const n = clamp(Math.round(viewWidth / 75), 5, 16);
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.2 + scatter(i, 45) * 0.6) / n) * viewWidth;
    if (i % 2) drawTombstone(c, x, top(x) + 2, 17 + scatter(i, 46) * 9, i);
    else drawHillPumpkin(c, x, top(x) - 3, 8 + scatter(i, 47) * 5, i % 6 !== 4);
  }
}

function drawGlows(t) {
  for (const [i, s] of glows.entries()) {
    const flicker = reducedMotion
        ? 1
        : 0.8 + 0.12 * Math.sin(t * 7 + i * 2) + 0.08 * Math.sin(t * 17 + i),
      g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r);
    g.addColorStop(0, '#ff9c3c');
    g.addColorStop(1, '#ff9c3c00');
    ctx.globalAlpha = s.a * flicker;
    ctx.fillStyle = g;
    ctx.fillRect(s.x - s.r, s.y - s.r, s.r * 2, s.r * 2);
  }
  ctx.globalAlpha = 1;
}

/* the big moon low over the hills; it sinks out of sight on the way up to the clouds */
function drawHarvestMoon() {
  const r = clamp(Math.min(viewWidth, viewHeight) * 0.13, 46, 92),
    x = viewWidth * 0.68,
    y = viewHeight * 0.36 + sinkOf(0),
    g = ctx.createRadialGradient(x, y, r, x, y, r * 2.6);
  g.addColorStop(0, '#f2a14e55');
  g.addColorStop(1, '#f2a14e00');
  ctx.save();
  ctx.globalAlpha = showOf(0);
  skyDisc(x, y, r * 2.6, g);
  skyDisc(x, y, r, '#eba75a');
  for (const [dx, dy, s] of [
    [-0.4, -0.3, 0.22],
    [0.3, -0.05, 0.16],
    [-0.15, 0.42, 0.24],
    [0.45, -0.5, 0.1],
  ])
    skyDisc(x + dx * r, y + dy * r, s * r, '#d98f45');
  ctx.restore();
}

/* a visit now and then: 0 to 1 while it crosses the screen, else null; and a number for its looks */
function visitAt(t, every, seconds, seed) {
  if (reducedMotion) return { u: 0.45, n: seed };
  const n = Math.floor(t / every),
    u = (t - n * every - scatter(n, seed) * (every - seconds)) / seconds;
  return u > 0 && u < 1 ? { u, n } : null;
}

/* bats and the spider are dark against the glow below, and lighter where the sky itself is black */
const shadowColor = () => {
  const k = smoothstep((skyLevel - 1.5) / 1.5);
  return `rgb(${lerp(14, 128, k)} ${lerp(9, 100, k)} ${lerp(19, 156, k)})`;
};

function drawBats(t) {
  const visit = visitAt(t, 14, 6, 51);
  if (!visit) return;
  const { u, n } = visit,
    dir = scatter(n, 52) < 0.5 ? -1 : 1,
    many = 5 + Math.floor(scatter(n, 53) * 5),
    at = lerp(-140, viewWidth + 140, dir > 0 ? u : 1 - u);
  ctx.fillStyle = shadowColor();
  for (let i = 0; i < many; i++) {
    const size = 9 + scatter(i + n, 54) * 8,
      flap = reducedMotion ? 0.3 : Math.sin(t * 15 + i * 1.7);
    ctx.save();
    ctx.translate(
      at + (scatter(i + n, 55) - 0.5) * 220,
      viewHeight * (0.2 + scatter(n, 56) * 0.18) +
        (scatter(i + n, 57) - 0.5) * 110 +
        (reducedMotion ? 0 : Math.sin(t * 2.3 + i) * 9),
    );
    ctx.scale(size, size);
    ctx.beginPath();
    ctx.ellipse(0, 0, 0.2, 0.32, 0, 0, TAU);
    ctx.moveTo(-0.18, -0.15);
    ctx.lineTo(-0.14, -0.48);
    ctx.lineTo(0, -0.25);
    ctx.lineTo(0.14, -0.48);
    ctx.lineTo(0.18, -0.15);
    for (const s of [-1, 1]) {
      const tip = -0.35 - flap * 0.45;
      ctx.moveTo(0, -0.15);
      ctx.quadraticCurveTo(s * 0.6, tip - 0.25, s * 1.35, tip + 0.1);
      ctx.quadraticCurveTo(s * 1.1, tip + 0.3, s * 1, 0.2 + tip * 0.3);
      ctx.quadraticCurveTo(s * 0.8, 0.02, s * 0.6, 0.25);
      ctx.quadraticCurveTo(s * 0.35, 0.05, 0, 0.2);
    }
    ctx.fill();
    ctx.restore();
  }
}

function drawGhostVisit(t) {
  const visit = visitAt(t, 24, 13, 61);
  if (!visit) return;
  const { u, n } = visit,
    dir = scatter(n, 62) < 0.5 ? -1 : 1,
    still = reducedMotion ? 0 : t,
    size = 20 + scatter(n, 63) * 10;
  ctx.save();
  ctx.translate(
    lerp(-50, viewWidth + 50, dir > 0 ? u : 1 - u),
    viewHeight * (0.42 + scatter(n, 64) * 0.14) + Math.sin(still * 1.4) * 14,
  );
  ctx.scale(size * dir, size);
  ctx.rotate(0.12);
  ctx.globalAlpha = 0.62 * smoothstep(u * 6) * smoothstep((1 - u) * 6);
  ctx.fillStyle = '#e6e0f4';
  ctx.beginPath();
  ctx.moveTo(-0.75, 1.15);
  ctx.quadraticCurveTo(-0.8, -1, 0, -1);
  ctx.quadraticCurveTo(0.8, -1, 0.75, 1.05);
  for (let i = 1; i <= 6; i++)
    ctx.quadraticCurveTo(
      0.75 - (i - 0.5) * 0.25,
      1.1 + (i % 2 ? 0.35 : -0.25) + Math.sin(still * 3 + i) * 0.06,
      0.75 - i * 0.25,
      1.1,
    );
  ctx.fill();
  ctx.fillStyle = '#2b2136';
  ctx.beginPath();
  ctx.ellipse(0.02, -0.35, 0.11, 0.17, 0, 0, TAU);
  ctx.ellipse(0.4, -0.35, 0.11, 0.17, 0, 0, TAU);
  ctx.ellipse(0.22, 0.05, 0.12, 0.17, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/* a web in the upper left corner, with a spider letting itself down from it */
function drawSpiderWeb(t) {
  const size = clamp(Math.min(viewWidth, viewHeight) * 0.24, 80, 150),
    spokes = 6,
    at = (i, d) => {
      const a = (i / (spokes - 1)) * (TAU / 4),
        reach = d * size * (0.86 + 0.14 * Math.cos(i * 2.4));
      return [Math.cos(a) * reach, Math.sin(a) * reach];
    };
  ctx.save();
  ctx.strokeStyle = '#d8cfe4';
  ctx.lineWidth = 1;
  ctx.globalAlpha = 0.34;
  ctx.beginPath();
  for (let i = 0; i < spokes; i++) {
    ctx.moveTo(0, 0);
    ctx.lineTo(...at(i, 1.1));
  }
  for (const d of [0.25, 0.45, 0.66, 0.88])
    for (let i = 0; i < spokes - 1; i++) {
      const [ax, ay] = at(i, d),
        [bx, by] = at(i + 1, d);
      ctx.moveTo(ax, ay);
      ctx.quadraticCurveTo(((ax + bx) / 2) * 0.86, ((ay + by) / 2) * 0.86, bx, by);
    }
  ctx.stroke();
  const [x, from] = at(2, 0.88),
    y = from + size * (0.55 + (reducedMotion ? 0 : 0.28 * Math.sin(t * 0.5)));
  ctx.globalAlpha = 0.5;
  ctx.beginPath();
  ctx.moveTo(x, from);
  ctx.lineTo(x, y);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.translate(x, y);
  ctx.strokeStyle = ctx.fillStyle = shadowColor();
  ctx.lineWidth = 1.5;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  for (const s of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const wave = reducedMotion ? 0 : Math.sin(t * 3 + i * 1.3 + s) * 0.8;
      ctx.moveTo(0, 5);
      ctx.lineTo(s * 9, 1 + i * 3 - 4 + wave);
      ctx.lineTo(s * 12.5, 6 + i * 4 - 4 + wave);
    }
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 9, 6, 0, TAU);
  ctx.arc(0, 2, 3.4, 0, TAU);
  ctx.fill();
  skyDisc(-1.3, 2.5, 0.8, '#f0a848');
  skyDisc(1.3, 2.5, 0.8, '#f0a848');
  ctx.restore();
}

/* everything that moves about in front of the hills */
function drawSpooks(t) {
  drawBats(t);
  drawGhostVisit(t);
  drawSpiderWeb(t);
}

/* ---- 三套造型：雪球、臉與對應的帽子、圍巾、配件 ---- */

/* inside a ball that was just filled; the head can differ from the rest */
function paintPumpkin(r) {
  ctx.strokeStyle = '#b3602a';
  ctx.lineWidth = r * 0.09;
  ctx.beginPath();
  for (const w of [0.32, 0.72]) {
    ctx.moveTo(w * r, 0);
    ctx.ellipse(0, 0, w * r, r * 1.08, 0, 0, TAU);
  }
  ctx.stroke();
}

function paintGhost(r) {
  ctx.fillStyle = '#a79ccb66';
  for (const x of [-0.62, 0.02, 0.6]) {
    ctx.beginPath();
    ctx.moveTo(x * r - r * 0.16, r * 1.1);
    ctx.quadraticCurveTo(x * r - r * 0.04, r * 0.3, x * r + r * 0.02, -r * 0.1);
    ctx.quadraticCurveTo(x * r + r * 0.12, r * 0.4, x * r + r * 0.16, r * 1.1);
    ctx.fill();
  }
}

function paintBones(r, head) {
  if (head) {
    ctx.fillStyle = '#ebe6d8';
    ctx.fillRect(-30, -30, 60, 60);
    return;
  }
  ctx.strokeStyle = '#ebe6d8';
  ctx.lineCap = 'round';
  ctx.lineWidth = r * 0.13;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.75);
  ctx.lineTo(0, r * 0.75);
  for (const y of [-0.3, 0.06, 0.42])
    for (const s of [-1, 1]) {
      ctx.moveTo(0, r * y);
      ctx.quadraticCurveTo(
        s * r * 0.5,
        r * (y - 0.12),
        s * r * (0.62 - Math.abs(y) * 0.2),
        r * (y + 0.14),
      );
    }
  ctx.stroke();
}

/* faces are drawn around the middle between the eyes; an eye that is shut is only a line */
function facePumpkin(r, shut) {
  ctx.fillStyle = '#3b1a0c';
  const carve = (grow) => {
    ctx.beginPath();
    for (const s of [-1, 1]) {
      const tall = shut(s) ? 0.05 : 0.2 * grow;
      ctx.moveTo(s * r * (0.33 - 0.19 * grow), r * 0.02 * grow);
      ctx.lineTo(s * r * 0.33, r * (0.02 - tall * 1.7));
      ctx.lineTo(s * r * (0.33 + 0.19 * grow), r * 0.02 * grow);
    }
    const m = (x, y) => ctx.lineTo(x * r * grow, r * (0.42 + (y - 0.42) * grow));
    ctx.moveTo(-0.55 * r * grow, r * (0.42 - 0.17 * grow));
    m(-0.28, 0.36);
    m(-0.16, 0.27);
    m(0, 0.4);
    m(0.16, 0.27);
    m(0.28, 0.36);
    m(0.55, 0.25);
    m(0.26, 0.62);
    m(-0.26, 0.62);
    ctx.fill();
  };
  carve(1.12);
  ctx.fillStyle = '#ffd36b';
  carve(0.78);
}

function faceGhost(r, shut) {
  ctx.fillStyle = '#2b2136';
  ctx.beginPath();
  for (const s of [-1, 1]) {
    ctx.moveTo(s * r * 0.32 + r * 0.15, -r * 0.1);
    ctx.ellipse(s * r * 0.32, -r * 0.1, r * 0.15, r * (shut(s) ? 0.03 : 0.23), 0, 0, TAU);
  }
  ctx.moveTo(r * 0.14, r * 0.38);
  ctx.ellipse(0, r * 0.38, r * 0.14, r * 0.19, 0, 0, TAU);
  ctx.fill();
}

function faceSkull(r, shut) {
  ctx.fillStyle = '#221c28';
  ctx.beginPath();
  for (const s of [-1, 1]) {
    ctx.moveTo(s * r * 0.33 + r * 0.22, -r * 0.06);
    ctx.ellipse(s * r * 0.33, -r * 0.06, r * 0.22, r * (shut(s) ? 0.03 : 0.24), 0, 0, TAU);
  }
  ctx.moveTo(0, r * 0.16);
  ctx.lineTo(r * 0.09, r * 0.32);
  ctx.lineTo(-r * 0.09, r * 0.32);
  ctx.fill();
  ctx.strokeStyle = '#221c28';
  ctx.lineCap = 'round';
  ctx.lineWidth = r * 0.055;
  ctx.beginPath();
  ctx.moveTo(-r * 0.38, r * 0.5);
  ctx.quadraticCurveTo(0, r * 0.6, r * 0.38, r * 0.5);
  for (const x of [-0.22, 0, 0.22]) {
    ctx.moveTo(x * r, r * 0.45);
    ctx.lineTo(x * r, r * 0.65);
  }
  ctx.stroke();
}

function drawWitchHat(r) {
  ctx.fillStyle = '#594078';
  ctx.beginPath();
  ctx.moveTo(-r * 0.62, -r * 0.7);
  ctx.quadraticCurveTo(-r * 0.25, -r * 1.35, -r * 0.05, -r * 1.85);
  ctx.quadraticCurveTo(r * 0.15, -r * 2.15, r * 0.55, -r * 1.95);
  ctx.quadraticCurveTo(r * 0.3, -r * 1.85, r * 0.32, -r * 1.6);
  ctx.quadraticCurveTo(r * 0.4, -r * 1.1, r * 0.62, -r * 0.7);
  ctx.fill();
  ctx.fillStyle = '#e58a35';
  ctx.beginPath();
  ctx.moveTo(-r * 0.6, -r * 0.68);
  ctx.lineTo(-r * 0.46, -r * 0.96);
  ctx.quadraticCurveTo(0, -r * 1.04, r * 0.48, -r * 0.96);
  ctx.lineTo(r * 0.6, -r * 0.68);
  ctx.fill();
  ctx.fillStyle = '#4a3466';
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.68, r * 1.12, r * 0.17, 0, 0, TAU);
  ctx.fill();
}

/* two little bats on springs */
function drawBatBand(r) {
  ctx.lineCap = 'round';
  ctx.strokeStyle = '#7a5fa0';
  ctx.lineWidth = r * 0.13;
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.98, -TAU * 0.4, -TAU * 0.1);
  ctx.stroke();
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(s * r * 0.5, -r * 0.84);
    ctx.rotate(s * 0.28);
    ctx.lineWidth = r * 0.06;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -r * 0.5);
    ctx.stroke();
    ctx.translate(0, -r * 0.62);
    ctx.fillStyle = '#7a5fa0';
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.13, r * 0.2, 0, 0, TAU);
    for (const q of [-1, 1]) {
      ctx.moveTo(0, -r * 0.08);
      ctx.quadraticCurveTo(q * r * 0.25, -r * 0.36, q * r * 0.5, -r * 0.16);
      ctx.quadraticCurveTo(q * r * 0.4, 0, q * r * 0.38, r * 0.1);
      ctx.quadraticCurveTo(q * r * 0.2, 0, 0, r * 0.12);
    }
    ctx.fill();
    ctx.restore();
  }
}

function drawTopHat(r) {
  ctx.fillStyle = '#4b4456';
  ctx.beginPath();
  ctx.moveTo(-r * 0.56, -r * 0.7);
  ctx.lineTo(-r * 0.64, -r * 1.72);
  ctx.quadraticCurveTo(0, -r * 1.82, r * 0.64, -r * 1.72);
  ctx.lineTo(r * 0.56, -r * 0.7);
  ctx.fill();
  ctx.fillStyle = '#b23a3f';
  ctx.beginPath();
  ctx.moveTo(-r * 0.58, -r * 0.72);
  ctx.lineTo(-r * 0.6, -r * 1.02);
  ctx.lineTo(r * 0.6, -r * 1.02);
  ctx.lineTo(r * 0.58, -r * 0.72);
  ctx.fill();
  ctx.fillStyle = '#3d3747';
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.7, r * 0.98, r * 0.14, 0, 0, TAU);
  ctx.fill();
}

/* things held in the hand hang from the end of a twig arm */
function drawCandyPail(r) {
  ctx.save();
  ctx.translate(r * 0.6, r * 0.28);
  ctx.strokeStyle = '#d8cfe4';
  ctx.lineWidth = r * 0.05;
  ctx.beginPath();
  ctx.ellipse(0, -r * 0.18, r * 0.25, r * 0.36, 0, Math.PI, TAU);
  ctx.stroke();
  for (const [x, color] of [
    [-0.14, '#e4637c'],
    [0.02, '#8fcf9f'],
    [0.16, '#7fb7d6'],
  ])
    fillDot(r * x, -r * 0.24, r * 0.1, color);
  ctx.fillStyle = '#e08a3c';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.05, r * 0.34, r * 0.28, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = '#3b1a0c';
  ctx.beginPath();
  for (const s of [-1, 1]) {
    ctx.moveTo(s * r * 0.05, r * 0.02);
    ctx.lineTo(s * r * 0.12, -r * 0.1);
    ctx.lineTo(s * r * 0.2, r * 0.02);
  }
  ctx.moveTo(-r * 0.18, r * 0.09);
  ctx.quadraticCurveTo(0, r * 0.32, r * 0.18, r * 0.09);
  ctx.fill();
  ctx.restore();
}

function drawHandLantern(r) {
  ctx.save();
  ctx.translate(r * 0.58, r * 0.3);
  const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.75);
  g.addColorStop(0, '#ffc45a88');
  g.addColorStop(1, '#ffc45a00');
  ctx.fillStyle = g;
  ctx.fillRect(-r, -r, r * 2, r * 2);
  ctx.strokeStyle = ctx.fillStyle = '#5d5368';
  ctx.lineWidth = r * 0.06;
  ctx.beginPath();
  ctx.arc(0, -r * 0.36, r * 0.13, 0, TAU);
  ctx.stroke();
  ctx.fillRect(-r * 0.2, -r * 0.3, r * 0.4, r * 0.1);
  ctx.fillRect(-r * 0.22, r * 0.2, r * 0.44, r * 0.1);
  ctx.fillStyle = '#ffd36b';
  ctx.fillRect(-r * 0.16, -r * 0.2, r * 0.32, r * 0.4);
  ctx.fillStyle = '#5d5368';
  ctx.fillRect(-r * 0.03, -r * 0.2, r * 0.06, r * 0.4);
  ctx.restore();
}

function drawBoneTie(r) {
  const y = r * 0.12;
  for (const s of [-1, 1])
    for (const dy of [-0.13, 0.13]) fillDot(s * r * 0.42, y + r * dy, r * 0.17, '#f3eee0');
  ctx.fillRect(-r * 0.42, y - r * 0.12, r * 0.84, r * 0.24);
}
