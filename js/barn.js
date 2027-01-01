/* 小雞主題的背景：室內多層木造穀倉、小窗外的天空、隨機開關的窗戶與燈。
   高度一律從穀倉地板往上算 */
const BARN_SECTION = 860, /* the lofts repeat after this height */
  BARN_BEAMS = [
    [215, 0.72],
    [410, 0.3],
    [610, 0.66],
    [850, 0.35],
  ],
  BARN_LAMPS = [
    [0.52, 215],
    [0.24, 410],
    [0.74, 610],
  ],
  /* heights of the windows in the left and the right wall */
  BARN_WINDOWS = [
    [330, 770],
    [170, 620],
  ],
  WINDOW_SECONDS = [20, 40],
  LIT_SECONDS = [60, 120],
  DARK_SECONDS = [20, 40],
  BARN_DARKNESS = 0.82,
  /* night and day take turns, starting with the night */
  NIGHT_SECONDS = 60,
  DAY_SECONDS = 60,
  DUSK_SECONDS = 3;

const inBarn = () => wornLook('theme') === CHICK;

const barnFloor = (down) => groundY + down - 22;

/* null until the barn is first shown: windows shut and lights on */
let barnState = null;

function updateBarn(dt) {
  if (!inBarn() || reducedMotion) {
    barnState = null;
    return;
  }
  barnState ??= {
    open: false,
    window: randomBetween(...WINDOW_SECONDS),
    dark: null /* seconds into the dark, or null while the lights are on */,
    lasts: randomBetween(...LIT_SECONDS),
    lit: 0,
    visits: newVisits(),
    clock: 0,
    day: false,
    guest: newGuest(),
  };
  const s = barnState;
  s.clock += dt;
  const day = s.clock % (NIGHT_SECONDS + DAY_SECONDS) >= NIGHT_SECONDS;
  if (day !== s.day) {
    s.day = day;
    s.guest = newGuest();
  } else if (s.guest) s.guest.at += dt;
  updateVisits(s.visits, dt, day);
  s.window -= dt;
  if (s.window <= 0) {
    s.open = !s.open;
    s.window = randomBetween(...WINDOW_SECONDS);
  }
  if (s.dark === null) {
    s.lit += dt;
    if (s.lit < s.lasts) return;
    s.dark = 0;
    s.lasts = randomBetween(...DARK_SECONDS);
  } else {
    s.dark += dt;
    if (s.dark < s.lasts) return;
    s.dark = null;
    s.lit = 0;
    s.lasts = randomBetween(...LIT_SECONDS);
  }
}

/* how far it is day: 0 at night, 1 by day, in between at dawn and dusk */
function daylight() {
  if (!barnState) return 0;
  const { clock } = barnState,
    at = clock % (NIGHT_SECONDS + DAY_SECONDS);
  if (at >= NIGHT_SECONDS) return smoothstep((at - NIGHT_SECONDS) / DUSK_SECONDS);
  return clock < DAY_SECONDS + NIGHT_SECONDS ? 0 : 1 - smoothstep(at / DUSK_SECONDS);
}

const fillPoly = (color, ...pts) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const p of pts) ctx.lineTo(...p);
  ctx.fill();
};

const strokeLine = (color, wide, ...pts) => {
  ctx.strokeStyle = color;
  ctx.lineWidth = wide;
  ctx.beginPath();
  for (const p of pts) ctx.lineTo(...p);
  ctx.stroke();
};

const fillRectWith = (x, y, w, h, color) => {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
};

const fillOval = (x, y, rx, ry, color, from = 0, tilt = 0) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, tilt, from, TAU);
  ctx.fill();
};

/* one vanishing point in the middle of the screen; a thing goes back towards it */
function barnSpace() {
  const w = viewWidth,
    side = clamp(w * 0.14, 44, 130),
    vx = w / 2,
    vy = viewHeight * 0.5,
    depth = (side * 2) / w,
    back = ([x, y], d = depth) => [x + (vx - x) * d, y + (vy - y) * d];
  return { w, side, vx, vy, depth, back };
}

/* a box seen from the front: the faces that the eye can see, then the front */
function drawBox({ vx, vy, back }, x, y, w, h, d, front, top, flank, under) {
  const a = [x, y - h],
    b = [x + w, y - h],
    c = [x + w, y],
    e = [x, y];
  if (x > vx) fillPoly(flank, a, e, back(e, d), back(a, d));
  if (x + w < vx) fillPoly(flank, b, c, back(c, d), back(b, d));
  if (y - h > vy) fillPoly(top, a, b, back(b, d), back(a, d));
  if (y < vy && under) fillPoly(under, e, c, back(c, d), back(e, d));
  fillRectWith(x, y - h, w, h, front);
}

