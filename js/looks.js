/* 成就：無限堆疊疊到 10 顆，之後每多 5 顆，解鎖一款雪人外觀 */
const LOOKS_KEY = 'snow-man-looks';

/* in the order they unlock; one of each kind can be worn; motions can only be previewed, snowmen
   just make them; a theme brings its own hat, scarf and extra along, which are listed in GEAR */
const LOOKS = [
  { id: 'beanie', kind: 'hat', name: '毛線帽', draw: drawBeanie },
  { id: 'blue', kind: 'scarf', name: '藍圍巾', color: '#5b86a8', shade: '#466d8c' },
  { id: 'buttons', kind: 'extra', name: '鈕扣', on: 'chest', draw: drawButtons },
  {
    id: 'pumpkin',
    kind: 'theme',
    name: '南瓜',
    color: '#e08a3c',
    paint: paintPumpkin,
    face: facePumpkin,
    gear: ['witch', 'candycorn', 'pail'],
  },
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
  { id: 'bell', kind: 'extra', name: '鈴鐺', on: 'neck', draw: drawBell },
  {
    id: 'ghost',
    kind: 'theme',
    name: '幽靈',
    color: '#d6cfec',
    paint: paintGhost,
    face: faceGhost,
    gear: ['bats', 'rags', 'lantern'],
  },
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
  { id: 'mittens', kind: 'extra', name: '手套', on: 'hands', draw: drawMitten },
  {
    id: 'skeleton',
    kind: 'theme',
    name: '骷髏',
    color: '#3a3344',
    paint: paintBones,
    face: faceSkull,
    gear: ['tophat', 'crypt', 'bone'],
  },
  { id: 'wink', kind: 'motion', name: '眨單眼', seconds: 0.7 },
];

/* not unlocked by height but by what happens to a snowman: the player leaves it alone for a while,
   or it is thrown up from the ground and lands in one piece */
const DOZE = {
    id: 'doze',
    kind: 'motion',
    name: '打瞌睡',
    seconds: 7,
    hint: '雪人等你等得太久，會怎麼樣？',
  },
  DOZE_AFTER = 60,
  DIZZY = {
    id: 'dizzy',
    kind: 'motion',
    name: '暈眩',
    seconds: 4.5,
    hint: '雪人好像很想飛一次，而且要平安回來。',
  },
  /* how high a throw has to go, as a part of the way from the ground to the top of the screen */
  DIZZY_HEIGHT = 0.4,
  /* found by having this many snowmen standing on the ground at once */
  CHICK = {
    id: 'chick',
    kind: 'theme',
    name: '小雞',
    color: '#fffdf8',
    feed: FEED_COLOR,
    front: drawChickFront,
    face: faceChick,
    gear: ['shell', 'gingham', 'corn'],
    hint: '一座雪人太孤單，熱鬧一點吧。',
  },
  CHICK_SNOWMEN = 6,
  FINDS = [DOZE, DIZZY, CHICK];

/* unlocked together with the theme they belong to, and free to mix with anything else */
const GEAR = [
  { id: 'witch', kind: 'hat', name: '巫婆帽', draw: drawWitchHat },
  {
    id: 'candycorn',
    kind: 'scarf',
    name: '橘紫圍巾',
    color: '#6d4c92',
    shade: '#563a77',
    mark: '#e58a35',
  },
  { id: 'pail', kind: 'extra', name: '糖果桶', on: 'hand', draw: drawCandyPail },
  { id: 'bats', kind: 'hat', name: '蝙蝠髮箍', draw: drawBatBand },
  {
    id: 'rags',
    kind: 'scarf',
    name: '星點圍巾',
    color: '#4f4a78',
    shade: '#3d3960',
    mark: '#f2d68a',
    dotted: true,
  },
  { id: 'lantern', kind: 'extra', name: '提燈', on: 'hand', draw: drawHandLantern },
  { id: 'tophat', kind: 'hat', name: '高禮帽', draw: drawTopHat },
  {
    id: 'crypt',
    kind: 'scarf',
    name: '黑紅圍巾',
    color: '#a5343a',
    shade: '#84282e',
    mark: '#2c2430',
  },
  { id: 'bone', kind: 'extra', name: '骨頭領結', on: 'neck', draw: drawBoneTie },
  { id: 'shell', kind: 'hat', name: '蛋殼帽', draw: drawShellHat },
  {
    id: 'gingham',
    kind: 'scarf',
    name: '紅白圍巾',
    color: '#f0787a',
    shade: '#d65f63',
    mark: '#fff6ec',
  },
  { id: 'corn', kind: 'extra', name: '玉米', on: 'hand', draw: drawCorn },
];

