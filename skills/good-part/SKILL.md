---
name: good-part
description: Turns a video file into a GoodPart, a web component that shows what the film is about before anyone presses play - a moving wall of scenes, a door for each topic, and a player that starts at the chosen moment. Use when someone gives a video file and wants it embedded, presented or quoted in an article or web page, asks for a "video wall", "storyboard" or "GoodPart", or does not want a plain cover-and-timeline player. Works in any language. 把影片做成可放進網頁的分鏡牆。
license: MIT
---

# GoodPart

Input: one video file. Output: a folder and two lines of HTML.

The program does everything that can be calculated: cuts, layout, cropping, compression, testing. You do one thing: watch the film and write `story.json`. Never edit `film.json`, the component or the generated pages by hand. If the result is wrong, fix `story.json` and build again.

## Setup

`GP` below means `python3 <this folder>/scripts/goodpart.py`. Use whichever of `python3`, `python`, `py -3` exists.

If you only have the web address of this skill, fetch only the skill (about 1 MB), into a temporary folder outside the person's project, and use `skills/good-part` from there:

```
git clone --depth 1 --filter=blob:none --sparse https://github.com/Adamchanadam/goodpart goodpart-tool
git -C goodpart-tool sparse-checkout set skills
```

Run `GP doctor`. If something is missing:

- Python packages: install them with `python3 -m pip install -r <this folder>/scripts/requirements.txt`. In a managed Python, use a virtual environment in `.goodpart/venv`.
- FFmpeg, Python or a browser: show the person the line that `doctor` prints and ask before installing on their computer.

## Defaults

Do not ask about these. Use them, and say so at the end.

| | Default |
|---|---|
| Language of the text | the language the person wrote to you in, unless they named one |
| Finished film | `./goodpart/<name>/` |
| Working files | `./.goodpart/<name>/` |
| `<name>` | the video's file name in lower case, with hyphens |
| Page | if none was named, only the preview page |

First tell the person how long it takes: about 5 minutes for a one-minute film, and about 15 for a quarter of an hour.

Stop and say why, only if: a tool is missing and may not be installed; the film is longer than 20 minutes; `analysis.json` has a `warning`; or you were given a link instead of a file. This skill does not download from YouTube or other sites; ask for the file.

## Steps

1. **Measure.** `GP analyze VIDEO .goodpart/<name>`
   Writes `analysis.json`, overview sheets `sheet_*.jpg`, and `transcript.txt` if there is speech and `faster-whisper` is installed.
2. **Watch and write.** Look at every sheet and read the transcript. Read `references/story-rules.md`, then write `.goodpart/<name>/story.json`, including `map`.
   The sheets are coarse. Before you set a `peek` or a `focus`, take that frame out with FFmpeg and look at it: `ffmpeg -ss 12.5 -i VIDEO -frames:v 1 frame.jpg`. Do this for every panel and every door.
3. **Build.** `GP build .goodpart/<name> goodpart --slug <name>`
   If the story breaks a rule, it lists every reason and stops. Fix the story, not the rule.
4. **Check and look.** `GP check goodpart --slug <name> --shots .goodpart/<name>/shots`
   In under a minute it tests this film in a real browser, in every language, and takes pictures of the wall and of every door, on a phone and a computer. If a check fails, it says which scene and why. Then look at all the pictures. A stranger should follow the story without playing the film. No picture may be black or have a black edge. Each door should show its subject whole on the phone too, with no cut-off lettering. If something is wrong, fix the story, build and check again.
5. **Put it on the page**, only if the person named one. Copy the page to `.goodpart/<name>/` first. Write `<!--good-part-->` where the film belongs; if they did not say where, choose the paragraph that talks about it. Then `GP embed PAGE.html goodpart --slug <name>`. It adds the tag and copies the film to a `goodpart` folder beside the page. No styling is needed; it follows the page.
   If the page is a post in a blog system, add `--public <its folder of static files>`: `public` for Astro, Next and Vite, `static` for Hugo, `.` for Jekyll, the copied folder for Eleventy. The film then goes there and the post gets addresses from the site root. Add `--base /blog` if the site lives under a path. For Hugo, do what the note says. For WordPress, do not use `embed`: tell the person to upload the `goodpart` folder to `wp-content/uploads/` and to paste these lines into a Custom HTML block, with `/wp-content/uploads/goodpart/` in the addresses and `good-part.js` from that folder as the script.
   For WordPress there is nothing to embed: tell the person to install the GoodPart plugin (https://github.com/Adamchanadam/goodpart/releases/latest/download/goodpart-wordpress.zip), add the GoodPart block and choose the folder `goodpart/<name>`.
   After any later `build` or `words`, run `embed` again to update that copy.
6. **Preview.** Run it in the background, because it keeps running: `GP preview goodpart`, or, if you did step 5, `GP preview <the folder of the page>`. Give the person the address it prints, and say it works only on this computer until you stop it.

## Hand back

Use this shape, in the person's language. Fill in real numbers; do not claim a check you did not run.

```
Your film is ready: "<title>"
Preview: http://localhost:8000/
Checks: <x> of <y> passed

To put it on your site
1. Upload this folder: goodpart/<name>/ (<size> MB; largest file <size> MB)
2. Add these two lines where the film belongs:
   <script type="module" src="https://cdn.jsdelivr.net/gh/Adamchanadam/goodpart@1/dist/good-part.min.js"></script>
   <good-part src="/goodpart/<name>/film.json"><a href="/goodpart/<name>/full.mp4">Watch the film</a></good-part>
   Change /goodpart/ to wherever you uploaded it.

I wrote these after watching the film. Change any that sound wrong:
- Title: …
- Topics, one line each: …

Open the page through a web address. Double-clicking the file does not work.
```

If you put it on a page of theirs, replace "To put it on your site" with:

```
It is in your page: <page>. To put it online, upload the page and the goodpart folder beside it (<size> MB), keeping them side by side. There is no code to paste.
```

In a blog system, say instead: `It is in your post: <post>. Build and publish your blog as usual.`

## Changing a line, or adding a language

If the person wants other words, change `story.json` and run `GP words .goodpart/<name> goodpart --slug <name>`, then `embed` again if it is on a page. It takes seconds and does not need the film. Other scenes or crops need `build`.

Write `story.<lang>.json` next to `story.json` (see the end of `references/story-rules.md`), then run the same command. The film shows the language of the page it is on.

## If something is off

| What you see | Do this |
|---|---|
| Titles, captions or black bars show up at the edge of the crops | Narrow `safe` (`[left, top, width, height]`) in `analysis.json` so that it leaves them out, keep each `focus` inside it, build again |
| A scene opens on a black or half-faded picture | The film fades there. Move `t` and `peek` to where the picture is fully lit. The list of cuts can miss slow fades |
| A door shows a dull or unclear picture | Add `door` to that topic with another moment, second or crop |
| The host limits file size | `GP build … --max-mb 30` |
| The host does not support range requests | Films load whole before they play, with a percentage. Long films over 45 MB do not play there and say so |
| The person wants fewer scenes, or another look | `panels="6"`, `theme="gallery"`, `cinema` or `soft` on the tag, or the CSS variables `--gp-accent`, `--gp-radius`, `--gp-gap`, `--gp-font` |

`references/design-rules.md` (in Chinese) explains the layout rules. Read it only if you are changing the program itself.
