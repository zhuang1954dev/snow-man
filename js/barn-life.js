/* 穀倉裡會動的東西：偶爾經過的貓、老鼠、燕子，以及各自計時的六項定時動畫。
   每一項隔 VISIT_WAIT 秒來一次；位置跟著閣樓樓層重複 */
const VISIT_WAIT = [20, 40],
  /* how long each one lasts */
  VISIT_SECONDS = {
    cat: [9, 9],
    mice: [4, 4],
    swallows: [6, 6],
    owl: [4, 6],
    pulley: [4, 6],
    lamps: [4, 6],
    clouds: [4, 6],
    dust: [4, 6],
    straw: [4, 6],
    fireflies: [6, 6],
  },
  /* swallows only come by day and fireflies only by night */
  DAY_ONLY = { swallows: true, fireflies: false },
  /* whoever comes at the change of day stays this long */
  GUEST_STAY = [8, 15],
  ROOSTER_WALK = 3,
  OWL_FLIGHT = 2;

/* the owl when night falls and the rooster when day breaks; either side */
const newGuest = () => ({
  at: 0,
  stay: randomBetween(...GUEST_STAY),
  dir: Math.random() < 0.5 ? -1 : 1,
});

const newVisits = () =>
  Object.fromEntries(
    Object.keys(VISIT_SECONDS).map((name) => [
      name,
      { wait: randomBetween(...VISIT_WAIT), at: 0, lasts: 0 /* 0 while away */ },
    ]),
  );

function updateVisits(visits, dt, day) {
  for (const [name, v] of Object.entries(visits)) {
    /* the wait of a day or night animal only runs during its own hours */
    if (!v.lasts && name in DAY_ONLY && DAY_ONLY[name] !== day) continue;
    if (v.lasts) {
      v.at += dt;
      if (v.at < v.lasts) continue;
      v.lasts = 0;
      v.wait = randomBetween(...VISIT_WAIT);
    } else if ((v.wait -= dt) <= 0) {
      v.at = 0;
      v.lasts = randomBetween(...VISIT_SECONDS[name]);
    }
  }
}

/* the visit under way, how far through it is and how strongly it shows; null while away.
   Nothing comes by in the wardrobe, where the game stands still */
function visitOf(name) {
  const v = !dressing && barnState?.visits[name];
  if (!v?.lasts) return null;
  const u = v.at / v.lasts;
  return { u, at: v.at, show: smoothstep(u * 5) * smoothstep((1 - u) * 5) };
}

const catX = (u) => -50 + u * (viewWidth + 100);

function drawCat(x, y, t) {
  const coat = '#e89c50',
    limb = '#d98d45',
    s = Math.sin(t * 9);
  [-16, -8, 8, 16].forEach((d, i) =>
    strokeLine(limb, 4, [x + d, y - 10], [x + d + (i % 2 ? s : -s) * 4, y - 1]),
  );
  strokeLine(limb, 5, [x - 18, y - 16], [x - 28, y - 24], [x - 24 + s * 3, y - 38]);
  fillOval(x, y - 16, 21, 11, coat);
  fillOval(x + 19, y - 28, 11, 10, coat);
  for (const d of [-7, 7])
    fillPoly(coat, [x + 19 + d, y - 30], [x + 19 + d, y - 45], [x + 19 + d / 4, y - 36]);
  drawCatEyes(x, y, '#2a1c12');
}

function drawCatEyes(x, y, color) {
  for (const d of [-4, 4]) fillOval(x + 20 + d, y - 29, 1.6, 2, color);
}

function drawMouse(x, y) {
  strokeLine('#c99a9a', 2, [x + 10, y + 2], [x + 20, y - 2], [x + 25, y + 3]);
  fillOval(x, y, 12, 7, '#9b928b');
  fillOval(x - 11, y - 1, 6, 5, '#9b928b');
  fillOval(x - 7, y - 7, 4, 4, '#c99a9a');
  fillDot(x - 14, y - 2, 1.3, '#1d140d');
}

function drawSwallow(x, y, flap) {
  fillPoly('#1c2233', [x - 16, y], [x - 25, y - 5], [x - 20, y], [x - 25, y + 5]);
  fillOval(x, y, 13, 5, '#39446a');
  fillOval(x + 3, y + 2, 9, 3, '#e8dcc8');
  fillOval(x + 11, y - 1, 5, 4.5, '#39446a');
  fillOval(x + 13, y + 1, 2, 2, '#c4563a');
  fillPoly('#2c3556', [x - 5, y - 1], [x - 10, y - 8 - flap], [x + 7, y - 2]);
}

