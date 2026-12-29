# 架構說明

給接手開發的人和 AI。設計取捨和原因在 `skills/good-part/references/design-rules.md`。這裡只講東西怎樣組成、改動時要小心甚麼。

## 由影片到網頁

```
影片 ─ goodpart.py analyze ─► analysis.json＋總覽圖
                              │  AI 看圖，按 story-rules.md 寫
                              ▼
                        story.json ─ goodpart.py build ─► 影片資料夾（film.json、圖、短片、正片）
                                                          │
                              goodpart.py check（真瀏覽器驗收） ◄─┤
                                                          ▼
                              網頁 <good-part src=".../film.json">
```

程式負責一切可以計算的事；AI 只寫 `story.json`。結果不好，改 `story.json` 或規則，不手改輸出。

## 元件：`skills/good-part/assets/good-part.js`

單一檔案，原生 Web Component，沒有依賴。由上而下：

| 部分 | 負責 |
|---|---|
| `CSS`、`readSite()` | 樣式；讀取網站的字體、主色、圓角，融入頁面 |
| `Light` | 舊動作風格（`cinema`、`dots`、`sharp`、`fold`）的光點層 |
| `Glow` | 「顯像」：進出播放器時，畫面化成光點再掃成清晰影片；入場的光也由它畫 |
| `MOTION`、`Rest` | 各動作風格的力度和收尾 |
| `Ruler` | 時間尺，瀏覽和播放器共用；長片會放寬正在看的一章 |
| `Scene` | 第二層的 WebGL2 畫布：貼圖的載入、放走和繪畫。全頁共用一個 |
| `Space` | 第二層的內容：門、時刻、構圖、手勢、鍵盤和文字 |
| `EN`、`LANG` | 介面文字。繁體中文原文就是鍵 |
| `GoodPart` | 元件本身：影片牆、載入、播放器、三層之間的進退、對外接口 |

### 一個數字決定一切

`p` 是鏡頭位置：0 是文章，0.5 是瀏覽，1 是播放。所有畫面都由 `p` 推算，所以停在中途、反方向、用手指帶動都連貫。`goal` 是目標，`move()` 用彈簧推進；`grip` 表示手指正在控制。

`lap` 為 1 時，由牆直接去播放，不經瀏覽。`direct` 記住這一次返回應該直接回文章。

### 第二層的位置

`Space.st` 是一條路上的「站」：每個主題先有一道門，然後是它的每一刻。`c` 是現在走到第幾站（可以是小數），`to` 是目標；`X` 是左右方向的主題位置。`at0` 是眼前那站，`focus` 是它對應的時刻。`place()` 和 `doorAt()` 由「離眼前幾站」算出位置和大小。

眼前那格的位置存在 `win`。正片、光和鍵盤框都跟着 `win` 走，三層之間才會是同一個畫面。

### 語言

介面跟最近的 `lang`，沒有便跟影片，再沒有便用英文。故事可以有多種語言：`story.<語言>.json` 只寫文字，`goodpart.py words` 把它們連同各自的排版放進 `film.json` 的 `words`；元件按網頁語言取用，畫面和影片檔共用。

### 其他檔案

- `skills/good-part/scripts/chrome.py`：`check` 用它直接遙控電腦已有的 Chrome 或 Edge，不用任何套件。只有測試和 `check --full` 用 Playwright。
- `index.html`：示範頁（GitHub Pages）。影片在 `examples/`，故事在 `stories/`。
- `assets/preview.html`：製作者看的預覽頁，`build` 會放成 `out/index.html`。`assets/demo.html`：只供 `check` 測試不同網站風格。
- `docs/GUIDE.md`、`docs/BLOGS.md`：給使用者的細節；README 只放第一眼要知道的事，新內容先想應否放在這兩處。
- `scripts/promo.py`、`scripts/hero.py`：拍 README 用的圖和動圖。
- `scripts/moves.py`：拍示範頁「推近，拉遠」的兩段實錄，用真手勢操作真元件。`index.html` 內的 `AT` 是每一步開始的秒數，改了劇本要一併改。

## 改動時要小心

- **影片播放器每條片最多 3 個**：手機每頁能開的數量有限。`check` 會數。
- **第二層的主格不可傾側**：真影片疊在畫布上面，畫布一傾側便對不上。
- **預覽時記得關聲**：`quietBy` 記住原來是否靜音；播放前要還原。
- **捏合後 `pinched` 要清掉**，否則第二次、第三次按不進去。這個錯誤出現過，`check_again` 專門查它。
- **元件還開着時改屬性**，`attributeChangedCallback` 要先收尾，否則牆會隱形。
- **方法和欄位不要同名**：曾有 `slide`、`show`、`all` 撞名，元件便一聲不響地壞掉。
- **改完元件要執行 `npm run build`**，`examples/` 用的是 `dist`。

## 測試

| 指令 | 查甚麼 | 時間 |
|---|---|---|
| `python tests/health.py` | 程式、元件、外掛、示範頁和所有文件是否一致。不用裝任何套件 | 約 1 秒 |
| `python tests/run.py` | 上述，另加手機手勢、滑鼠鍵盤、套件、語言、嚴格 CSP、後備 | 約 3 分鐘 |
| `python tests/run.py --full` | 上述，另對三個範例完整驗收 | 約 30 分鐘 |
| `goodpart.py check out --slug 名` | 只查這條片：檔案大小、每種語言和格數的排版、每道門和每一刻、播放，並拍圖。用戶做片時用 | 約 20 秒，每多一種語言約加 8 秒 |
| `goodpart.py check out --slug 名 --full` | 元件的完整驗收，三層進退用預設的「顯像」；設環境變數 `GP_MOTION=space` 可查另一種。改了元件才用 | 每條約 7 分鐘 |

- 測試用軟件繪圖，桌面大小的畫面會慢數倍，所以動作快慢要在真裝置判斷。
- 截圖在 `shots/`。改了版面，除了看測試結果，也要親眼看圖。
- WordPress 外掛在 `integrations/wordpress/`，`python scripts/wordpress.py` 做壓縮檔。網站沒有 MySQL 也可以測：WordPress 加 sqlite-database-integration，用 `php -d upload_max_filesize=2M -S` 開站。改了外掛要試：上載、欠檔、假檔、取代、刪除、作者權限、短代碼、6.5 舊版。
- 換瀏覽器測試：`GP_BROWSER=firefox python tests/run.py`，或 `webkit`；手勢測試只限 Chromium。沒有顯示卡的 Linux 跑 Firefox，前面加 `xvfb-run`，否則沒有 WebGL2。
- 兩個 WebKit 的陷阱：`overflow:hidden` 的層仍會被焦點捲動，要用 `clip`；畫布移走再放回會見到最後一幀，沒有內容時要設為不可見。
