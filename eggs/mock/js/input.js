/* 指標與按鈕操作 */
const DRAG_START = 5;

/* takes the ball together with everything stacked on it */
function pickUp(b, e) {
  const x = e.clientX,
    y = e.clientY - cameraY,
    whole = !b.below;
  b.toss = null;
  b.placed = false;
  b.below = b.from = b.tilt = null;
  b.vx = b.vy = 0;
  held = {
    b,
    whole,
    id: e.pointerId,
    dx: b.x - x,
    dy: b.y - y,
    x,
    y,
    sy: e.clientY,
    on: !b.fly && y > groundAt(x) - 70,
  };
}

addEventListener(
  'pointerdown',
  (e) => {
    look = {
      x: e.clientX,
      y: e.clientY,
    };
    if (held || pan || grab || e.button) return;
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
    /* a stacked ball comes off once it is dragged, so a mere tap leaves the snowman alone */
    if (b && wholeStack(b).length > 1) {
      e.preventDefault();
      document.activeElement?.blur?.();
      grab = { b, id: e.pointerId, x: e.clientX, y: e.clientY };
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
    pickUp(b, e);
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
  if (
    e.pointerId === grab?.id &&
    Math.hypot(e.clientX - grab.x, e.clientY - grab.y) > DRAG_START
  ) {
    if (balls.includes(grab.b)) pickUp(grab.b, e);
    grab = null;
  }
  if (held && e.pointerId === held.id) {
    held.x = e.clientX;
    held.sy = e.clientY;
  }
  if (e.pointerId === pan?.id) moveCamera(e.clientY - pan.y);
});

const releaseBall = (e) => {
  if (e.pointerId === pan?.id) pan = null;
  if (e.pointerId === grab?.id) grab = null;
  if (!held || e.pointerId !== held.id) return;
  const { b, whole, on } = held;
  held = null;
  cameraWait = RETURN_DELAY;
  b.vx = clamp(b.vx, -900, 900);
  b.vy = clamp(b.vy, -900, 900);
  b.fly = true;
  /* only a real throw upwards counts, not letting go of it up in the air */
  if (whole && ballAbove(b) && b.vy < -260) b.toss = { n: stackFrom(b).length, up: 0, rest: 0 };
  if (Math.hypot(b.vx, b.vy) < 260 && !tryStack(b))
    b.placed = on || (isOverGround(b.x) && b.y > restingY(b) - 20);
};

addEventListener('pointerup', releaseBall);

addEventListener('pointercancel', releaseBall);

addEventListener(
  'touchmove',
  (e) => {
    /* must block from the first move, or the browser takes over the gesture and cancels the drag */
    if (held || grab || pan) e.preventDefault();
  },
  {
    passive: false,
  },
);

/* iPhones may still zoom on a double tap, so the second one is stopped everywhere; a button
   under it is pressed by hand, so that quick taps on it all count */
let lastTap = -Infinity;
addEventListener(
  'touchend',
  (e) => {
    const again = e.timeStamp - lastTap < 500;
    lastTap = e.timeStamp;
    if (!again || !e.cancelable) return;
    e.preventDefault();
    const { clientX, clientY } = e.changedTouches[0],
      button = e.target.closest('button:enabled');
    if (button?.contains(document.elementFromPoint(clientX, clientY))) button.click();
  },
  {
    passive: false,
  },
);

for (const type of ['dblclick', 'selectstart']) addEventListener(type, (e) => e.preventDefault());

addEventListener('wheel', (e) => {
  if (!held) moveCamera(cameraY - e.deltaY);
});

/* every button in the top right is a switch that works the same way: lit when on, dim when off */
const showSwitch = (id, on) => byId(id).setAttribute('aria-pressed', on);

const bindSwitch = (id, flip) => {
  byId(id).onclick = () => {
    showSwitch(id, flip());
    saveScene();
  };
};

/* endless, hammer and the arrow itself always stay; the others fold away to their left */
function showButtons() {
  byId('ranking').hidden = !expanded || !endless;
  byId('looks').hidden = byId('sturdy').hidden = !expanded;
  byId('snow').hidden = byId('wind').hidden = !expanded || reducedMotion;
  /* points to where the buttons go: right to fold them away, left to bring them out */
  byId('more-arrow').setAttribute('d', expanded ? 'M9.5 6l6 6-6 6' : 'M14.5 6l-6 6 6 6');
}

bindSwitch('more', () => {
  expanded = !expanded;
  showButtons();
  return expanded;
});

bindSwitch('endless', () => {
  switchScene();
  return endless;
});

bindSwitch('hammer', () => {
  hammering = !hammering;
  document.body.classList.toggle('hammering', hammering);
  return hammering;
});

bindSwitch('sturdy', () => {
  unbreakable = !unbreakable;
  return unbreakable;
});

bindSwitch('snow', () => {
  snowing = !snowing;
  if (snowing)
    for (const f of flakes)
      if (f.off) {
        f.off = false;
        f.y = randomBetween(-viewHeight * 0.6, 0);
      }
  return snowing;
});

bindSwitch('wind', () => {
  blowing = !blowing;
  if (!blowing) calmWind();
  return blowing;
});

bindSwitch('looks', () => {
  dressing = !dressing;
  showWardrobe();
  return dressing;
});

bindSwitch('ranking', () => {
  ranking = !ranking;
  showRanking();
  return ranking;
});
