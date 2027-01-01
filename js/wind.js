/* 陣風：風的線條、飄雪，有時帶著樹葉或樹枝；只是動畫，不影響雪人與雪球 */
const GUST_KINDS = ['flat', 'down', 'up', 'whirl', 'turn'],
  LITTER_CHANCE = 0.6,
  /* how far a slanting gust sinks or climbs for every step sideways */
  SLOPES = { down: 0.42, up: -0.36 };

const LEAVES = [
  { size: [5, 7.5], colors: ['#b8743f', '#9c5b3b', '#b39250', '#a8492f'], draw: drawPlainLeaf },
  { size: [8, 10.5], colors: ['#c2502f', '#cf6f33', '#a8402c'], draw: drawMapleLeaf },
  { size: [7, 9], colors: ['#d9ae3c', '#e0bd5a', '#c99a34'], draw: drawGinkgoLeaf },
  { size: [8, 10.5], colors: ['#94653f', '#7f5738', '#a87a48'], draw: drawOakLeaf },
  { size: [9, 12], colors: ['#5f8259', '#6b8a5c'], draw: drawPineNeedles },
];

const TWIG = { size: [11, 15], colors: [TWIG_COLOR], draw: drawLooseTwig };

/* the grain dust of the barn, carried and set down the way leaves are */
const GRAIN = { size: [5, 7], colors: ['#f0c75a', '#f7e3a6'], draw: drawGrain };

/* leaves and twigs only get into the barn through an open window */
const shutOut = (kind) => kind !== GRAIN && inBarn() && !barnState?.open;

const nextGustWait = () => randomBetween(20, 40),
  pickOne = (list) => list[Math.floor(Math.random() * list.length)];

let gust = null,
  gustWait = nextGustWait(),
  litter = []; /* leaves and twigs, in the air or lying on the snow */

/* 1 while a gust keeps the way it set out, -1 once a turning one has come about */
const headingOf = (g) => 1 - 2 * smoothstep((g.t - g.turnAt) / 0.9);

const snowTop = (x) => groundAt(x) - heightAt(x);

/* the foot of the whirlwind; it stays in view when the camera has moved up */
function whirlFoot(g) {
  const x = lerp(-90, viewWidth + 90, g.dir > 0 ? g.t / g.span : 1 - g.t / g.span);
  return { x, y: Math.min(snowTop(x), viewHeight * 0.88 - cameraY) };
}

const whirlRadius = (high) => 10 + high * 0.34;

/* how fast the air moves a snowflake at this place on the screen */
function gustAt(x, y) {
  if (!gust) return { x: 0, y: 0 };
  const force = smoothstep(gust.t / 1) * smoothstep((gust.seconds - gust.t) / 1.2);
  if (gust.kind === 'whirl') {
    const foot = whirlFoot(gust),
      dx = x - foot.x,
      dy = y - cameraY - (foot.y - 90),
      near = force * Math.exp(-(dx * dx + dy * dy) / 130 ** 2);
    return {
      x: near * gust.dir * (-dy * 5 + viewWidth / gust.span),
      y: near * gust.dir * dx * 5,
    };
  }
  const push = force * gust.dir * headingOf(gust) * 190;
  return { x: push, y: Math.abs(push) * gust.slope };
}

function startGust(kind = pickOne(GUST_KINDS)) {
  const seconds = kind === 'whirl' || kind === 'turn' ? randomBetween(5.4, 6) : randomBetween(4, 6),
    dir = Math.random() < 0.5 ? -1 : 1,
    slope = SLOPES[kind] ?? 0,
    turnAt = kind === 'turn' ? seconds * 0.42 : Infinity;
  gust = { kind, t: 0, dir, slope, seconds, span: seconds, turnAt, lines: [] };
  if (kind !== 'whirl')
    for (let i = 0; i < 7; i++) {
      let at = 0.2 + (i / 7) * (seconds - 2) + randomBetween(0, 0.2);
      /* no line is under way while the wind comes about */
      if (at > turnAt - 1.2 && at < turnAt + 0.7) at = turnAt + randomBetween(0.7, 1.2);
      gust.lines.push({
        at,
        dir: at > turnAt ? -dir : dir,
        x: randomBetween(-0.1, 0.65),
        y: randomBetween(0.12, 0.72) - slope * 0.35,
        long: randomBetween(200, 340),
        curl: Math.random() < 0.6 ? randomBetween(9, 17) : 0,
        p: randomBetween(0, TAU),
      });
    }
  /* a whirlwind without anything in it would hardly show */
  const carries = () => kind === 'whirl' || Math.random() < LITTER_CHANCE;
  if (carries()) addLitter(gust);
  if (inBarn() && carries()) addLitter(gust, true);
}

