# GoodPart

### Start at the good part.

**An AI watches your whole video, sets out its best moments, and makes them a player for your blog.**

**[Try the live demo](https://adamchanadam.github.io/goodpart/?lang=en)** · [繁體中文](README.zh-Hant.md) · [简体中文](README.zh-Hans.md) · [日本語](README.ja.md)

[![The wall, a door for each topic, and the player](promo/hero.webp)](https://adamchanadam.github.io/goodpart/?lang=en)

A `<video>` tag knows a film's cover and its length. GoodPart knows what happens in it.

| Before anyone presses play | A `<video>` tag | GoodPart |
|---|---|---|
| What readers see | 1 cover | 10 moving scenes |
| What it is about | nothing | 5 topics, a picture and one line each |
| Where they can start | the beginning | 18 moments, each with its own sentence |

<sub>Counted on the 2:26 film in the demo.</sub>

## Get started

**1. Make one.** Say this to Claude Code, Codex, Antigravity, Gemini CLI or Cursor:

```
Install GoodPart from https://github.com/Adamchanadam/goodpart and make one from my video. Ask me for the video.
```

The AI sets everything up by itself (usually under 60 MB, once; what you already have is not downloaded again) and asks for your video: drag it in. A one-minute film takes about 5 minutes. From then on, type `/good-part` in any folder.

In the same message you can add names, place and mood, or a blog post to put it in. [What you can say](docs/GUIDE.md#tell-the-ai-about-your-film)

<sub>AI agents: read [SKILL.md](skills/good-part/SKILL.md) first, from "Setup".</sub>

**2. Or paste two lines.** Try it now with the sample film:

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/Adamchanadam/goodpart@1/dist/good-part.min.js"></script>
<good-part src="https://adamchanadam.github.io/goodpart/examples/caminandes/film.json"></good-part>
```

**Works in** WordPress, Astro, Hugo, Jekyll, Eleventy and plain HTML. [How, for each one](docs/BLOGS.md)

## Why you will like it

- **The AI does the editing.** It picks the scenes, names the topics and writes every line. You change what you want.
- **It looks like your blog.** Font, colours, corners and dark mode come from your page. Any width, 12 scenes or 1. With one, it looks like an ordinary player. [Try it in your layout](https://adamchanadam.github.io/goodpart/?lang=en).
- **It feels right on a phone.** Tap, pinch, swipe or push. On a computer: hover, wheel and keys.
- **Long films get shorter.** Up to 20 minutes, with chapters. The 12:51 film in the demo has a highlights button that plays 3:51.
- **It speaks your reader's language.** Buttons in 8 languages, and one film can carry its story in several.
- **It is yours.** One 50 KB file, no dependencies, no account, no tracking. Your video stays on your site. Free under MIT.

## Why I made it

I'm not a YouTuber. I only share a video now and then. Doing it, I noticed that the big platforms mostly start from streaming and playback, and rarely from the content. The good moments are spread all through a film, and the reader sees one cover. They have to guess what is inside, and how long to wait for it. GoodPart puts those moments on the page before anyone presses play.

## More

- [Guide](docs/GUIDE.md): settings, updates, gestures, hosting, events, making one by hand
- [Blogs](docs/BLOGS.md): WordPress, Astro, Hugo, Jekyll, Eleventy
- [Contributing](CONTRIBUTING.md) · [Report a problem](https://github.com/Adamchanadam/goodpart/issues/new?template=bug.yml) · [Changelog](CHANGELOG.md)

You need a computer and one of these AI tools; the AI brings the rest. It takes video files up to 20 minutes, not YouTube links. Films that never change picture, such as one person talking to camera, are refused.

Made by [Adam Chan](https://github.com/Adamchanadam), AI life curator. If GoodPart helps you, [buy me a coffee](https://ko-fi.com/adamchanadam).

<sub>[MIT](LICENSE.txt). Sample films: *Caminandes: Gran Dillama* © Blender Foundation, CC BY 3.0; NASA's Scientific Visualization Studio; Georges Méliès, 1902. [Details](NOTICE.txt)</sub>
