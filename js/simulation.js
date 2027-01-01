/* 每一步的模擬 */
function update(dt, t) {
  wind = Math.sin(t * 0.35) * 0.5 + Math.sin(t * 0.9 + 1) * 0.3;
  updateWind(dt);
  updateFlakes(dt, t);
  accumulateSnow(dt, t);
  updateFalls(dt);
  relaxSnow();
  updateCamera(dt);
  updateHeldBall(dt);
  updateFreeBalls(dt);
  collideBalls();
  updateStacks(dt);
  updateFaces(dt);
  updateTosses(dt);
  updateIdle(dt);
  updateChicks(dt);
  updateMotions(dt);
  driftFromCrests(dt);
  updateSpecks(dt, t);
  updateSurprise(dt);
  updateBarn(dt);
}

function updateFlakes(dt, t) {
  for (const f of flakes) {
    const push = gustAt(f.x, f.y),
      ease = 0.6 + f.r * 0.4;
    f.y += (f.v + push.y * ease) * dt;
    f.x += (Math.sin(t * 0.7 + f.p) * 7 + wind * 9 + push.x * ease) * dt;
    f.p += dt * 0.2;
    const y = f.y - cameraY,
      hit = isOverGround(f.x) && y > groundAt(f.x) - heightAt(f.x) && y < groundAt(f.x) + 14;
    if (hit || f.y > viewHeight + 6) Object.assign(f, createFlake(randomBetween(-40, -4)));
    if (f.x < -5) f.x = viewWidth + 4;
    if (f.x > viewWidth + 5) f.x = -4;
  }
}

function relaxSnow() {
  for (let n = 0; n < 2; n++)
    for (let i = 1; i < snowHeights.length; i++) {
      const d = snowHeights[i] - snowHeights[i - 1],
        a = Math.abs(d);
      if (a > 5.2) {
        const m = (a - 5.2) * 0.14 * Math.sign(d);
        snowHeights[i] -= m;
        snowHeights[i - 1] += m;
      }
    }
  for (let i = 1; i < snowHeights.length - 1; i++) {
    const l = snowHeights[i - 1] + snowHeights[i + 1] - 2 * snowHeights[i];
    if (Math.abs(l) > 0.45) snowHeights[i] += l * 0.065;
  }
}

function updateHeldBall(dt) {
  if (held) {
    const b = held.b,
      px = b.x,
      py = b.y,
      z = Math.exp(-dt * 9);
    held.y = held.sy - cameraY;
    held.dx *= z;
    held.dy *= z;
    const k = 1 - Math.exp(-dt * 48),
      x = clamp(px + (held.x + held.dx - px) * k, b.r, viewWidth - b.r),
      ty = Math.max(b.r - cameraY, held.y + held.dy);
    b.x = x;
    let y = py + (ty - py) * k;
    const ground = isOverGround(x) && py + b.r < groundAt(x) + 16 ? restingY(b) : 1e9;
    /* stays on the snow until it is clearly lifted, and glides over uneven ground */
    held.on = ground < 1e9 && (held.on ? ty > ground - 13 : y > ground - 1);
    if (held.on) {
      const mv = Math.abs(x - px),
        d = Math.sign(x - px);
      y = py + (ground - py) * (1 - Math.exp(-dt * (py > ground ? 30 : 20)));
      if (mv > 0.02 && !ballAbove(b)) {
        b.roll += mv / b.r;
        b.y = y;
        rollOverSnow(b, mv, d);
        if (Math.random() < mv * 0.05) addBurst(x - d * b.r * 0.7, y + b.r * 0.8, 1, 30);
      }
    }
    b.y = y;
    b.rot += (b.x - px) / b.r;
    const a = 1 - Math.exp(-dt * 26);
    b.vx += ((b.x - px) / dt - b.vx) * a;
    b.vy += ((b.y - py) / dt + cameraV - b.vy) * a;
  }
}

