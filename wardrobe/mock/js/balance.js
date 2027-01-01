/* 疊高後的平衡：搖晃、傾倒與斷開 */
const SWAY_LIMIT = 28,
  SWAY_REACH = 5,
  PRESS = 0.03,
  FIRM_LEAST = 0.55,
  RECOIL = 60,
  FALL_PULL = 1150;

/* where two pressed-together balls touch: the middle of the flat contact and half its width */
function contactBetween(p, a, dx, dy) {
  const d = Math.hypot(dx, dy) || 1,
    along = clamp((d * d + p.r * p.r - a.r * a.r) / (2 * d), -p.r, p.r);
  return {
    x: (dx * along) / d,
    y: (dy * along) / d,
    half: Math.max(1, Math.sqrt(p.r * p.r - along * along)),
    /* direction along the contact, pointing right */
    tx: -dy / d,
    ty: dx / d,
  };
}

/* how much higher a ball sits than the one it rests on */
const riseBetween = (p, a) => {
  const d = (p.r + a.r) * 0.83;
  return Math.sqrt(Math.max(d * d - a.off * a.off, d * d * 0.2));
};

/* the bend a swaying stack shows: nothing at the foot, most at the top */
const bendOf = (sway, tall) => sway * Math.max(0.7, Math.sqrt(tall / 90));

/* how close the stack is to tipping: 1 means the weight above a contact hangs past its edge.
   xs are the real positions of the balls, so a sway weighs most on the lower contacts */
function weakestJoint(c, rise, xs) {
  let mass = 0,
    moment = 0,
    worst = { lean: 0, i: 1 };
  for (let i = c.length - 1; i > 0; i--) {
    const m = c[i].r ** 3,
      at = contactBetween(c[i - 1], c[i], xs[i] - xs[i - 1], -rise[i]);
    mass += m;
    moment += m * xs[i];
    /* packed snow gives way sooner the more it carries */
    const firm = Math.max(FIRM_LEAST, 1 - PRESS * (mass / m - 1)),
      lean = (moment / mass - xs[i - 1] - at.x) / Math.max(1, at.half * at.tx * firm);
    if (Math.abs(lean) > Math.abs(worst.lean)) worst = { lean, i };
  }
  return worst;
}

/* the part above the weak contact tips over its edge in one piece */
function toppleStack(c, from, dir) {
  const p = c[from - 1],
    a = c[from],
    at = contactBetween(p, a, a.x - p.x, a.y - p.y),
    ox = at.x + dir * at.half * at.tx,
    oy = at.y + dir * at.half * at.ty;
  for (const b of c.slice(from)) {
    b.armX = b.x - p.x - ox;
    b.armY = b.y - p.y - oy;
  }
  a.below = null;
  a.fly = true;
  a.sway = a.swayV = 0;
  a.tilt = { on: p, from: c[0], ox, oy, dir, angle: 0, speed: dir * 0.25 };
  /* what stays keeps its bend */
  const height = (n) => c[0].y - c[n].y || 1,
    kept = height(from - 1),
    all = height(c.length - 1);
  c[0].sway =
    from > 1 ? (bendOf(c[0].sway, all) * (kept / all) ** 2) / bendOf(1, kept) : 0;
  c[0].swayV = 0;
  announce('沒放穩，雪人倒了。');
}

/* gravity turns the piece faster the further it leans; a tall one starts slowly */
function updateTilt(c, dt) {
  const f = c[0].tilt;
  let mass = 0,
    turn = 0,
    inertia = 0;
  const cos = Math.cos(f.angle),
    sin = Math.sin(f.angle);
  for (const b of c) {
    const m = b.r ** 3;
    mass += m;
    turn += m * (b.armX * cos - b.armY * sin);
    inertia += m * (b.armX ** 2 + b.armY ** 2 + 0.4 * b.r * b.r);
  }
  const lever = f.dir * Math.max(1.5, (turn / mass) * f.dir);
  f.speed += ((FALL_PULL * lever * mass) / inertia) * dt;
  const step = f.speed * dt;
  f.angle += step;
  const px = f.on.x + f.ox,
    py = f.on.y + f.oy,
    co = Math.cos(f.angle),
    si = Math.sin(f.angle);
  for (const b of c) {
    b.x = px + b.armX * co - b.armY * si;
    b.y = py + b.armX * si + b.armY * co;
    b.rot += step;
  }
  const own = wholeStack(f.on),
    hits = c.some(
      (b) =>
        b.y + b.r > groundAt(b.x) - heightAt(b.x) ||
        balls.some(
          (q) =>
            !c.includes(q) &&
            !own.includes(q) &&
            held?.b !== q &&
            Math.hypot(q.x - b.x, q.y - b.y) < (q.r + b.r) * 0.9,
        ),
    );
  /* a long piece cannot hold itself together for as long as a single ball can roll over */
  if (hits || !balls.includes(f.on) || Math.abs(f.angle) > (c.length > 2 ? 0.6 : 0.85))
    breakTilt(c);
}