/* leaves come several at a time and in mixed kinds, twigs only one or two */
function addLitter(g, grain = false) {
  const twigs = !grain && Math.random() < 0.4,
    whirling = g.kind === 'whirl',
    n = twigs ? 1 + Math.round(Math.random()) : (whirling ? 7 : 4) + Math.floor(Math.random() * 5);
  for (let i = 0; i < n; i++) {
    const kind = grain ? GRAIN : twigs ? TWIG : pickOne(LEAVES),
      lands = Math.random() < 0.45;
    /* what rides a whirlwind is there from the start */
    if (whirling && shutOut(kind)) continue;
    litter.push({
      g,
      kind,
      twig: twigs,
      wait: whirling ? 0 : randomBetween(0.3, g.seconds - 2.5),
      /* its place in the whirlwind, and when it drops out of it */
      ride: whirling
        ? {
            turn: randomBetween(0, TAU),
            high: randomBetween(15, 170),
            until: lands ? g.span * randomBetween(0.3, 0.75) : Infinity,
          }
        : null,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      drop: 0,
      lands,
      size: randomBetween(...kind.size),
      color: pickOne(kind.colors),
      rot: randomBetween(0, TAU),
      spin: g.dir * randomBetween(2, 5),
      p: randomBetween(0, TAU),
      flip: 1,
      rest: 0, /* seconds left on the snow, once it has landed */
      fade: 1,
    });
  }
}

/* enters from the side the wind is coming from */
function launchLitter(p) {
  const { g } = p,
    dir = g.dir * Math.sign(headingOf(g)),
    speed = Math.max(230, viewWidth / 3.4) * randomBetween(0.8, 1.2),
    [top, low] = g.slope > 0 ? [0.02, 0.35] : g.slope < 0 ? [0.55, 0.75] : [0.2, 0.6];
  p.x = dir > 0 ? -20 : viewWidth + 20;
  p.y = Math.min(viewHeight * randomBetween(top, low) - cameraY, snowTop(p.x) - 20);
  p.vx = g.dir * speed;
  p.vy = g.slope ? g.slope * speed : randomBetween(-25, 10);
  if (p.lands && g.slope <= 0) {
    /* one that lands is pulled down just enough to touch down where it should */
    const to = viewWidth * randomBetween(0.2, 0.85),
      time = Math.abs(to - p.x) / speed;
    p.drop = (2 * (groundAt(to) - p.y - p.vy * time)) / time ** 2;
  }
}

function updateWind(dt) {
  if (gust) {
    gust.t += dt;
    if (gust.t >= gust.seconds) {
      gust = null;
      gustWait = nextGustWait();
    }
  } else if (blowing && (gustWait -= dt) <= 0) startGust();
  for (const p of litter) updateLitter(p, dt);
  litter = litter.filter(
    (p) =>
      p.wait > 0 ||
      p.ride ||
      (p.fade > 0 && p.x > -40 && p.x < viewWidth + 40 && p.y > -cameraY - 80),
  );
}

