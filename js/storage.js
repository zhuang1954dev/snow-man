/* 場景存檔：雪人、積雪與按鈕狀態 */
const SAVE_KEY = 'snow-man',
  SAVE_VERSION = 5;

/* positions are stored relative to the view and the ground, so they fit any screen size */
const captureScene = () => ({
  v: SAVE_VERSION,
  frost,
  unbreakable,
  hammering,
  /* reduced motion forces the snow off, which is not the player's choice */
  snowing: reducedMotion ? undefined : snowing,
  h: [...snowHeights].map((v) => Math.round(v * 10) / 10),
  balls: balls.map((b) => ({
    x: b.x / viewWidth,
    u: groundAt(b.x) - b.y,
    r: b.r,
    s: b.s,
    rot: b.rot,
    off: Math.round(b.off * 10) / 10,
    b: balls.indexOf(b.below),
  })),
});

const isValidScene = (d) => d?.v === SAVE_VERSION && Array.isArray(d.balls) && d.h?.length > 0;

function restoreScene(d) {
  frost = d.frost;
  unbreakable = !!d.unbreakable;
  hammering = !!d.hammering;
  if (!reducedMotion) {
    snowing = d.snowing ?? true;
    for (const f of flakes) f.off = !snowing;
  }
  balls = d.balls.map((b) => {
    const x = clamp(b.x * viewWidth, b.r, viewWidth - b.r);
    return Object.assign(createBall(x, groundAt(x) - b.u, b.r), {
      s: b.s,
      rot: b.rot,
      age: 9,
      off: b.off || 0,
    });
  });
  d.balls.forEach((b, i) => {
    if (b.b >= 0) balls[i].below = balls[b.b];
  });
  for (let i = 0; i < snowHeights.length; i++)
    snowHeights[i] = d.h[Math.min(d.h.length - 1, Math.floor((i / snowHeights.length) * d.h.length))];
}

/* storage can be blocked or full; the game then simply runs without saving */
const loadScene = () => {
  try {
    return JSON.parse(localStorage.getItem(SAVE_KEY));
  } catch {
    return null;
  }
};

const saveScene = () => {
  if (!viewWidth) return;
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(captureScene()));
  } catch {}
};

function startAutosave() {
  setInterval(() => {
    if (!document.hidden) saveScene();
  }, 3000);
  addEventListener('visibilitychange', () => {
    if (document.hidden) saveScene();
  });
  addEventListener('pagehide', saveScene);
}