function updateFreeBalls(dt) {
  for (const b of [...balls]) {
    if (b.below || b.tilt || held?.b === b || !balls.includes(b)) continue;
    const px = b.x,
      was = b.y + b.r;
    b.vy += 1150 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    const edge = edgeHitBy(b);
    if (edge) {
      if (unbreakable && ballAbove(b)) {
        bounceOffEdge(b, edge);
        continue;
      }
      const { vx, vy } = b;
      for (const q of wholeStack(b)) breakOnEdge(q, edge, vx, vy);
      continue;
    }
    if (b.fly && !b.from && b.vy > 0 && tryStack(b)) continue;
    if (isOverGround(b.x) && was < groundAt(b.x) + 12) {
      const y = restingY(b);
      if (b.y >= y) {
        const hard = b.vy;
        b.y += (y - b.y) * (1 - Math.exp(-dt * 28));
        if (b.y - y > 4) b.y = y + 4;
        /* small balls break easily; big ones only when a snowman drops them from high up */
        if (hard > (b.from ? 700 : b.r < 9 ? 620 : Infinity) && !ballAbove(b)) {
          shatterBall(b);
          continue;
        }
        if (hard > 200) {
          addBurst(b.x, y + b.r, 5);
          b.sq = Math.min(0.2, hard / 3200);
          b.st = 0;
        }
        b.vy = hard > 330 ? -hard * 0.16 : 0;
        if (!b.vy) {
          b.fly = false;
          b.from = null;
        }
        const mv = Math.abs(b.x - px);
        if (mv > 0.02) {
          b.roll += mv / b.r;
          if (!ballAbove(b)) rollOverSnow(b, mv * 0.7, Math.sign(b.x - px));
        }
        const sl =
          groundAt(b.x + 9) - heightAt(b.x + 9, 3) - (groundAt(b.x - 9) - heightAt(b.x - 9, 3));
        if (!ballAbove(b) && Math.abs(sl) > 9) b.vx += clamp(sl, -30, 30) * 16 * dt;
        b.vx *= Math.exp(-dt * (1.1 + 30 / (30 + Math.abs(b.vx))));
        if (Math.abs(b.vx) < 2.5) b.vx = 0;
      }
    }
    b.rot += ((b.x - px) / b.r) * (ballAbove(b) ? 0 : 1);
    if (b.y > viewHeight + 60 || b.x < -60 || b.x > viewWidth + 60)
      balls = balls.filter((a) => !wholeStack(b).includes(a));
  }
}

/* which side of the screen a thrown ball breaks on, as the direction pointing back into view */
function edgeHitBy(b) {
  const speed = 60;
  if (b.y - b.r <= -cameraY && b.vy < -speed) return { x: 0, y: 1 };
  if (b.x - b.r <= 0 && b.vx < -speed) return { x: 1, y: 0 };
  if (b.x + b.r >= viewWidth && b.vx > speed) return { x: -1, y: 0 };
  return null;
}

function bounceOffEdge(b, inward) {
  if (inward.x) {
    b.x = clamp(b.x, b.r, viewWidth - b.r);
    b.vx *= -0.3;
  } else {
    b.y = b.r - cameraY;
    b.vy *= -0.3;
  }
}

/* the pieces add up to about the size of the ball, so a big ball leaves big debris */
function breakOnEdge(b, inward, vx, vy) {
  const speed = Math.abs(vx * inward.x + vy * inward.y),
    top = inward.y > 0,
    x = clamp(b.x, b.r, viewWidth - b.r),
    y = Math.max(b.y, b.r - cameraY);
  let area = b.r * b.r * 0.9;
  while (area > 1) {
    /* a few large chunks first, then more and more small crumbs */
    const r = Math.max(1, b.r * (0.12 + 0.36 * Math.pow(Math.random(), 1.8))),
      angle = randomBetween(0, TAU),
      reach = Math.sqrt(Math.random()) * (b.r - r * 0.5),
      dx = Math.cos(angle) * reach,
      dy = Math.sin(angle) * reach,
      light = 1.3 - r / b.r,
      rebound = speed * randomBetween(0.04, 0.3) * light;
    addClump(
      clamp(x + dx, r, viewWidth - r),
      Math.max(y + dy, r - cameraY),
      top ? vx * 0.35 + dx * 6 * light + randomBetween(-55, 55) : inward.x * rebound + dx * 4,
      top ? rebound + dy * 4 : vy * 0.35 + dy * 6 * light + randomBetween(-90, 20),
      r,
    );
    area -= r * r;
  }
  /* powder that sprays off the point of impact */
  for (let i = 0; i < b.r * b.r * 0.3; i++) {
    const along = randomBetween(-b.r, b.r),
      off = randomBetween(1, 4),
      out = randomBetween(10, 40 + speed * 0.25);
    specks.push({
      x: top ? x + along : x - inward.x * (b.r - off),
      y: top ? off - cameraY : y + along,
      vx: top ? randomBetween(-70, 70) : inward.x * out,
      vy: top ? out : randomBetween(-90, 50),
      r: randomBetween(0.5, 0.8 + b.r * 0.06),
      t: randomBetween(0.3, 0.9),
      g: 160,
      a: randomBetween(0.4, 0.95),
      drag: 2.5,
    });
  }
  balls = balls.filter((a) => a !== b);
}

