/* 陣風：風的線條、飄雪，有時帶著樹葉或樹枝；只是動畫，不影響雪人與雪球 */
const LEAF_COLORS = ['#b8743f', '#9c5b3b', '#b39250', '#a8492f'],
  LITTER_CHANCE = 0.6;

const nextGustWait = () => randomBetween(20, 40);

let gust = null,
  gustWait = nextGustWait(),
  litter = []; /* leaves and twigs, in the air or lying on the snow */

/* how hard it blows right now: below 0 to the left, above 0 to the right */
const gustForce = () =>
  gust ? gust.dir * smoothstep(gust.t / 1) * smoothstep((gust.seconds - gust.t) / 1.2) : 0;

function startGust() {
  const seconds = randomBetween(4, 6),
    dir = Math.random() < 0.5 ? -1 : 1;
  gust = {
    t: 0,
    dir,
    seconds,
    lines: Array.from({ length: 7 }, (_, i) => ({
      at: 0.2 + (i / 7) * (seconds - 2) + randomBetween(0, 0.2),
      x: randomBetween(-0.1, 0.65),
      y: randomBetween(0.12, 0.72),
      long: randomBetween(200, 340),
      curl: Math.random() < 0.6 ? randomBetween(9, 17) : 0,
      p: randomBetween(0, TAU),
    })),
  };
  if (Math.random() < LITTER_CHANCE) addLitter(dir, seconds);
}

/* leaves come several at a time, twigs only one or two */
function addLitter(dir, seconds) {
  const twigs = Math.random() < 0.4,
    n = twigs ? 1 + Math.round(Math.random()) : 4 + Math.floor(Math.random() * 5);
  for (let i = 0; i < n; i++) {
    const speed = Math.max(230, viewWidth / 3.4) * randomBetween(0.8, 1.2),
      x = dir > 0 ? -20 : viewWidth + 20,
      y = viewHeight * randomBetween(0.2, 0.6) - cameraY,
      lands = Math.random() < 0.45,
      to = viewWidth * randomBetween(0.2, 0.85);
    litter.push({
      twig: twigs,
      wait: randomBetween(0.3, seconds - 2.5),
      x,
      y,
      vx: dir * speed,
      /* one that lands sinks just fast enough to touch down where it should */
      vy: lands ? ((groundAt(to) - y) / Math.abs(to - x)) * speed : randomBetween(-25, 10),
      lands,
      size: twigs ? randomBetween(11, 15) : randomBetween(5, 7.5),
      rot: randomBetween(0, TAU),
      spin: dir * randomBetween(2, 5),
      p: randomBetween(0, TAU),
      flip: 1,
      color: twigs ? TWIG_COLOR : LEAF_COLORS[Math.floor(Math.random() * LEAF_COLORS.length)],
      rest: 0, /* seconds left on the snow, once it has landed */
      fade: 1,
    });
  }
}

const snowTop = (x) => groundAt(x) - heightAt(x);

function updateWind(dt) {
  if (gust) {
    gust.t += dt;
    if (gust.t >= gust.seconds) {
      gust = null;
      gustWait = nextGustWait();
    }
  } else if (blowing && (gustWait -= dt) <= 0) startGust();
  for (const p of litter) updateLitter(p, dt);
  litter = litter.filter((p) => p.fade > 0 && p.x > -40 && p.x < viewWidth + 40);
}

function updateLitter(p, dt) {
  if (p.wait > 0) {
    p.wait -= dt;
    return;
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
  p.x += p.vx * (1 + 0.2 * Math.sin(p.p * 0.7)) * dt;
  p.y += (p.vy + Math.sin(p.p) * 45) * dt;
  p.rot += p.spin * dt;
  p.flip = p.twig ? 1 : Math.cos(p.p * 1.3);
  if (p.y < snowTop(p.x) - 1) return;
  if (p.lands) p.rest = randomBetween(4, 7);
  else p.y = snowTop(p.x) - 1;
}

/* the button turns the wind off at once: the gust dies down and what flies blows away */
function calmWind() {
  if (gust) gust.seconds = Math.min(gust.seconds, gust.t + 1.2);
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
  const { dir, t, seconds } = gust,
    calm = smoothstep((seconds - t) / 0.5);
  ctx.save();
  ctx.strokeStyle = '#dfe4e6';
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.lineWidth = 1.5;
  for (const l of gust.lines) {
    const k = (t - l.at) / 1.7;
    if (k <= 0 || k >= 1) continue;
    const head = Math.min(1, k * 1.6),
      tail = Math.max(0, k * 1.6 - 0.6),
      start = dir > 0 ? l.x * viewWidth : (1 - l.x) * viewWidth;
    ctx.globalAlpha = 0.42 * calm * Math.sin(k * Math.PI);
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const p = windLinePoint(l, lerp(tail, head, i / 40));
      ctx.lineTo(start + dir * (p.x + k * 70), l.y * viewHeight + p.y);
    }
    ctx.stroke();
  }
  ctx.restore();
}

function drawLitter(landed) {
  for (const p of litter) {
    if (p.wait > 0 || !!p.rest !== landed) continue;
    ctx.save();
    ctx.globalAlpha = p.fade;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.scale(1, p.flip);
    if (p.twig) drawLooseTwig(p.size);
    else drawLeaf(p.size, p.color);
    ctx.restore();
  }
}

function drawLeaf(r, color) {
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

function drawLooseTwig(r) {
  ctx.strokeStyle = TWIG_COLOR;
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
