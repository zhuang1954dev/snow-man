/* 遊戲狀態 */
let viewWidth = 0,
  viewHeight = 0,
  pixelRatio = 1,
  worldLeft = 0,
  worldRight = 0,
  groundY = 0,
  snowHeights = new Float32Array(0),
  balls = [],
  flakes = [],
  specks = [],
  lumps = [],
  falls = [],
  held = null;

/* how far the view has moved up, and an empty-sky drag that moves it */
let cameraY = 0,
  cameraV = 0,
  cameraWait = 0,
  pan = null,
  grab = null; /* a stacked ball that is pressed but not dragged yet */

const snowing = !reducedMotion; /* it always snows, unless motion is reduced */
let blowing = !reducedMotion, /* whether gusts of wind come by */
  endless = true, /* endless stacking, or the original three-ball scene */
  unbreakable = false,
  hammering = false,
  expanded = false, /* whether the buttons that fold away are out */
  dressing = false, /* whether the wardrobe is open; the game waits meanwhile, and it is never saved */
  ranking = false, /* whether the record panel is open */
  look = {
    x: 0,
    y: 0,
  },
  last = 0,
  wind = 0;

/* night backdrop, redrawn only when its snow has visibly grown */
let backdrop = null,
  frost = 0,
  paintedSpooky = false,
  paintedFrost = -1;
