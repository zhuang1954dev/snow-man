/* 小雞主題的彩蛋，觸發高度與原版相同：孵蛋接力、小雞走繩、公雞報曉、母雞帶小雞經過、
   關燈與螢火蟲 */
const BARN_SURPRISES = [
  { name: '孵蛋接力', seconds: 7.8, make: makeClutch, draw: drawClutch },
  { name: '小雞走繩', seconds: 6, make: () => null, draw: drawTightrope },
  { name: '公雞報曉', seconds: 8, make: makeHenWalk, draw: drawRooster },
  { name: '母雞帶小雞經過', seconds: 8, make: makeHenWalk, draw: drawHenWalk },
  { name: '關燈與螢火蟲', seconds: 7, make: darkenBarn, draw: drawFireflies, night: true },
];

const SHELL = '#f7ecd2',
  SHELL_INSIDE = '#dcc9a0',
  CHICK_WHITE = '#fffdf8',
  CHICK_YELLOW = '#ffd95e';

/* a path given as SVG data, filled and perhaps outlined */
function paintShape(d, fill, wide = 0, ink = CHICK_INK) {
  const path = new Path2D(d);
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill(path);
  }
  if (!wide) return;
  ctx.strokeStyle = ink;
  ctx.lineWidth = wide;
  ctx.stroke(path);
}

const strokeShape = (d, color, wide) => paintShape(d, null, wide, color);

function paintOval(x, y, rx, ry, color, wide = 0, tilt = 0) {
  fillOval(x, y, rx, ry, color, 0, tilt);
  if (!wide) return;
  ctx.strokeStyle = CHICK_INK;
  ctx.lineWidth = wide;
  ctx.stroke();
}

/* the screen height of the beam something comes by on: the one nearest to where it is
   wanted in the view. It stays on that beam until the view has carried it away */
function beamFor(parts, want) {
  const floor = barnFloor(cameraY),
    shows = (y) => y > viewHeight * 0.15 && y < viewHeight * 0.92;
  if (parts.beam === undefined || !shows(floor - parts.beam)) {
    let best = Infinity;
    for (let n = 0; n <= barnSections(floor)[1]; n++)
      for (const [h] of BARN_BEAMS) {
        const up = h + n * BARN_SECTION,
          off = Math.abs(floor - up - viewHeight * want);
        if (off < best) {
          best = off;
          parts.beam = up;
        }
      }
  }
  return floor - parts.beam;
}

/* --- 孵蛋接力 --- */

/* where each egg leans in the heap; a clutch of three or four keeps the ones close together */
const EGG_PLACES = [
    [-10, -17, -22, 0.92],
    [17, -14, 27, 0.96],
    [-1, 5, -9, 1.06],
    [-25, 3, -46, 0.85],
    [25, 5, 15, 0.92],
  ],
  CRACKS = {
    zig: 'M-16 -17 L-12 -11 L-9 -21 L-3 -13 L1 -19 L6 -11 L11 -22 L13 -14 L16 -18',
    slant: 'M-17 -10 L-10 -12 L-8 -7 L-1 -14 L2 -12 L8 -23 L11 -20 L15 -27',
  },
  SHELL_TOPS = {
    zig: 'M-17 -17 L-12 -11 L-9 -21 L-3 -13 L1 -19 L6 -11 L11 -22 L13 -14 L17 -18 C15 -38 -15 -38 -17 -17 Z',
    slant: 'M-17 -10 L-10 -12 L-8 -7 L-1 -14 L2 -12 L8 -23 L11 -20 L15 -27 C8 -40 -18 -37 -17 -10 Z',
  };

function makeClutch() {
  const count = 3 + Math.floor(Math.random() * 3),
    order = Array.from({ length: count }, (_, i) => i).sort(() => Math.random() - 0.5);
  const eggs = EGG_PLACES.slice(0, count).map(([x, y, tilt, size], i) => ({
    x,
    y,
    tilt: tilt + randomBetween(-8, 8),
    size: size * randomBetween(0.94, 1.06),
    kind: Math.random() < 0.5 ? 'zig' : 'slant',
    coat: Math.random() < 0.5 ? CHICK_WHITE : CHICK_YELLOW,
    hat: Math.random() < 0.5,
    order: order[i],
  }));
  /* the ones further back are drawn first */
  eggs.sort((a, b) => a.y - b.y);
  const nest = Math.random() < 0.5;
  return { eggs, nest: nest && makeNest() };
}

