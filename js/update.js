/* 更新按鈕：線上的版號和目前頁面不同時重新載入 */
const versionIn = (html) => html.match(/\?v=(\d+)/)?.[1];

let checking = false;

async function checkForUpdate() {
  if (checking) return;
  checking = true;
  try {
    /* skips the browser cache and refreshes it, so the reload gets this same page */
    const reply = await fetch(location.href, { cache: 'reload' });
    const latest = reply.ok && versionIn(await reply.text());
    if (!latest) throw new Error('no version');
    const running = versionIn(document.querySelector('script[src*="?v="]').getAttribute('src'));
    if (latest !== running) return location.reload();
    announce(`${showToast('已是最新版本')}。`);
  } catch {
    announce(`${showToast('檢查失敗，請稍後再試')}。`);
  } finally {
    checking = false;
  }
}

byId('update').onclick = checkForUpdate;