/* how the owl holds its head just now: turned how far, eyes shut or open */
function owlPose() {
  const v = visitOf('owl'),
    u = v?.u ?? 0;
  return {
    turn: Math.sin(u * TAU) * 8,
    shut: (u > 0.3 && u < 0.36) || (u > 0.8 && u < 0.86),
  };
}

const owlX = () => viewWidth * 0.54;

function drawOwl(x, y) {
  const { turn, shut } = owlPose(),
    head = x + turn * 0.4;
  fillOval(x, y - 24, 20, 25, '#8a6a4a');
  fillOval(x, y - 18, 13, 17, '#b59a74');
  for (const s of [-1, 1]) fillOval(x + s * 17, y - 22, 6, 17, '#6f5238', 0, s * -0.2);
  fillOval(head, y - 50, 20, 17, '#8a6a4a');
  for (const s of [-1, 1]) {
    fillPoly('#8a6a4a', [head + s * 18, y - 55], [head + s * 17, y - 74], [head + s * 5, y - 63]);
    fillDot(x + turn + s * 8, y - 51, 8, '#e8dcc0');
    if (shut)
      strokeLine('#2a1c12', 2, [x + turn + s * 8 - 5, y - 51], [x + turn + s * 8 + 5, y - 51]);
  }
  if (!shut) drawOwlEyes(x, y, '#e9a93a');
  fillPoly('#d9923a', [x + turn - 3, y - 45], [x + turn + 3, y - 45], [x + turn, y - 38]);
}

/* where the owl is now, for a perch at height y: flying in, sitting, flying off or away.
   With reduced motion it is always night and the owl simply sits */
function owlPlace(y) {
  if (dressing) return null;
  const perch = { x: owlX(), y, flying: false },
    g = barnState?.guest;
  if (!barnState) return perch;
  if (barnState.day || !g) return null;
  const into = g.at / OWL_FLIGHT,
    out = (g.at - OWL_FLIGHT - g.stay) / OWL_FLIGHT;
  if (into >= 1 && out <= 0) return perch;
  if (out >= 1) return null;
  /* k runs from 0 beyond the side of the screen to 1 on the perch */
  const k = smoothstep(into < 1 ? into : 1 - out),
    from = g.dir < 0 ? viewWidth + 60 : -60;
  return { x: lerp(from, perch.x, k), y: y - (1 - k) * 110, flying: true };
}

function drawOwlWings(x, y, at) {
  const lift = Math.sin(at * 14) * 18;
  for (const s of [-1, 1])
    fillPoly(
      '#6f5238',
      [x + s * 10, y - 34],
      [x + s * 48, y - 40 - lift],
      [x + s * 38, y - 26 - lift * 0.5],
      [x + s * 12, y - 14],
    );
}

/* the rooster walks in along a beam, crows, and walks back the way it came */
function drawRoosterGuest() {
  const g = !dressing && barnState?.day && barnState.guest;
  if (!g) return;
  const here = g.at - ROOSTER_WALK,
    leaving = here - g.stay;
  if (leaving >= ROOSTER_WALK) return;
  const k = leaving > 0 ? 1 - leaving / ROOSTER_WALK : clamp(g.at / ROOSTER_WALK, 0, 1),
    walking = here < 0 || leaving > 0;
  ctx.save();
  if (g.dir < 0) {
    ctx.translate(viewWidth, 0);
    ctx.scale(-1, 1);
  }
  ctx.translate(-70 + k * (viewWidth * 0.3 + 70), beamFor(g, 0.45) - 31);
  if (leaving > 0) ctx.scale(-1, 1);
  drawRooster(walking ? Math.sin(g.at * 7) : 0, here > 0.3 && here < 3.3);
  ctx.restore();
}

/* around the middle of its body, facing right, its feet 31 below */
function drawRooster(step, crow) {
  ctx.lineCap = ctx.lineJoin = 'round';
  /* the legs are drawn down to the beam */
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

/* one small swarm flying across together, each winking on its own */
function drawSwarm(t) {
  const v = visitOf('fireflies');
  if (!v) return;
  const x = -50 + v.u * (viewWidth + 100),
    y = viewHeight * 0.3 - Math.sin(v.u * TAU) * 40;
  ctx.save();
  ctx.globalAlpha = v.show * (1 - daylight());
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4 + t * 2.2;
    fillDot(
      x + Math.cos(a) * (8 + (i % 3) * 11),
      y + Math.sin(a * 1.3) * (7 + (i % 4) * 6),
      2.4,
      Math.sin(t * 5 + i * 1.9) > -0.5 ? '#f1ff8a' : '#6d7440',
    );
  }
  ctx.restore();
}

function drawOwlEyes(x, y, color) {
  const { turn, shut } = owlPose();
  if (shut) return;
  for (const s of [-1, 1]) {
    fillDot(x + turn + s * 8, y - 51, 4.5, color);
    fillDot(x + turn + s * 8, y - 51, 2.2, '#1d140d');
  }
}

