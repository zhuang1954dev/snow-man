# 堆雪人

靜態網頁遊戲，沒有建置步驟，由 GitHub Pages 從 `main` 分支的根目錄部署：
https://zhuang1954dev.github.io/snow-man/

## 規則

- 修改任何 `js/` 或 `css/` 檔案時，將 `index.html` 中所有 `?v=` 版號一起加一。
- 網站檔案放在根目錄，不建立 `src/` 資料夾。
- 修改完成後推到工作分支並建立 PR，由使用者自行 merge；不要代為 merge 或直接推到 `main`。
- `js/` 是一般 script（非 ES module），共用全域變數，`index.html` 中的載入順序不可任意調換。
- 右上角按鈕以 `aria-pressed` 表示狀態：啟用時亮，關閉時暗。新增按鈕沿用同一套樣式。
- 存檔在 `localStorage` 的 `snow-man`（`js/storage.js`）。新增欄位要能讀舊存檔，不要隨意更改 `SAVE_VERSION`，否則使用者的雪人會消失。

## 遊戲行為

- 雪人可無限往上疊；放偏會搖晃，重心超出支撐就倒下（`js/balance.js`）。
- 拖曳可拿下任何一顆雪球，疊在它上面的會一起拿起。單純點擊不會破壞雪人，只有錘子按鈕啟用時才會。
- 「不破壞」只擋雪球撞擊和自己倒下，不擋錘子。
