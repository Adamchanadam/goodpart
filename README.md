# GoodPart

**Skip to the good part.**

**[Live demo](https://adamchanadam.github.io/goodpart/)** · [繁體中文](README.zh-Hant.md) · [简体中文](README.zh-Hans.md) · [日本語](README.ja.md)

[![Release](https://img.shields.io/github/v/release/Adamchanadam/goodpart)](https://github.com/Adamchanadam/goodpart/releases) [![Licence: MIT](https://img.shields.io/badge/licence-MIT-blue)](LICENSE.txt)

**An AI watches the film first.** It works out the topics, finds the moments worth seeing and where they are, and writes a line for each. GoodPart turns that into a player inside your article, so readers know what is in the film before they press play, and start at the part they care about.

An ordinary player knows a film's cover and its length. This one knows what happens in it.

[![The wall, a door for each topic, and the player](promo/hero.webp)](https://adamchanadam.github.io/goodpart/)

1. **The wall.** The scenes the AI picked, moving inside the article, in story order.
2. **Browse film.** One door per topic, with a picture, a name and one line. Walk in, and each moment comes to you with its own sentence.
3. **The player.** Plays with sound from the moment you picked.

One file, no dependencies, no tracking. It takes its font, colour, corners and language from your page.

## Put it on a page

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/Adamchanadam/goodpart@1/dist/good-part.min.js"></script>

<good-part src="/goodpart/my-film/film.json">
  <a href="/goodpart/my-film/full.mp4">Watch the film</a>
</good-part>
```

`film.json` sits in a film folder, which you make once per video (next section). To try it before you have one, use the sample: `https://adamchanadam.github.io/goodpart/examples/caminandes/film.json`

The link inside the tag is what readers get if the component cannot run. You can also download [`dist/good-part.min.js`](dist/good-part.min.js) and host it yourself.

Open your page through a web address. Double-clicking an HTML file does not work, because browsers block scripts and data loaded from local files.

## Make one from your video

| The AI | The program |
|---|---|
| Watches the film and reads what is said | Finds the cuts and the usable part of the picture |
| Finds the topics and picks the moments worth seeing | Lays out the wall for phones and computers |
| Writes the title, a line for each moment, and the question that makes people look | Crops, compresses and tests the result |

Paste this into Claude Code, Codex, Gemini CLI or Cursor, in any folder:

```
Use the GoodPart skill from https://github.com/Adamchanadam/goodpart to turn this video into a GoodPart: PATH/TO/VIDEO.mp4
```

You can add `Put it in PATH/TO/page.html.` or `Write the text in Japanese.`

You get back:

- a preview you can open
- a folder to upload, and the two lines above with your paths filled in
- the lines the AI wrote, so you can change any that sound wrong

**You need** Python 3.10 or newer, FFmpeg, and an AI coding tool that can run commands. The agent checks first and tells you what to install.

**It takes** about 5 minutes for a one-minute film, and about 15 for a quarter of an hour.

**It will not take** films over 20 minutes, YouTube links (give it the file), or films that look the same throughout, such as one person talking to camera. Those have no separate scenes to show.

To install the skill first instead: `npx skills add Adamchanadam/goodpart --skill good-part`

<details>
<summary>Do it by hand</summary>

```
git clone --depth 1 https://github.com/Adamchanadam/goodpart goodpart-tool
cd goodpart-tool
python -m pip install -r requirements.txt
python skills/good-part/scripts/goodpart.py doctor
python skills/good-part/scripts/goodpart.py analyze VIDEO.mp4 work/my-film
```

Now write `work/my-film/story.json`, following [the story rules](skills/good-part/references/story-rules.md). The three [examples](stories) show finished ones. Then:

```
python skills/good-part/scripts/goodpart.py build work/my-film out --slug my-film
python skills/good-part/scripts/goodpart.py check out --slug my-film
python skills/good-part/scripts/goodpart.py preview out
```

`check` tests the film in a browser and takes pictures of it. To change only the words later, edit `story.json` and run `words` instead of `build`.

On macOS and Linux the command is usually `python3`. If the story breaks a rule, `build` tells you which one.

</details>

## Settings

All optional.

| Attribute | Values | Default |
|---|---|---|
| `panels` | 4 up to the film's total | all |
| `theme` | `gallery`, `cinema`, `soft` | matches your page |
| `lang` | a language code | the page's language, then the film's |

To adjust the look by hand, set any of `--gp-accent`, `--gp-radius`, `--gp-gap`, `--gp-font` in your CSS.

## How readers use it

| | Phone | Computer |
|---|---|---|
| Preview a scene | Press and hold | Hover |
| Play a scene | Tap, or spread two fingers | Click |
| Browse film | Tap "Browse film". Swipe sideways to change topic, push up to walk in | The same, with wheel, drag or arrow keys |
| Go back a layer | Push away, pinch, or the back button | Wheel down while playing, Esc, or the back button |
| Full screen | Spread again while playing | Double-click, or press F |

Going back, playing, browsing and moving through the film also have buttons or keys.

## Languages

Buttons and hints come in English, Traditional and Simplified Chinese, Japanese, Korean, Spanish, French and German. Other languages show English.

One film folder can hold its story in several languages, sharing the same pictures and video. The reader sees the one that matches your page. Try the menu on the [demo](https://adamchanadam.github.io/goodpart/).

To improve a translation, use [this form](https://github.com/Adamchanadam/goodpart/issues/new?template=translation.yml).

## Hosting

- Any static host works. The two-and-a-half-minute example is a 14 MB folder.
- If the host supports HTTP range requests, films start at once. If not, the whole film loads first and a percentage is shown.
- Long films over 45 MB need range requests. If your host limits file size, build with `--max-mb 30`.
- If the film folder is on another domain, that domain must allow cross-origin reads (CORS).
- Works under a strict content policy: `default-src 'self'; media-src 'self' blob:`. Add the CDN to `script-src` if you use it.

## Control and events

```js
const el = document.querySelector('good-part');
el.go('browse'); el.go('play', 42); el.go('article');
el.layer;        // 'article' | 'browse' | 'play'
el.currentTime;  // seconds
el.addEventListener('gp-layer', e => console.log(e.detail.from, e.detail.layer));
```

Events: `gp-layer`, `gp-play`, `gp-pause`, `gp-ended`, `gp-error`. They bubble, and `detail` carries `layer`, `time` and `title`. Call `go('play')` inside a user's click, or the browser may block sound. TypeScript types are in `dist/good-part.d.ts`. See [`examples/api.html`](examples/api.html).

## Browsers

Uses features found in Chrome and Edge 111, Safari 16.4, Firefox 113 and later. Browsing needs WebGL2. Without it that button is hidden, and the wall and player still work.

Any 1.x component plays any film folder made by 1.x. Found a problem? [Report it here](https://github.com/Adamchanadam/goodpart/issues/new?template=bug.yml).

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). If you put GoodPart on a page, open an issue with the link.

## Licence

[MIT](LICENSE.txt). Free to use, change and pass on, including commercially, as long as the copyright notice stays.

The sample films are not covered by it; see [NOTICE.txt](NOTICE.txt). *Caminandes: Gran Dillama* © Blender Foundation, CC BY 3.0. *Tour of the Moon*: NASA's Scientific Visualization Studio. *Le Voyage dans la Lune*: Georges Méliès, 1902, public domain.