/* a bale on a pulley: it hangs low, and a visit hauls it up and lets it down again */
function drawPulley(x, wheel, top) {
  const v = visitOf('pulley'),
    y = top + (v ? Math.cos(v.u * TAU) + 1 : 2) * 32,
    sway = v ? Math.sin(v.at * 2) * 3 * v.show : 0;
  fillDot(x, wheel, 10, '#2f3032');
  fillDot(x, wheel, 3, '#8a8d90');
  strokeLine('#b49766', 2.5, [x - 10, wheel], [x - 10 + sway, y]);
  strokeLine('#b49766', 2, [x - 34 + sway, y + 18], [x - 10 + sway, y], [x + 14 + sway, y + 18]);
  fillRectWith(x - 40 + sway, y + 18, 60, 30, '#a98940');
  fillRectWith(x - 40 + sway, y + 18, 60, 6, '#c2a254');
  for (const d of [14, 42]) fillRectWith(x - 40 + sway + d, y + 18, 4, 30, '#6f5527');
}

/* a cloud drifting past a window, between these edges */
function drawPaneCloud(pane) {
  const v = visitOf('clouds');
  if (!v) return;
  const xs = pane.map((p) => p[0]),
    ys = pane.map((p) => p[1]),
    left = Math.min(...xs),
    x = lerp(left - 18, Math.max(...xs) + 18, v.u),
    y = lerp(Math.min(...ys), Math.max(...ys), 0.38);
  ctx.save();
  ctx.globalAlpha = 0.85 * v.show;
  fillOval(x, y + 2, 14, 6, '#eef2f8');
  fillOval(x - 5, y - 2, 7, 6, '#eef2f8');
  fillOval(x + 4, y - 3, 8, 7, '#eef2f8');
  ctx.restore();
}

/* what walks, sits and hangs on one round of floors; Y turns a height into a place */
function drawBarnDwellers(t, Y) {
  const w = viewWidth,
    cat = visitOf('cat'),
    mice = visitOf('mice'),
    swallows = visitOf('swallows');
  drawPulley(w * 0.34, Y(410) + 28, Y(360));
  const owl = owlPlace(Y(300));
  if (owl?.flying) drawOwlWings(owl.x, owl.y, barnState.guest.at);
  if (owl) drawOwl(owl.x, owl.y);
  if (cat) drawCat(catX(cat.u), Y(215), t);
  for (let i = 0; mice && i < 3; i++) {
    const v = mice.u * 1.6 - i * 0.16;
    if (v >= 0 && v <= 1)
      drawMouse(w + 30 - v * (w + 60), Y(410) - 7 - Math.abs(Math.sin(v * 40)) * 3);
  }
  ctx.save();
  ctx.globalAlpha = daylight();
  for (let i = 0; swallows && i < 3; i++) {
    const v = swallows.u * 1.4 - i * 0.14;
    drawSwallow(
      -30 + v * (w + 60),
      Y(360 - i * 30) + Math.sin(v * 12) * 12,
      Math.sin(t * 16 + i * 2) * 11,
    );
  }
  ctx.restore();
}

/* dust floating in the light, and bits of straw drifting down */
function drawBarnMotes(t) {
  const dust = visitOf('dust'),
    straw = visitOf('straw');
  ctx.save();
  if (dust) {
    ctx.globalAlpha = dust.show;
    for (let i = 0; i < 46; i++)
      fillDot(
        scatter(i, 111) * viewWidth + Math.sin(t * 0.6 + i) * 8,
        (scatter(i, 112) * viewHeight + t * (4 + (i % 5))) % viewHeight,
        1.3,
        '#ffe3a877',
      );
  }
  if (straw) {
    ctx.globalAlpha = straw.show;
    for (let i = 0; i < 9; i++) {
      const x = scatter(i, 113) * viewWidth + Math.sin(t * 0.9 + i * 2) * 22,
        y = (scatter(i, 114) * viewHeight + t * (14 + (i % 4) * 5)) % viewHeight,
        a = t * (0.6 + (i % 3) * 0.3) + i,
        dx = Math.cos(a) * 6,
        dy = Math.sin(a) * 6;
      strokeLine('#d2b363', 1.6, [x - dx, y - dy], [x + dx, y + dy]);
    }
  }
  ctx.restore();
  drawSwarm(t);
}

/* in the dark the eyes of the cat and the owl shine, without any glow around them */
function drawBarnEyes(Y) {
  const cat = visitOf('cat'),
    owl = owlPlace(Y(300));
  if (owl) drawOwlEyes(owl.x, owl.y, '#ffe14d');
  if (cat) drawCatEyes(catX(cat.u), Y(215), '#d8ff6a');
}
