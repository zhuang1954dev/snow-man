/* 積雪高度圖與版面尺寸 */
const columnAt = (x) => Math.round((x - worldLeft) / COLUMN_WIDTH);

const edgeDistance = (i) => Math.min(i, snowHeights.length - 1 - i) * COLUMN_WIDTH;

const groundAt = (x) => groundY + 5 * Math.sin(x * 0.0085 + 0.6) + 2.6 * Math.sin(x * 0.021 + 2);

const maxDepthAt = () => MAX_DEPTH;

const sampleHeight = (x) => {
  const u = (x - worldLeft) / COLUMN_WIDTH,
    i = Math.floor(u);
  return i < 0 || i >= snowHeights.length - 1
    ? 0
    : snowHeights[i] + (snowHeights[i + 1] - snowHeights[i]) * (u - i);
};

const heightAt = (x, r = 0) => {
  if (r < COLUMN_WIDTH) return sampleHeight(x);
  let a = 0;
  for (let k = -4; k <= 4; k++) a += sampleHeight(x + (r * k) / 4);
  return a / 9;
};

const addSnow = (i, v) => {
  if (i >= 0 && i < snowHeights.length)
    snowHeights[i] = Math.min(Math.max(snowHeights[i], maxDepthAt(i)), snowHeights[i] + v);
};

const isOverGround = (x) => x > worldLeft + 1 && x < worldRight - 1;

const targetDepth = (i) =>
  Math.min(
    maxDepthAt(i),
    19 + 2.4 * Math.sin(i * COLUMN_WIDTH * 0.013 + 1) + 1.2 * Math.sin(i * COLUMN_WIDTH * 0.041),
  );

function coverGround(k = 1) {
  for (let i = 0; i < snowHeights.length; i++)
    snowHeights[i] = Math.max(snowHeights[i], targetDepth(i) * k);
}
/* about 45 seconds from a dusting to full depth, easing off at the end; hollows refill the same way */

function accumulateSnow(dt, t) {
  if (!snowing && !reducedMotion) return;
  frost = Math.min(1, frost + dt / 60);
  const under = balls.filter((b) => !b.below && held?.b !== b && !b.fly);
  for (let i = 0; i < snowHeights.length; i++) {
    const gap = targetDepth(i) - snowHeights[i];
    if (gap <= 0.02) continue;
    const x = worldLeft + i * COLUMN_WIDTH;
    if (under.some((b) => Math.abs(b.x - x) < b.r * 0.6)) continue;
    snowHeights[i] = Math.min(
      targetDepth(i),
      snowHeights[i] +
        dt * 0.42 * Math.min(1, gap / 2.5) * (1 + 0.35 * Math.sin(x * 0.045 + t * 0.13)),
    );
  }
}

function resizeWorld() {
  for (const b of balls) if (b.tilt) breakTilt(stackFrom(b));
  const old = snowHeights,
    spots = balls.map((b) => ({ x: b.x / viewWidth, u: groundAt(b.x) - b.y }));
  viewWidth = innerWidth;
  viewHeight = innerHeight;
  pixelRatio = Math.min(2.5, devicePixelRatio || 1);
  canvas.width = viewWidth * pixelRatio;
  canvas.height = viewHeight * pixelRatio;
  worldLeft = -80;
  worldRight = viewWidth + 80;
  groundY = viewHeight - clamp(viewHeight * 0.2, 92, 180);
  backdrop = null;
  const n = Math.floor((worldRight - worldLeft) / COLUMN_WIDTH) + 1;
  if (n !== old.length) {
    snowHeights = new Float32Array(n);
    if (old.length)
      for (let i = 0; i < n; i++)
        snowHeights[i] = Math.min(
          maxDepthAt(i),
          old[Math.min(old.length - 1, Math.round((i / n) * old.length))],
        );
  }
  if (old.length)
    balls.forEach((b, i) => {
      b.x = clamp(spots[i].x * viewWidth, b.r, viewWidth - b.r);
      b.y = groundAt(b.x) - spots[i].u;
    });
  const want = reducedMotion ? 0 : Math.round(clamp((viewWidth * viewHeight) / 7000, 36, 130));
  while (flakes.length < want) flakes.push(createFlake(randomBetween(0, viewHeight)));
  flakes.length = want;
}

const createFlake = (y) => ({
  x: randomBetween(0, viewWidth),
  y,
  r: randomBetween(0.7, 1.35),
  a: randomBetween(0.3, 0.75),
  p: randomBetween(0, 9),
  v: randomBetween(17, 36),
  w: randomBetween(-1.5, 1.5),
  off: !snowing,
});