/* a woven nest: a dark hollow behind the eggs, a bowl of twigs in front of them */
function makeNest() {
  const twigs = (n, top, low) =>
    Array.from({ length: n }, (_, i) => {
      const x = randomBetween(-60, 60),
        y = randomBetween(top(x), low(x)),
        half = randomBetween(6, 13),
        lean = randomBetween(-3, 3);
      return {
        path: `M${x - half} ${y - lean} Q${x} ${y + randomBetween(2, 7)} ${x + half} ${y + lean}`,
        color: ['#8a5a30', '#a9733c', '#c79452', '#6b4423'][i % 4],
        wide: randomBetween(1.6, 3),
      };
    });
  const u = (x) => (x / 68) ** 2;
  return {
    back: twigs(60, (x) => -18 + u(x) * 14, (x) => -8 + u(x) * 10),
    front: twigs(150, (x) => 9 - u(x) * 9, (x) => 30 - u(x) * 22),
  };
}

const drawTwigs = (twigs) => twigs.forEach((w) => strokeShape(w.path, w.color, w.wide));

/* a chick seen from the front, as it comes out of its shell */
function drawHatchling(coat) {
  if (coat === CHICK_WHITE) {
    paintOval(0, 0, 15, 15, coat, 2.5);
    strokeShape('M0 -15 Q-3 -22 -8 -20 M0 -15 Q2 -23 7 -21', CHICK_INK, 2.2);
  } else {
    paintOval(0, 0, 15, 14.5, coat);
    paintOval(-13, 3, 5, 7, '#f4c542', 0, 0.44);
    paintOval(13, 3, 5, 7, '#f4c542', 0, -0.44);
    strokeShape('M-3 -14 Q-4 -20 1 -21 M1 -14 Q3 -19 7 -18', coat, 3.5);
  }
  for (const s of [-1, 1]) {
    paintOval(s * 5.5, -3, 2.3, 2.65, CHICK_INK);
    fillDot(s * 5.5 + 0.8, -3.9, 0.8, '#fff');
    if (coat === CHICK_WHITE) paintOval(s * 9.5, 2, 3, 1.8, '#f8c9c4');
  }
  paintShape('M-3.5 1 L3.5 1 L0 5.5 Z', '#e8913a');
}

/* what is left of an egg: broken jagged round the middle, or on a slant with a flake hanging */
function drawShellCup(kind) {
  if (kind === 'zig') {
    paintShape(
      'M-17 -17 L-12 -11 L-9 -21 L-3 -13 L1 -19 L6 -11 L11 -22 L13 -14 L17 -18 C19 -2 10 8 0 8 C-11 8 -19 -3 -17 -17 Z',
      SHELL,
      2,
    );
    return;
  }
  paintShape(
    'M-17 -10 L-10 -12 L-8 -7 L-1 -14 L2 -12 L8 -23 L11 -20 L15 -27 C21 -10 14 8 0 8 C-12 8 -19 0 -17 -10 Z',
    SHELL,
    2,
  );
  paintShape('M-8 -7 L-6 0 L-1 -6 Z', SHELL_INSIDE, 1.5);
  strokeShape('M4 -15 L6 -7 L2 -2', CHICK_INK, 1.3);
}

/* a piece of shell worn as a hat */
function drawShellCap() {
  ctx.save();
  ctx.translate(2, -13);
  ctx.rotate(0.21);
  paintShape('M-13 2 C-12 -12 12 -12 13 2 L8 -2 L4 4 L-1 -2 L-6 4 L-9 -1 Z', SHELL, 2);
  ctx.restore();
}

