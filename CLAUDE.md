# 堆雪人

靜態網頁遊戲，沒有建置步驟，由 GitHub Pages 從 `main` 分支的根目錄部署：
https://zhuang1954dev.github.io/snow-man/

## 規則

- 修改任何 `js/` 或 `css/` 檔案時，將 `index.html` 中所有 `?v=` 版號一起加一。
- 網站檔案放在根目錄，不建立 `src/` 資料夾。
- 修改先推到工作分支，經使用者確認後才併入 `main`。
- `js/` 是一般 script（非 ES module），共用全域變數，`index.html` 中的載入順序不可任意調換。
