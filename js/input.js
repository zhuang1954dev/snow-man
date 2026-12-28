/* 指標與按鈕操作 */
addEventListener(
  'pointerdown',
  (e) => {
    look = {
      x: e.clientX,
      y: e.clientY,
    };
    if (held || e.button) return;
    const x = e.clientX,
      y = e.clientY,
      touch = e.pointerType === 'touch',
      /* loose balls are easy to grab; a finished snowman must be touched to knock it down */
      pad = (a) => (wholeStack(a).length > 2 ? (touch ? 9 : 3) : touch ? 16 : 6),
      dist = (a) => Math.hypot(a.x - x, a.y - y) - a.r;
    let b = balls.filter((a) => dist(a) < pad(a)).sort((p, q) => dist(p) - dist(q))[0];
    if (e.target.closest('button')) return;
    if (b && wholeStack(b).length > 2) {
      e.preventDefault();
      collapseSnowman(b, b.x - x);
      return;
    }
    const isNew = !b;
    if (isNew) {
      if (
        !isOverGround(x) ||
        heightAt(x, 6) < 1.6 ||
        y < groundAt(x) - heightAt(x, 4) - 20 ||
        y > groundAt(x) + 46
      )
        return;
      if (balls.length >= 30) return;
      b = createBall(x, groundAt(x) - heightAt(x, 3) - 3, 5);
      balls.push(b);
      rollOverSnow(b, 5, 0);
    }
    e.preventDefault();
    document.activeElement?.blur?.();
    const onSnow = !b.below && !b.fly && (isNew || b.y > restingY(b) - 6);
    b.below = null;
    b.vx = b.vy = 0;
    held = {
      b,
      id: e.pointerId,
      dx: b.x - x,
      dy: b.y - y,
      x,
      y,
      on: onSnow,
      settled: false,
      grip: 0,
      slack: 0,
    };
  },
  {
    passive: false,
  },
);

addEventListener('pointermove', (e) => {
  look = {
    x: e.clientX,
    y: e.clientY,
  };
  if (held && e.pointerId === held.id) {
    held.x = e.clientX;
    held.y = e.clientY;
  }
});

const releaseBall = (e) => {
  if (!held || e.pointerId !== held.id) return;
  const b = held.b;
  held = null;
  b.vx = clamp(b.vx, -900, 900);
  b.vy = clamp(b.vy, -900, 900);
  b.fly = true;
  if (Math.hypot(b.vx, b.vy) < 260 && !ballAbove(b)) tryStack(b);
};

addEventListener('pointerup', releaseBall);

addEventListener('pointercancel', releaseBall);

addEventListener(
  'touchmove',
  (e) => {
    if (held) e.preventDefault();
  },
  {
    passive: false,
  },
);

byId('snow').onclick = () => {
  snowing = !snowing;
  byId('snow').setAttribute('aria-pressed', snowing);
  if (snowing)
    for (const f of flakes)
      if (f.off) {
        f.off = false;
        f.y = randomBetween(-viewHeight * 0.6, 0);
      }
};
