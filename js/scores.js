/* 最高紀錄：無限堆疊疊過最多顆的雪人，只留第一名 */
const BEST_KEY = 'snow-man-best';

/* balls, height, guarded (built with the shield on at some point) and the time it was set */
let best = null;

const stackHeight = (c) =>
  Math.round(
    c.reduce((h, a, i) => h + (i ? riseBetween(c[i - 1], a) : 0), c[0].r + c[c.length - 1].r),
  );

/* more balls win; with as many balls the taller snowman wins */
function recordStack(c) {
  if (!endless) return;
  const n = c.length,
    height = stackHeight(c);
  if (best && (n < best.n || (n === best.n && height <= best.height))) return;
  best = { n, height, guarded: unbreakable || c.some((b) => b.guarded), at: Date.now() };
  writeSave(BEST_KEY, JSON.stringify(best));
  showBest();
}

/* a snowman from before there were records still counts, but not the one the game starts with */
function recordOlderSnowmen() {
  if (best) return;
  for (const b of [...balls]) {
    if (b.below) continue;
    const c = wholeStack(b);
    if (c.length > 3) recordStack(c);
  }
}

function loadBest() {
  try {
    const d = JSON.parse(readSave(BEST_KEY));
    if (d?.n > 1 && d.height > 0 && d.at > 0) best = d;
  } catch {}
  showBest();
}

function showBest() {
  byId('best-none').hidden = !!best;
  byId('best').hidden = !best;
  if (!best) return;
  byId('best-count').textContent = `${best.n} 顆`;
  byId('best-shield').toggleAttribute('hidden', !best.guarded);
  byId('best-date').textContent = new Date(best.at).toLocaleDateString('zh-TW');
}

/* the original scene has no records, so neither the button nor the panel shows there */
const showRanking = () => {
  byId('ranking').hidden = !endless;
  byId('ranking-panel').hidden = !endless || !ranking;
};
