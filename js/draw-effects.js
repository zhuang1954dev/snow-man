/* 繪製積雪、雪塊與崩塌 */
function drawSnow() {
  const L = snowHeights.length,
    yt = (i) => groundAt(worldLeft + i * COLUMN_WIDTH) - snowHeights[i],
    sag = (i) => {
      let a = 0,
        n = 0;
      for (let k = -8; k <= 8; k += 2) {
        a += snowHeights[clamp(i + k, 0, L - 1)];
        n++;
      }
      return Math.min(7, Math.max(0, a / n - 3) * 0.17);
    };
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(worldLeft, groundAt(worldLeft) + 1);
  for (let i = 0; i < L; i++) ctx.lineTo(worldLeft + i * COLUMN_WIDTH, yt(i));
  ctx.lineTo(worldRight, groundAt(worldRight) + 1);
  for (let i = L - 1; i >= 0; i -= 2) {
    const e = clamp(edgeDistance(i) / 8, 0, 1);
    ctx.lineTo(
      worldLeft + i * COLUMN_WIDTH,
      groundAt(worldLeft + i * COLUMN_WIDTH) + 0.6 + sag(i) * (0.35 + 0.65 * e),
    );
  }
  ctx.closePath();
  ctx.fillStyle = groundFill();
  ctx.fill();
  ctx.clip();
  if (wornLook('theme')?.feed)
    drawKernels((x) => yt(clamp(Math.round((x - worldLeft) / COLUMN_WIDTH), 0, L - 1)));
  ctx.fillStyle = grainPattern;
  ctx.fillRect(0, groundY - MAX_DEPTH - 12, viewWidth, MAX_DEPTH + 44);
  /* folded shadow planes on the lee side of tall drifts */
  for (let i = 6; i < L - 6; i++) {
    if (snowHeights[i] < 24) continue;
    let peak = true;
    for (let k = -14; k <= 14; k++)
      if (
        (snowHeights[i + k] || 0) > snowHeights[i] ||
        (k < 0 && snowHeights[i + k] === snowHeights[i])
      )
        peak = false;
    if (!peak) continue;
    const x = worldLeft + i * COLUMN_WIDTH,
      q = snowHeights[i],
      y = yt(i),
      a = falls.reduce(
        (v, f) => (Math.abs(f.mx - x) < f.mw * 1.6 ? Math.min(v, smoothstep(f.z * 1.3)) : v),
        clamp((q - 24) / 10, 0, 1),
      );
    ctx.globalAlpha = a;
    const fade = (c) => {
      const v = ctx.createLinearGradient(x, 0, x + q * 1.25, 0);
      v.addColorStop(0, c);
      v.addColorStop(0.5, c);
      v.addColorStop(1, '#00000000');
      return v;
    };
    ctx.fillStyle = fade('#0000000d');
    ctx.beginPath();
    ctx.moveTo(x - 1, y - 3);
    ctx.lineTo(x + q * 0.08, y + q * 0.26);
    ctx.lineTo(x - q * 0.2, y + q * 0.62);
    ctx.lineTo(x - q * 0.34, groundY + 26);
    ctx.lineTo(x + q * 2.4, groundY + 26);
    ctx.lineTo(x + q * 1.5, y - 3);
    ctx.fill();
    ctx.fillStyle = fade('#0000000b');
    ctx.beginPath();
    ctx.moveTo(x + q * 0.1, y);
    ctx.lineTo(x + q * 0.3, y + q * 0.34);
    ctx.lineTo(x + q * 0.16, y + q * 0.58);
    ctx.lineTo(x + q * 0.5, groundY + 26);
    ctx.lineTo(x + q * 2.4, groundY + 26);
    ctx.lineTo(x + q * 1.5, y);
    ctx.fill();
    ctx.fillStyle = '#ffffff40';
    ctx.beginPath();
    ctx.moveTo(x - q * 0.3, y + q * 0.3);
    ctx.lineTo(x + q * 0.06, y + q * 0.27);
    ctx.lineTo(x - q * 0.2, y + q * 0.6);
    ctx.lineTo(x - q * 0.5, y + q * 0.62);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

const traceChunk = (r, s) => {
  const P = [];
  for (let i = 0; i < 7; i++) {
    const a = ((i + 0.35 * Math.sin(s * 7 + i * 3)) / 7) * TAU,
      q = r * (0.98 + 0.2 * Math.sin(s * 5 + i * 2.3));
    P.push([Math.cos(a) * q, Math.sin(a) * q * 0.86]);
  }
  ctx.beginPath();
  for (let i = 0; i < 7; i++) {
    const a = P[i],
      b = P[(i + 1) % 7];
    ctx[i ? 'quadraticCurveTo' : 'moveTo'](
      ...(i
        ? [a[0], a[1], (a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
        : [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]),
    );
  }
  ctx.quadraticCurveTo(P[0][0], P[0][1], (P[0][0] + P[1][0]) / 2, (P[0][1] + P[1][1]) / 2);
  ctx.closePath();
};

function drawFall(f) {
  if (f.t >= 1) return;
  const t = f.t,
    Ht = fallHeight(f),
    n = f.N,
    mid = 4 * t * (1 - t),
    A = [],
    B = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n,
      k = smoothstep(t * 1.4 - u * 0.4),
      w = f.mw * 0.97 * Math.sqrt(-Math.log(clamp(u, 0.012, 1))),
      cx = f.mx - f.x,
      lean = f.dir * u * u * Ht * 0.16 * mid;
    const rough =
        mid * (Math.sin(u * 15 + f.p) * 0.9 + Math.sin(u * 31 + f.p * 3) * 0.45) * (1 - u),
      y = f.gy - u * Ht;
    A.push([f.x + lerp(f.L[i], cx - w, k) + lean - rough, y]);
    B.push([f.x + lerp(f.R[i], cx + w, k) + lean + rough * 0.8, y]);
  }
  for (const q of [...A, ...B]) {
    /* the skirt lies on the snow around it */
    const x = (q[0] = lerp(q[0], clamp(q[0], worldLeft + 1, worldRight - 1), smoothstep(t * 2))),
      i = clamp(columnAt(x), 0, snowHeights.length - 1),
      u = (f.gy - q[1]) / Ht,
      k = smoothstep(t * 2.1 - u * 1.1);
    q[1] += (groundAt(x) - (f.g0[i] || 0) - f.gy) * (1 - smoothstep(u * 2.2));
    q[1] = lerp(q[1], Math.max(q[1], groundAt(x) - maxDepthAt(i)), k);
  }
  const pts = [...A, ...B.reverse()];
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(A[0][0], A[0][1] + 5);
  for (let i = 0; i < pts.length - 1; i++)
    ctx.quadraticCurveTo(
      pts[i][0],
      pts[i][1],
      (pts[i][0] + pts[i + 1][0]) / 2,
      (pts[i][1] + pts[i + 1][1]) / 2,
    );
  ctx.lineTo(B[0 + B.length - 1][0], B[B.length - 1][1] + 5);
  ctx.closePath();
  ctx.fillStyle = groundFill();
  ctx.fill();
  /* coloured balls turn back into plain snow on the way down */
  const color = wornLook('theme')?.color;
  if (color) {
    ctx.globalAlpha = 1 - smoothstep(t * 1.3);
    ctx.fillStyle = color;
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.clip();
  ctx.save();
  ctx.translate(f.x, f.gy - Ht);
  ctx.globalAlpha = 0.6;
  ctx.fillStyle = grainPattern;
  ctx.fillRect(-150, -10, 300, Ht + 20);
  ctx.restore();
  const q = ctx.createLinearGradient(f.x - f.mw * 0.2, 0, f.x + f.mw * 1.3, 0);
  q.addColorStop(0, '#00000000');
  q.addColorStop(1, '#0000001f');
  ctx.globalAlpha = 1 - smoothstep(t * 1.5 - 0.4);
  ctx.fillStyle = q;
  ctx.fillRect(f.x - 150, f.gy - Ht - 5, 300, Ht + 15);
  ctx.restore();
}

function drawParts(f, t) {
  if (f.t > 1.9) return;
  const k = Math.min(1, f.t),
    e = Math.pow(k, 1.35),
    Ht = fallHeight(f),
    line = f.gy - f.mh * 0.2,
    r = f.r;
  /* everything is swallowed at an uneven snow line */
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(f.x - 150, line - 160);
  ctx.lineTo(f.x + 150, line - 160);
  for (let x = 150; x >= -150; x -= 5)
    ctx.lineTo(f.x + x, line + Math.sin(x * 0.21 + f.p) * 1.5 + Math.sin(x * 0.5) * 0.7);
  ctx.clip();
  if (k < 0.45) {
    const z = 1 - k / 0.45,
      F = f.face;
    ctx.save();
    ctx.translate(
      f.x + F.x + F.f * r * 0.17 + f.dir * k * 4,
      f.gy - F.v * Ht - r * 0.12 + F.e * r * 0.12,
    );
    ctx.fillStyle = '#333';
    for (const q of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(q * r * (0.31 + k * 0.3), -r * 0.13, r * 0.11 * z, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }
  for (const p of f.parts) {
    const y = f.gy - p.v * Ht * (1 - 0.42 * e) + Math.pow(Math.max(0, f.t - 0.6), 1.5) * 26,
      x = f.x + p.x + p.dx * e;
    ctx.save();
    ctx.translate(x, y);
    if (p.k === 'arm') {
      ctx.scale(p.s, 1);
      ctx.rotate(1.05 * Math.min(1, k * 1.5));
      drawTwig(f.body, p.s);
    } else {
      ctx.rotate(p.rot * e);
      if (p.k === 'scarf') drawScarf(r * (1 - 0.06 * e), t);
      else if (p.k === 'neck') wornLook('extra')?.draw(r);
      else if (p.k === 'chest') wornLook('extra')?.draw(f.body);
      else if (p.k === 'hat') wornLook('hat')?.draw(r);
      else
        drawNose(r, lerp(f.face.f, Math.sign(f.face.f || 1) * 0.5, k), f.face.e * (1 - k));
    }
    ctx.restore();
  }
  ctx.restore();
}

const drawChip = (p, r, a) => {
  ctx.globalAlpha = a;
  ctx.beginPath();
  ctx.ellipse(p.x, p.y, r * 1.25, r * 0.8, (p.p || p.w || 0) * 3, 0, TAU);
  ctx.fill();
};
