# GoodPart

### Start at the good part. 見どころから、始まる。

**AI が動画を最後まで見て、見どころを読者の前に並べ、ブログに置けるプレーヤーにします。**

**[デモを試す](https://adamchanadam.github.io/goodpart/?lang=ja)** · [English](README.md) · [繁體中文](README.zh-Hant.md) · [简体中文](README.zh-Hans.md)

[![動く場面の壁、話題ごとの扉、プレーヤー](promo/hero.webp)](https://adamchanadam.github.io/goodpart/?lang=ja)

普通のプレーヤーが知っているのは、表紙と長さだけ。GoodPart は、中で何が起きるかを知っています。

| 再生する前に | 普通の `<video>` | GoodPart |
|---|---|---|
| 見えるもの | 表紙1枚 | 動く場面が10 |
| 内容 | わからない | 5つの話題。それぞれに絵と一行の要点 |
| 始められる場所 | 先頭 | 18の場面。それぞれに一文の説明 |

<sub>デモの2分26秒の動画で数えたものです。</sub>

## はじめる

**1. 作る。** Claude Code、Codex、Antigravity、Gemini CLI、Cursor のどれかに、こう伝えます：

```
https://github.com/Adamchanadam/goodpart から GoodPart をインストールして、私の動画で一つ作ってください。動画は私に聞いてください。
```

AI が必要なものを自動で用意し（通常60 MB 未満、初回のみ。すでにあるものは使います）、動画を聞いてきます。ドラッグして渡してください。1分の動画で約5分です。次からは、どのフォルダでも `/good-part` と入力するだけです。

同じメッセージに、人名、場所、雰囲気や、入れたい記事を書き添えることもできます。[伝えられること](docs/GUIDE.md#tell-the-ai-about-your-film)

<sub>AI agents: read [SKILL.md](skills/good-part/SKILL.md) first, from "Setup".</sub>

**2. または2行を貼る。** 見本の動画ですぐ試せます。

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/Adamchanadam/goodpart@1/dist/good-part.min.js"></script>
<good-part src="https://adamchanadam.github.io/goodpart/examples/caminandes/film.json"></good-part>
```

**使える場所**：WordPress、Astro、Hugo、Jekyll、Eleventy、普通の HTML。[それぞれの手順](docs/BLOGS.md)

## 特長

- **編集は AI が。** 場面を選び、話題に名前を付け、すべての文を書きます。直したいところだけ直せます。
- **ブログになじむ。** フォント、色、角の丸み、ダークモードはページに合わせます。幅は自由、場面は1つから12まで。1つだけなら、普通のプレーヤーのように見えます。[自分のレイアウトで試す](https://adamchanadam.github.io/goodpart/?lang=ja)。
- **スマートフォンで気持ちよく。** タップ、ピンチ、スワイプ。パソコンではマウス、ホイール、キー。
- **長い動画も短く。** 20分まで、章付き。デモの12分51秒の映画は、見どころだけなら3分51秒。
- **読者の言葉で。** ボタンは8言語。1本の動画に複数の言語の説明を入れられます。
- **あなたのもの。** 50 KB のファイル1つ。依存なし、登録なし、追跡なし。動画は自分のサイトに。MIT ライセンスで無料。

## GoodPart を作った理由

私は YouTuber ではなく、たまに動画を公開するだけです。その中で気づいたのは、大手のプラットフォームの多くが配信や再生の技術を出発点にしていて、内容を出発点にすることは少ない、ということでした。見どころは動画のあちこちにあるのに、読者に見えるのは表紙1枚だけ。中に何があるのか、どれだけ待てばよいのかは、想像するしかありません。GoodPart は、再生を押す前に、その見どころをページに並べます。

## もっと詳しく

- [ガイド](docs/GUIDE.md)（英語）：設定、更新、操作、ホスティング、API、ブラウザ
- [ブログに置く](docs/BLOGS.md)（英語）：WordPress、Astro、Hugo、Jekyll、Eleventy
- [問題を報告](https://github.com/Adamchanadam/goodpart/issues/new?template=bug.yml) · [開発に参加](CONTRIBUTING.md) · [更新履歴](CHANGELOG.md)

必要なのは、パソコンと上記の AI ツールのどれか一つだけです。残りは AI が用意します。対象は20分までの動画ファイルで、YouTube のリンクは使えません。カメラに向かって話すだけのように、画面がほとんど変わらない動画は作りません。

制作：[Adam Chan](https://github.com/Adamchanadam)｜AI 生活策展人（AI ライフ・キュレーター）。気に入ったら[コーヒーを一杯](https://ko-fi.com/adamchanadam)。

<sub>[MIT](LICENSE.txt)。見本の動画：*Caminandes: Gran Dillama* © Blender Foundation、CC BY 3.0／NASA Scientific Visualization Studio／Georges Méliès、1902。[詳細](NOTICE.txt)</sub>
