# Guide

[How it goes](#how-it-goes) · [Tell the AI about your film](#tell-the-ai-about-your-film) · [Settings](#settings) · [Update](#update) · [How readers use it](#how-readers-use-it) · [Languages](#languages) · [Hosting](#hosting) · [Control and events](#control-and-events) · [Browsers](#browsers) · [Make a film folder by hand](#make-a-film-folder-by-hand)

To put it in WordPress, Astro, Hugo, Jekyll or Eleventy, see [Blogs](BLOGS.md).

## How it goes

You only talk to your AI tool, in your own words and language. The first time, say: "Install GoodPart from https://github.com/Adamchanadam/goodpart". After that `/good-part` is enough, in any folder (`$good-part` in Codex).

1. **You give a film.** `/good-part`, then drag the video in. If you type nothing more, the AI asks which video, once.
2. **The AI works**, about 5 minutes for a one-minute film. The first time on a computer it also gets the tools that are missing: usually under 60 MB, once, in a folder of their own.
3. **You get a preview**, and what the film did not tell:

   ```
   - 0:42, the woman in the blue coat: who is she?
   - 1:10, the harbour: which town?
   ```

4. **You answer as in a chat**: "She is Mei's mother. Leave the harbour out. Call the second topic First loaf. Show 6 scenes." Reload the preview and it is there.

## Tell the AI about your film

This is optional. The AI looks at the pictures of the film. It does not hear it, and it cannot know who someone is, which town it is, when it was, or how it should feel. Tell it in the same message:

```
About the film: Mei opens her bakery in Porto for the first time, May 2026. Her father bakes. Warm, not salesy. Call it "the shop", not "the store".
```

- For a longer brief, put a text file with the same name beside the video: `my-film.mp4` and `my-film.txt`. If the story is told in words, put the script or a subtitle file there (`my-film.srt`, `.vtt`): that is how the AI learns what is said.
- You need not think of everything first. Adding or correcting a name later takes seconds. The film is not made again.

## Settings

All optional. Try them on the preview page of your film, or on the [demo](https://adamchanadam.github.io/goodpart/?lang=en): move the controls and copy the code. Or tell your AI, for example: "show 6 scenes, use the cinema look, keep it 600 px wide".

| Attribute | Values | Default |
|---|---|---|
| `panels` | 1 up to the film's total | all |
| `theme` | `gallery`, `cinema`, `soft` | matches your page |
| `lang` | a language code | the page's language, then the film's |

The wall fills the column it is in and arranges its scenes again when the width changes. To make it narrower, add `style="max-width:600px"`.

With `panels="1"` it looks like an ordinary player: one moving picture, and a click plays from the beginning. Readers can still browse the whole film. It suits a sidebar, a list of posts or the top of a page.

To adjust the look by hand, set any of `--gp-accent`, `--gp-radius`, `--gp-gap`, `--gp-font` in your CSS.

## Update

| You use | To get the newest version |
|---|---|
| The two lines with `@1` | Nothing to do. It arrives by itself, within about a week |
| A `goodpart` folder on your own site | Ask your AI to "update the GoodPart player on my site", or run `goodpart.py update PATH/TO/goodpart` |
| The WordPress plugin | **Dashboard → Updates**. From 1.1.1 or older, upload the [new ZIP](https://github.com/Adamchanadam/goodpart/releases/latest/download/goodpart-wordpress.zip) once and choose to replace |
| npm | `npm update goodpart` |
| The AI skill | It looks for a new version when it starts, and asks you. Say yes, and the AI does it. To look at any time: `/good-part update` |

Your films stay as they are. Every 1.x player plays every 1.x film, old or new. The player never looks for updates in your readers' browsers.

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

You can also download [`dist/good-part.min.js`](../dist/good-part.min.js) and host it yourself. The link inside the tag is what readers get if the component cannot run. Open your page through a web address: double-clicking an HTML file does not work.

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

Found a problem? [Report it here](https://github.com/Adamchanadam/goodpart/issues/new?template=bug.yml).

## Make a film folder by hand

For people who like to do it themselves, without an AI. You need Python 3.10 or newer. Download [good-part.zip](https://github.com/Adamchanadam/goodpart/releases/latest/download/good-part.zip) and unpack it. `setup` gets the tools that are missing, usually under 60 MB, into `~/.goodpart`.

```
python good-part/scripts/goodpart.py setup
python good-part/scripts/goodpart.py analyze VIDEO.mp4 work/my-film
```

Now write `work/my-film/story.json`, following [the story rules](../skills/good-part/references/story-rules.md). The three [examples](../stories) show finished ones. Then:

```
python good-part/scripts/goodpart.py build work/my-film out --slug my-film
python good-part/scripts/goodpart.py check out --slug my-film
python good-part/scripts/goodpart.py preview out
```

`check` tests the film in your own Chrome or Edge and takes pictures of it. To change only the words later, edit `story.json` and run `words` instead of `build`.

On macOS and Linux the command is usually `python3`. If the story breaks a rule, `build` tells you which one.
