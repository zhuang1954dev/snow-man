/* 彩蛋：雪人疊到 10 顆，之後每多 5 顆，夜空播放一段；小雞主題換成穀倉版本 */
const SURPRISES = [
  { name: '流星', seconds: 5, make: makeStars, draw: drawStars },
  { name: '極光', seconds: 6, make: () => null, draw: drawAurora },
  { name: '煙火', seconds: 6, make: makeFireworks, draw: drawFireworks },
  { name: '聖誕老人', seconds: 6, make: () => null, draw: drawSleigh },
];

let surprise = null;

/* 10 balls bring the first surprise, every 5 more the next */
const surprisesAt = (n) => (n < 10 ? 0 : Math.floor((n - 10) / 5) + 1);

/* each snowman, known by its bottom ball, gets every surprise only once; returns what appeared */
function celebrateHeight(root, n) {
  const count = surprisesAt(n);
  if (!endless || count <= root.surprises) return '';
  root.surprises = count;
  const set = inBarn() ? BARN_SURPRISES : SURPRISES,
    kind = set[(count - 1) % set.length];
  if (!kind) return '';
  surprise = { kind, t: 0, parts: kind.make() };
  return `${inBarn() ? '穀倉裡' : '夜空'}出現了${kind.name}。`;
}

function updateSurprise(dt) {
  if (!surprise) return;
  surprise.t += dt;
  if (surprise.t >= surprise.kind.seconds) surprise = null;
}

/* drawn on the sky itself, so it stays in view however far the camera has moved up.
   The night ones go over the darkness, the rest behind the snowmen */
function drawSurprise(night = false) {
  /* one that belongs to another theme than the worn one is not shown */
  if (!surprise || !!surprise.kind.night !== night) return;
  if (BARN_SURPRISES.includes(surprise.kind) !== inBarn()) return;
  const { kind, t, parts } = surprise,
    fade = smoothstep(t / 0.6) * smoothstep((kind.seconds - t) / 0.9);
  ctx.save();
  /* with reduced motion a still picture fades in and out */
  kind.draw(reducedMotion ? kind.seconds * 0.45 : t, fade, parts, kind.seconds);
  ctx.restore();
}

function makeStars() {
  return Array.from({ length: 16 }, (_, i) => ({
    at: i * 0.25 + randomBetween(0, 0.2),
    x: randomBetween(0.15, 1.15),
    y: randomBetween(-0.05, 0.28),
    size: randomBetween(0.6, 1.3),
  }));
}

function drawStars(t, fade, stars) {
  ctx.lineCap = 'round';
  for (const s of stars) {
    const k = (t - s.at) / 0.9;
    if (k <= 0 || k >= 1) continue;
    const far = k * viewHeight * 0.4,
      x = s.x * viewWidth - far * 0.9,
      y = s.y * viewHeight + far * 0.45,
      tail = 90 * s.size * Math.sin(k * Math.PI),
      g = ctx.createLinearGradient(x, y, x + tail * 0.9, y - tail * 0.45);
    g.addColorStop(0, '#fff');
    g.addColorStop(1, '#ffffff00');
    ctx.globalAlpha = fade * Math.sin(k * Math.PI);
    ctx.strokeStyle = g;
    ctx.lineWidth = 2.2 * s.size;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + tail * 0.9, y - tail * 0.45);
    ctx.stroke();
  }
}