/* two loose balls push each other away; the heavier one gives way less */
function bounceApart(a, b) {
  const reach = (a.r + b.r) * 0.95,
    dx = b.x - a.x,
    dy = b.y - a.y,
    d = Math.hypot(dx, dy);
  if (d >= reach) return;
  const nx = d ? dx / d : 0,
    ny = d ? dy / d : 1,
    ma = a.r ** 3,
    mb = b.r ** 3,
    ka = mb / (ma + mb),
    kb = 1 - ka,
    gap = (reach - d) * 0.6;
  a.x -= nx * gap * ka;
  a.y -= ny * gap * ka;
  b.x += nx * gap * kb;
  b.y += ny * gap * kb;
  /* a crowd never squeezes a ball out of view */
  a.x = clamp(a.x, a.r, viewWidth - a.r);
  b.x = clamp(b.x, b.r, viewWidth - b.r);
  const into = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
  if (into >= 0) return;
  const push = into * (into < -60 ? 1.3 : 1);
  a.vx += push * nx * ka;
  a.vy += push * ny * ka;
  b.vx -= push * nx * kb;
  b.vy -= push * ny * kb;
  if (into < -200) addBurst(a.x + dx / 2, a.y + dy / 2, 3, 40);
}

/* the ball glances off a snowman and sets it swaying */
function bounceOffSnowman(a, c) {
  /* the original scene leaves the bottom ball to the sideways push below */
  for (const q of endless ? c : c.slice(1)) {
    /* a ball that has just come off still sits pressed into the one it left */
    const reach = (q.r + a.r) * (a.from === c[0] ? 0.83 : 0.94),
      d = Math.hypot(a.x - q.x, a.y - q.y);
    if (d >= reach) continue;
    let nx = d ? (a.x - q.x) / d : 0,
      ny = d ? (a.y - q.y) / d : -1;
    /* never balances on the very top */
    if (Math.abs(nx) < 0.15) nx = nx < 0 ? -0.15 : 0.15;
    const l = Math.hypot(nx, ny);
    nx /= l;
    ny /= l;
    a.x = q.x + nx * reach;
    a.y = q.y + ny * reach;
    /* and is never squeezed down into the ground */
    if (isOverGround(a.x)) a.y = Math.min(a.y, restingY(a));
    const into = a.vx * nx + a.vy * ny;
    if (into < 0) {
      a.vx -= into * 1.3 * nx;
      a.vy -= into * 1.3 * ny;
      if (q !== c[0]) c[0].swayV += into * nx * (a.from === c[0] ? 0.08 : 0.3);
    }
  }
}

