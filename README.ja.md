# GoodPart

**Skip to the good part. 見たいところから、すぐに。**

**[デモ](https://adamchanadam.github.io/goodpart/?lang=ja)** · [English](README.md) · [繁體中文](README.zh-Hant.md) · [简体中文](README.zh-Hans.md)

**まず AI が映像を見ます。** 話題を整理し、見どころとその位置を見つけ、一つひとつに短い説明を書きます。GoodPart はそれを、記事の中に置けるプレーヤーにします。読者は再生する前に内容がわかり、気になるところから見始められます。

普通のプレーヤーが知っているのは、表紙と長さだけ。このプレーヤーは、中で何が起きるかを知っています。

[![動く場面の壁、話題ごとの扉、プレーヤー](promo/hero.webp)](https://adamchanadam.github.io/goodpart/?lang=ja)

1. **壁。** AI が選んだ場面が、記事の中で物語の順に動きます。
2. **全編を見る。** 話題ごとに1つの扉。大きな絵、名前、ひとことの要点。中に入ると、一つひとつの場面に短い説明が付きます。
3. **プレーヤー。** 選んだ場面から音声付きで再生します。

ファイルは1つ。依存も追跡もありません。フォント、色、角の丸み、言語はあなたのページに合わせます。

## ページに置く

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/Adamchanadam/goodpart@1/dist/good-part.min.js"></script>

<good-part src="/goodpart/my-film/film.json">
  <a href="/goodpart/my-film/full.mp4">動画を見る</a>
</good-part>
```

`film.json` は動画フォルダの中にあります。動画ごとに一度だけ作ります（次の節）。[`dist/good-part.min.js`](dist/good-part.min.js) をダウンロードして自分のサイトに置くこともできます。ページはウェブアドレスから開いてください。HTML ファイルのダブルクリックでは動きません。

## 自分の動画で作る

AI が映像を見て、話題と見どころを選び、言葉を書きます。カットの検出、配置、圧縮、テストはプログラムが行います。どのフォルダでもよいので、次の一文を Claude Code、Codex、Gemini CLI、Cursor に貼り付けてください。

```
Use the GoodPart skill from https://github.com/Adamchanadam/goodpart to turn this video into a GoodPart: PATH/TO/VIDEO.mp4
```

後ろに `PATH/TO/page.html に入れてください。` や `文章は日本語で。` を足せます。

受け取るのは、プレビュー、アップロードするフォルダ、パス入りの2行のコード、そして AI が書いた文章の一覧です。気になる文は直せます。

- **必要なもの**：Python 3.10 以上、FFmpeg、コマンドを実行できる AI ツール。最初に AI が確認し、足りないものを知らせます。
- **時間**：1分の動画で約5分、15分の動画で約15分。
- **対象外**：20分を超える動画、サイトのリンク（動画ファイルを渡してください）、カメラに向かって話すだけのように画面がほとんど変わらない動画。

## そのほか

設定、操作、ホスティング、API は[英語版](README.md#settings)をご覧ください。

- ボタンと案内は8言語。1つの動画フォルダに複数の言語の説明を入れられ、映像は共用します。
- Chrome と Edge 111、Safari 16.4、Firefox 113 以降の機能を使っています。問題があれば[こちらからお知らせください](https://github.com/Adamchanadam/goodpart/issues/new?template=bug.yml)。

## ライセンス

[MIT](LICENSE.txt)。著作権表示を残せば、商用を含め自由に使えます。見本の動画は対象外です。[NOTICE.txt](NOTICE.txt) をご覧ください。
