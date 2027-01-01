/* 場景存檔：雪人、積雪與按鈕狀態 */
const SAVE_KEY = 'snow-man',
  SAVE_VERSION = 5;

/* positions are stored relative to the view and the ground, so they fit any screen size */
const captureScene = () => ({
  v: SAVE_VERSION,
  endless,
  frost,
  unbreakable,
  ranking,
  expanded,
  /* reduced motion forces the snow and the wind off, which is not the player's choice */
  snowing: reducedMotion ? undefined : snowing,
  blowing: reducedMotion ? undefined : blowing,
  h: [...snowHeights].map((v) => Math.round(v * 10) / 10),
  balls: balls.map((b) => ({
    x: b.x / viewWidth,
    u: groundAt(b.x) - b.y,
    r: b.r,
    s: b.s,
    rot: b.rot,
    off: Math.round(b.off * 10) / 10,
    surprises: b.surprises,
    guarded: b.guarded,
    placed: b.placed,
    /* a piece that is tipping over is saved as loose balls */
    b: bottomBall(b).tilt ? -1 : balls.indexOf(b.below),
  })),
});

const isValidScene = (d) => d?.v === SAVE_VERSION && Array.isArray(d.balls) && d.h?.length > 0;

function restoreSwitches(d) {
  unbreakable = !!d.unbreakable;
  ranking = !!d.ranking;
  expanded = !!d.expanded;
  if (!reducedMotion) {
    snowing = d.snowing ?? true;
    blowing = d.blowing ?? true;
    for (const f of flakes) f.off = !snowing;
  }
}

function restoreScene(d) {
  frost = d.frost;
  balls = d.balls.map((b) => {
    const x = clamp(b.x * viewWidth, b.r, viewWidth - b.r);
    return Object.assign(createBall(x, groundAt(x) - b.u, b.r), {
      s: b.s,
      rot: b.rot,
      age: 9,
      off: b.off || 0,
      guarded: !!b.guarded,
      placed: !!b.placed,
    });
  });
  d.balls.forEach((b, i) => {
    if (b.b >= 0) balls[i].below = balls[b.b];
  });
  /* older saves do not know; heights already reached then count as celebrated */
  d.balls.forEach((b, i) => {
    balls[i].surprises =
      b.surprises ?? (balls[i].below ? 0 : surprisesAt(wholeStack(balls[i]).length));
  });
  recordOlderSnowmen();
  for (let i = 0; i < snowHeights.length; i++)
    snowHeights[i] = d.h[Math.min(d.h.length - 1, Math.floor((i / snowHeights.length) * d.h.length))];
}

/* the two scenes are saved apart; the endless one keeps the key that older saves already use */
const sceneKey = () => (endless ? SAVE_KEY : `${SAVE_KEY}-classic`),
  MODE_KEY = `${SAVE_KEY}-mode`;

/* storage can be blocked or full; the game then simply remembers until the page closes */
const remembered = {};

const readSave = (key) => {
  if (key in remembered) return remembered[key];
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const writeSave = (key, text) => {
  remembered[key] = text;
  try {
    localStorage.setItem(key, text);
  } catch {}
};

const loadMode = () => readSave(MODE_KEY) !== 'classic';

const loadScene = () => {
  try {
    return JSON.parse(readSave(sceneKey()));
  } catch {
    return null;
  }
};

const saveScene = () => {
  if (!viewWidth) return;
  writeSave(MODE_KEY, endless ? 'endless' : 'classic');
  writeSave(sceneKey(), JSON.stringify(captureScene()));
};

/* leaves one scene as it is and opens the other; the other buttons stay as they are */
function switchScene() {
  saveScene();
  endless = !endless;
  held = grab = pan = null;
  falls = [];
  lumps = [];
  specks = [];
  surprise = null;
  litter = [];
  cameraY = cameraV = cameraWait = 0;
  const d = loadScene();
  if (isValidScene(d)) restoreScene(d);
  else createInitialScene();
  showRanking();
  showButtons();
  announce(endless ? '無限堆疊。' : '原本堆疊，最多疊三顆。');
}

function startAutosave() {
  setInterval(() => {
    if (!document.hidden) saveScene();
  }, 3000);
  addEventListener('visibilitychange', () => {
    if (document.hidden) saveScene();
  });
  addEventListener('pagehide', saveScene);
}
