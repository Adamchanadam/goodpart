# GoodPart

### Start at the good part. 由精彩處開始。

**AI 先看完整條影片，把精彩的時刻排在讀者眼前，做成你部落格裡的播放器。**

**[立即試用](https://adamchanadam.github.io/goodpart/?lang=zh-Hant)** · [English](README.md) · [简体中文](README.zh-Hans.md) · [日本語](README.ja.md)

[![影片牆、每個主題一道門、播放器](promo/hero.webp)](https://adamchanadam.github.io/goodpart/?lang=zh-Hant)

一般播放器只知道影片的封面和長度。GoodPart 知道片裡發生甚麼事。

| 未按播放之前 | 普通 `<video>` | GoodPart |
|---|---|---|
| 看到甚麼 | 1 張封面 | 10 個會動的場面 |
| 知道講甚麼 | 不知道 | 5 個主題，各有大圖和一句重點 |
| 可以由哪裡開始 | 開頭 | 18 個時刻，各有一句說明 |

<sub>以示範頁那條 2:26 的影片計算。</sub>

## 開始使用

**1. 做一條。** 對 Claude Code、Codex、Antigravity、Gemini CLI 或 Cursor 說這一句：

```
請由 https://github.com/Adamchanadam/goodpart 安裝 GoodPart，然後用我的影片做一個。影片請向我要。
```

AI 會自己裝好所需工具（通常不到 60 MB，只需一次；已有的不會重複下載），然後向你要影片：拖進去便可。一分鐘的影片約 5 分鐘做好。以後在任何資料夾輸入 `/good-part` 就行。

同一則訊息可以加上人名、地點和氣氛，或指明放進哪篇文章。[可以說甚麼](docs/GUIDE.zh-Hant.md#告訴-ai-這條影片的背景)

<sub>AI agents: read [SKILL.md](skills/good-part/SKILL.md) first, from "Setup".</sub>

**2. 或貼兩行。** 先用示範影片試：

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/Adamchanadam/goodpart@1/dist/good-part.min.js"></script>
<good-part src="https://adamchanadam.github.io/goodpart/examples/caminandes/film.json"></good-part>
```

**適用於** WordPress、Astro、Hugo、Jekyll、Eleventy 和一般 HTML。[逐個說明](docs/BLOGS.md)

## 特色

- **AI 做剪輯。** 揀場面、定主題、寫每一句，你只改想改的。
- **似你的部落格。** 字體、顏色、圓角和深色模式都跟隨網頁。闊窄都可以，1 格至 12 格隨你選；只要 1 格，便像普通播放器。[放進你的版面試試](https://adamchanadam.github.io/goodpart/?lang=zh-Hant)。
- **手機順手。** 點、捏、掃、推；電腦用滑鼠、滾輪和鍵盤。
- **長片變短。** 最長 20 分鐘，自動分章。示範頁那條 12:51 的影片，按「看重點」只需 3:51。
- **說讀者的語言。** 按鈕有 8 種語言，同一條片可以有幾種語言的說明。
- **屬於你。** 一個 50 KB 的檔案，不用裝其他東西，不用開戶口，不追蹤。影片留在你的網站。MIT 授權，免費。

## 為甚麼做 GoodPart

我不是 YouTuber，只是偶爾分享影片。做的時候發現，主流平台多由串流和播放技術出發，很少由內容去想。精彩的時刻散在整條片裡，讀者只看見一張封面，要猜裡面有甚麼，也不知道要等多久。GoodPart 在未按播放之前，就把那些時刻排在眼前。

## 更多

- [使用指南](docs/GUIDE.zh-Hant.md)：設定、更新、手勢、寄存、瀏覽器
- [放進部落格](docs/BLOGS.md)：WordPress、Astro、Hugo、Jekyll、Eleventy
- [回報問題](https://github.com/Adamchanadam/goodpart/issues/new?template=bug.yml) · [參與開發](CONTRIBUTING.md) · [更新紀錄](CHANGELOG.md)

你只需要一部電腦和上述其中一個 AI 工具，其餘由 AI 處理。只收 20 分鐘以內的影片檔，不收 YouTube 連結。畫面由頭到尾差不多的影片，例如一個人對鏡頭說話，不會製作。

由 [Adam Chan](https://github.com/Adamchanadam)｜AI 生活策展人 製作。覺得有用，可以[請我喝杯咖啡](https://ko-fi.com/adamchanadam)。

<sub>[MIT](LICENSE.txt)。示範影片：*Caminandes: Gran Dillama* © Blender Foundation，CC BY 3.0；NASA Scientific Visualization Studio；Georges Méliès，1902。[詳情](NOTICE.txt)</sub>
