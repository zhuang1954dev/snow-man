/* 疊高後的平衡：搖晃與倒下 */
const SWAY_LIMIT = 20;

/* how close the stack is to tipping: 1 means the weight above a joint hangs past its support */
function weakestJoint(c) {
  const xs = [0];
  for (let i = 1; i < c.length; i++) xs.push(xs[i - 1] + c[i].off);
  let mass = 0,
    moment = 0,
    worst = { lean: 0, i: 1 };
  for (let i = c.length - 1; i > 0; i--) {
    const m = c[i].r * c[i].r,
      p = c[i - 1];
    mass += m;
    moment += m * xs[i];
    const joint = xs[i - 1] + (c[i].off * p.r) / (p.r + c[i].r),
      lean = (moment / mass - joint) / (0.45 * Math.min(p.r, c[i].r));
    if (Math.abs(lean) > Math.abs(worst.lean)) worst = { lean, i };
  }
  return worst;
}

/* the upper part comes loose and falls to the side it leans, faster the higher it stood */
function toppleStack(c, from, dir) {
  const foot = c[from].y;
  for (const b of c.slice(from)) {
    b.below = null;
    b.from = c[0];
    b.fly = true;
    b.vx = c[0].vx + dir * Math.min(420, 45 + (foot - b.y) * 1.3 + randomBetween(0, 25));
    b.vy = 0;
  }
  c[0].sway *= 0.3;
  c[0].swayV = 0;
  announce('沒放穩，雪人倒了。');
}

function updateStacks(dt) {
  for (const b of [...balls]) {
    if (b.below) continue;
    const c = wholeStack(b),
      jolt = b.vx - b.lastVx;
    b.lastVx = b.vx;
    if (c.length < 2) {
      b.sway = b.swayV = 0;
      continue;
    }
    /* the original scene slides every ball to the middle and never tips over */
    if (!endless) for (const a of c.slice(1)) a.off *= 1 - Math.min(1, dt * 9);
    const rise = c.map((a, i) => {
      if (!i) return 0;
      const d = (c[i - 1].r + a.r) * 0.83;
      return Math.sqrt(Math.max(d * d - a.off * a.off, d * d * 0.2));
    });
    const tall = rise.reduce((q, v) => q + v, 0),
      { lean, i: weak } = weakestJoint(c),
      /* taller stacks swing slower */
      w = 9 * Math.sqrt(60 / (60 + tall));
    if (endless) b.swayV -= jolt * 0.05;
    else b.sway = b.swayV = 0;
    if (endless) b.swayV += (w * w * (clamp(lean, -1, 1) * 8 - b.sway) - 0.22 * w * b.swayV) * dt;
    b.sway += b.swayV * dt;
    const tip = lean + b.sway / SWAY_LIMIT;
    if (unbreakable) b.sway = clamp(b.sway, -SWAY_LIMIT, SWAY_LIMIT);
    else if (endless && Math.abs(tip) > 1) {
      toppleStack(c, weak, Math.sign(tip));
      continue;
    }
    const bend = b.sway * Math.max(0.7, Math.sqrt(tall / 90));
    let x = b.x,
      up = 0;
    for (let i = 1; i < c.length; i++) {
      const a = c[i],
        ty = c[i - 1].y - rise[i];
      x += a.off;
      up += rise[i];
      a.x = x + bend * (up / tall) ** 2;
      a.y += (ty - a.y) * Math.min(1, dt * 30);
      if (Math.abs(a.y - ty) > 50) a.y = ty;
      a.rot += (Math.round(a.rot / TAU) * TAU - a.rot) * Math.min(1, dt * 10);
    }
  }
}
