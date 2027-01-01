/* 天空：背景綁定視角的高度，每升高 10 顆雪球換一層，依序是夜空、雲層、星空與月亮、銀河、太空 */
/* ten full-size balls, pressed together as they are in a snowman */
const SKY_HEIGHT = 10 * MAX_RADIUS * 2 * 0.83;

const SKIES = [
  { top: [21, 22, 23], low: [35, 37, 39] },
  { top: [26, 33, 43], low: [52, 63, 77] },
  { top: [14, 20, 38], low: [39, 51, 77] },
  { top: [12, 13, 31], low: [45, 38, 74] },
  { top: [5, 6, 12], low: [21, 20, 42] },
];

/* which sky is showing, set only by how far up the view is; a fraction lies between two skies */
/* the same skies on Halloween, in purple and orange */
const SPOOKY_SKIES = [
  { top: [41, 27, 60], low: [126, 68, 52] },
  { top: [49, 30, 66], low: [122, 66, 74] },
  { top: [30, 17, 52], low: [98, 48, 80] },
  { top: [22, 11, 42], low: [80, 36, 84] },
  { top: [10, 5, 18], low: [48, 20, 48] },
];

let skyLevel = 0,
  skyArt = null,
  skyArtSpooky = false;

const skyAt = (up) => clamp(up / SKY_HEIGHT, 0, SKIES.length - 1);

/* the same places every time, so the sky does not change when the window does */
const scatter = (i, seed) => Math.abs(Math.sin(seed + i * 12.9898) * 43758.5453) % 1;

const STARS = Array.from({ length: 230 }, (_, i) => ({
  x: scatter(i, 1),
  y: scatter(i, 2) ** 1.15,
  r: 0.5 + scatter(i, 3) ** 3 * 1.3,
  a: 0.35 + scatter(i, 4) * 0.6,
  p: scatter(i, 5) * TAU,
  /* most come out with the moon, the rest with the milky way and in space */
  from: i < 110 ? 1 : i < 170 ? 2 : 3,
}));

const CLOUDS = Array.from({ length: 11 }, (_, i) => ({
  x: (i + scatter(i, 6) * 0.6) / 11,
  y: 0.1 + ((i * 5) % 11) * 0.047,
  size: 0.7 + scatter(i, 7) * 0.7,
  speed: 3 + scatter(i, 8) * 5,
  color: ['#46525f', '#536170', '#3d4854'][i % 3],
  spooky: ['#5b4168', '#7a4f63', '#4c3860'][i % 3],
  humps: Array.from({ length: 5 }, (_, k) => 0.55 + scatter(i * 5 + k, 9) * 0.45),
}));

function drawSky(t) {
  skyLevel = skyAt(cameraY);
  const dark = spooky(),
    skies = dark ? SPOOKY_SKIES : chicks() ? FARM_SKIES : SKIES,
    at = Math.min(SKIES.length - 2, Math.floor(skyLevel)),
    k = smoothstep(skyLevel - at),
    mix = (side) =>
      `rgb(${skies[at][side].map((v, i) => lerp(v, skies[at + 1][side][i], k)).join(' ')})`,
    g = ctx.createLinearGradient(0, 0, 0, groundY);
  g.addColorStop(0, mix('top'));
  g.addColorStop(1, mix('low'));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, viewWidth, viewHeight);
  if (dark && skyLevel < 1) drawHarvestMoon();
  if (chicks() && skyLevel < 1) drawFarmSun();
  if (!skyLevel) return;
  ctx.save();
  if (reducedMotion) t = 0;
  if (skyLevel > 2) drawMilkyWay();
  if (skyLevel > 1) drawNightStars(t);
  if (skyLevel > 1 && skyLevel < 3) drawMoon();
  if (skyLevel > 3) drawPlanets();
  if (skyLevel < 3) drawClouds(t);
  ctx.restore();
}

/* things come down from above and sink away below, as if the view were rising past them */
const sinkOf = (level) =>
  reducedMotion
    ? 0
    : smoothstep(Math.abs(skyLevel - level)) * Math.sign(skyLevel - level) * viewHeight * 0.3;

const showOf = (level) => smoothstep(1 - Math.abs(skyLevel - level));

