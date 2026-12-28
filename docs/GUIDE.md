# Guide

[Settings](#settings) · [How readers use it](#how-readers-use-it) · [Languages](#languages) · [Hosting](#hosting) · [Control and events](#control-and-events) · [Browsers](#browsers) · [Make a film folder by hand](#make-a-film-folder-by-hand)

To put it in WordPress, Astro, Hugo, Jekyll or Eleventy, see [Blogs](BLOGS.md).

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

One film folder can hold its story in several languages, sharing the same pictures and video. The reader sees the one that matches your page. Try the menu on the [demo](https://adamchanadam.github.io/goodpart/?lang=en).

To improve a translation, use [this form](https://github.com/Adamchanadam/goodpart/issues/new?template=translation.yml).

## Hosting

- Any static host works. The two-and-a-half-minute example is a 14 MB folder.
- If the host supports HTTP range requests, films start at once. If not, the whole film loads first and a percentage is shown.
- Long films over 45 MB need range requests. If your host limits file size, build with `--max-mb 30`.
- If the film folder is on another domain, that domain must allow cross-origin reads (CORS).
- Works under a strict content policy: `default-src 'self'; media-src 'self' blob:`. Add the CDN to `script-src` if you use it.

You can also download [`dist/good-part.min.js`](../dist/good-part.min.js) and host it yourself. The link inside the tag is what readers get if the component cannot run.

## Control and events

```js
const el = document.querySelector('good-part');
el.go('browse'); el.go('play', 42); el.go('article');
el.layer;        // 'article' | 'browse' | 'play'
el.currentTime;  // seconds
el.addEventListener('gp-layer', e => console.log(e.detail.from, e.detail.layer));
```

Events: `gp-layer`, `gp-play`, `gp-pause`, `gp-ended`, `gp-error`. They bubble, and `detail` carries `layer`, `time` and `title`. Call `go('play')` inside a user's click, or the browser may block sound. TypeScript types are in `dist/good-part.d.ts`. See [`examples/api.html`](../examples/api.html).

## Browsers

Uses features found in Chrome and Edge 111, Safari 16.4, Firefox 113 and later. Browsing needs WebGL2. Without it that button is hidden, and the wall and player still work.

Any 1.x component plays any film folder made by 1.x. Found a problem? [Report it here](https://github.com/Adamchanadam/goodpart/issues/new?template=bug.yml).

## Make a film folder by hand

```
git clone --depth 1 https://github.com/Adamchanadam/goodpart goodpart-tool
cd goodpart-tool
python -m pip install -r requirements.txt
python skills/good-part/scripts/goodpart.py doctor
python skills/good-part/scripts/goodpart.py analyze VIDEO.mp4 work/my-film
```

Now write `work/my-film/story.json`, following [the story rules](../skills/good-part/references/story-rules.md). The three [examples](../stories) show finished ones. Then:

```
python skills/good-part/scripts/goodpart.py build work/my-film out --slug my-film
python skills/good-part/scripts/goodpart.py check out --slug my-film
python skills/good-part/scripts/goodpart.py preview out
```

`check` tests the film in a browser and takes pictures of it. To change only the words later, edit `story.json` and run `words` instead of `build`.

On macOS and Linux the command is usually `python3`. If the story breaks a rule, `build` tells you which one.
