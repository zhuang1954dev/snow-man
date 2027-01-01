/* 繪製雪球與雪人 */
const grainTile = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  for (let i = 0; i < 1900; i++) {
    const a = randomBetween(0.05, 0.2),
      px = randomBetween(0, 256),
      py = randomBetween(0, 256),
      r = randomBetween(0.5, 1.7);
    x.fillStyle = `rgba(${i % 5 ? '120,120,120' : '255,255,255'},${i % 5 ? a : 0.3})`;
    x.beginPath();
    x.ellipse(px, py, r, r * randomBetween(0.5, 1), randomBetween(0, 3), 0, TAU);
    x.fill();
  }
  return c;
})();

const grainPattern = ctx.createPattern(grainTile, 'repeat');

grainPattern.setTransform(new DOMMatrix().scale(0.5));

const traceBall = (r, s, n = 64) => {
  ctx.beginPath();
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * TAU,
      q =
        r *
        (1 +
          0.035 * Math.sin(2 * a + s[0]) +
          0.03 * Math.sin(3 * a + s[1]) +
          0.016 * Math.sin(5 * a + s[2]));
    ctx[i ? 'lineTo' : 'moveTo'](Math.cos(a) * q, Math.sin(a) * q);
  }
  ctx.closePath();
};

/* front draws what a theme puts around the ball, squashing along with it */
function drawBall(b, next, theme, front) {
  const k = b.sq * Math.exp(-9 * b.st) * Math.cos(24 * b.st);
  ctx.save();
  ctx.translate(b.x, b.y + b.r * k);
  ctx.scale(1 + k, 1 - k);
  ctx.save();
  ctx.rotate(b.rot);
  traceBall(b.r, b.s);
  ctx.restore();
  ctx.save();
  ctx.clip();
  ctx.fillStyle = theme?.color ?? SNOW_COLOR;
  ctx.fillRect(-30, -30, 60, 60);
  theme?.paint?.(b.r, !next);
  /* chicks are flat colour: no snow grain, no grey shading */
  if (theme?.front) {
    ctx.restore();
    front?.();
    ctx.restore();
    return;
  }
  ctx.save();
  ctx.rotate(b.rot);
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = grainPattern;
  ctx.fillRect(-30, -30, 60, 60);
  ctx.restore();
  /* one soft shadow plane at lower right */
  const sh = ctx.createRadialGradient(
    -b.r * 0.4,
    -b.r * 0.5,
    b.r * 0.7,
    -b.r * 0.3,
    -b.r * 0.4,
    b.r * 1.65,
  );
  sh.addColorStop(0, '#00000000');
  sh.addColorStop(1, '#00000026');
  ctx.fillStyle = sh;
  ctx.fillRect(-30, -30, 60, 60);
  if (next) {
    const q = ctx.createLinearGradient(0, -b.r, 0, -b.r * 0.35);
    q.addColorStop(0, '#00000022');
    q.addColorStop(1, '#00000000');
    ctx.fillStyle = q;
    ctx.fillRect(-30, -30, 60, 60);
  }
  ctx.restore();
  ctx.restore();
}

function drawArm(b, s, k, t, turn, greet) {
  if (k <= 0) return;
  const r = b.r,
    hello = greet?.side === s ? greet.ease * (0.15 + 0.35 * Math.sin(greet.t * TAU * 3.5)) : 0,
    wave = Math.sin(t * 1.3 + s) * 0.04 - hello;
  ctx.save();
  ctx.translate(b.x, b.y);
  ctx.rotate(turn);
  ctx.translate(s * r * 0.82, r * 0.02);
  ctx.scale(s * k, k);
  ctx.rotate(wave);
  drawTwig(r, s);
  ctx.restore();
}

/* the right hand is the one that holds things */
function drawTwig(r, s) {
  ctx.strokeStyle = TWIG_COLOR;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = Math.max(1.7, r * 0.17);
  ctx.beginPath();
  ctx.moveTo(-r * 0.05, r * 0.1);
  ctx.quadraticCurveTo(r * 0.3, r * 0.12, r * 0.52, -r * 0.22);
  ctx.stroke();
  ctx.lineWidth = Math.max(1.5, r * 0.15);
  ctx.beginPath();
  ctx.moveTo(r * 0.5, -r * 0.2);
  ctx.lineTo(r * 0.5, -r * 0.46);
  ctx.moveTo(r * 0.5, -r * 0.2);
  ctx.lineTo(r * 0.78, -r * 0.34);
  ctx.stroke();
  const extra = wornLook('extra');
  if (extra?.on === 'hands' || (extra?.on === 'hand' && s > 0)) extra.draw(r);
}

