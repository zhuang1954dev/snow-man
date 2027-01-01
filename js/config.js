/* 設定與常數、共用小工具 */
const byId = (i) => document.getElementById(i),
  canvas = byId('c'),
  statusText = byId('msg');

/* what is being drawn on: the scene, or for a moment a thumbnail in the wardrobe */
let ctx = canvas.getContext('2d');

const COLUMN_WIDTH = 2,
  MAX_RADIUS = 20,
  MAX_DEPTH = 92,
  /* the balls of the snowman the game starts with, from the bottom up */
  STARTER_RADII = [18, 16, 14.5],
  TAU = Math.PI * 2,
  reducedMotion = matchMedia('(prefers-reduced-motion:reduce)').matches;

const SNOW_COLOR = '#e6e6e6',
  SCARF_COLOR = '#d9694a',
  SCARF_SHADE = '#bf5439',
  TWIG_COLOR = '#75604f';

/* rolled balls never come to exactly these sizes, so older saves are told apart too */
const isStarter = (c) =>
  c.length === STARTER_RADII.length && c.every((b, i) => b.r === STARTER_RADII[i]);

const randomBetween = (a, b) => a + Math.random() * (b - a),
  clamp = (v, a, b) => Math.max(a, Math.min(b, v)),
  easeOutBack = (k) =>
    k <= 0 ? 0 : k >= 1 ? 1 : 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);

const announce = (t) => {
  statusText.textContent = t;
};

/* a snowman gives way from the base up: its outline melts into a drift, then the drift slumps */
const FALL_SECONDS = 0.4,
  lerp = (a, b, k) => a + (b - a) * k,
  smoothstep = (k) => {
    k = clamp(k, 0, 1);
    return k * k * (3 - 2 * k);
  };
