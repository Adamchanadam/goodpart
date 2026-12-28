# GoodPart

**Skip to the good part. 直接看精彩那一段。**

**[试用](https://adamchanadam.github.io/goodpart/?lang=zh-Hans)** · [English](README.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md)

**AI 先看一遍视频。** 它分析主题，找出吸引人的时刻和它们在片中的位置，再为每一刻写一句。GoodPart 把这些变成放在文章里的播放器：读者还没按播放，就知道视频讲什么，再从自己关心的一刻开始看。

一般播放器只知道一条视频的封面和长度。这个播放器知道片里发生了什么。

[![视频墙、每个主题一道门、播放器](promo/hero.webp)](https://adamchanadam.github.io/goodpart/?lang=zh-Hans)

1. **视频墙。** AI 选出的场面，在文章里按故事顺序轮流动。
2. **浏览全片。** 每个主题一道门，有大图、名称和一句重点。走进去，每一刻配一句说明。
3. **播放器。** 从你选的一刻开始，带声音播放。

只有一个文件，没有依赖，不跟踪读者。字体、颜色、圆角和语言都跟随你的网页。

## 放进网页

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/Adamchanadam/goodpart@1/dist/good-part.min.js"></script>

<good-part src="/goodpart/my-film/film.json">
  <a href="/goodpart/my-film/full.mp4">观看视频</a>
</good-part>
```

`film.json` 在视频文件夹里，每条视频做一次即可（见下一节）。也可以下载 [`dist/good-part.min.js`](dist/good-part.min.js) 放在自己的网站。请通过网址打开页面，直接双击 HTML 文件不会运行。

## 用你的视频做一条

AI 看片、找主题、挑时刻、写说明；程序负责找剪接点、排版、压缩和测试。在任何文件夹，把这句贴到 Claude Code、Codex、Gemini CLI 或 Cursor：

```
Use the GoodPart skill from https://github.com/Adamchanadam/goodpart to turn this video into a GoodPart: PATH/TO/VIDEO.mp4
```

后面可以加 `放进 PATH/TO/page.html。` 或 `文字用日文。`

你会收到一个预览、一个要上传的文件夹、已填好路径的两行代码，以及 AI 写的每一句，不顺就改。

- **需要**：Python 3.10 或以上、FFmpeg，以及一个能执行命令的 AI 工具。AI 会先检查，缺什么就告诉你怎样装。
- **时间**：一分钟的视频约 5 分钟，十五分钟的约 15 分钟。
- **不收**：超过 20 分钟的视频、网站链接（请给视频文件）、从头到尾画面都差不多的视频，例如一个人对镜头说话。

## 更多

设置、操作方法、托管和接口，见[英文版](README.md#settings)。

- 界面有八种语言；同一条视频可以有几种语言的说明，共用同一批画面。
- 所用功能见于 Chrome 和 Edge 111、Safari 16.4、Firefox 113 或以上。遇到问题请[在这里反馈](https://github.com/Adamchanadam/goodpart/issues/new?template=bug.yml)。

## 许可

[MIT](LICENSE.txt)，可自由使用，包括商业用途，只须保留版权声明。示范视频不在此列，见 [NOTICE.txt](NOTICE.txt)。