function drawNose(r, f, e) {
  /* foreshortened: short when it points at you */
  const l = r * (0.24 + 0.62 * Math.abs(f)),
    s = f < 0 ? -1 : 1,
    w = r * 0.13;
  ctx.save();
  ctx.rotate(s * e * 0.55 * Math.abs(f) + (1 - Math.min(1, Math.abs(f) * 3)) * e * 1.1 * s);
  ctx.scale(s, 1);
  ctx.fillStyle = SCARF_COLOR;
  ctx.beginPath();
  ctx.moveTo(-r * 0.06, -w);
  ctx.quadraticCurveTo(l * 0.5, -w * 1.05, l, -w * 0.1);
  ctx.quadraticCurveTo(l * 1.04, w * 0.25, l * 0.94, w * 0.35);
  ctx.quadraticCurveTo(l * 0.4, w * 1.15, -r * 0.04, w);
  ctx.quadraticCurveTo(-r * 0.17, 0, -r * 0.06, -w);
  ctx.fill();
  ctx.fillStyle = SCARF_SHADE + '70';
  ctx.beginPath();
  ctx.moveTo(-r * 0.04, w);
  ctx.quadraticCurveTo(l * 0.4, w * 1.15, l * 0.94, w * 0.35);
  ctx.quadraticCurveTo(l * 0.4, w * 0.35, -r * 0.09, w * 0.3);
  ctx.fill();
  ctx.restore();
}