function drawBale(space, x, y, w = 40) {
  drawBox(space, x, y, w, 22, 0.09, '#a98940', '#d2b363', '#765d2a');
  fillRectWith(x, y - 22, w, 4, '#c2a254');
  for (const f of [0.25, 0.72]) fillRectWith(x + w * f, y - 22, 3, 22, '#6f5527');
}

function drawHay(x, y, r) {
  fillOval(x, y, r, r * 0.42, '#b39447', Math.PI);
  for (let i = -3; i <= 3; i++)
    strokeLine(
      '#c9ab5c',
      1.2,
      [x + i * r * 0.22, y - 2],
      [x + i * r * 0.38, y - 1 + (i % 2) * 3],
    );
}

function drawLadder(x, y, tall) {
  for (const s of [0, 20]) strokeLine('#7a5635', 3.5, [x + s, y], [x + s + 7, y - tall]);
  for (let h = 12; h < tall; h += 15) {
    const lean = (7 * h) / tall;
    strokeLine('#7a5635', 3, [x + lean, y - h], [x + 20 + lean, y - h]);
  }
}

function drawBarrel(x, y) {
  const body = (color, half) =>
    fillPoly(
      color,
      [x - half + 3, y],
      [x - half, y - 16],
      [x - half + 3, y - 32],
      [x + half - 3, y - 32],
      [x + half, y - 16],
      [x + half - 3, y],
    );
  fillOval(x + 4, y, 19, 5, '#00000040');
  body('#5a3d23', 15);
  fillPoly(
    '#7a5632',
    [x - 7, y],
    [x - 9, y - 16],
    [x - 7, y - 32],
    [x + 3, y - 32],
    [x + 5, y - 16],
    [x + 3, y],
  );
  for (const h of [6, 26]) fillRectWith(x - 13, y - h, 26, 3, '#2a211b');
  fillOval(x, y - 32, 12, 4, '#8a663f');
}

function drawSack(x, y) {
  fillPoly(
    '#8d7657',
    [x - 13, y],
    [x - 10, y - 18],
    [x - 4, y - 24],
    [x + 4, y - 24],
    [x + 10, y - 18],
    [x + 13, y],
  );
  fillRectWith(x - 5, y - 27, 10, 4, '#5e4b35');
}

/* a loft standing out from the back wall, from x0 to x1: posts, a deep floor and a railing */
function drawLoft(space, x0, x1, y) {
  const { vy, back } = space,
    d = 0.16;
  fillPoly(
    '#00000040',
    back([x0, y + 11], d),
    back([x1, y + 11], d),
    back([x1, y + 70], d),
    back([x0, y + 70], d),
  );
  for (let x = x0 + 4; x < x1; x += Math.max(60, (x1 - x0 - 10) / 2)) {
    strokeLine('#4a3220', 5, back([x + 3, y + 40], d), back([x + 3, y + 8], d));
    drawBox(space, x, y + 82, 8, 72, 0.04, '#5d4129', '#5d4129', '#3f2c1b');
    strokeLine('#5d4129', 4, [x + 5, y + 36], [x + 28, y + 11]);
  }
  const rail = (dd, color) => {
    for (let x = x0 + 6; x < x1; x += 46)
      strokeLine(color, 4, back([x, y], dd), back([x, y - 26], dd));
    strokeLine(color, 5, back([x0, y - 26], dd), back([x1, y - 26], dd));
  };
  rail(d, '#4e3622');
  drawBox(space, x0, y + 12, x1 - x0, 12, d, '#7a5635', '#a07848', '#543a24', '#2c1f14');
  if (y > vy)
    for (let x = x0 + 24; x < x1; x += 24) strokeLine('#7d5b38', 1, [x, y], back([x, y], d));
  fillRectWith(x0, y, x1 - x0, 3, '#b08652');
  rail(0, '#7a5635');
}