/* one egg: it shakes, cracks, breaks open and the chick climbs out */
function drawHatching(egg, t) {
  const k = clamp((t - 0.6 - egg.order * 0.85) / 2.2, 0, 1),
    shake = k > 0 && k < 0.6 ? Math.sin(t * 34 + egg.order) * 7 * Math.min(1, k * 3) : 0,
    crack = clamp((k - 0.15) / 0.4, 0, 1),
    open = clamp((k - 0.58) / 0.22, 0, 1),
    up = clamp((k - 0.68) / 0.32, 0, 1);
  ctx.save();
  ctx.translate(egg.x, egg.y);
  ctx.rotate(((egg.tilt + shake) * Math.PI) / 180);
  ctx.scale(egg.size, egg.size);
  if (open === 0) {
    paintOval(0, -14, 17, 22, SHELL, 2);
    if (crack > 0) {
      ctx.setLineDash([100 * crack, 200]);
      strokeShape(CRACKS[egg.kind], CHICK_INK, 1.8);
      ctx.setLineDash([]);
    }
    ctx.restore();
    return;
  }
  const y = -10 - 9 * up - (up < 1 ? Math.sin(up * Math.PI) * 5 : 0),
    fly = clamp((k - 0.58) / 0.42, 0, 1),
    side = egg.x < 0 ? -1 : 1;
  ctx.save();
  ctx.translate(0, y);
  drawHatchling(egg.coat);
  ctx.restore();
  drawShellCup(egg.kind);
  if (!egg.hat) {
    /* the top falls away to the side */
    ctx.translate(side * 26 * fly, -16 * Math.sin(fly * Math.PI) + 20 * fly * fly);
    ctx.translate(0, -26);
    ctx.rotate(side * 2.27 * fly);
    ctx.translate(0, 26);
    paintShape(SHELL_TOPS[egg.kind], SHELL, 2);
  } else if (fly < 1) {
    ctx.translate(fly * 2, fly * (y + 6) - Math.sin(fly * Math.PI) * 22);
    ctx.rotate(fly * 0.21);
    paintShape(SHELL_TOPS[egg.kind], SHELL, 2);
  } else {
    ctx.translate(0, y);
    drawShellCap();
  }
  ctx.restore();
}

function drawClutch(t, fade, parts) {
  const beam = beamFor(parts, 0.3);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.globalAlpha = fade;
  ctx.translate(viewWidth * 0.5, beam - (parts.nest ? 30 : 10));
  if (parts.nest) {
    paintShape('M-68 -2 C-66 -24 66 -24 68 -2 C66 18 -66 18 -68 -2 Z', '#4a2f1a', 2);
    drawTwigs(parts.nest.back);
  } else paintOval(0, 8, 56, 13, '#b39447');
  for (const egg of parts.eggs) drawHatching(egg, t);
  if (parts.nest) {
    paintShape(
      'M-68 -2 C-40 14 40 14 68 -2 C64 22 40 34 0 34 C-40 34 -64 22 -68 -2 Z',
      '#7d5230',
      2.5,
    );
    drawTwigs(parts.nest.front);
    strokeShape('M-72 -8 q8 4 14 10 M70 -7 q-7 3 -12 10 M-50 30 l-14 6 M48 30 l15 4', '#a9733c', 2.4);
    return;
  }
  for (let i = -4; i <= 4; i++)
    strokeLine(
      '#d9bb6a',
      2.5,
      [i * 12 - 12, 6 + (i % 2) * 3],
      [i * 12 + 12, 14 - (i % 2) * 4],
    );
}

/* --- 小雞走繩 --- */

function drawRopeChick(x, y, r, flap) {
  for (const s of [-1, 1]) {
    strokeLine('#d98a3a', 3, [x + s * r * 0.35, y + r * 0.8], [x + s * r * 0.4, y + r * 1.3]);
    paintOval(
      x + s * r * 0.95,
      y + r * 0.15 - flap * r * 0.6,
      r * 0.28,
      r * 0.45,
      CHICK_WHITE,
      2,
      s * (-0.5 - flap),
    );
  }
  paintOval(x, y, r, r, CHICK_WHITE, 2.5);
  for (const s of [-1, 1]) {
    paintOval(x + s * r * 0.35, y - r * 0.2, r * 0.11, r * 0.11, CHICK_INK);
    paintOval(x + s * r * 0.6, y + r * 0.08, r * 0.16, r * 0.1, '#f8c9c4');
  }
  paintOval(x, y + r * 0.05, r * 0.22, r * 0.16, '#d98a3a');
}

/* four chicks cross on a rope; the last one slips off and flutters down */
function drawTightrope(t, fade, _, seconds) {
  const w = viewWidth,
    top = viewHeight * 0.15,
    rope = (x) => top + Math.sin((x / w) * Math.PI) * 24,
    p = t / seconds;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.globalAlpha = fade;
  strokeLine('#e4cd9b', 3, ...Array.from({ length: 21 }, (_, i) => [(i * w) / 20, rope((i * w) / 20)]));
  for (let i = 0; i < 4; i++) {
    let x = -20 + p * (w + 150) - i * 42,
      y = rope(clamp(x, 0, w)) - 17 + Math.sin(t * 12 + i) * 2,
      flap = 0;
    if (i === 3 && p > 0.6) {
      const f = (p - 0.6) / 0.4;
      x = -20 + 0.6 * (w + 150) - 126 + Math.sin(f * 9) * 18;
      y = rope(x) - 17 + f * 210;
      flap = Math.abs(Math.sin(f * 30));
    }
    drawRopeChick(x, y, 13, flap);
  }
}