/* the order within a kind is the order in the wardrobe */
const ALL_LOOKS = [DOZE, DIZZY, ...LOOKS, CHICK, ...GEAR];

/* told when a locked look is tapped; it gives a clue and no numbers */
const hintOf = (look) =>
  look.hint ??
  (GEAR.includes(look) ? '它跟某個主題是一套的。' : '雪人再高一點，也許就看得到了。');

const LOOK_KINDS = { theme: '主題', hat: '帽子', scarf: '圍巾', extra: '配件', motion: '動作' };

/* ids of what the player has put on, shared by every snowman in both scenes */
let worn = [],
  reached = 0 /* the most balls ever stacked without the shield; only those unlock looks */,
  found = [] /* ids of the FINDS that have happened once, which unlocks them */,
  idle = 0 /* seconds since the player last did anything */,
  toastTimer = 0;

const looksUnlockedAt = (n) => clamp(Math.floor((n - 5) / 5), 0, LOOKS.length),
  unlockedLooks = () => {
    const open = [
      ...LOOKS.slice(0, looksUnlockedAt(reached)),
      ...FINDS.filter((l) => found.includes(l.id)),
    ];
    return [
      ...open,
      ...GEAR.filter((g) => open.some((l) => l.gear?.includes(g.id))),
    ];
  },
  wornLook = (kind) => ALL_LOOKS.find((l) => l.kind === kind && worn.includes(l.id));

const saveLooks = () => writeSave(LOOKS_KEY, JSON.stringify({ worn, reached, found }));

/* unlocks what this height brings and tells so; a snowman the shield has helped does not count */
function unlockLooks(c) {
  if (!endless || unbreakable || c.length <= reached || c.some((b) => b.guarded)) return '';
  const before = reached;
  reached = c.length;
  saveLooks();
  const fresh = LOOKS.slice(looksUnlockedAt(before), looksUnlockedAt(reached));
  return fresh.length ? showUnlocked(fresh) : '';
}

function showUnlocked(fresh) {
  const names = fresh.map((l) => (l.gear ? `${l.name}主題與整套配件` : l.name));
  return `${showToast(`解鎖：${names.join('、')}`)}。`;
}

/* a short notice at the bottom of the screen */
function showToast(text) {
  const toast = byId('toast');
  toast.textContent = text;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toast.hidden = true), 4500);
  return text;
}

function loadLooks() {
  try {
    const d = JSON.parse(readSave(LOOKS_KEY));
    if (d?.reached > 0) reached = d.reached;
    /* saves from when dozing was the only one say so in their own way */
    found = FINDS.map((l) => l.id).filter(
      (id) => d?.found?.includes(id) || (id === 'doze' && d?.dozed),
    );
    /* a record from before there were looks counts too, unless the shield was on */
    if (best && !best.guarded) reached = Math.max(reached, best.n);
    if (Array.isArray(d?.worn))
      worn = unlockedLooks().flatMap((l) =>
        l.kind !== 'motion' && d.worn.includes(l.id) ? l.id : [],
      );
  } catch {}
}

/* tapping a look puts it on, tapping it again takes it off; a theme does so with all its gear */
function toggleLook(look) {
  if (worn.includes(look.id))
    worn = worn.filter((id) => id !== look.id && !look.gear?.includes(id));
  else if (look.gear) worn = [look.id, ...look.gear];
  else {
    worn = worn.filter((id) => ALL_LOOKS.find((l) => l.id === id).kind !== look.kind);
    worn.push(look.id);
  }
  saveLooks();
}

/* unlocks one of the FINDS and lets these snowmen, given by their heads, show it */
function discover(look, heads) {
  found.push(look.id);
  saveLooks();
  if (!reducedMotion) for (const b of heads) b.motion = { look, t: 0, side: 1 };
  announce(showUnlocked([look]));
}

/* like every look, these are only found in the endless scene and without the shield */
const canDiscover = (look) => endless && !unbreakable && !found.includes(look.id);

/* the first time the player does nothing for a minute the snowmen doze off, which unlocks dozing */
function updateIdle(dt) {
  if (!canDiscover(DOZE)) return;
  idle += dt;
  if (idle < DOZE_AFTER) return;
  const sleepy = balls.filter((b) => b.below && !b.guarded && !ballAbove(b));
  if (sleepy.length) discover(DOZE, sleepy);
}

/* a snowman of the player's own making that stands still on the ground; the game's opening one
   and any the shield has helped do not count */
const standsOnGround = (b) => {
  if (b.below || b.fly || b.tilt || held?.b === b || Math.abs(b.y - restingY(b)) > 6) return false;
  const c = stackFrom(b);
  return c.length > 1 && !isStarter(c) && !c.some((a) => a.guarded);
};

