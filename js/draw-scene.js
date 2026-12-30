/* 繪製背景與整個畫面 */
const hillOffset = (x, a, p) =>
  a *
  (Math.sin(x * 0.0052 + p) +
    0.45 * Math.sin(x * 0.0131 + p * 2.3) +
    0.18 * Math.sin(x * 0.037 + p));

function drawPine(c, x, y, z, ink, snow, k, sd) {
  const n = 4,
    w = z * 0.27;
  c.fillStyle = ink[1];
  c.fillRect(x - z * 0.022, y - z * 0.1, z * 0.044, z * 0.14);
  for (let i = 0; i < n; i++) {
    /* widest tier first */
    const u = i / n,
      bw = w * (1 - u * 0.72),
      by = y - z * (0.07 + u * 0.72),
      ty = by - z * (0.36 - u * 0.07),
      j = Math.sin(sd + i * 2.1) * z * 0.012;
    const tier = () => {
      c.beginPath();
      c.moveTo(x + j * 0.3, ty);
      c.quadraticCurveTo(x + bw * 0.35 + j, by - z * 0.11, x + bw + j, by);
      c.quadraticCurveTo(x + bw * 0.55, by + z * 0.035, x + bw * 0.28, by + z * 0.004);
      c.quadraticCurveTo(x, by + z * 0.045, x - bw * 0.32, by + z * 0.006);
      c.quadraticCurveTo(x - bw * 0.6, by + z * 0.036, x - bw + j, by - z * 0.004);
      c.quadraticCurveTo(x - bw * 0.35 + j, by - z * 0.11, x + j * 0.3, ty);
      c.closePath();
    };
    c.save();
    tier();
    c.fillStyle = ink[0];
    c.fill();
    c.clip();
    c.fillStyle = '#00000020';
    c.beginPath();
    c.moveTo(x + bw * 0.1, ty);
    c.lineTo(x + bw * 1.2, ty);
    c.lineTo(x + bw * 1.2, by + z * 0.1);
    c.lineTo(x + bw * 0.22, by + z * 0.1);
    c.fill();
    if (k > 0) {
      const d = (by - ty) * (0.18 + 0.5 * k);
      c.fillStyle = snow;
      c.beginPath();
      c.moveTo(x - bw * 1.1, ty - 2);
      c.lineTo(x + bw * 1.1, ty - 2);
      for (let q = 6; q >= -6; q--) {
        const v = q / 6;
        c.lineTo(
          x + v * bw,
          ty + d * (1 + 0.62 * Math.abs(v)) + Math.sin(sd * 3 + q * 1.9 + i) * z * 0.016,
        );
      }
      c.fill();
    }
    c.restore();
  }
}