/* one round of floors with what lies on them; Y turns a height into a place on the screen */
function drawLofts(space, Y) {
  const mid = space.side,
    far = space.w - space.side,
    span = far - mid;
  drawLadder(mid + span * 0.08, Y(0), 120);
  drawLoft(space, mid, mid + span * 0.62, Y(120));
  drawBale(space, mid + 14, Y(120));
  drawBale(space, mid + 56, Y(120));
  drawBale(space, mid + 34, Y(142));
  drawLoft(space, mid + span * 0.4, far, Y(300));
  drawLadder(far - 62, Y(120), 180);
  drawBale(space, far - 52, Y(300));
  drawBarrel(far - 72, Y(300));
  drawHay(mid + span * 0.55, Y(300), 24);
  drawLoft(space, mid, mid + span * 0.55, Y(500));
  drawBale(space, mid + 10, Y(500));
  drawBale(space, mid + 52, Y(500));
  drawSack(mid + 112, Y(500));
  drawLadder(mid + span * 0.18, Y(300), 200);
  drawLoft(space, mid, far, Y(720));
  drawBale(space, far - 100, Y(720));
  drawBale(space, far - 58, Y(720));
  drawBale(space, far - 78, Y(742));
  drawHay(mid + 44, Y(720), 30);
  drawLadder(mid + span * 0.6, Y(720), 130);
}

/* what is outside: the very sky and hills of the plain game, seen from this height */
function drawOutdoors(t, down, pane) {
  ctx.save();
  ctx.beginPath();
  for (const p of pane) ctx.lineTo(...p);
  ctx.closePath();
  ctx.clip();
  drawSky(t);
  const day = daylight();
  ctx.globalAlpha = day;
  const blue = ctx.createLinearGradient(0, 0, 0, groundY);
  blue.addColorStop(0, '#6fb2e8');
  blue.addColorStop(1, '#cfe9fa');
  fillRectWith(0, 0, viewWidth, viewHeight, blue);
  ctx.globalAlpha = 1;
  ctx.drawImage(backdrop, 0, down, viewWidth, viewHeight);
  /* the hills and trees catch the light too */
  ctx.globalAlpha = 0.25 * day;
  fillRectWith(0, viewHeight * 0.55 + down, viewWidth, viewHeight, '#fff');
  ctx.globalAlpha = 1;
  drawPaneCloud(pane);
  ctx.restore();
}

/* a window in a side wall; at(u, h) is the point of that wall so far back and so high */
function drawBarnWindow(t, down, at, h, dir) {
  const q = (u, up) => at(u, h + up),
    pane = [q(0.27, 2), q(0.68, 2), q(0.68, 58), q(0.27, 58)];
  fillPoly('#2a1c12', q(0.2, -4), q(0.75, -4), q(0.75, 66), q(0.2, 66));
  drawOutdoors(t, down, pane);
  if (!barnState?.open) {
    fillPoly('#9fbccb26', ...pane);
    strokeLine('#2a1c12', 3, q(0.27, 30), q(0.68, 30));
    strokeLine('#2a1c12', 3, q(0.47, 2), q(0.47, 58));
    return;
  }
  /* the two casements swung into the barn */
  for (const u of [0.27, 0.68]) {
    const [ax, ay] = q(u, 2),
      [bx, by] = q(u, 58),
      swing = dir * 13,
      leaf = [
        [ax, ay],
        [bx, by],
        [bx + swing, by - 4],
        [ax + swing, ay + 4],
      ];
    fillPoly('#9fbccb55', ...leaf);
    strokeLine('#6a492e', 2.5, ...leaf, leaf[0]);
    strokeLine('#6a492e', 2, q(u, 30), [q(u, 30)[0] + swing, q(u, 30)[1]]);
  }
}

/* side walls of logs running back into the barn, with their windows */
function drawBarnWalls(t, down, { w, side, vx, vy, depth }, floor, first, last) {
  const Y = (h) => floor - h;
  for (const s of [0, 1]) {
    const edge = s ? w : 0,
      x = (u) => lerp(edge, vx, u * depth),
      /* u is how far back, y its height at the front */
      at = (u, y) => [x(u), y + (vy - y) * u * depth];
    fillPoly(s ? '#4a3220' : '#543a25', [edge, 0], [x(1), 0], [x(1), floor], [edge, floor + 60]);
    ctx.save();
    ctx.beginPath();
    ctx.rect(s ? x(1) : 0, 0, side, viewHeight);
    ctx.clip();
    const from = Math.max(-72, Math.floor((floor - viewHeight * 1.6) / 30) * 30);
    for (let h = from; h < floor + viewHeight; h += 30) {
      const a = Y(h + 30),
        b = Y(h);
      fillPoly(s ? '#553a25' : '#61432c', at(0, a + 2), at(1, a + 2), at(1, b), at(0, b));
      fillPoly(s ? '#6a492f' : '#785539', at(0, a + 2), at(1, a + 2), at(1, a + 10), at(0, a + 10));
      strokeLine('#24180f', 3, at(0, b), at(1, b));
    }
    ctx.restore();
    const dir = s ? -1 : 1,
      high = (u, h) => at(u, Y(h));
    for (let n = first; n <= last; n++)
      for (const base of BARN_WINDOWS[s]) {
        const h = base + n * BARN_SECTION;
        drawBarnWindow(t, down, high, h, dir);
        /* the light they let in, stronger by day */
        const p = high(0.5, h + 40),
          beam = [
            high(0.5, h + 58),
            high(0.5, h + 2),
            [p[0] + dir * w * 0.4, Y(h - 120)],
            [p[0] + dir * w * 0.55, Y(h - 70)],
          ];
        fillPoly('#ffe3a818', ...beam);
        const day = daylight();
        if (!day) continue;
        ctx.globalAlpha = day;
        fillPoly('#fff3c430', ...beam);
        ctx.globalAlpha = 1;
      }
    fillRectWith(x(1) - 4, 0, 8, floor, '#6a492e');
    fillRectWith(s ? x(1) + 2 : x(1) - 4, 0, 3, floor, '#3a281a');
  }
}

