/* 鏡頭：雪人疊得比畫面高時往上移 */
const RETURN_DELAY = 2.5;

const cameraLimit = () => {
  const carried = held ? stackFrom(held.b) : [];
  let top = Infinity;
  for (const b of balls)
    if (b.below && !b.fly && !carried.includes(b)) top = Math.min(top, b.y - b.r);
  return Math.max(0, viewHeight * 0.45 - top);
};

function updateCamera(dt) {
  const was = cameraY,
    limit = cameraLimit();
  if (held) {
    const y = held.sy / viewHeight;
    if (y < 0.3) cameraY = Math.max(cameraY, Math.min(limit, cameraY + (0.3 - y) * 2000 * dt));
    else if (y > 0.8) cameraY -= (y - 0.8) * 3000 * dt;
  } else if (!pan) {
    cameraWait -= dt;
    if (cameraWait <= 0) cameraY *= Math.exp(-dt * 3);
    if (cameraY > limit) cameraY += (limit - cameraY) * (1 - Math.exp(-dt * 3));
  }
  if (cameraY < 0.1) cameraY = 0;
  cameraV = (cameraY - was) / dt;
}

/* looking around by hand keeps the view where it is left */
const moveCamera = (y) => {
  cameraY = clamp(y, 0, cameraLimit());
  cameraWait = Infinity;
};
