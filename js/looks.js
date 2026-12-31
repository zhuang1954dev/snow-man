/* 成就：無限堆疊疊到 10 顆，之後每多 5 顆，解鎖一款雪人外觀 */
const LOOKS_KEY = 'snow-man-looks';

/* in the order they unlock; one of each kind can be worn, but any number of motions */
const LOOKS = [
  { id: 'beanie', kind: 'hat', name: '毛線帽', draw: drawBeanie },
  { id: 'blue', kind: 'scarf', name: '藍圍巾', color: '#5b86a8', shade: '#466d8c' },
  { id: 'buttons', kind: 'extra', name: '鈕扣' },
  { id: 'ice', kind: 'snow', name: '冰藍雪球', color: '#b9d8e8' },
  { id: 'wave', kind: 'motion', name: '揮手', seconds: 2.4 },
  { id: 'santa', kind: 'hat', name: '聖誕帽', draw: drawSantaHat },
  {
    id: 'stripes',
    kind: 'scarf',
    name: '條紋圍巾',
    color: '#5f9474',
    shade: '#497a5c',
    mark: '#eeeae0',
  },
  { id: 'bell', kind: 'extra', name: '鈴鐺' },
  { id: 'pink', kind: 'snow', name: '粉紅雪球', color: '#efc7d0' },
  { id: 'nod', kind: 'motion', name: '點頭', seconds: 1.6 },
  { id: 'bunny', kind: 'hat', name: '兔耳朵', draw: drawBunnyEars },
  {
    id: 'dots',
    kind: 'scarf',
    name: '圓點圍巾',
    color: '#d98a9c',
    shade: '#bd6f82',
    mark: '#fff4ee',
    dotted: true,
  },
  { id: 'mittens', kind: 'extra', name: '手套' },
  { id: 'gold', kind: 'snow', name: '金色雪球', color: '#e6c578' },
  { id: 'wink', kind: 'motion', name: '眨單眼', seconds: 0.7 },
];

const LOOK_KINDS = { hat: '帽子', scarf: '圍巾', extra: '配件', snow: '雪球', motion: '動作' };

/* ids of what the player has put on, shared by every snowman in both scenes */
let worn = [],
  reached = 0, /* the most balls ever stacked without the shield; only those unlock looks */
  toastTimer = 0;

const looksUnlockedAt = (n) => clamp(Math.floor((n - 5) / 5), 0, LOOKS.length),
  unlockedLooks = () => LOOKS.slice(0, looksUnlockedAt(reached)),
  wornLook = (kind) => LOOKS.find((l) => l.kind === kind && worn.includes(l.id));

const saveLooks = () => writeSave(LOOKS_KEY, JSON.stringify({ worn, reached }));

/* unlocks what this height brings and tells so; a snowman the shield has helped does not count */
function unlockLooks(c) {
  if (!endless || unbreakable || c.length <= reached || c.some((b) => b.guarded)) return '';
  const before = reached;
  reached = c.length;
  saveLooks();
  const fresh = unlockedLooks().slice(looksUnlockedAt(before));
  if (!fresh.length) return '';
  const text = `解鎖外觀：${fresh.map((l) => l.name).join('、')}`,
    toast = byId('toast');
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.hidden = true), 4500);
  showLooks();
  return `${text}。`;
}

function loadLooks() {
  try {
    const d = JSON.parse(readSave(LOOKS_KEY));
    if (d?.reached > 0) reached = d.reached;
    /* a record from before there were looks counts too, unless the shield was on */
    if (best && !best.guarded) reached = Math.max(reached, best.n);
    if (Array.isArray(d?.worn))
      worn = unlockedLooks().flatMap((l) => (d.worn.includes(l.id) ? l.id : []));
  } catch {}
}

/* tapping a look puts it on, tapping it again takes it off */
function toggleLook(look) {
  if (worn.includes(look.id)) worn = worn.filter((id) => id !== look.id);
  else {
    if (look.kind !== 'motion')
      worn = worn.filter((id) => LOOKS.find((l) => l.id === id).kind !== look.kind);
    worn.push(look.id);
  }
  saveLooks();
  showLooks();
}

const lookButtons = new Map();

function buildLooksPanel() {
  for (const [kind, title] of Object.entries(LOOK_KINDS)) {
    const row = document.createElement('div'),
      label = document.createElement('span');
    label.textContent = title;
    row.append(label);
    for (const look of LOOKS.filter((l) => l.kind === kind)) {
      const b = document.createElement('button');
      b.onclick = () => toggleLook(look);
      lookButtons.set(look, b);
      row.append(b);
    }
    byId('looks-panel').append(row);
  }
}

function showLooks() {
  byId('looks-panel').hidden = !dressing;
  const open = unlockedLooks();
  for (const [look, b] of lookButtons) {
    const known = open.includes(look);
    b.disabled = !known;
    b.textContent = known ? look.name : '？';
    if (known) b.removeAttribute('aria-label');
    else b.setAttribute('aria-label', '尚未解鎖');
    b.setAttribute('aria-pressed', worn.includes(look.id));
  }
}

/* every so often a snowman makes one of the chosen motions by itself; it never affects balance */
function updateMotions(dt) {
  if (reducedMotion) return;
  const motions = LOOKS.filter((l) => l.kind === 'motion' && worn.includes(l.id));
  for (const b of balls) {
    if (b.motion) {
      b.motion.t += dt / b.motion.look.seconds;
      if (b.motion.t >= 1) b.motion = null;
      continue;
    }
    if (!motions.length || !b.below || ballAbove(b)) continue;
    b.rest = (b.rest ?? randomBetween(1, 5)) - dt;
    if (b.rest > 0) continue;
    b.rest = randomBetween(5, 16);
    b.motion = {
      look: motions[Math.floor(Math.random() * motions.length)],
      t: 0,
      side: Math.random() < 0.5 ? -1 : 1,
    };
  }
}