/* a big beam across the front, with iron brackets, rope wound around and some hay */
function drawBeam(space, y, rope) {
  const { w, side, vy, back } = space;
  fillRectWith(0, y + 18, w, 16, '#0000002c');
  drawBox(space, -30, y + 18, w + 60, 18, 0.05, '#6d4a2d', '#a17a4a', '#4d3420');
  if (y + 18 < vy)
    fillPoly('#3f2a19', [0, y + 18], [w, y + 18], back([w, y + 18], 0.05), back([0, y + 18], 0.05));
  fillRectWith(0, y, w, 4, '#8d6740');
  for (const x of [side * 0.55, w - side * 0.55]) {
    fillRectWith(x - 5, y - 2, 10, 22, '#2f3032');
    fillDot(x, y + 4, 1.6, '#8a8d90');
    fillDot(x, y + 14, 1.6, '#8a8d90');
  }
  strokeLine('#6d4a2d', 9, [side, y + 62], [side + 40, y + 16]);
  strokeLine('#6d4a2d', 9, [w - side, y + 62], [w - side - 40, y + 16]);
  const rx = w * rope;
  for (let i = 0; i < 4; i++)
    strokeLine('#b49766', 2.5, [rx + i * 4, y - 2], [rx + i * 4 + 2, y + 20]);
  strokeLine('#b49766', 2.5, [rx + 7, y + 20], [rx + 7, y + 92]);
  drawHay(w * (1 - rope), y, 26);
}

/* a lantern hung under a beam at y; now and then they all swing and their flames flicker */
function drawLantern(x, y, lit) {
  const v = visitOf('lamps'),
    swing = v ? Math.sin(v.at * 2.4) * 0.3 * v.show : 0,
    flicker = v ? (0.5 + 0.5 * Math.sin(v.at * 23) * Math.sin(v.at * 9.7)) * v.show : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(swing);
  ctx.translate(-x, -y);
  if (lit) {
    const g = ctx.createRadialGradient(x, y + 34, 0, x, y + 34, 62 * (1 - 0.35 * flicker));
    g.addColorStop(0, '#ffc86666');
    g.addColorStop(1, '#ffc86600');
    ctx.fillStyle = g;
    ctx.fillRect(x - 70, y - 36, 140, 140);
  }
  strokeLine('#2f2016', 2, [x, y], [x, y + 22]);
  fillRectWith(x - 9, y + 21, 18, 4, '#2f3032');
  fillRectWith(x - 7, y + 25, 14, 18, lit ? '#ffd27a' : '#5c5140');
  fillRectWith(x - 1, y + 25, 2, 18, '#2f3032');
  fillRectWith(x - 9, y + 43, 18, 4, '#2f3032');
  ctx.restore();
}

const barnSections = (floor) => [
  Math.max(0, Math.floor((floor - viewHeight) / BARN_SECTION) - 1),
  Math.max(0, Math.floor((floor + 200) / BARN_SECTION)),
];

/* where the lanterns hang on the screen, and whether each is burning: they go out one after
   another from the top down, and come back from the bottom up */
function barnLamps(floor) {
  const [first, last] = barnSections(floor),
    dark = barnState?.dark ?? null,
    lamps = [];
  for (let n = first; n <= last; n++)
    for (const [u, h] of BARN_LAMPS) {
      const y = floor - h - n * BARN_SECTION + 18,
        low = clamp(y / viewHeight, 0, 1),
        lit =
          dark === null ||
          dark < 0.2 + 1.2 * low ||
          dark > barnState.lasts - 1.4 + 1.2 * (1 - low);
      lamps.push({ x: viewWidth * u, y, lit });
    }
  return lamps;
}