/* --- 公雞報曉 --- */

/* it walks in along a beam, stops and crows, and the morning light sweeps across */
const ROOSTER_WALK = 3,
  ROOSTER_CROW = 3.3;

function drawRooster(t, fade, parts) {
  const w = viewWidth,
    p = clamp(t / ROOSTER_WALK, 0, 1),
    /* from wholly off the side to its spot */
    x = -70 + p * (w * 0.3 + 70),
    beam = beamFor(parts, 0.45),
    y = beam - 31,
    step = p < 1 ? Math.sin(t * 7) : 0,
    crow = t > ROOSTER_CROW;
  ctx.lineCap = ctx.lineJoin = 'round';
  if (parts.dir < 0) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }
  if (crow) {
    const since = t - ROOSTER_CROW,
      sweep = clamp(since * 0.3, 0, 1) * w * 1.5;
    ctx.globalAlpha = fade * Math.min(0.35, since / 3);
    fillPoly(
      '#ffdf8a',
      [x, y - 60],
      [x + sweep, viewHeight * 0.05],
      [x + sweep, groundY + 120],
      [x - 20, groundY + 40],
    );
  }
  ctx.globalAlpha = fade;
  ctx.translate(x, y);
  /* the legs are drawn down to the beam, 31 below the middle of the body */
  ctx.save();
  ctx.translate(0, 31);
  drawHenLegs([-4, 10], -17 - Math.abs(step) * 3, step, 7);
  ctx.restore();
  ctx.translate(0, -Math.abs(step) * 3);
  /* long curved tail feathers */
  paintShape('M-14 -6 C-30 -62 -66 -50 -62 4 C-52 -30 -36 -30 -12 8 Z', '#1f4d48');
  paintShape('M-16 0 C-40 -40 -70 -22 -56 24 C-52 -6 -36 -10 -14 14 Z', '#2f6b5c');
  paintShape('M-16 4 C-34 -20 -54 0 -40 30 C-40 10 -30 6 -12 16 Z', '#163a3a');
  paintShape('M-24 -2 C-22 -18 2 -10 14 -16 C34 -14 36 12 18 20 C-4 30 -24 16 -24 -2 Z', '#b4532f');
  paintShape('M-14 2 C2 -6 18 0 14 12 C6 22 -12 16 -14 2 Z', '#8c3b25');
  if (crow) {
    ctx.translate(20, -23);
    ctx.rotate(-0.28);
    ctx.translate(-20, 20);
  }
  paintShape('M4 -12 C8 -34 14 -46 24 -46 C36 -44 32 -24 36 -6 L30 -10 L28 2 L22 -8 L16 2 L12 -10 Z', '#e9a93a');
  paintShape('M16 -42 C12 -52 20 -54 21 -48 C20 -60 30 -58 28 -49 C32 -57 40 -52 34 -42 Z', '#d6423a');
  paintOval(25, -36, 11, 11, '#e9a93a');
  paintShape('M31 -30 C28 -20 36 -16 38 -24 L36 -31 Z', '#d6423a');
  fillPoly('#f7d065', [34, -41], [49, crow ? -46 : -35], [35, -34]);
  if (crow) {
    fillPoly('#f7d065', [34, -34], [46, -31], [33, -29]);
    strokeLine(CHICK_INK, 2, [25, -39], [31, -38]);
    for (const [dx, dy] of [
      [56, -52],
      [60, -40],
      [52, -64],
    ])
      strokeLine('#fff3c4', 2, [dx, dy], [dx + 9, dy - 3]);
    return;
  }
  paintOval(28, -39, 3, 3, '#fff');
  paintOval(28.6, -39, 1.9, 1.9, CHICK_INK);
}

/* --- 母雞帶小雞經過 --- */

/* for those who walk in: either way, as the wind does */
function makeHenWalk() {
  return { dir: Math.random() < 0.5 ? -1 : 1 };
}

/* two legs from height top down to the beam, facing right */
function drawHenLegs(xs, top, step, swing) {
  xs.forEach((x, i) => {
    const foot = x + step * swing * (i ? -1 : 1);
    strokeShape(`M${x} ${top} L${foot} -2 M${foot - 5} 0 L${foot} -3 L${foot + 8} 0`, '#e9a93a', 3.5);
  });
}

