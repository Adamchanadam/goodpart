# GoodPart

**Skip to the good part. 直接看精彩那一段。**

**[試用](https://adamchanadam.github.io/goodpart/?lang=zh-Hant)** · [English](README.md) · [简体中文](README.zh-Hans.md) · [日本語](README.ja.md)

**AI 先看一次影片。** 它分析主題，找出吸引的時刻和它們在片中的位置，再為每一刻寫一句。GoodPart 把這些變成放在文章裡的播放器：讀者未按播放，已知道影片講甚麼，再由自己關心的一刻開始看。

一般播放器只知道一條片的封面和長度。這個播放器知道片裡發生甚麼事。

[![影片牆、每個主題一道門、播放器](promo/hero.webp)](https://adamchanadam.github.io/goodpart/?lang=zh-Hant)

1. **影片牆。** AI 選出的場面，在文章裡按故事次序輪流動。
2. **瀏覽全片。** 每個主題一道門，有大圖、名稱和一句重點。走進去，每一刻配一句說明。
3. **播放器。** 由你選的一刻開始，連聲播放。

只有一個檔案，不用裝其他東西，不追蹤讀者。字體、顏色、圓角和語言都跟隨你的網頁。

## 放進網頁

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/Adamchanadam/goodpart@1/dist/good-part.min.js"></script>

<good-part src="/goodpart/my-film/film.json">
  <a href="/goodpart/my-film/full.mp4">觀看影片</a>
</good-part>
```

`film.json` 在影片資料夾內，每條影片做一次便可（見下一節）。未有自己的影片，可先用示範：`https://adamchanadam.github.io/goodpart/examples/caminandes/film.json`

標籤內的連結，是元件不能運作時讀者看到的後備。你也可以下載 [`dist/good-part.min.js`](dist/good-part.min.js) 放在自己的網站。

請由網址開啟頁面。直接雙擊 HTML 檔不會運作，因為瀏覽器不准本機檔案載入程式和資料。

## 用你的影片做一條

| AI 負責 | 程式負責 |
|---|---|
| 看畫面、聽對白 | 找剪接點和可用的畫面範圍 |
| 找出主題，揀出值得看的時刻 | 為手機和電腦排版 |
| 寫標題、每一刻的說明，和引人看下去的問題 | 裁切、壓縮和測試 |

在任何資料夾，把這句貼到 Claude Code、Codex、Gemini CLI 或 Cursor：

```
Use the GoodPart skill from https://github.com/Adamchanadam/goodpart to turn this video into a GoodPart: PATH/TO/VIDEO.mp4
```

後面可以加 `放進 PATH/TO/page.html。` 或 `文字用日文。`

你會收到：

- 一個可以打開的預覽
- 一個要上載的資料夾，以及已填好路徑的兩行代碼
- AI 寫的每一句，覺得不順可以改

**需要**：Python 3.10 或以上、FFmpeg，以及一個能執行指令的 AI 工具。AI 會先檢查，欠甚麼便告訴你怎樣裝。

**時間**：一分鐘的影片約 5 分鐘，十五分鐘的約 15 分鐘。

**不收**：超過 20 分鐘的影片、YouTube 連結（請給影片檔）、由頭到尾畫面都差不多的影片，例如一個人對鏡頭說話，因為沒有不同場面可以展示。

想先安裝：`npx skills add Adamchanadam/goodpart --skill good-part`。想自己逐步做，見[英文版的 Do it by hand](README.md#make-one-from-your-video)。

## 設定

全部可以不寫。

| 屬性 | 可填 | 不寫時 |
|---|---|---|
| `panels` | 由 4 至影片的總格數 | 全部顯示 |
| `theme` | `gallery`、`cinema`、`soft` | 跟隨你的網頁 |
| `lang` | 語言代碼 | 先跟網頁，再跟影片 |

想自己調外觀，可在 CSS 寫 `--gp-accent`（主色）、`--gp-radius`（圓角）、`--gp-gap`（間距）、`--gp-font`（字體）。

## 讀者怎樣用

| | 手機 | 電腦 |
|---|---|---|
| 預覽一格 | 按住 | 滑鼠移過去 |
| 播放一格 | 點一下，或兩指拉開 | 點一下 |
| 瀏覽全片 | 點「瀏覽全片」，左右掃換主題，向上推走進去 | 一樣，用滾輪、拖動或方向鍵 |
| 退回一層 | 推走、兩指捏合，或返回鍵 | 播放時滾輪向下、Esc，或返回鍵 |
| 全螢幕 | 播放時再拉開 | 雙擊，或按 F |

## 語言

按鈕和提示有英文、繁體中文、简体中文、日文、韓文、西班牙文、法文和德文，其他語言顯示英文。

同一條影片可以有幾種語言的說明，共用同一批畫面和影片檔，讀者會看到與你網頁相同的一種。可在[示範頁](https://adamchanadam.github.io/goodpart/)右上角試。

想改善譯文，請[填這張表](https://github.com/Adamchanadam/goodpart/issues/new?template=translation.yml)。

## 放在哪裡

- 任何靜態網站空間都可以。兩分半鐘的示範影片，資料夾共 14 MB。
- 空間支援分段讀取（HTTP range）便即按即播；不支援便先載入整條，並顯示百分比。
- 超過 45 MB 的長片一定要有分段讀取。空間限制檔案大小時，製作時加 `--max-mb 30`。
- 影片放在另一個網域時，那邊要容許跨網域讀取（CORS）。

控制方法和事件（`go()`、`gp-play` 等）見[英文版](README.md#control-and-events)。

## 瀏覽器

所用功能見於 Chrome 和 Edge 111、Safari 16.4、Firefox 113 或以上。「瀏覽全片」需要 WebGL2；沒有便收起那個按鈕，影片牆和播放照常。

任何 1.x 元件都能播放任何 1.x 做的影片資料夾。遇到問題，請[在這裡回報](https://github.com/Adamchanadam/goodpart/issues/new?template=bug.yml)。

## 授權

[MIT](LICENSE.txt)。可自由使用、修改和分發，包括商業用途，只須保留版權聲明。示範影片不在此列，見 [NOTICE.txt](NOTICE.txt)。
