/* 雪球：滾動、堆疊、碎裂 */
const createBall = (x, y, r) => ({
  x,
  y,
  r,
  vx: 0,
  vy: 0,
  rot: randomBetween(0, 6),
  roll: 0,
  below: null,
  /* sideways shift from the ball below; sway and its speed belong to the bottom ball */
  off: 0,
  sway: 0,
  swayV: 0,
  lastVx: 0,
  surprises: 0, /* how many surprises this snowman has already brought */
  guarded: false, /* part of a snowman that the shield has kept from falling */
  tilt: null, /* set on the lowest ball of a piece that is tipping over */
  from: null, /* the stack this ball is falling off */
  toss: null, /* a whole snowman in the air: its balls, how high it got, how long it has landed */
  fly: false,
  placed: false, /* set down by hand, so it may stay overlapping a snowman */
  sq: 0,
  st: 9,
  age: 0,
  fx: 0,
  fy: 0,
  s: [randomBetween(0, 6), randomBetween(0, 6), randomBetween(0, 6)],
});

const ballAbove = (b) => balls.find((a) => a.below === b),
  bottomBall = (b) => {
    while (b.below) b = b.below;
    return b;
  };

const stackFrom = (b) => {
    const o = [];
    for (; b; b = ballAbove(b)) o.push(b);
    return o;
  },
  wholeStack = (b) => stackFrom(bottomBall(b));
/* the ball presses into the snow and keeps what it cuts away, until it is full size */

const ripeness = (b) => smoothstep((b.r - MAX_RADIUS * 0.8) / (MAX_RADIUS * 0.2));

function rollOverSnow(b, moved, dir) {
  if (b.r < MAX_RADIUS) {
    let got = 0;
    const c = columnAt(b.x),
      k = Math.ceil(b.r / COLUMN_WIDTH),
      give = (1 - Math.exp(-moved * 0.36)) * (1 - 0.75 * ripeness(b));
    for (let i = Math.max(0, c - k); i <= Math.min(snowHeights.length - 1, c + k); i++) {
      const dx = worldLeft + i * COLUMN_WIDTH - b.x;
      if (Math.abs(dx) >= b.r) continue;
      const under = Math.max(
        1,
        groundAt(worldLeft + i * COLUMN_WIDTH) - (b.y + Math.sqrt(b.r * b.r - dx * dx)),
      );
      if (snowHeights[i] > under) {
        const t = (snowHeights[i] - under) * give;
        snowHeights[i] -= t;
        got += t * COLUMN_WIDTH;
      }
    }
    b.r = Math.min(MAX_RADIUS, Math.sqrt(b.r * b.r + (got * 0.5) / Math.PI));
  }
  /* once per turn a little snow is left behind the ball, never under it */
  const q = 2.4 * Math.pow(Math.max(0, Math.cos(b.roll)), 10);
  if (q > 0.2 && dir) {
    const c = columnAt(b.x - dir * b.r * 1.05);
    for (let k = -1; k <= 1; k++)
      if (snowHeights[c + k] < 1 + q)
        snowHeights[c + k] += (1 + q - snowHeights[c + k]) * Math.min(1, moved * 0.25);
  }
}

const restingY = (b) => {
  const q = heightAt(b.x, b.r * 0.5);
  return (
    groundAt(b.x) -
    (ballAbove(b) ? Math.max(1, q - 4) : Math.max(1, q - 6 * (1 - ripeness(b)))) -
    b.r +
    1
  );
};

const addClump = (x, y, vx, vy, r) =>
  lumps.push({
    x,
    y,
    vx,
    vy,
    r,
    p: randomBetween(0, 6),
    rot: randomBetween(0, 6),
    spin: randomBetween(-5, 5),
    hit: 0,
    sink: 0,
  });

function tryStack(a) {
  for (const b of balls) {
    if (b === a || ballAbove(b) || bottomBall(b) === bottomBall(a) || bottomBall(b).tilt)
      continue;
    const dx = a.x - b.x,
      d = Math.hypot(dx, a.y - b.y),
      n = wholeStack(b).length + stackFrom(a).length;
    if (d > (a.r + b.r) * 1.06 || Math.abs(dx) > b.r * 0.9 || a.y > b.y - b.r * 0.4) continue;
    if (!endless && (n > 3 || a.r > b.r * 1.35)) {
      /* one ball too many, or one too big, brings the original snowman down */
      if (!unbreakable && wholeStack(b).length > 1) {
        const lands = !ballAbove(a) && a.y <= b.y - b.r;
        collapseSnowman(b, dx, lands ? a : undefined);
        return true;
      }
      continue;
    }
    bottomBall(b).swayV += clamp(a.vx, -260, 260) * 0.08;
    a.below = b;
    a.vx = a.vy = a.sway = a.swayV = 0;
    a.fly = false;
    a.off = dx;
    const c = wholeStack(b);
    for (const q of c) {
      q.sq = 0.11;
      q.st = 0;
    }
    c[c.length - 1].age = 0;
    c[c.length - 1].fx = 0;
    c[c.length - 1].fy = 0;
    recordStack(c);
    const treat = celebrateHeight(c[0], n) + unlockLooks(c);
    announce(
      n === 2
        ? '雪人有臉了，再疊一顆會圍上圍巾。'
        : n === 3
          ? endless
            ? '雪人完成了，還可以繼續往上疊。'
            : '雪人完成了。'
          : `疊到第 ${n} 顆了。${treat}`,
    );
    return true;
  }
}

const addBurst = (x, y, n, v = 70) => {
  for (let i = 0; i < n; i++)
    specks.push({
      x,
      y,
      vx: randomBetween(-v, v),
      vy: randomBetween(-v * 1.3, 0),
      r: randomBetween(0.6, 1.4),
      t: randomBetween(0.35, 0.8),
      g: 380,
      a: 0.9,
    });
};

function shatterBall(b) {
  for (let i = 0; i < 7 + Math.max(0, b.r - 9); i++)
    addClump(
      b.x + randomBetween(-4, 4),
      b.y,
      randomBetween(-90, 90) + b.vx * 0.15,
      randomBetween(-130, -20),
      randomBetween(1.2, Math.max(2.8, b.r * 0.28)),
    );
  const c = columnAt(b.x),
    w = b.r * 1.5;
  for (let i = -w; i <= w; i += COLUMN_WIDTH)
    addSnow(c + Math.round(i / COLUMN_WIDTH), b.r * 0.75 * (1 - (i / w) ** 2));
  balls = balls.filter((a) => a !== b);
}