function drawAurora(t, fade) {
  const bands = [
    ['#6fcf9f', 0.12, 0.34, 0.9, 0],
    ['#5bb8b4', 0.05, 0.27, 1.3, 2],
    ['#9a7bc4', 0.18, 0.24, 1.1, 4],
  ];
  for (const [color, top, tall, freq, p] of bands) {
    const y0 = viewHeight * top,
      h = viewHeight * tall,
      wave = (x) =>
        Math.sin((x / viewWidth) * 5 * freq + t * 0.7 + p) * h * 0.22 +
        Math.sin((x / viewWidth) * 11 * freq - t * 0.5 + p) * h * 0.08,
      g = ctx.createLinearGradient(0, y0 - h * 0.2, 0, y0 + h * 1.2);
    g.addColorStop(0, `${color}00`);
    g.addColorStop(0.6, `${color}88`);
    g.addColorStop(1, `${color}00`);
    ctx.globalAlpha = fade * (0.75 + 0.25 * Math.sin(t * 1.4 + p));
    ctx.fillStyle = g;
    /* thin columns that ride the wave, so both edges fade out softly */
    const snap = (x) => Math.round(x * pixelRatio) / pixelRatio;
    for (let x = 0; x < viewWidth; x += 4) {
      const y = wave(x);
      ctx.translate(0, y);
      ctx.fillRect(snap(x), y0 - h * 0.2, snap(x + 4) - snap(x), h * 1.4);
      ctx.translate(0, -y);
    }
  }
}

function makeFireworks() {
  const colors = ['#e8a33d', SCARF_COLOR, '#7fb7d6', '#8fcf9f', '#e6e6e6'];
  return Array.from({ length: 9 }, (_, i) => ({
    at: i * 0.48,
    x: randomBetween(0.14, 0.86),
    y: randomBetween(0.12, 0.36),
    r: randomBetween(0.1, 0.17),
    turn: randomBetween(0, 1),
    color: colors[i % colors.length],
  }));
}

function drawFireworks(t, fade, shells) {
  const size = Math.min(viewWidth, viewHeight);
  for (const s of shells) {
    const age = t - s.at,
      x = s.x * viewWidth,
      y = s.y * viewHeight;
    if (age <= 0) continue;
    ctx.fillStyle = s.color;
    if (age < 0.5) {
      /* the rocket on its way up */
      const k = 1 - (1 - age / 0.5) ** 2;
      ctx.globalAlpha = fade * 0.8;
      ctx.beginPath();
      ctx.arc(x, lerp(viewHeight * 0.6, y, k), 1.8, 0, TAU);
      ctx.fill();
      continue;
    }
    const k = (age - 0.5) / 1.5;
    if (k >= 1) continue;
    const out = 1 - (1 - k) ** 3;
    ctx.globalAlpha = fade * (1 - k * k);
    for (let ring = 1; ring <= 2; ring++)
      for (let i = 0; i < 18; i++) {
        const a = ((i + s.turn + ring / 2) / 18) * TAU,
          d = size * s.r * out * (ring === 1 ? 1 : 0.58);
        ctx.beginPath();
        ctx.arc(
          x + Math.cos(a) * d,
          y + Math.sin(a) * d + k * k * size * 0.05,
          2.4 * (1 - k * 0.6),
          0,
          TAU,
        );
        ctx.fill();
      }
  }
}