/* the ground floor: boards running back, strewn with straw */
function drawBarnFloor(space, floor) {
  const { w, side, vx } = space,
    foot = floor - 16,
    far = w - side;
  fillPoly(
    '#6a5034',
    [0, floor + 60],
    [side, foot],
    [far, foot],
    [w, floor + 60],
    [w, viewHeight],
    [0, viewHeight],
  );
  for (let i = -8; i <= 8; i++) {
    const x = vx + i * 44;
    strokeLine('#4c3824', 2, [x, foot], [vx + (x - vx) * 2.4, viewHeight + 40]);
  }
  fillRectWith(side, foot - 3, w - side * 2, 5, '#33231650');
  for (let i = 0; i < 190; i++) {
    const x = scatter(i, 97) * w,
      y = floor + 14 + scatter(i, 98) * (viewHeight - floor - 16);
    strokeLine(
      i % 2 ? '#a5894a' : '#8a703e',
      1.5,
      [x, y],
      [x + 8, y + (scatter(i, 99) - 0.5) * 5],
    );
  }
  drawSack(far - 20, floor);
  drawBarrel(far - 46, floor);
  drawBarrel(far - 76, floor);
  drawBale(space, 4, floor, 54);
  drawBale(space, w - 58, floor + 70, 56);
  drawBale(space, 8, floor + 130, 60);
  drawHay(w * 0.72, floor + 110, 44);
  drawHay(w * 0.3, floor + 60, 34);
}

/* the whole barn, with its floor moved down by this much */
function drawBarn(t, down) {
  if (reducedMotion) t = 0;
  const space = barnSpace(),
    { w, side } = space,
    floor = barnFloor(down),
    [first, last] = barnSections(floor);
  ctx.save();
  ctx.lineCap = 'round';
  /* back wall of upright boards */
  fillRectWith(0, 0, w, viewHeight, '#3a2a20');
  for (let x = side, i = 0; x < w - side; x += 24, i++)
    fillRectWith(x, 0, Math.min(22, w - side - x), floor, ['#3d2c1e', '#37281b', '#42301f'][i % 3]);
  for (let n = first; n <= last; n++) drawLofts(space, (h) => floor - h - n * BARN_SECTION);
  drawBarnWalls(t, down, space, floor, first, last);
  for (let n = first; n <= last; n++)
    for (const [h, rope] of BARN_BEAMS) drawBeam(space, floor - h - n * BARN_SECTION, rope);
  for (const l of barnLamps(floor)) drawLantern(l.x, l.y, l.lit);
  drawBarnFloor(space, floor);
  for (let n = first; n <= last; n++) drawBarnDwellers(t, (h) => floor - h - n * BARN_SECTION);
  drawRoosterGuest();
  drawBarnMotes(t);
  ctx.restore();
}

/* lights out, drawn over the whole scene: moonlight, the lanterns still burning,
   and chicks blinking in the corners */
function drawBarnNight(t) {
  const dark = barnState?.dark ?? null;
  if (dark === null) return;
  const k = smoothstep(Math.min(dark, barnState.lasts - dark) / 1.8),
    w = viewWidth,
    floor = barnFloor(cameraY),
    [first, last] = barnSections(floor);
  ctx.save();
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.lineCap = 'round';
  fillRectWith(0, 0, w, viewHeight, `rgba(8,12,34,${BARN_DARKNESS * k})`);
  ctx.globalAlpha = 0.18 * k;
  for (let n = first; n <= last; n++) {
    const y = (h) => floor - h - n * BARN_SECTION;
    for (const s of [0, 1])
      fillPoly(
        '#bcd6ff',
        [s ? w : 0, y(390)],
        [s ? w : 0, y(330)],
        [w / 2 + (s ? -40 : 40), y(-52)],
        [w / 2 + (s ? 50 : -50), y(-52)],
      );
  }
  ctx.globalAlpha = k;
  for (const l of barnLamps(floor)) if (l.lit) drawLantern(l.x, l.y, true);
  for (let n = first; n <= last; n++) drawBarnEyes((h) => floor - h - n * BARN_SECTION);
  drawSwarm(t);
  ctx.globalAlpha = 1;
  if (dark > 2 && dark < barnState.lasts - 2) {
    const shut = Math.sin(t * 5) > 0.75;
    for (const [x, y] of [
      [w * 0.2, floor - 2],
      [w * 0.82, floor - 8],
    ])
      for (const s of [-1, 1])
        if (shut) strokeLine('#8f93a8', 1.3, [x + s * 6 - 3, y], [x + s * 6 + 3, y]);
        else fillDot(x + s * 6, y, 2, '#8f93a8');
  }
  ctx.restore();
}