/* how far into a motion the snowman is: null, or its progress and a soft start and end */
const motionOf = (b, id) =>
  b.motion?.look.id === id
    ? { ...b.motion, ease: smoothstep(b.motion.t * 5) * smoothstep((1 - b.motion.t) * 5) }
    : null;

const fillDot = (x, y, r, color) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fill();
};

/* hats are drawn around the middle of a head with radius r */
function drawBeanie(r) {
  fillDot(0, -r * 1.42, r * 0.2, '#e9e4d8');
  ctx.fillStyle = '#4f7c96';
  ctx.beginPath();
  ctx.moveTo(-r * 0.8, -r * 0.62);
  ctx.bezierCurveTo(-r * 0.78, -r * 1.55, r * 0.78, -r * 1.55, r * 0.8, -r * 0.62);
  ctx.fill();
  ctx.strokeStyle = '#e9e4d8';
  ctx.lineCap = 'round';
  ctx.lineWidth = r * 0.25;
  ctx.beginPath();
  ctx.moveTo(-r * 0.76, -r * 0.6);
  ctx.quadraticCurveTo(0, -r * 0.76, r * 0.76, -r * 0.6);
  ctx.stroke();
}

function drawSantaHat(r) {
  ctx.fillStyle = '#c4473a';
  ctx.beginPath();
  ctx.moveTo(-r * 0.76, -r * 0.62);
  ctx.quadraticCurveTo(-r * 0.4, -r * 1.75, r * 0.35, -r * 1.7);
  ctx.quadraticCurveTo(r * 0.95, -r * 1.6, r * 1.08, -r * 1.02);
  ctx.quadraticCurveTo(r * 0.75, -r * 1.3, r * 0.55, -r * 1.2);
  ctx.quadraticCurveTo(r * 0.72, -r * 0.95, r * 0.76, -r * 0.62);
  ctx.fill();
  fillDot(r * 1.08, -r * 0.98, r * 0.19, '#f2f2f0');
  ctx.strokeStyle = '#f2f2f0';
  ctx.lineCap = 'round';
  ctx.lineWidth = r * 0.27;
  ctx.beginPath();
  ctx.moveTo(-r * 0.76, -r * 0.6);
  ctx.quadraticCurveTo(0, -r * 0.76, r * 0.76, -r * 0.6);
  ctx.stroke();
}

function drawBunnyEars(r) {
  for (const s of [-1, 1]) {
    ctx.save();
    ctx.translate(s * r * 0.4, -r * 0.8);
    ctx.rotate(s * 0.16);
    ctx.fillStyle = '#d8cfc8';
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.55, r * 0.25, r * 0.72, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = '#dc9aa6';
    ctx.beginPath();
    ctx.ellipse(0, -r * 0.5, r * 0.12, r * 0.5, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }
}

/* down the front of the ball below the head */
function drawButtons(r) {
  for (const y of [-0.12, 0.2, 0.52]) fillDot(0, r * y, r * 0.09, '#3d3a38');
}

/* hangs at the neck, around the middle of the scarf */
function drawBell(r) {
  fillDot(0, r * 0.42, r * 0.23, '#dcae4c');
  ctx.strokeStyle = '#8f6a24';
  ctx.lineCap = 'round';
  ctx.lineWidth = Math.max(0.8, r * 0.05);
  ctx.beginPath();
  ctx.moveTo(-r * 0.14, r * 0.42);
  ctx.lineTo(r * 0.14, r * 0.42);
  ctx.moveTo(0, r * 0.47);
  ctx.lineTo(0, r * 0.58);
  ctx.stroke();
}

/* over the fingers of a twig arm, in the colour of the scarf */
function drawMitten(r) {
  ctx.fillStyle = wornLook('scarf')?.color ?? SCARF_COLOR;
  ctx.beginPath();
  ctx.ellipse(r * 0.56, -r * 0.42, r * 0.21, r * 0.27, 0.2, 0, TAU);
  ctx.ellipse(r * 0.76, -r * 0.33, r * 0.09, r * 0.17, 0.9, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = '#f2f2f0';
  ctx.lineCap = 'round';
  ctx.lineWidth = r * 0.12;
  ctx.beginPath();
  ctx.moveTo(r * 0.36, -r * 0.2);
  ctx.lineTo(r * 0.62, -r * 0.13);
  ctx.stroke();
}

/* stripes or dots inside the shape that was just filled: around the neck, or the hanging end */
function markScarf(look, r, hanging) {
  if (!look?.mark) return;
  ctx.save();
  ctx.clip();
  ctx.fillStyle = look.mark;
  for (let i = -3; i <= 3; i++) {
    const odd = i % 2 !== 0;
    if (look.dotted)
      fillDot(
        r * (hanging ? (odd ? 0.11 : -0.1) : i * 0.25),
        r * (hanging ? 0.68 + i * 0.15 : odd ? 0 : 0.18),
        r * 0.065,
        look.mark,
      );
    else if (hanging) ctx.fillRect(-r, r * (0.6 + i * 0.26), r * 2, r * 0.11);
    else ctx.fillRect(r * (i * 0.27 - 0.055), -r, r * 0.11, r * 2);
  }
  ctx.restore();
}

buildLooksPanel();

byId('looks-panel').addEventListener('pointerdown', (e) => e.stopPropagation());
