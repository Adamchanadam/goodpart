# GoodPart

### Start at the good part. 从精彩处开始。

**AI 先看完整条视频，把精彩的时刻排在读者眼前，做成你博客里的播放器。**

**[立即试用](https://adamchanadam.github.io/goodpart/?lang=zh-Hans)** · [English](README.md) · [繁體中文](README.zh-Hant.md) · [日本語](README.ja.md)

[![视频墙、每个主题一道门、播放器](promo/hero.webp)](https://adamchanadam.github.io/goodpart/?lang=zh-Hans)

一般播放器只知道视频的封面和长度。GoodPart 知道片里发生了什么。

| 还没按播放之前 | 普通 `<video>` | GoodPart |
|---|---|---|
| 看到什么 | 1 张封面 | 10 个会动的场面 |
| 知道讲什么 | 不知道 | 5 个主题，各有大图和一句重点 |
| 可以从哪里开始 | 开头 | 18 个时刻，各有一句说明 |

<sub>以示范页那条 2:26 的视频计算。</sub>

## 开始使用

**1. 做一条。** 把这句贴到 Claude Code、Codex、Gemini CLI 或 Cursor：

```
Use the GoodPart skill from https://github.com/Adamchanadam/goodpart to turn this video into a GoodPart: PATH/TO/VIDEO.mp4
```

一分钟的视频约 5 分钟。加一句 `放进我的文章 PATH/TO/POST.md。`，它会连文章一起做好。加 `视频背景：…`，写上人名、地点和气氛，说明就会用上。[还可以说什么](docs/GUIDE.md#tell-the-ai-about-your-film)

要做不止一条？运行一次 `npx skills add Adamchanadam/goodpart`，以后输入 `/good-part`，它会问你需要什么。

**2. 或贴两行。** 先用示范视频试：

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/Adamchanadam/goodpart@1/dist/good-part.min.js"></script>
<good-part src="https://adamchanadam.github.io/goodpart/examples/caminandes/film.json"></good-part>
```

**适用于** WordPress、Astro、Hugo、Jekyll、Eleventy 和一般 HTML。[逐个说明](docs/BLOGS.md)

## 特色

- **AI 做剪辑。** 挑场面、定主题、写每一句，你只改想改的。
- **像你的博客。** 字体、颜色、圆角和深色模式都跟随网页。宽窄都可以，1 格至 12 格随你选；只要 1 格，就像普通播放器。[放进你的版面试试](https://adamchanadam.github.io/goodpart/?lang=zh-Hans)。
- **手机顺手。** 点、捏、滑、推；电脑用鼠标、滚轮和键盘。
- **长片变短。** 最长 20 分钟，自动分章。示范页那条 12:51 的视频，按“看重点”只需 3:51。
- **说读者的语言。** 按钮有 8 种语言，同一条视频可以有几种语言的说明。
- **属于你。** 一个 50 KB 的文件，没有依赖，不用注册，不跟踪。视频留在你的网站。MIT 许可，免费。

## 更多

- [使用指南](docs/GUIDE.md)（英文）：设置、更新、手势、托管、接口、浏览器
- [放进博客](docs/BLOGS.md)（英文）：WordPress、Astro、Hugo、Jekyll、Eleventy
- [反馈问题](https://github.com/Adamchanadam/goodpart/issues/new?template=bug.yml) · [参与开发](CONTRIBUTING.md) · [更新记录](CHANGELOG.md)

制作视频需要 Python 3.10、FFmpeg 和一个 AI 编程工具；AI 会先检查，缺什么就告诉你怎样装。只收 20 分钟以内的视频文件，不收网站链接。画面从头到尾差不多的视频，例如一个人对镜头说话，不会制作。

由 [Adam Chan](https://github.com/Adamchanadam)｜AI 生活策展人 制作。觉得有用，可以[请我喝杯咖啡](https://ko-fi.com/adamchanadam)。

<sub>[MIT](LICENSE.txt)。示范视频：*Caminandes: Gran Dillama* © Blender Foundation，CC BY 3.0；NASA Scientific Visualization Studio；Georges Méliès，1902。[详情](NOTICE.txt)</sub>
