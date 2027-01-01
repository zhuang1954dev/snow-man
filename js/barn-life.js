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
  };

const newVisits = () =>
  Object.fromEntries(
    Object.keys(VISIT_SECONDS).map((name) => [
      name,
      { wait: randomBetween(...VISIT_WAIT), at: 0, lasts: 0 /* 0 while away */ },
    ]),
  );

function updateVisits(visits, dt) {
  for (const [name, v] of Object.entries(visits)) {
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
  drawOwl(owlX(), Y(300));
  if (cat) drawCat(catX(cat.u), Y(215), t);
  for (let i = 0; mice && i < 3; i++) {
    const v = mice.u * 1.6 - i * 0.16;
    if (v >= 0 && v <= 1)
      drawMouse(w + 30 - v * (w + 60), Y(410) - 7 - Math.abs(Math.sin(v * 40)) * 3);
  }
  for (let i = 0; swallows && i < 3; i++) {
    const v = swallows.u * 1.4 - i * 0.14;
    drawSwallow(
      -30 + v * (w + 60),
      Y(360 - i * 30) + Math.sin(v * 12) * 12,
      Math.sin(t * 16 + i * 2) * 11,
    );
  }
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
}

/* in the dark the eyes of the cat and the owl shine, without any glow around them */
function drawBarnEyes(Y) {
  const cat = visitOf('cat');
  drawOwlEyes(owlX(), Y(300), '#ffe14d');
  if (cat) drawCatEyes(catX(cat.u), Y(215), '#d8ff6a');
}