/* a paper-cut sleigh with four reindeer, crossing from left to right */
function drawSleigh(t, fade, _, seconds) {
  const u = clamp(Math.min(viewWidth, viewHeight) / 600, 0.6, 1.1),
    long = 330 * u,
    k = t / seconds,
    x = -40 * u + k * (viewWidth + long + 80 * u),
    at = (back) => ({
      x: x - back * u,
      y: viewHeight * (0.24 - 0.08 * k) + Math.sin(t * 2.2 - back * 0.012) * 7 * u,
    });
  ctx.globalAlpha = fade;
  /* stars drifting off behind the sleigh */
  ctx.fillStyle = '#f0d9a0';
  for (let i = 0; i < 26; i++) {
    const p = at(300 + i * 9),
      twinkle = Math.sin(t * 9 + i * 2.4);
    ctx.globalAlpha = fade * (1 - i / 26) * (0.55 + 0.45 * twinkle);
    ctx.beginPath();
    ctx.arc(p.x, p.y + Math.sin(i * 5.1) * 9 * u + i * 0.5, 1.7 * u, 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = fade;
  /* reins */
  ctx.strokeStyle = SCARF_SHADE;
  ctx.lineWidth = 1.3 * u;
  ctx.beginPath();
  for (let back = 20; back <= 250; back += 10) {
    const p = at(back);
    ctx.lineTo(p.x, p.y - 3 * u);
  }
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const p = at(20 + i * 50);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.scale(u, u);
    drawReindeer(t * 9 + i * 1.3, i === 0);
    ctx.restore();
  }
  const p = at(262);
  ctx.save();
  ctx.translate(p.x, p.y);
  ctx.scale(u, u);
  drawSanta();
  ctx.restore();
}

function drawReindeer(step, leader) {
  ctx.fillStyle = ctx.strokeStyle = '#a98b72';
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.ellipse(0, 0, 12, 6, -0.08, 0, TAU);
  ctx.fill();
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(9, -2);
  ctx.lineTo(15, -12);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(18, -13, 5.5, 3.4, 0.25, 0, TAU);
  ctx.fill();
  ctx.lineWidth = 2.2;
  for (const [x, p] of [
    [8, 0],
    [5, 1.6],
    [-7, 3],
    [-10, 4.4],
  ]) {
    ctx.beginPath();
    ctx.moveTo(x, 3);
    ctx.lineTo(x + Math.sin(step + p) * 6, 14);
    ctx.stroke();
  }
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(15, -16);
  ctx.lineTo(12, -25);
  ctx.moveTo(13.5, -20);
  ctx.lineTo(8, -23);
  ctx.moveTo(17, -16);
  ctx.lineTo(18, -25);
  ctx.moveTo(17.5, -20);
  ctx.lineTo(22, -24);
  ctx.stroke();
  if (leader) {
    ctx.fillStyle = '#f0553a';
    ctx.beginPath();
    ctx.arc(23.5, -12, 2.6, 0, TAU);
    ctx.fill();
  }
}

function drawSanta() {
  const dot = (x, y, r, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, TAU);
    ctx.fill();
  };
  /* sack, then Santa, then the sleigh in front of both */
  dot(-19, -11, 12, '#8a6f5a');
  dot(-16, -23, 4, '#8a6f5a');
  ctx.fillStyle = SCARF_COLOR;
  ctx.beginPath();
  ctx.ellipse(3, -10, 9, 12, 0, 0, TAU);
  ctx.fill();
  dot(5, -25, 6, '#e8c4a8');
  dot(7, -21.5, 5, '#f2f2f0');
  ctx.fillStyle = SCARF_COLOR;
  ctx.beginPath();
  ctx.moveTo(-1.5, -27);
  ctx.quadraticCurveTo(2, -38, -10, -34);
  ctx.quadraticCurveTo(3, -44, 11.5, -28);
  ctx.fill();
  dot(-10, -33.5, 2.8, '#f2f2f0');
  ctx.strokeStyle = '#f2f2f0';
  ctx.lineCap = 'round';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-1, -28);
  ctx.lineTo(11, -28.5);
  ctx.stroke();
  ctx.fillStyle = '#a8402c';
  ctx.beginPath();
  ctx.moveTo(-33, -14);
  ctx.quadraticCurveTo(-26, -5, -12, -5);
  ctx.lineTo(12, -5);
  ctx.quadraticCurveTo(20, -5, 22, -14);
  ctx.quadraticCurveTo(28, 8, 12, 9);
  ctx.lineTo(-20, 9);
  ctx.quadraticCurveTo(-32, 8, -33, -14);
  ctx.fill();
  ctx.strokeStyle = '#d9b36a';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-30, 16);
  ctx.lineTo(20, 16);
  ctx.quadraticCurveTo(31, 16, 29, 6);
  ctx.moveTo(-16, 9);
  ctx.lineTo(-16, 16);
  ctx.moveTo(9, 9);
  ctx.lineTo(9, 16);
  ctx.stroke();
}