function drawScarf(r, t) {
  const sw = Math.sin(t * 1.5) * 0.03 + wind * 0.05,
    look = wornLook('scarf');
  ctx.save();
  /* a chick's scarf has a short end, clear of the face below */
  const chick = wornLook('theme')?.front;
  ctx.translate(r * (chick ? 0.68 : 0.42), r * 0.1);
  if (chick) ctx.scale(0.7, 0.5);
  ctx.rotate(-0.14 + sw);
  ctx.fillStyle = look?.shade ?? SCARF_SHADE;
  ctx.beginPath();
  ctx.moveTo(-r * 0.24, 0);
  ctx.lineTo(r * 0.24, 0);
  ctx.lineTo(r * 0.27, r * 1.12);
  ctx.quadraticCurveTo(0, r * 1.2, -r * 0.23, r * 1.13);
  ctx.closePath();
  ctx.fill();
  markScarf(look, r, true);
  ctx.restore();
  ctx.fillStyle = '#00000018';
  ctx.beginPath();
  ctx.ellipse(0, r * 0.3, r * 0.78, r * 0.14, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = look?.color ?? SCARF_COLOR;
  ctx.beginPath();
  ctx.moveTo(-r * 0.86, -r * 0.27);
  ctx.quadraticCurveTo(0, -r * 0.05, r * 0.85, -r * 0.3);
  ctx.quadraticCurveTo(r * 0.94, 0, r * 0.88, r * 0.2);
  ctx.quadraticCurveTo(0, r * 0.44, -r * 0.86, r * 0.22);
  ctx.quadraticCurveTo(-r * 0.93, 0, -r * 0.86, -r * 0.27);
  ctx.fill();
  markScarf(look, r);
  if (chick) {
    ctx.strokeStyle = CHICK_INK;
    ctx.lineWidth = r * 0.08;
    ctx.stroke();
  }
}

/* with no twig arms, what hands hold sits by the wings of the ball below the head */
function drawWingExtra(b, extra, k) {
  for (const s of extra.on === 'hands' ? [-1, 1] : [1]) {
    ctx.save();
    ctx.translate(s * b.r * 0.47, b.r * 0.46);
    ctx.scale(s * k, k);
    extra.draw(b.r);
    ctx.restore();
  }
}

function drawPlainFace(r, f, e, k, shut, dizzy) {
  ctx.fillStyle = '#333';
  for (const s of [-1, 1]) {
    if (dizzy?.ease > 0.4) {
      drawSpiralEye(s * r * 0.31, -r * 0.13, r * 0.2 * k, dizzy.t * TAU * 4);
      continue;
    }
    ctx.beginPath();
    ctx.ellipse(
      s * r * 0.31,
      -r * 0.13,
      r * 0.105 * k,
      (shut(s) ? 0.025 : 0.115) * r * k,
      0,
      0,
      TAU,
    );
    ctx.fill();
  }
  ctx.translate(f * r * 0.12, r * 0.16);
  ctx.scale(k, k);
  drawNose(r, f, e);
}

function drawSnowman(b, t) {
  const c = stackFrom(b),
    n = c.length,
    top = c[n - 1],
    r = top.r,
    k = n > 1 ? easeOutBack((top.age - 0.28) / 0.3) : 0,
    body = c[n - 2],
    turn = b.tilt?.angle ?? 0,
    dressed = wornLook('theme'),
    /* a lone ball is still snow, except with the chick theme: it is a chick already */
    theme = n > 1 || dressed?.front ? dressed : undefined,
    extra = wornLook('extra'),
    /* a lone snowball shows no motion left over from the chick theme */
    moving = (id) => (n > 1 || theme ? motionOf(top, id) : null),
    greet = moving('wave'),
    nod = moving('nod'),
    doze = moving('doze'),
    dizzy = moving('dizzy'),
    /* a dizzy head reels from side to side */
    reel = dizzy ? dizzy.ease * Math.sin(dizzy.t * TAU * 3) * r * 0.12 : 0,
    dip = nod ? nod.ease * Math.sin(nod.t * TAU) ** 2 : doze ? dozeDip(doze.t) : 0,
    blink = (t * 0.8 + top.s[0]) % 4.2 < 0.1,
    wink = moving('wink')?.side,
    shut = (s) => blink || wink === s || doze?.ease > 0.4 || dizzy?.ease > 0.4;
  /* what floats beside the head, in front of it */
  const drawOverHead = () => {
    if (!doze && !dizzy) return;
    ctx.save();
    ctx.translate(top.x + reel, top.y);
    if (doze) drawSnores(r, doze);
    else drawDizzyStars(r, dizzy, true);
    ctx.restore();
  };
  if (n > 1 && !theme?.front) {
    drawArm(body, -1, k, t, turn, greet);
    drawArm(body, 1, k, t, turn, greet);
  }
  c.forEach((a, i) => {
    /* a lone chick tumbles as it rolls and falls; stacked ones stand as drawn, and start from
       there when they come loose */
    if (theme?.front && n > 1) a.rot = turn;
    const angle = n > 1 ? turn : a.rot;
    ctx.save();
    if (a === top) {
      ctx.translate(reel, dip * r * 0.14);
      if (dizzy) {
        ctx.save();
        ctx.translate(a.x, a.y);
        drawDizzyStars(r, dizzy, false);
        ctx.restore();
      }
    }
    drawBall(a, i < n - 1, theme, () => {
      theme.front(a, t, angle, greet ? greet.ease * 0.6 : 0, a === top);
      if (a === top && n > 1) return;
      if (n < 2) ctx.rotate(angle);
      ctx.translate(0, -a.r * 0.06 + (a === top ? dip * a.r * 0.2 : 0));
      theme.face(a.r, a === top ? shut : () => (t * 0.8 + a.s[0]) % 4.2 < 0.1);
    });
    ctx.restore();
  });
  if (n < 2) return drawOverHead();
  if (k <= 0) return;
  if (extra?.on === 'chest') {
    ctx.save();
    ctx.translate(body.x, body.y);
    ctx.rotate(turn);
    ctx.scale(k, k);
    extra.draw(body.r);
    ctx.restore();
  }
  if (theme?.front && (extra?.on === 'hand' || extra?.on === 'hands')) {
    ctx.save();
    ctx.translate(body.x, body.y);
    ctx.rotate(turn);
    drawWingExtra(body, extra, k);
    ctx.restore();
  }
  if (n > 2 || extra?.on === 'neck') {
    ctx.save();
    ctx.translate(top.x, top.y);
    ctx.rotate(turn);
    ctx.translate(0, r * 0.93);
    ctx.scale(k, k);
    if (n > 2) drawScarf(r, t);
    if (extra?.on === 'neck') extra.draw(r);
    ctx.restore();
  }
  const f = top.fx,
    e = top.fy;
  ctx.save();
  ctx.translate(top.x + reel, top.y + dip * r * 0.14);
  ctx.rotate(turn);
  ctx.save();
  ctx.translate(f * r * 0.17, -r * 0.12 + e * r * 0.12 + dip * r * 0.2);
  if (theme) {
    ctx.scale(k, k);
    theme.face(r, shut);
  } else drawPlainFace(r, f, e, k, shut, dizzy);
  ctx.restore();
  ctx.translate(f * r * 0.05, dip * r * 0.08);
  ctx.scale(k, k);
  wornLook('hat')?.draw(r);
  ctx.restore();
  drawOverHead();
}