function updateLitter(p, dt) {
  if (p.wait > 0) {
    p.wait -= dt;
    if (p.wait > 0) return;
    if (Math.abs(headingOf(p.g)) < 0.9) {
      p.wait = 0.05;
      return;
    }
    if (shutOut(p.kind)) {
      p.fade = 0;
      return;
    }
    launchLitter(p);
  }
  if (p.rest) {
    p.rest = Math.max(0.001, p.rest - dt);
    p.fade = clamp(p.rest - 0.001, 0, 1);
    p.y = snowTop(p.x) + 2;
    /* settles flat on the snow */
    const k = Math.min(1, dt * 9),
      flat = Math.round(p.rot / Math.PI) * Math.PI;
    p.rot += (flat - p.rot) * k;
    p.flip += (0.55 - p.flip) * k;
    return;
  }
  p.p += dt * 5;
  p.rot += p.spin * dt;
  p.flip = p.twig ? 1 : Math.cos(p.p * 1.3);
  if (p.ride) {
    rideWhirl(p, dt);
    return;
  }
  p.vy += p.drop * dt;
  p.x += p.vx * headingOf(p.g) * (1 + 0.2 * Math.sin(p.p * 0.7)) * dt;
  p.y += (p.vy + Math.sin(p.p) * 45) * dt;
  if (p.y < snowTop(p.x) - 1) return;
  if (p.lands) p.rest = randomBetween(4, 7);
  else p.y = snowTop(p.x) - 1;
}

function rideWhirl(p, dt) {
  const { g, ride } = p,
    foot = whirlFoot(g);
  ride.turn += g.dir * dt * (9 - ride.high * 0.02);
  ride.high = Math.min(190, ride.high + dt * 12);
  const r = whirlRadius(ride.high);
  p.x = foot.x + Math.cos(ride.turn) * r;
  p.y = foot.y - ride.high + Math.sin(ride.turn) * r * 0.3;
  if (g === gust && g.t < ride.until) return;
  /* flung out, it flutters down */
  p.ride = null;
  p.lands = true;
  p.vx = g.dir * randomBetween(40, 130);
  p.vy = 0;
  p.drop = 90;
}

/* the button turns the wind off at once: the gust dies down and what flies blows away */
function calmWind() {
  if (gust) {
    gust.seconds = Math.min(gust.seconds, gust.t + 1.2);
    /* one caught while coming about keeps to one side, so nothing hangs in the air */
    if (gust.kind === 'turn') gust.turnAt = headingOf(gust) > 0 ? Infinity : -1;
  }
  litter = litter.filter((p) => p.wait <= 0);
  gustWait = nextGustWait();
}

/* a line runs along a gentle wave and may curl over once near its end */
function windLinePoint(l, s) {
  const turn = l.curl ? smoothstep((s - 0.6) / 0.28) * TAU : 0;
  return {
    x: l.long * s + Math.sin(turn) * l.curl,
    y: Math.sin(s * 5 + l.p) * 8 - (1 - Math.cos(turn)) * l.curl,
  };
}

function drawWindLines() {
  if (!gust) return;
  const { t, seconds, slope } = gust,
    calm = smoothstep((seconds - t) / 0.5);
  ctx.save();
  ctx.strokeStyle = '#dfe4e6';
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.lineWidth = 1.5;
  if (gust.kind === 'whirl') drawWhirlLines(calm);
  for (const l of gust.lines) {
    const k = (t - l.at) / 1.7;
    if (k <= 0 || k >= 1) continue;
    const head = Math.min(1, k * 1.6),
      tail = Math.max(0, k * 1.6 - 0.6);
    ctx.save();
    ctx.translate((l.dir > 0 ? l.x : 1 - l.x) * viewWidth, l.y * viewHeight);
    ctx.scale(l.dir, 1);
    ctx.rotate(Math.atan(slope));
    ctx.globalAlpha = 0.42 * calm * Math.sin(k * Math.PI);
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const p = windLinePoint(l, lerp(tail, head, i / 40));
      ctx.lineTo(p.x + k * 70, p.y);
    }
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/* open rings that widen toward the top and spin around the moving foot */
function drawWhirlLines(calm) {
  const { t, dir } = gust,
    foot = whirlFoot(gust);
  for (let i = 0; i < 7; i++) {
    const high = 8 + i * 27,
      r = whirlRadius(high),
      from = dir * t * (9 - i * 0.5) + i * 2.1;
    ctx.globalAlpha = 0.4 * calm * smoothstep(t / 0.6) * (1 - i * 0.07);
    ctx.beginPath();
    ctx.ellipse(
      foot.x + Math.sin(t * 3 - i * 0.5) * i * 1.6,
      foot.y - high + cameraY,
      r,
      r * 0.3,
      0,
      from,
      from + 4.1,
    );
    ctx.stroke();
  }
}

function drawLitter(landed) {
  for (const p of litter) {
    if (p.wait > 0 || !!p.rest !== landed) continue;
    ctx.save();
    ctx.globalAlpha = p.fade;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(1, p.flip);
    p.kind.draw(p.size, p.color);
    ctx.restore();
  }
}

function drawPlainLeaf(r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.quadraticCurveTo(-r * 0.2, -r * 0.95, r, 0);
  ctx.quadraticCurveTo(-r * 0.2, r * 0.95, -r, 0);
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-r, 0);
  ctx.lineTo(-r * 1.5, r * 0.12);
  ctx.stroke();
  ctx.strokeStyle = '#00000040';
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(-r * 0.9, 0);
  ctx.lineTo(r * 0.7, 0);
  ctx.stroke();
}

