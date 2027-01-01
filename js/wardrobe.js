/* 換裝畫面：中間一個大雪人，分類標籤與圖案格子；開著時遊戲暫停 */
let lookKind = 'hat';

/* a snowman of its own to dress, apart from the ones in the scenes */
const mannequin = [
  [20, -19, 0.6],
  [17.5, -50, 2.1],
  [15, -77, 4],
].map(([r, y, seed]) =>
  Object.assign(createBall(0, y, r), { rot: seed, s: [seed, seed * 2, seed * 3], age: 9 }),
);
mannequin[1].below = mannequin[0];
mannequin[2].below = mannequin[1];
const model = mannequin[2];

/* the drawing code looks at the balls in the scene, so the mannequin takes their place meanwhile */
function withMannequin(act) {
  const scene = balls;
  balls = mannequin;
  act();
  balls = scene;
}

/* what part of the snowman a thumbnail shows: its middle, and how much of it fits */
const THUMB_VIEWS = {
  hat: [-85, 58],
  scarf: [-58, 48],
  extra: [-52, 74],
  theme: [-56, 118],
  motion: [-76, 74],
};

/* how far into a motion its thumbnail is */
const THUMB_POSES = { wave: 0.36, nod: 0.25, wink: 0.5, doze: 0.32, dizzy: 0.44 };

/* the snowman wearing just this one look */
function drawThumb(look, thumb) {
  const size = thumb.width,
    [middle, span] = THUMB_VIEWS[look.kind],
    main = ctx,
    outfit = worn,
    { motion, fx, fy } = model;
  /* a theme shows with everything it brings */
  ctx = thumb.getContext('2d');
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, size, size);
  ctx.setTransform(size / span, 0, 0, size / span, size / 2, size / 2 - (middle * size) / span);
  worn = [look.id, ...(look.gear ?? [])];
  model.fx = 0.5;
  model.fy = 0;
  model.motion = look.kind === 'motion' ? { look, t: THUMB_POSES[look.id], side: 1 } : null;
  withMannequin(() => drawSnowman(mannequin[0], 1));
  Object.assign(model, { motion, fx, fy });
  worn = outfit;
  ctx = main;
}

/* the Halloween scene or the barn from the ground, set so that the snowman stands in it */
function drawThemeRoom(t, floor) {
  const up = cameraY,
    down = floor - groundY;
  cameraY = 0;
  drawBackground(t, down);
  cameraY = up;
  ctx.fillStyle = HILLS.halloween.ground[2];
  if (spooky() && down < 0) ctx.fillRect(0, viewHeight + down - 1, viewWidth, 1 - down);
}

function drawWardrobe(dt, t) {
  const box = byId('stage').getBoundingClientRect(),
    x = box.left + box.width / 2,
    floor = box.bottom - box.height * 0.1,
    scale = Math.min((box.height * 0.86) / 124, box.width / 84);
  for (const b of mannequin) b.st += dt;
  const k = Math.min(1, dt * 7);
  model.fx += (clamp((look.x - x) / 160, -1, 1) - model.fx) * k;
  model.fy += (clamp((look.y - floor - model.y * scale) / 260, -1, 1) - model.fy) * k;
  /* among the motions it only makes the one being previewed */
  if (lookKind !== 'motion' || model.motion) withMannequin(() => updateMotions(dt));

  ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  ctx.globalAlpha = 1;
  if (spooky() || inBarn()) drawThemeRoom(t, floor);
  else {
    ctx.fillStyle = '#17191b';
    ctx.fillRect(0, 0, viewWidth, viewHeight);
    const glow = ctx.createRadialGradient(
      x,
      floor - 60 * scale,
      0,
      x,
      floor - 60 * scale,
      110 * scale,
    );
    glow.addColorStop(0, '#4a5258');
    glow.addColorStop(1, '#4a525800');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, viewWidth, viewHeight);
  }
  ctx.fillStyle = groundFill();
  ctx.beginPath();
  ctx.ellipse(x, floor + 3 * scale, 40 * scale, 6 * scale, 0, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.translate(x, floor);
  ctx.scale(scale, scale);
  withMannequin(() => drawSnowman(mannequin[0], t));
  ctx.restore();
}

/* motions cannot be chosen; tapping one only shows it once */
function previewMotion(look) {
  model.motion = { look, t: 0, side: 1 };
}

/* the snowman hops into what it just got */
function tryOn(look) {
  toggleLook(look);
  for (const b of mannequin) {
    b.sq = reducedMotion ? 0 : 0.09;
    b.st = 0;
  }
  showWorn();
}

function showWorn() {
  if (lookKind === 'motion') return;
  for (const b of byId('look-items').querySelectorAll('[data-look]'))
    b.setAttribute('aria-pressed', worn.includes(b.dataset.look));
}

function showItems() {
  const open = unlockedLooks();
  for (const tab of byId('look-tabs').children)
    tab.setAttribute('aria-selected', tab.dataset.kind === lookKind);
  byId('look-items').replaceChildren(
    ...ALL_LOOKS.filter((l) => l.kind === lookKind).map((look) => {
      const b = document.createElement('button');
      if (!open.includes(look)) {
        b.className = 'locked';
        b.setAttribute('aria-label', '尚未解鎖，顯示提示');
        b.onclick = () => {
          /* marked like a worn look, so the hint is seen to belong to it */
          for (const other of byId('look-items').querySelectorAll('.locked'))
            other.setAttribute('aria-pressed', other === b);
          byId('look-hint').textContent = hintOf(look);
        };
        b.innerHTML =
          '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11" /></svg><span>？</span>';
        return b;
      }
      const thumb = document.createElement('canvas'),
        name = document.createElement('span');
      thumb.width = thumb.height = 192;
      b.dataset.look = look.id;
      name.textContent = look.name;
      b.append(thumb, name);
      if (look.kind === 'motion') {
        b.setAttribute('aria-label', `預覽${look.name}`);
        /* with reduced motion the still picture is all there is */
        b.disabled = reducedMotion;
      }
      b.onclick = () => (look.kind === 'motion' ? previewMotion(look) : tryOn(look));
      drawThumb(look, thumb);
      return b;
    }),
  );
  byId('look-items').scrollLeft = 0;
  byId('look-hint').textContent = '';
  showWorn();
}

function showWardrobe() {
  byId('wardrobe').hidden = !dressing;
  /* the buttons and any notice of the game step aside */
  document.querySelector('main').style.visibility = dressing ? 'hidden' : '';
  if (!dressing) return;
  model.motion = null;
  showItems();
  byId('wardrobe-close').focus({ preventScroll: true });
}

for (const [kind, title] of Object.entries(LOOK_KINDS)) {
  const tab = document.createElement('button');
  tab.setAttribute('role', 'tab');
  tab.dataset.kind = kind;
  tab.textContent = title;
  tab.onclick = () => {
    lookKind = kind;
    showItems();
  };
  byId('look-tabs').append(tab);
}

/* closing is the same as switching the button off */
const closeWardrobe = () => {
  byId('looks').click();
  byId('looks').focus({ preventScroll: true });
};

byId('wardrobe-close').onclick = closeWardrobe;

addEventListener('keydown', (e) => {
  if (dressing && e.key === 'Escape') closeWardrobe();
});

/* nothing done in here reaches the scene behind it */
for (const type of ['pointerdown', 'wheel'])
  byId('wardrobe').addEventListener(type, (e) => e.stopPropagation(), { passive: true });
