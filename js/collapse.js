/* 雪人崩塌 */
function collapseSnowman(b, dir = 0, extra) {
  const c = wholeStack(b),
    top = c[c.length - 1],
    body = c[c.length - 2],
    neck = c.length > 2;
  if (extra) c.push(extra);
  dir = Math.sign(dir) || (Math.random() < 0.5 ? -1 : 1);
  const x = c[0].x,
    gy = groundAt(x) - heightAt(x, 3),
    A = c.reduce((q, a) => q + Math.PI * a.r * a.r, 0),
    mh = Math.sqrt(A) * 0.9,
    mw = A / (mh * 1.77);
  const H0 = Math.max(...c.map((a) => gy - a.y + a.r)),
    low = gy - c[0].y,
    L = [],
    R = [],
    N = 44;
  for (let i = 0; i <= N; i++) {
    const v = Math.max((i / N) * H0, low);
    let l = 1e9,
      q = -1e9;
    for (const a of c) {
      const d = v - (gy - a.y),
        m = a.r * a.r - d * d;
      if (m >= 0) {
        const e = Math.sqrt(m);
        l = Math.min(l, a.x - x - e);
        q = Math.max(q, a.x - x + e);
      }
    }
    if (l > q) {
      l = (L[i - 1] ?? -2) * 0.6;
      q = (R[i - 1] ?? 2) * 0.6;
    }
    L.push(l);
    R.push(q);
  }
  const mx = clamp(x + dir * 4, worldLeft + 24, worldRight - 24),
    p = randomBetween(0, 6),
    g0 = snowHeights.slice(),
    d0 = new Float32Array(snowHeights.length),
    d1 = new Float32Array(snowHeights.length);
  for (let i = 0; i < snowHeights.length; i++) {
    const u = (worldLeft + i * COLUMN_WIDTH - mx) / mw;
    d0[i] = mh * Math.exp(-u * u);
    const w = u * dir > 0 ? u * 0.84 : u * 1.02; /* slumps further toward the side it fell */
    d1[i] =
      mh *
        0.9 *
        Math.exp(-Math.pow(Math.abs(w), 1.95)) *
        (1 + 0.07 * Math.sin(u * 4.2 + p) + 0.035 * Math.sin(u * 9 + p * 2)) -
      d0[i];
  }
  const f = {
    x,
    gy,
    mx,
    mh,
    mw,
    H0,
    L,
    R,
    N,
    dir,
    p,
    g0,
    d0,
    d1,
    t: 0,
    k: 0,
    z: 0,
    wave: 0,
    r: top.r,
    neck,
    body: body.r,
    face: {
      x: top.x - x,
      v: (gy - top.y) / H0,
      f: top.fx,
      e: top.fy,
    },
    parts: [],
  };
  const lv = (y) => (gy - y) / H0;
  if (neck)
    f.parts.push({
      k: 'scarf',
      v: lv(top.y + top.r * 0.93),
      x: top.x - x,
      dx: dir * 13,
      rot: dir * 1.45,
      s: 1,
    });
  /* the themes have faces without a carrot */
  if (!wornLook('theme'))
    f.parts.push({
      k: 'nose',
      v: lv(top.y + top.r * 0.06),
      x: top.x - x + top.fx * top.r * 0.29,
      dx: -dir * 9,
      rot: -dir * 1.5,
      s: 1,
    });
  const accessory = wornLook('extra')?.on;
  if (accessory === 'chest')
    f.parts.push({ k: accessory, v: lv(body.y), x: body.x - x, dx: dir * 5, rot: dir * 0.7, s: 1 });
  if (accessory === 'neck')
    f.parts.push({
      k: accessory,
      v: lv(top.y + top.r * 0.93),
      x: top.x - x,
      dx: dir * 7,
      rot: dir * 0.9,
      s: 1,
    });
  if (wornLook('hat'))
    f.parts.push({ k: 'hat', v: lv(top.y), x: top.x - x, dx: dir * 6, rot: dir * 0.8, s: 1 });
  /* chicks have no twig arms to drop */
  for (const q of wornLook('theme')?.front ? [] : [-1, 1])
    f.parts.push({
      k: 'arm',
      v: lv(body.y),
      x: body.x - x + q * body.r * 0.82,
      dx: q * 9,
      rot: q * 1.05,
      s: q,
    });
  falls.push(f);
  balls = balls.filter((a) => !c.includes(a));
  if (held && c.includes(held.b)) held = null;
  announce('雪人垮成了一堆雪。');
}

const fallHeight = (f) => lerp(f.H0, f.mh * 0.98, Math.pow(Math.min(1, f.t), 1.65));
/* clumps break off low first, then from the middle as the weight comes down */

