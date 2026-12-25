/* 每一步的模擬 */
function update(dt, t) {
  wind = Math.sin(t * 0.35) * 0.5 + Math.sin(t * 0.9 + 1) * 0.3;
  updateFlakes(dt, t);
  accumulateSnow(dt, t);
  updateFalls(dt);
  relaxSnow();
  updateHeldBall(dt);
  updateFreeBalls(dt);
  collideBalls();
  updateStacks(dt);
  updateFaces(dt);
  driftFromCrests(dt);
  updateSpecks(dt, t);
}

function updateFlakes(dt, t) {
  for (const f of flakes) {
    f.y += f.v * dt;
    f.x += (Math.sin(t * 0.7 + f.p) * 7 + wind * 9) * dt;
    f.p += dt * 0.2;
    let hit = isOverGround(f.x) && f.y > groundAt(f.x) - heightAt(f.x) && f.y < groundAt(f.x) + 14;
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
    held.dx *= z;
    held.dy *= z;
    const k = 1 - Math.exp(-dt * 48),
      x = clamp(px + (held.x + held.dx - px) * k, b.r, viewWidth - b.r),
      ty = held.y + held.dy;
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
    b.vy += ((b.y - py) / dt - b.vy) * a;
  }
}

function updateFreeBalls(dt) {
  for (const b of [...balls]) {
    if (b.below || held?.b === b || !balls.includes(b)) continue;
    const px = b.x,
      was = b.y + b.r;
    b.vy += 1150 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (hitsSideEdge(b)) {
      smashAgainstEdge(b);
      continue;
    }
    if (b.fly && !ballAbove(b) && b.vy > 0 && tryStack(b)) continue;
    if (isOverGround(b.x) && was < groundAt(b.x) + 12) {
      const y = restingY(b);
      if (b.y >= y) {
        const hard = b.vy;
        b.y += (y - b.y) * (1 - Math.exp(-dt * 28));
        if (b.y - y > 4) b.y = y + 4;
        if (hard > 620 && b.r < 9 && !ballAbove(b)) {
          shatterBall(b);
          continue;
        }
        if (hard > 200) {
          addBurst(b.x, y + b.r, 5);
          b.sq = Math.min(0.2, hard / 3200);
          b.st = 0;
        }
        b.vy = hard > 330 ? -hard * 0.16 : 0;
        if (!b.vy) b.fly = false;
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

/* a ball thrown into the left or right side of the screen breaks apart */
function hitsSideEdge(b) {
  const speed = 60;
  return (b.x - b.r <= 0 && b.vx < -speed) || (b.x + b.r >= viewWidth && b.vx > speed);
}

function smashAgainstEdge(b) {
  for (const q of wholeStack(b)) breakOnWall(q, b.vx, b.vy);
}

/* the pieces add up to about the size of the ball, so a big ball leaves big debris */
function breakOnWall(b, vx, vy) {
  const inward = vx > 0 ? -1 : 1,
    speed = Math.abs(vx),
    wall = inward > 0 ? 0 : viewWidth;
  let area = b.r * b.r * 0.9;
  while (area > 1) {
    /* a few large chunks first, then more and more small crumbs */
    const r = Math.max(1, b.r * (0.12 + 0.36 * Math.pow(Math.random(), 1.8))),
      angle = randomBetween(0, TAU),
      reach = Math.sqrt(Math.random()) * (b.r - r * 0.5),
      dx = Math.cos(angle) * reach,
      dy = Math.sin(angle) * reach,
      light = 1.3 - r / b.r;
    addClump(
      clamp(b.x + dx, r, viewWidth - r),
      b.y + dy,
      inward * speed * randomBetween(0.04, 0.3) * light + dx * 4,
      vy * 0.35 + dy * 6 * light + randomBetween(-90, 20),
      r,
    );
    area -= r * r;
  }
  /* powder that sprays off the point of impact */
  for (let i = 0; i < b.r * b.r * 0.3; i++)
    specks.push({
      x: clamp(b.x + inward * -b.r, wall - 1, wall + 1) + inward * randomBetween(1, 4),
      y: b.y + randomBetween(-b.r, b.r),
      vx: inward * randomBetween(10, 40 + speed * 0.25),
      vy: randomBetween(-90, 50),
      r: randomBetween(0.5, 0.8 + b.r * 0.06),
      t: randomBetween(0.3, 0.9),
      g: 160,
      a: randomBetween(0.4, 0.95),
      drag: 2.5,
    });
  balls = balls.filter((a) => a !== b);
}

function collideBalls() {
  const R = balls.filter((b) => !b.below && held?.b !== b);
  for (const a of R)
    for (const b of R) {
      if (a === b || !balls.includes(a) || !balls.includes(b)) continue;
      const cb = wholeStack(b);
      if (!ballAbove(a) && cb.length > 1) {
        /* a thrown ball knocks a snowman down */
        const v = Math.hypot(a.vx, a.vy);
        if (
          v > (cb.length > 2 ? 130 : 300) &&
          cb.some((q) => Math.hypot(q.x - a.x, q.y - a.y) < (q.r + a.r) * 0.94)
        ) {
          a.vx *= -0.25;
          a.vy = -60;
          collapseSnowman(b, b.x - a.x || 1);
          if (a.r < 9) shatterBall(a);
          continue;
        }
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

function updateStacks(dt) {
  for (const b of balls)
    if (!b.below)
      for (let p = b, a = ballAbove(b); a; p = a, a = ballAbove(a)) {
        a.off *= 1 - Math.min(1, dt * 9);
        const ty = p.y - (p.r + a.r) * 0.83;
        a.x = p.x + a.off;
        a.y += (ty - a.y) * Math.min(1, dt * 30);
        if (Math.abs(a.y - ty) > 50) a.y = ty;
        a.rot += (Math.round(a.rot / TAU) * TAU - a.rot) * Math.min(1, dt * 10);
      }
}

function updateFaces(dt) {
  for (const b of balls) {
    b.st += dt;
    b.age += dt;
    const k = Math.min(1, dt * 7),
      dx = look.x - b.x,
      dy = look.y - b.y;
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
