/* 初始化與主迴圈 */
function frame(ms) {
  let dt = clamp((ms - last) / 1000, 0.001, 0.05);
  last = ms;
  const n = Math.ceil(dt * 120 - 0.05);
  for (let i = 0; i < n; i++) update(dt / n, ms / 1000);
  render(ms / 1000);
  requestAnimationFrame(frame);
}

const createInitialScene = () => {
  balls = [];
  held = null;
  falls = [];
  lumps = [];
  frost = reducedMotion ? 1 : 0.12;
  snowHeights.fill(0);
  coverGround(reducedMotion ? 1 : 0.2);
  const x = clamp(viewWidth * 0.22, 64, 360);
  let p = null;
  for (const r of [18, 16, 14.5]) {
    const b = createBall(x, groundAt(x) - r - (reducedMotion ? 14 : 3), r);
    b.rot = 0;
    b.age = 9;
    b.off = 0;
    b.below = p;
    if (p) b.y = p.y - (p.r + r) * 0.83;
    balls.push(b);
    p = b;
  }
  for (let i = 0; i < snowHeights.length; i++) {
    const u = (worldLeft + i * COLUMN_WIDTH - x) / 34;
    addSnow(i, 5 * Math.exp(-u * u));
  }
};

addEventListener('resize', resizeWorld);

function start(d) {
  resizeWorld();
  look = {
    x: viewWidth * 0.8,
    y: groundY - 60,
  };
  if (d?.v === 4) {
    frost = d.frost;
    balls = d.balls.map((b) =>
      Object.assign(createBall(worldLeft + b.x * (worldRight - worldLeft), groundY - b.u, b.r), {
        s: b.s,
        rot: b.rot,
        age: 9,
        off: 0,
      }),
    );
    d.balls.forEach((b, i) => {
      if (b.b >= 0) balls[i].below = balls[b.b];
    });
    for (let i = 0; i < snowHeights.length; i++)
      snowHeights[i] =
        d.h[Math.min(d.h.length - 1, Math.floor((i / snowHeights.length) * d.h.length))];
  } else createInitialScene();
  if (reducedMotion) byId('snow').hidden = true;
  requestAnimationFrame((t) => {
    last = t;
    frame(t);
  });
}

const previewHost = window.claude?.hot;

previewHost?.snapshot?.(() => ({
  v: 4,
  frost,
  h: [...snowHeights].map((v) => Math.round(v * 10) / 10),
  balls: balls.map((b) => ({
    x: (b.x - worldLeft) / (worldRight - worldLeft),
    u: groundY - b.y,
    r: b.r,
    s: b.s,
    rot: b.rot,
    b: balls.indexOf(b.below),
  })),
}));

if (previewHost?.ready) previewHost.ready(start);
else start(previewHost?.data);