function shedClumps(f, n, v0, v1, pow) {
  for (let i = 0; i < n; i++) {
    const q = i % 2 ? 1 : -1,
      u = randomBetween(v0, v1),
      k = Math.round(u * f.N),
      y = f.gy - u * fallHeight(f),
      big = Math.random() < 0.3,
      sp = randomBetween(22, 105) * pow * (q === f.dir ? 1.25 : 0.8),
      x = f.x + (q < 0 ? f.L[k] : f.R[k]),
      vy = randomBetween(-115, -15) * pow;
    addClump(x, y, q * sp, vy, big ? randomBetween(2.6, 3.9) : randomBetween(1.1, 2.3));
    if (big)
      addClump(
        x + randomBetween(-3, 3),
        y + randomBetween(-3, 3),
        q * sp * randomBetween(0.85, 1.1),
        vy * randomBetween(0.85, 1.1),
        randomBetween(1.2, 2.4),
      );
  }
}

function addPowder(f, n) {
  for (let i = 0; i < n; i++) {
    const q = Math.random() < 0.5 ? -1 : 1;
    specks.push({
      x: f.mx + q * randomBetween(0.5, 1.5) * f.mw,
      y: f.gy - randomBetween(0, 7),
      vx: q * randomBetween(12, 85),
      vy: randomBetween(-42, -4),
      r: randomBetween(0.4, 1.1),
      t: randomBetween(0.35, 0.95),
      g: 55,
      a: randomBetween(0.3, 0.8),
      drag: 3,
    });
  }
}

function updateFalls(dt) {
  for (const f of falls) {
    f.t += dt / FALL_SECONDS;
    if (f.wave < 1) {
      f.wave = 1;
      shedClumps(f, 7, 0.08, 0.3, 1);
    }
    if (f.wave < 2 && f.t > 0.35) {
      f.wave = 2;
      shedClumps(f, 6, 0.25, 0.6, 0.9);
    }
    if (f.wave < 3 && f.t > 0.72) {
      f.wave = 3;
      shedClumps(f, 3, 0.4, 0.75, 0.6);
      addPowder(f, reducedMotion ? 0 : 26);
    }
    const k = smoothstep((f.t - 0.12) / 0.88),
      dk = k - f.k;
    f.k = k;
    const z = 1 - Math.pow(1 - clamp(((f.t - 1) * FALL_SECONDS) / 0.85, 0, 1), 2.4),
      dz = z - f.z;
    f.z = z;
    if (dk || dz)
      for (let i = 0; i < snowHeights.length; i++) {
        const v = f.d0[i] * dk + f.d1[i] * dz;
        if (v > 0) addSnow(i, v);
        else if (v < 0) snowHeights[i] = Math.max(Math.min(snowHeights[i], 1), snowHeights[i] + v);
      }
  }
  falls = falls.filter((f) => f.z < 1);
  for (const p of lumps) {
    p.vy += 560 * dt;
    p.x += p.vx * dt;
    const on = isOverGround(p.x) && p.y < groundAt(p.x) + 12,
      gy = on ? groundAt(p.x) - heightAt(p.x, 2) : 1e9;
    if (p.hit < 2) {
      p.y += p.vy * dt;
      p.rot += p.spin * dt + p.vx * dt * 0.05;
      if (p.y + p.r * 0.6 > gy) {
        p.y = gy - p.r * 0.6;
        p.hit = p.vy > 95 && !p.hit ? 1 : 2;
        p.vy = p.hit === 1 ? -p.vy * 0.24 : 0;
        p.vx *= 0.62;
      }
    } else if (!on) {
      p.hit = 1;
      p.vy = 20;
    } else {
      /* tumbles downhill, comes to rest, then settles into the surface */
      const sl =
        groundAt(p.x + 4) - heightAt(p.x + 4, 2) - (groundAt(p.x - 4) - heightAt(p.x - 4, 2));
      if (Math.abs(sl) > 2.5) p.vx += clamp(sl, -14, 14) * 34 * dt;
      p.vx *= Math.pow(0.035, dt);
      p.rot += (p.vx * dt) / p.r;
      p.vy = 0;
      if (Math.abs(p.vx) < 16) p.sink += dt * 3.2;
      p.y = gy - p.r * 0.6 + p.sink;
      if (p.sink > p.r * 1.5) {
        const c = columnAt(p.x);
        for (let q = -4; q <= 4; q++) addSnow(c + q, p.r * 0.2 * (1 - Math.abs(q) / 5));
        p.r = 0;
      }
    }
  }
  lumps = lumps.filter((p) => p.r && p.y < viewHeight + 9);
}