/* a little chick seen from the side, standing on y = 0 */
function drawWalkingChick(x, step) {
  ctx.save();
  ctx.translate(x, -15 - Math.abs(step) * 3);
  strokeShape(
    `M-3 9 L${-3 + step * 3} 14.5 h3 M3.5 9 L${3.5 - step * 3} 14.5 h3`,
    '#e9a93a',
    1.6,
  );
  strokeShape('M-1 -11 Q-4 -17 -8 -15 M-1 -11 Q1 -18 5 -16', CHICK_INK, 2);
  paintOval(0, 0, 11.5, 11, CHICK_WHITE, 2.2);
  paintShape('M10.5 -3 L16 -0.5 L10.5 2 Z', '#d98a3a', 1.3);
  paintOval(5, -3.5, 1.8, 2.1, CHICK_INK);
  fillDot(5.6, -4.2, 0.6, '#fff');
  paintOval(5, 2, 2.6, 1.6, '#f8c9c4');
  strokeShape('M-7 0 Q-4 7 3 4', CHICK_INK, 2);
  ctx.restore();
}

/* the speckled brown hen, standing on y = 0 */
function drawHen(t) {
  drawHenLegs([-6, 12], -18, Math.sin(t * 7), 6);
  ctx.translate(0, -Math.abs(Math.sin(t * 7)) * 3);
  paintShape('M-22 -30 C-48 -74 -34 -76 -24 -52 C-28 -84 -10 -74 -12 -44 Z', '#6e4128');
  paintShape('M-24 -30 C-56 -60 -58 -40 -34 -30 Z', '#8a5534');
  paintShape(
    'M-32 -34 C-26 -52 -8 -44 6 -46 C14 -54 12 -72 26 -74 C40 -74 40 -60 38 -50 C44 -28 30 -12 4 -11 C-20 -11 -34 -20 -32 -34 Z',
    '#a9693d',
  );
  for (const [x, y] of [
    [-18, -22],
    [-6, -18],
    [8, -20],
    [20, -26],
    [-22, -34],
    [22, -38],
    [2, -14],
    [14, -14],
  ])
    paintOval(x, y, 2, 1.4, '#f1d9b0');
  paintShape('M18 -72 C18 -80 24 -80 26 -75 C29 -82 36 -78 33 -72 Z', '#d6423a');
  paintShape('M37 -64 L49 -60 L37 -55 Z', '#eaa23a');
  paintShape('M34 -55 C32 -46 41 -44 40 -53 Z', '#d6423a');
  paintOval(30, -64, 3.2, 3.2, '#fff');
  paintOval(30.8, -64, 2, 2, CHICK_INK);
  paintShape('M-20 -34 C-4 -46 20 -36 8 -24 C-4 -16 -18 -22 -20 -34 Z', '#8a5534');
  strokeShape('M-12 -28 q10 6 20 0', '#6e4128', 2);
}

function drawHenWalk(t, fade, parts, seconds) {
  /* from wholly off one side to wholly off the other */
  const x = -50 + (t / seconds) * (viewWidth + 300),
    beam = beamFor(parts, 0.72);
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.globalAlpha = fade;
  if (parts.dir < 0) {
    ctx.translate(viewWidth, 0);
    ctx.scale(-1, 1);
  }
  ctx.translate(x, beam);
  for (let i = 0; i < 5; i++) drawWalkingChick(-70 - i * 30, Math.sin(t * 9 + i));
  drawHen(t);
}

/* --- 關燈與螢火蟲 --- */

/* the barn's own night does the rest: lamps, moonlight, blinking chicks and shining eyes */
function darkenBarn() {
  const seconds = 7;
  if (!barnState) return null;
  if (barnState.dark === null) {
    barnState.dark = 0;
    barnState.lasts = seconds;
  } else barnState.lasts = Math.max(barnState.lasts, barnState.dark + seconds);
  return null;
}

/* one small swarm flying across together, each winking on its own */
function drawFireflies(t, fade, _, seconds) {
  const f = clamp((t / seconds - 0.25) / 0.65, 0, 1),
    x = -50 + f * (viewWidth + 100),
    y = viewHeight * 0.3 - Math.sin(f * TAU) * 40;
  if (f <= 0 || f >= 1) return;
  ctx.globalAlpha = fade;
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + t * 2.2;
    fillDot(
      x + Math.cos(a) * (8 + (i % 3) * 11),
      y + Math.sin(a * 1.3) * (7 + (i % 4) * 6),
      2.4,
      Math.sin(t * 5 + i * 1.9) > -0.5 ? '#f1ff8a' : '#6d7440',
    );
  }
}