/* the piece comes apart; every ball flies on with the speed it had */
function breakTilt(c) {
  const f = c[0].tilt,
    px = f.on.x + f.ox,
    py = f.on.y + f.oy,
    weigh = (l) => l.reduce((q, b) => q + b.r ** 3, 0);
  /* leaving pushes back on what stays */
  bottomBall(f.on).swayV -= f.dir * RECOIL * Math.min(1.5, weigh(c) / weigh(wholeStack(f.on)));
  for (const b of c) {
    b.vx = f.on.vx - f.speed * (b.y - py);
    b.vy = f.speed * (b.x - px);
    b.below = b.tilt = null;
    b.from = f.from;
    b.fly = true;
    b.off = 0;
  }
}

function updateStacks(dt) {
  for (const b of [...balls]) {
    if (b.below) continue;
    const c = wholeStack(b),
      jolt = b.vx - b.lastVx;
    b.lastVx = b.vx;
    if (b.tilt) {
      updateTilt(c, dt);
      continue;
    }
    if (c.length < 2) {
      b.sway = b.swayV = 0;
      b.guarded = false;
      continue;
    }
    if (unbreakable) for (const a of c) a.guarded = true;
    /* the original scene slides every ball to the middle and never tips over */
    if (!endless) for (const a of c.slice(1)) a.off *= 1 - Math.min(1, dt * 9);
    const rise = c.map((a, i) => (i ? riseBetween(c[i - 1], a) : 0));
    /* where every ball sits when nothing sways, and how high */
    const rest = [0],
      up = [0];
    for (let i = 1; i < c.length; i++) {
      rest.push(rest[i - 1] + c[i].off);
      up.push(up[i - 1] + rise[i]);
    }
    const tall = up[c.length - 1],
      bent = () => {
        const bend = bendOf(b.sway, tall);
        return rest.map((x, i) => x + bend * (up[i] / tall) ** 2);
      };
    let xs = rest;
    if (endless) {
      /* taller stacks swing slower */
      const w = 9 * Math.sqrt(60 / (60 + tall)),
        pull = clamp(weakestJoint(c, rise, rest).lean, -1, 1) * SWAY_REACH;
      b.swayV -= jolt * 0.05;
      b.swayV += (w * w * (pull - b.sway) - 0.22 * w * b.swayV) * dt;
      b.sway += b.swayV * dt;
      if (unbreakable) b.sway = clamp(b.sway, -SWAY_LIMIT, SWAY_LIMIT);
      xs = bent();
      /* what is left stands until the piece on top has gone, then it may follow */
      const top = c[c.length - 1];
      if (!unbreakable && !balls.some((q) => q.tilt?.on === top)) {
        const { lean, i } = weakestJoint(c, rise, xs);
        if (Math.abs(lean) > 1) {
          toppleStack(c, i, Math.sign(lean));
          continue;
        }
      }
    } else b.sway = b.swayV = 0;
    for (let i = 1; i < c.length; i++) {
      const a = c[i],
        ty = c[i - 1].y - rise[i];
      a.x = b.x + xs[i];
      a.y += (ty - a.y) * Math.min(1, dt * 30);
      if (Math.abs(a.y - ty) > 50) a.y = ty;
      a.rot += (Math.round(a.rot / TAU) * TAU - a.rot) * Math.min(1, dt * 10);
    }
  }
}