function paintBackdrop() {
  backdrop = document.createElement('canvas');
  backdrop.width = viewWidth * pixelRatio;
  backdrop.height = viewHeight * pixelRatio;
  const c = backdrop.getContext('2d');
  c.scale(pixelRatio, pixelRatio);
  paintedFrost = frost;
  const q = c.createLinearGradient(0, 0, 0, groundY);
  q.addColorStop(0, '#151617');
  q.addColorStop(1, '#232527');
  c.fillStyle = q;
  c.fillRect(0, 0, viewWidth, viewHeight);
  const big = clamp(viewHeight * 0.2, 100, 190);
  const layer = (y, a, p, fill, snow, trees, ink, tsnow, seed) => {
    const top = (x) => y + hillOffset(x, a, p);
    for (const [u, z] of trees) {
      const x = u * viewWidth;
      drawPine(c, x, top(x) + z * 0.03, z * big, ink, tsnow, frost, seed + u * 40);
    }
    c.fillStyle = fill;
    c.beginPath();
    c.moveTo(0, viewHeight);
    for (let x = 0; x <= viewWidth + 6; x += 6) c.lineTo(x, top(x));
    c.lineTo(viewWidth + 6, viewHeight);
    c.fill();
    c.fillStyle = snow;
    c.beginPath();
    c.moveTo(0, top(0));
    for (let x = 0; x <= viewWidth + 6; x += 6) c.lineTo(x, top(x) - frost * 2);
    for (let x = viewWidth + 6; x >= 0; x -= 6)
      c.lineTo(x, top(x) + frost * (3.5 + 2.5 * Math.sin(x * 0.05 + p)));
    c.fill();
  };
  const row = (gap, z0, z1, sd, skip = () => false) => {
    const o = [],
      n = Math.ceil(viewWidth / gap);
    for (let i = 0; i <= n; i++) {
      const r = Math.abs(Math.sin(sd + i * 12.9898) * 43758.5453) % 1,
        r2 = Math.abs(Math.sin(sd + i * 78.233) * 12543.123) % 1,
        u = (i + 0.15 + r * 0.7) / n;
      if (!skip(u)) o.push([u, z0 + (z1 - z0) * r2]);
    }
    return o;
  };
  layer(
    groundY - big * 0.52,
    13,
    1,
    '#242628',
    '#4b4e51',
    row(34, 0.2, 0.36, 3),
    ['#2a2c2f', '#222426'],
    '#45484b',
    1,
  );
  layer(
    groundY - big * 0.2,
    9,
    4,
    '#2a2c2e',
    '#66696b',
    row(84, 0.5, 0.78, 8, (u) => u > 0.3 && u < 0.66),
    ['#313537', '#25282a'],
    '#74777a',
    2,
  );
  /* the bare ground under the snow */
  c.fillStyle = '#35322e';
  c.beginPath();
  c.moveTo(0, viewHeight);
  for (let x = 0; x <= viewWidth + 4; x += 4) c.lineTo(x, groundAt(x));
  c.lineTo(viewWidth + 4, viewHeight);
  c.fill();
  c.fillStyle = '#2e2b28';
  c.beginPath();
  c.moveTo(0, viewHeight);
  for (let x = 0; x <= viewWidth + 6; x += 6)
    c.lineTo(x, groundY + (viewHeight - groundY) * 0.4 + hillOffset(x, 7, 2));
  c.lineTo(viewWidth + 6, viewHeight);
  c.fill();
  c.fillStyle = '#272523';
  c.beginPath();
  c.moveTo(0, viewHeight);
  for (let x = 0; x <= viewWidth + 6; x += 6)
    c.lineTo(x, groundY + (viewHeight - groundY) * 0.74 + hillOffset(x, 8, 5));
  c.lineTo(viewWidth + 6, viewHeight);
  c.fill();
  for (let i = 0, n = Math.round(viewWidth / 38); i < n; i++) {
    const a = Math.abs(Math.sin(i * 91.7 + 2) * 997) % 1,
      b = Math.abs(Math.sin(i * 37.1 + 5) * 991) % 1,
      z = 2 + b * 4.5;
    c.save();
    c.translate(((i + a) / n) * viewWidth, groundY + 30 + b * (viewHeight - groundY - 38));
    c.rotate((a - 0.5) * 0.7);
    c.fillStyle = '#45413c';
    c.beginPath();
    c.ellipse(0, 0, z * 1.35, z * 0.8, 0, 0, TAU);
    c.fill();
    c.fillStyle = '#5450489c';
    c.beginPath();
    c.ellipse(-z * 0.25, -z * 0.25, z * 0.75, z * 0.32, 0, 0, TAU);
    c.fill();
    c.restore();
  }
  c.globalAlpha = 0.1;
  c.fillStyle = c.createPattern(grainTile, 'repeat');
  c.fillRect(0, groundY - 10, viewWidth, viewHeight - groundY + 10);
}

function render(t) {
  if (!backdrop || Math.abs(frost - paintedFrost) > 0.03) paintBackdrop();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (cameraY) {
    ctx.fillStyle = '#151617';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(backdrop, 0, Math.round(cameraY * pixelRatio));
  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  drawSurprise();
  drawWindLines();
  ctx.fillStyle = '#b9b9b7';
  for (const f of flakes) if (!f.off) drawChip(f, f.r, f.a);
  ctx.globalAlpha = 1;
  ctx.translate(0, cameraY);
  const roots = balls.filter((b) => !b.below);
  for (const b of roots) if (held?.b !== b && !b.fly) drawSnowman(b, t);
  falls.forEach(drawFall);
  lumps.forEach((p) => {
    if (p.sink) {
      ctx.fillStyle = SNOW_COLOR;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      traceChunk(p.r, p.p);
      ctx.fill();
      ctx.restore();
    }
  });
  drawSnow();
  drawLitter(true);
  for (const b of roots) if (held?.b === b || b.fly) drawSnowman(b, t);
  falls.forEach((f) => drawParts(f, t));
  ctx.fillStyle = SNOW_COLOR;
  for (const p of lumps)
    if (!p.sink) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      traceChunk(p.r, p.p);
      ctx.fill();
      ctx.fillStyle = '#00000014';
      ctx.beginPath();
      ctx.ellipse(p.r * 0.25, p.r * 0.3, p.r * 0.55, p.r * 0.4, 0.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = SNOW_COLOR;
      ctx.restore();
    }
  drawLitter(false);
  ctx.fillStyle = SNOW_COLOR;
  for (const p of specks) drawChip(p, p.r, p.a * Math.min(1, p.t * 2.5));
  ctx.globalAlpha = 1;
}
