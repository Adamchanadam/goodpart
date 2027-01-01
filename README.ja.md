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

**1. プレーヤーを作る。** この一文を Claude Code、Codex、Antigravity、Gemini CLI、Cursor のどれかに貼り付けます。

```
https://github.com/Adamchanadam/goodpart から GoodPart をインストールして、どの動画で作るか私に聞いてください。
```

必要なツールは AI が自動でインストールします（最初の一度だけ、通常 60 MB 未満）。そのあと、どの動画を使うか聞かれるので、ファイルをドラッグして渡してください。1 分の動画なら約 5 分でできます。次からは、どのフォルダでも `/good-part` と入力すれば、また作れます。

同じメッセージに、人名、場所、雰囲気や、入れたい記事を書き添えることもできます。[伝えられること](docs/GUIDE.md#tell-the-ai-about-your-film)

<sub>AI agents: read [SKILL.md](skills/good-part/SKILL.md) first, from "Setup".</sub>

**2. または2行を貼る。** 見本の動画ですぐ試せます。

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/Adamchanadam/goodpart@1/dist/good-part.min.js"></script>
<good-part src="https://adamchanadam.github.io/goodpart/examples/caminandes/film.json"></good-part>
```

`npm install goodpart` でも入ります。**使える場所**：WordPress、Astro、Hugo、Jekyll、Eleventy、普通の HTML。[それぞれの手順](docs/BLOGS.md)

## 特長

- **編集は AI が。** 場面を選び、話題に名前を付け、すべての文を書きます。直したいところだけ直せます。
- **ブログになじむ。** フォント、色、角の丸み、ダークモードはページに合わせます。幅は自由、場面は1つから12まで。1つだけなら、普通のプレーヤーのように見えます。[自分のレイアウトで試す](https://adamchanadam.github.io/goodpart/?lang=ja)。
- **スマートフォンで気持ちよく。** タップ、ピンチ、スワイプ。パソコンではマウス、ホイール、キー。
- **長い動画も短く。** 20分まで、章付き。デモの12分51秒の映画は、見どころだけなら3分51秒。
- **読者の言葉で。** ボタンは8言語。1本の動画に複数の言語の説明を入れられます。
- **あなたのもの。** 50 KB のファイル1つ。依存なし、登録なし、追跡なし。動画は自分のサイトに。MIT ライセンスで無料。

## GoodPart を作った理由

ウェブの動画プレーヤーの多くは再生機能が中心で、「内容」の側から考えられたものは多くありません。動画には見どころがたくさんあるのに、見せられるのはプレビュー画像 1 枚だけ。見る人は、表紙から中身を想像するしかありません。そこで、この体験を設計し直してみたのが GoodPart です。再生を押す前に、どんな動画かだいたい分かります。

## もっと詳しく

- [ガイド](docs/GUIDE.md)（英語）：設定、更新、操作、ホスティング、API、ブラウザ
- [ブログに置く](docs/BLOGS.md)（英語）：WordPress、Astro、Hugo、Jekyll、Eleventy
- [問題を報告](https://github.com/Adamchanadam/goodpart/issues/new?template=bug.yml) · [開発に参加](CONTRIBUTING.md) · [更新履歴](CHANGELOG.md)

必要なのは、パソコンと上記の AI ツールのどれか一つだけです。残りは AI が用意します。対象は20分までの動画ファイルで、YouTube のリンクは使えません。カメラに向かって話すだけのように、画面がほとんど変わらない動画は作りません。

制作：[Adam Chan](https://github.com/Adamchanadam)｜AI 生活策展人（AI ライフ・キュレーター）。気に入ったら[コーヒーを一杯](https://ko-fi.com/adamchanadam)。

<sub>[MIT](LICENSE.txt)。見本の動画：*Caminandes: Gran Dillama* © Blender Foundation、CC BY 3.0／NASA Scientific Visualization Studio／Georges Méliès、1902。[詳細](NOTICE.txt)</sub>