/* enough snowmen at once turn into chicks for a moment, which unlocks the theme for good */
function updateChicks(dt) {
  updateMorph(dt);
  if (!canDiscover(CHICK) || balls.filter(standsOnGround).length < CHICK_SNOWMEN) return;
  found.push(CHICK.id);
  saveLooks();
  morph = 0;
  announce(showUnlocked([CHICK]));
}

/* follows a thrown snowman until it has stood on the ground for a moment without falling apart */
function updateTosses(dt) {
  for (const b of balls) {
    const toss = b.toss;
    if (!toss) continue;
    const c = stackFrom(b);
    if (!canDiscover(DIZZY) || b.below || b.tilt || c.length < toss.n || c.some((a) => a.guarded)) {
      b.toss = null;
      continue;
    }
    toss.up = Math.max(toss.up, groundAt(b.x) - b.y - b.r);
    if (b.fly) continue;
    toss.rest += dt;
    if (toss.rest < 0.8) continue;
    b.toss = null;
    if (toss.up >= groundY * DIZZY_HEIGHT) discover(DIZZY, [c[c.length - 1]]);
  }
}

/* caught on the way down, so that nothing can keep them from getting here */
for (const type of ['pointerdown', 'pointermove', 'pointerup', 'wheel', 'keydown'])
  addEventListener(type, () => (idle = 0), { capture: true, passive: true });

/* every so often a snowman makes one of the unlocked motions by itself; it never affects balance */
function updateMotions(dt) {
  if (reducedMotion) return;
  const motions = unlockedLooks().filter((l) => l.kind === 'motion');
  for (const b of balls) {
    if (b.motion) {
      b.motion.t += dt / b.motion.look.seconds;
      if (b.motion.t >= 1) b.motion = null;
      continue;
    }
    /* a lone ball only has something to move when it is a chick */
    if (!motions.length || (!b.below && !wornLook('theme')?.front) || ballAbove(b)) continue;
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

/* dozing off twice: the head sinks slowly and jerks back up */
const dozeDip = (t) => {
  const p = (t * 2) % 1;
  return smoothstep(p / 0.7) * smoothstep((0.95 - p) / 0.08);
};

/* small z's drifting up beside a sleeping head with radius r */
function drawSnores(r, doze) {
  const alpha = ctx.globalAlpha;
  ctx.strokeStyle = '#dfe8f2';
  ctx.lineCap = ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const q = (doze.t * 3 + i / 3) % 1,
      s = r * (0.13 + 0.15 * q),
      x = r * (1.05 + 0.6 * q),
      y = -r * (0.45 + 1.3 * q);
    ctx.globalAlpha = alpha * doze.ease * Math.sin(q * Math.PI);
    ctx.lineWidth = Math.max(1, r * 0.09);
    ctx.beginPath();
    ctx.moveTo(x - s, y - s);
    ctx.lineTo(x + s, y - s);
    ctx.lineTo(x - s, y + s);
    ctx.lineTo(x + s, y + s);
    ctx.stroke();
  }
  ctx.globalAlpha = alpha;
}

/* small stars circling a dizzy head with radius r; those behind it are drawn before it */
function drawDizzyStars(r, dizzy, front) {
  const alpha = ctx.globalAlpha;
  ctx.fillStyle = '#f2c95c';
  for (let i = 0; i < 4; i++) {
    const a = dizzy.t * TAU * 3 + (i * TAU) / 4,
      near = Math.sin(a);
    if (near >= 0 !== front) continue;
    const x = Math.cos(a) * r * 1.3,
      y = -r * 1.02 + near * r * 0.24,
      size = r * (0.2 + 0.05 * near);
    ctx.globalAlpha = alpha * dizzy.ease * (0.8 + 0.2 * near);
    ctx.beginPath();
    for (let k = 0; k < 10; k++) {
      const q = (k * TAU) / 10 - TAU / 4,
        l = k % 2 ? size * 0.45 : size;
      ctx.lineTo(x + Math.cos(q) * l, y + Math.sin(q) * l);
    }
    ctx.fill();
  }
  ctx.globalAlpha = alpha;
}

/* an eye that has turned into a spinning spiral */
function drawSpiralEye(x, y, r, turn) {
  ctx.strokeStyle = '#333';
  ctx.lineCap = ctx.lineJoin = 'round';
  ctx.lineWidth = r * 0.3;
  ctx.beginPath();
  for (let i = 0; i <= 28; i++) {
    const a = turn + (i / 28) * TAU * 2;
    ctx.lineTo(x + (Math.cos(a) * r * i) / 28, y + (Math.sin(a) * r * i) / 28);
  }
  ctx.stroke();
}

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
