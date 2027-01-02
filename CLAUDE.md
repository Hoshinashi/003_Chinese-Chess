# 象棋

手機網頁象棋，兩人共用一支手機面對面下，有「象棋對戰」和「暗棋」（可連吃，車衝、馬斜可分別開關）。遊戲本體只有 `index.html`，離線功能在 `sw.js`，沒有建置步驟。規則測試：`node --test tests/*.test.js`。

## 上架資料

- 正式名稱：象棋
- 正式網址：https://riverchess.hoshinashi26.workers.dev/
- Worker 名稱：`riverchess`（與 `wrangler.jsonc` 的 `name` 相同）
- 儲存庫：`Hoshinashi/003_Chinese-Chess`（以前叫 `GameTest003`）
- 正式分支：`claude/friendly-hypatia-j6mw4i`，推送到這裡就是公開上線
- 舊網址：https://hoshinashi.github.io/003_Chinese-Chess/ ，由 `index.html` 開頭的程式轉到新網址
- 更新方式：推送到正式分支，由 Cloudflare 的 Workers Builds 部署

## 不要做的事

- 不改 Worker 名稱，也不改儲存庫名稱：網址會失效
- 不關閉 GitHub Pages：舊網址的轉址靠它運作
- 不改存檔名稱 `face-to-face-xiangqi`、`face-to-face-banqi`、`xiangqi-sound`，也不改既有欄位的型別：玩家的棋局會讀不到
- 換圖示或分享圖時，把網址後面的 `?v=` 數字加一

## 離線功能（`sw.js`）

- 有網路時一律拿最新的 `index.html`，斷網或 3 秒沒回應才用存起來的版本，所以改遊戲內容不必動 `sw.js`
- 換圖示、字型、改 manifest 或新增遊戲需要的檔案時：更新 `FILES` 清單（網址要和網頁裡寫的完全相同，含 `?v=`），並把 `VERSION` 加一
- 清單裡只要有一個檔案讀不到，離線功能就會整個裝不起來，部署後要實測斷網重新整理
- 不刪除 `sw.js`：已經裝過的手機會繼續使用舊的
- 新增楷書標題文字時，執行 `python3 tools/make-font.py` 重做字型，否則新字會變成別的字型

## 推送後網站沒有更新

先到 https://github.com/settings/installations 的 Cloudflare Workers and Pages，確認 Repository access 有勾選 `003_Chinese-Chess`。
不公開的檔案列在 `.assetsignore`；新增不該公開的檔案時要一起加進去。