function collideBalls() {
  const R = balls.filter((b) => !b.below && !b.tilt && held?.b !== b);
  const carrying = new Set(balls.map((b) => b.below));
  for (const a of R)
    for (const b of R) {
      if (!carrying.has(a) && !carrying.has(b) && Math.abs(a.x - b.x) > a.r + b.r) continue;
      if (a === b || a.tilt || b.tilt || !balls.includes(a) || !balls.includes(b)) continue;
      /* a ball set down against a standing snowman stays where it was put */
      if ((a.placed && ballAbove(b) && !b.from) || (b.placed && ballAbove(a) && !a.from)) continue;
      const cb = Math.abs(a.x - b.x) < 160 ? wholeStack(b) : [b];
      if (endless && !ballAbove(a) && a.from === b && cb.length > 1) bounceOffSnowman(a, cb);
      else if (!ballAbove(a) && cb.length > 1 && a.from !== b) {
        /* a thrown ball knocks a snowman down, one that merely drops past it does not */
        const v = Math.hypot(a.vx, a.vy * 0.25),
          hit = cb.findIndex((q) => Math.hypot(q.x - a.x, q.y - a.y) < (q.r + a.r) * 0.94);
        if (!unbreakable && v > (cb.length > 2 ? 130 : 300) && hit >= 0) {
          if (endless) {
            /* knocked over from where it was hit */
            toppleStack(cb, Math.max(1, hit), Math.sign(a.vx || cb[hit].x - a.x) || 1);
            bounceOffSnowman(a, cb);
            if (a.r < 9) shatterBall(a);
            continue;
          }
          a.vx *= -0.25;
          a.vy = -60;
          collapseSnowman(b, b.x - a.x || 1);
          if (a.r < 9) shatterBall(a);
          continue;
        }
        bounceOffSnowman(a, cb);
      }
      if (endless && !(ballAbove(a) && ballAbove(b))) {
        if (a.x <= b.x && !ballAbove(a) && !ballAbove(b)) bounceApart(a, b);
        continue;
      }
      if (a.x > b.x) continue;
      const dx = b.x - a.x,
        m = (a.r + b.r) * 0.9,
        d = Math.hypot(dx, b.y - a.y);
      if (d < m) {
        const p = (m - d) * 0.5,
          wa = ballAbove(a) ? 0 : ballAbove(b) ? 2 : 1;
        a.x -= p * wa;
        b.x += p * (2 - wa) * (ballAbove(b) ? 0 : 1);
        const v = (a.vx + b.vx) / 2;
        if (!ballAbove(a)) a.vx = v * 0.8;
        if (!ballAbove(b)) b.vx = v * 0.8;
      }
    }
}

function updateFaces(dt) {
  for (const b of balls) {
    b.st += dt;
    b.age += dt;
    const k = Math.min(1, dt * 7),
      dx = look.x - b.x,
      dy = look.y - cameraY - b.y;
    b.fx += ((Math.abs(dx) < 14 ? dx / 60 : clamp(dx / 70, -1, 1)) - b.fx) * k;
    b.fy += (clamp(dy / 170, -1, 1) - b.fy) * k;
  }
}
/* wind lifts snow off sharp, tall crests */

function driftFromCrests(dt) {
  if (!reducedMotion)
    for (let i = 8; i < snowHeights.length - 8; i++)
      if (
        snowHeights[i] > 25 &&
        snowHeights[i] >= snowHeights[i - 1] &&
        snowHeights[i] > snowHeights[i + 1]
      ) {
        const l = snowHeights[i] - snowHeights[i - 7],
          r = snowHeights[i] - snowHeights[i + 7],
          s = r > l ? 1 : -1;
        if (Math.max(l, r) > snowHeights[i] * 0.42 && Math.random() < dt * 15)
          specks.push({
            x: worldLeft + i * COLUMN_WIDTH + s,
            y: groundAt(worldLeft + i * COLUMN_WIDTH) - snowHeights[i] + randomBetween(0, 2),
            vx: s * randomBetween(14, 40),
            vy: randomBetween(-9, 3),
            r: randomBetween(0.5, 1.2),
            t: randomBetween(0.8, 2),
            g: 7,
            a: randomBetween(0.4, 0.95),
            w: randomBetween(0, 9),
          });
      }
}

function updateSpecks(dt, t) {
  for (const p of specks) {
    p.t -= dt;
    if (p.drag) {
      const q = Math.exp(-p.drag * dt);
      p.vx *= q;
      p.vy *= q;
    }
    p.vy += p.g * dt;
    p.x += p.vx * dt;
    p.y += (p.vy + (p.w ? Math.sin(t * 3 + p.w) * 7 : 0)) * dt;
  }
  specks = specks.filter((p) => p.t > 0);
}