function drawStem(x0, y0, x1, y1, color) {
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
}

/* the right half of a maple leaf from tip to stem; the left half mirrors it */
const MAPLE = [
  [0, -1],
  [0.2, -0.58],
  [0.44, -0.7],
  [0.36, -0.28],
  [0.95, -0.5],
  [0.8, -0.18],
  [1, 0],
  [0.42, 0.24],
  [0.5, 0.5],
  [0, 0.4],
];

function drawMapleLeaf(r, color) {
  drawStem(0, r * 0.3, r * 0.1, r * 1.05, color);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [x, y] of MAPLE) ctx.lineTo(x * r, y * r);
  for (const [x, y] of [...MAPLE].reverse()) ctx.lineTo(-x * r, y * r);
  ctx.fill();
}

function drawGinkgoLeaf(r, color) {
  drawStem(0, r * 0.5, r * 0.15, r * 1.4, color);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, r * 0.65);
  ctx.quadraticCurveTo(-r * 0.35, r * 0.1, -r * 1.05, -r * 0.1);
  ctx.quadraticCurveTo(-r * 0.8, -r * 0.85, -r * 0.12, -r * 0.8);
  ctx.lineTo(0, -r * 0.35);
  ctx.lineTo(r * 0.12, -r * 0.8);
  ctx.quadraticCurveTo(r * 0.8, -r * 0.85, r * 1.05, -r * 0.1);
  ctx.quadraticCurveTo(r * 0.35, r * 0.1, 0, r * 0.65);
  ctx.fill();
}

/* rounded lobes along both sides, widest above the middle */
function drawOakLeaf(r, color) {
  const wide = (k) =>
      r *
      0.6 *
      Math.max(0, Math.sin(Math.PI * k ** 0.8)) ** 0.7 *
      (0.76 + 0.3 * Math.cos(k * TAU * 3.5 + 2.6)),
    at = (k) => r * (1.9 * k - 1.1);
  drawStem(0, r * 0.7, r * 0.08, r * 1.2, color);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i <= 28; i++) ctx.lineTo(wide(i / 28), at(i / 28));
  for (let i = 28; i >= 0; i--) ctx.lineTo(-wide(i / 28), at(i / 28));
  ctx.fill();
}

/* two long needles held together at one end */
function drawPineNeedles(r, color) {
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(r, -r * 0.3);
  ctx.quadraticCurveTo(0, -r * 0.2, -r, 0);
  ctx.quadraticCurveTo(0, r * 0.08, r, r * 0.28);
  ctx.stroke();
  drawStem(-r, 0, -r * 0.75, 0, TWIG_COLOR);
}

function drawGrain(r, color) {
  ctx.fillStyle = color;
  ctx.strokeStyle = CHICK_INK;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.ellipse(0, 0, r, r * 0.43, 0, 0, TAU);
  ctx.fill();
  ctx.stroke();
}

function drawLooseTwig(r, color) {
  ctx.strokeStyle = color;
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-r, r * 0.08);
  ctx.quadraticCurveTo(0, -r * 0.14, r, 0);
  ctx.stroke();
  ctx.lineWidth = 1.7;
  ctx.beginPath();
  ctx.moveTo(-r * 0.1, -r * 0.03);
  ctx.lineTo(r * 0.35, -r * 0.45);
  ctx.moveTo(r * 0.35, -r * 0.04);
  ctx.lineTo(r * 0.7, r * 0.28);
  ctx.stroke();
}