function drawNightStars(t) {
  ctx.fillStyle = '#eef0f6';
  for (const s of STARS) {
    const show = smoothstep(skyLevel - s.from);
    if (!show) continue;
    ctx.globalAlpha = show * s.a * (0.8 + 0.2 * Math.sin(t * 1.3 + s.p));
    ctx.beginPath();
    ctx.arc(s.x * viewWidth, s.y * viewHeight, s.r, 0, TAU);
    ctx.fill();
  }
}

function drawClouds(t) {
  const u = clamp(viewWidth / 900, 0.55, 1.15),
    sink = sinkOf(1);
  /* some of the cloud stays below the moon */
  ctx.globalAlpha =
    skyLevel < 1 ? smoothstep(skyLevel) : 0.35 * smoothstep(3 - skyLevel) + 0.65 * showOf(1);
  for (const c of CLOUDS) {
    const wide = 190 * c.size * u,
      span = viewWidth + wide * 2,
      x = ((c.x * span + t * c.speed) % span) - wide,
      y = c.y * viewHeight + sink,
      step = wide / c.humps.length;
    ctx.fillStyle = spooky() ? c.spooky : chicks() ? '#ffffff' : c.color;
    ctx.beginPath();
    /* a flat foot with round ends, then the humps on it */
    const foot = step * 0.32,
      half = wide / 2 - foot;
    ctx.arc(x - half, y - step * 0.18, foot, TAU / 4, TAU * 0.75);
    ctx.arc(x + half, y - step * 0.18, foot, -TAU / 4, TAU / 4);
    ctx.closePath();
    c.humps.forEach((h, i) => {
      const cx = x + (i - 2) * step * 0.78,
        r = step * h * (1 - Math.abs(i - 2) * 0.17);
      ctx.moveTo(cx + r, y - step * 0.3);
      ctx.arc(cx, y - step * 0.3, r, 0, TAU);
    });
    ctx.fill();
  }
}

const skyDisc = (x, y, r, color) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
};

function drawMoon() {
  const r = clamp(Math.min(viewWidth, viewHeight) * 0.075, 26, 52),
    x = viewWidth * 0.7,
    y = viewHeight * 0.29 + sinkOf(2),
    show = showOf(2),
    [halo, face, spots] = spooky()
      ? ['#f2a14e', '#eba75a', '#d98f45']
      : ['#dcd8c4', '#dedac8', '#c6c1ad'];
  const g = ctx.createRadialGradient(x, y, r, x, y, r * 3);
  g.addColorStop(0, `${halo}2e`);
  g.addColorStop(1, `${halo}00`);
  ctx.globalAlpha = show;
  skyDisc(x, y, r * 3, g);
  skyDisc(x, y, r, face);
  for (const [dx, dy, s] of [
    [-0.35, -0.25, 0.24],
    [0.3, 0.1, 0.17],
    [-0.1, 0.45, 0.2],
    [0.35, -0.45, 0.11],
    [-0.6, 0.25, 0.1],
  ])
    skyDisc(x + dx * r, y + dy * r, s * r, spots);
}

/* a soft band made of many faint specks and blots, painted once and then only shown */
function paintMilkyWay() {
  skyArtSpooky = spooky();
  const art = document.createElement('canvas'),
    c = art.getContext('2d'),
    long = Math.hypot(viewWidth, viewHeight);
  art.width = viewWidth;
  art.height = viewHeight;
  c.translate(viewWidth / 2, viewHeight * 0.36);
  c.rotate(-Math.atan2(viewHeight * 0.55, viewWidth));
  const blot = (x, y, r, color, a) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, `${color}00`);
    c.globalAlpha = a;
    c.fillStyle = g;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  };
  const half = clamp(viewHeight * 0.13, 60, 130);
  for (let i = 0; i < 60; i++)
    blot(
      (scatter(i, 11) - 0.5) * long,
      (scatter(i, 12) - 0.5) * half,
      half * (0.6 + scatter(i, 13) * 0.6),
      (skyArtSpooky ? ['#a66fc4', '#d9803f', '#c45f8a'] : ['#8f86c9', '#6f8ac4', '#b58bb8'])[i % 3],
      0.13,
    );
  /* dark lanes along the middle */
  for (let i = 0; i < 26; i++)
    blot(
      (scatter(i, 14) - 0.5) * long,
      (scatter(i, 15) - 0.5) * half * 0.35,
      half * (0.2 + scatter(i, 16) * 0.3),
      '#0c0d1f',
      0.4,
    );
  c.fillStyle = '#f0eefa';
  for (let i = 0; i < 700; i++) {
    const side = scatter(i, 17) + scatter(i, 18) + scatter(i, 19) - 1.5;
    c.globalAlpha = 0.25 + scatter(i, 20) * 0.55;
    c.beginPath();
    c.arc((scatter(i, 21) - 0.5) * long, side * half * 1.1, 0.3 + scatter(i, 22) * 0.6, 0, TAU);
    c.fill();
  }
  return art;
}

