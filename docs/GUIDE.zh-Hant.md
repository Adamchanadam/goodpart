# 使用指南

要放進 WordPress、Astro、Hugo、Jekyll 或 Eleventy，見 [Blogs](BLOGS.md)（英文）。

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

同一條影片可以有幾種語言的說明，共用同一批畫面和影片檔，讀者會看到與你網頁相同的一種。可在[示範頁](https://adamchanadam.github.io/goodpart/?lang=zh-Hant)右上角試。

想改善譯文，請[填這張表](https://github.com/Adamchanadam/goodpart/issues/new?template=translation.yml)。

## 放在哪裡

- 任何靜態網站空間都可以。兩分半鐘的示範影片，資料夾共 14 MB。
- 空間支援分段讀取（HTTP range）便即按即播；不支援便先載入整條，並顯示百分比。
- 超過 45 MB 的長片一定要有分段讀取。空間限制檔案大小時，製作時加 `--max-mb 30`。
- 影片放在另一個網域時，那邊要容許跨網域讀取（CORS）。

控制方法和事件（`go()`、`gp-play` 等）見[英文版](GUIDE.md#control-and-events)。

想自己放程式檔，可下載 [`dist/good-part.min.js`](../dist/good-part.min.js)。標籤內的連結，是元件不能運作時讀者看到的後備。請由網址開啟頁面，直接雙擊 HTML 檔不會運作。

## 瀏覽器

所用功能見於 Chrome 和 Edge 111、Safari 16.4、Firefox 113 或以上。「瀏覽全片」需要 WebGL2；沒有便收起那個按鈕，影片牆和播放照常。

任何 1.x 元件都能播放任何 1.x 做的影片資料夾。遇到問題，請[在這裡回報](https://github.com/Adamchanadam/goodpart/issues/new?template=bug.yml)。
