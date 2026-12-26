/* 指標與按鈕操作 */
addEventListener(
  'pointerdown',
  (e) => {
    look = {
      x: e.clientX,
      y: e.clientY,
    };
    if (held || pan || e.button) return;
    const x = e.clientX,
      y = e.clientY - cameraY,
      pad = e.pointerType === 'touch' ? 9 : 3,
      dist = (a) => Math.hypot(a.x - x, a.y - y) - a.r;
    let b = balls.filter((a) => dist(a) < pad).sort((p, q) => dist(p) - dist(q))[0];
    if (e.target.closest('button')) return;
    if (b && hammering) {
      e.preventDefault();
      if (wholeStack(b).length > 1) collapseSnowman(b, b.x - x);
      else shatterBall(b);
      return;
    }
    /* a finished snowman stays put; only the hammer breaks it by hand */
    if (b && wholeStack(b).length > 2) {
      e.preventDefault();
      return;
    }
    if (!b) {
      if (
        hammering ||
        !isOverGround(x) ||
        heightAt(x, 6) < 1.6 ||
        y < groundAt(x) - heightAt(x, 4) - 20 ||
        y > groundAt(x) + 46
      ) {
        if (cameraLimit() > 0) pan = { id: e.pointerId, y: e.clientY - cameraY };
        return;
      }
      /* stacked balls do not count, so a snowman can grow without end */
      if (balls.filter((a) => !a.below && !ballAbove(a)).length >= 30) return;
      b = createBall(x, groundAt(x) - heightAt(x, 3) - 3, 5);
      balls.push(b);
      rollOverSnow(b, 5, 0);
    }
    e.preventDefault();
    document.activeElement?.blur?.();
    b.below = b.from = null;
    b.vx = b.vy = 0;
    held = {
      b,
      id: e.pointerId,
      dx: b.x - x,
      dy: b.y - y,
      x,
      y,
      sy: e.clientY,
      on: !b.fly && y > groundAt(x) - 70,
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
    held.sy = e.clientY;
  }
  if (e.pointerId === pan?.id) moveCamera(e.clientY - pan.y);
});

const releaseBall = (e) => {
  if (e.pointerId === pan?.id) pan = null;
  if (!held || e.pointerId !== held.id) return;
  const b = held.b;
  held = null;
  cameraWait = RETURN_DELAY;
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

addEventListener('wheel', (e) => {
  if (!held) moveCamera(cameraY - e.deltaY);
});

byId('hammer').onclick = () => {
  hammering = !hammering;
  byId('hammer').setAttribute('aria-pressed', hammering);
  document.body.classList.toggle('hammering', hammering);
};

byId('sturdy').onclick = () => {
  unbreakable = !unbreakable;
  byId('sturdy').setAttribute('aria-pressed', unbreakable);
  saveScene();
};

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