function drawMilkyWay() {
  if (skyArt?.width !== viewWidth || skyArt?.height !== viewHeight || skyArtSpooky !== spooky())
    skyArt = paintMilkyWay();
  ctx.globalAlpha = smoothstep(skyLevel - 2) * (1 - 0.6 * smoothstep(skyLevel - 3));
  ctx.drawImage(skyArt, 0, 0, viewWidth, viewHeight);
}

function drawPlanets() {
  const u = clamp(Math.min(viewWidth, viewHeight) * 0.07, 24, 50),
    sink = sinkOf(4),
    /* on Halloween: purple with orange rings, a pumpkin orange one and a sickly green one */
    hue = (plain, dark) => (spooky() ? dark : plain);
  ctx.globalAlpha = showOf(4);
  /* each planet is a disc with flat bands or patches cut to its edge */
  const planet = (x, y, r, color, shapes) => {
    ctx.save();
    ctx.translate(x * viewWidth, y * viewHeight + sink);
    skyDisc(0, 0, r, color);
    ctx.clip();
    for (const [dx, dy, rx, ry, fill] of shapes) {
      ctx.fillStyle = fill;
      ctx.beginPath();
      ctx.ellipse(dx * r, dy * r, rx * r, ry * r, 0, 0, TAU);
      ctx.fill();
    }
    /* the side away from the light */
    ctx.fillStyle = '#00000038';
    ctx.beginPath();
    ctx.arc(0, 0, r * 1.5, 0, TAU);
    ctx.arc(-r * 0.4, -r * 0.3, r * 1.1, 0, TAU, true);
    ctx.fill();
    ctx.restore();
  };
  const ring = (from, to) => {
    ctx.save();
    ctx.translate(viewWidth * 0.26, viewHeight * 0.25 + sink);
    ctx.rotate(-0.32);
    ctx.lineWidth = u * 0.2;
    ctx.strokeStyle = hue('#b9a27a', '#d9803f');
    ctx.beginPath();
    ctx.ellipse(0, 0, u * 1.8, u * 0.5, 0, from, to);
    ctx.stroke();
    ctx.restore();
  };
  ring(Math.PI, TAU);
  planet(0.26, 0.25, u, hue('#cfae78', '#7d5aa6'), [
    [0, -0.45, 1.2, 0.14, hue('#b9935f', '#654688')],
    [0, 0.1, 1.2, 0.12, hue('#dcc08f', '#9371bb')],
    [0, 0.55, 1.2, 0.16, hue('#b9935f', '#654688')],
  ]);
  ring(0, Math.PI);
  planet(0.76, 0.36, u * 0.62, hue('#b85c3e', '#dd8038'), [
    [-0.3, -0.2, 0.4, 0.2, hue('#9c4a32', '#b9622a')],
    [0.35, 0.3, 0.35, 0.18, hue('#9c4a32', '#b9622a')],
    [0, -1, 0.5, 0.25, hue('#e3d3c6', '#5f6b3c')],
  ]);
  planet(0.55, 0.15, u * 0.4, hue('#5a8fb8', '#6d9a52'), [
    [-0.35, -0.2, 0.45, 0.4, hue('#6f9f74', '#507a3e')],
    [0.45, 0.4, 0.4, 0.3, hue('#6f9f74', '#507a3e')],
    [0.1, 0, 0.7, 0.12, hue('#d7e2e8', '#a5c97c')],
  ]);
}
