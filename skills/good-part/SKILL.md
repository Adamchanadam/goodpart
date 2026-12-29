---
name: good-part
description: Turns a video file into a GoodPart, a web component that shows what the film is about before anyone presses play - a moving wall of scenes, a door for each topic, and a player that starts at the chosen moment. Use when someone gives a video file and wants it embedded, presented or quoted in an article or web page, asks for a "video wall", "storyboard" or "GoodPart", wants to check for or get a new version of GoodPart, or does not want a plain cover-and-timeline player. Works in any language. 把影片做成可放進網頁的分鏡牆。
license: MIT
---

# GoodPart

Input: one video file. Output: a folder and two lines of HTML.

The program does everything that can be calculated: cuts, layout, cropping, compression, testing. You do one thing: watch the film and write `story.json`. Never edit `film.json`, the component or the generated pages by hand. If the result is wrong, fix `story.json` and build again.

## Setup

The person may know nothing about computers. They never type a command, change a setting or choose a technical option: you do all of it. What you need from them is one yes; if they asked you to install GoodPart, you have it.

`GP` below means `python3 <this folder>/scripts/goodpart.py`. Use whichever of `python3`, `python`, `py -3` is Python 3.10 or newer.

- **If you only have the web address**, download https://github.com/Adamchanadam/goodpart/releases/latest/download/good-part.zip (about 0.1 MB), unpack it in a temporary folder outside the person's project, and use its `good-part` folder. No Git and no Node.js.
- **If this folder came with the tool**, use it where it is.

Run `GP doctor` before you say anything else, so that everything you need to ask fits in one message.

- `Not set up yet`: with the person's yes, run `GP setup`. It gets what is missing, and only that, in one go into `~/.goodpart`, without admin rights and without touching anything else on the computer, and adds this skill to the AI tools there, so that `/good-part` works in any folder from the next chat on.
- No Python 3.10 or newer (on a Mac, look with `xcode-select -p` first: if that fails, `python3` only opens a dialog about developer tools, so do not run it): in the same yes, include Python. Install uv (https://docs.astral.sh/uv/), then `uv python install 3.12`; `uv python find 3.12` prints the one to use. It needs no admin rights.
- A new version is out: offer it once, and carry on either way. To update, download the file above again and run its `GP setup`.

If the person asked only to install, do that, then ask which video to begin with.

If the person asked only to check for a new version or to update (`/good-part update`, or the same in any words), that is their yes. If `doctor` says a new version is out, get it, and run the new one's `GP doctor`. Then say in one line which version they have now and whether it is the newest, and stop. Do not ask for a video. If `doctor` could not look, say that, not that it is the newest.

## Start

The person may never have used GoodPart, and may type only its name. They need no command, no setting and no file format; you do all of that. Before you begin, ask at most once, in one short message in their language, and only for what is missing. Only the film is required. Offer choices they can click if your tool has them.

| What you have | What you do |
|---|---|
| No film | Look for video files in the working folder. If there are some, list up to five, newest first, with their lengths if you can tell, and ask which one. If there are none, ask the person to drag the file in or paste its path. In the same message, invite them to tell you about it |
| No film, but finished ones in `goodpart/` | As above, and in the same message offer to change one of these (name them) |
| A film, but nothing about it | Do not ask. Begin, and say that they can send names, places or the mood at any time |
| No look, number of scenes or page | Do not ask. Use the defaults; it is easier to choose after seeing it. The hand-back offers the rest |

The message when nothing was given, for example:

```
Which video shall I use? Drag it in here.
If you like, add a line about it: who is in it, where, and how it should feel. You can also tell me later.
This is the first time on this computer, so I also need your OK to download the tools: about 60 MB, once, in a folder of their own.
```

Use the size that `doctor` gives, and leave the last line out when it says `Ready`.

Once you have the film, begin at once, and say how long it takes: about 5 minutes for a one-minute film, about 15 for a quarter of an hour. If the person sends more while you work, add it to the brief (step 2) and use it from there on.

## Defaults

Do not ask about these. Use them, and say so at the end.

| | Default |
|---|---|
| Language of the text | the language the person writes to you in, unless they named one |
| Finished film | `./goodpart/<name>/` |
| Working files | `./.goodpart/<name>/` |
| `<name>` | the video's file name in lower case, with hyphens |
| Page | if none was named, only the preview page |

Stop and say why, only if: the person does not want the tools; the film is longer than 20 minutes; `analysis.json` has a `warning`; or you were given a link instead of a file. This skill does not download from YouTube or other sites; ask for the file.

## Steps

1. **Measure.** `GP analyze VIDEO .goodpart/<name>`
   Writes `analysis.json` and overview sheets `sheet_*.jpg`. It downloads nothing.
2. **Collect what the person knows.** You see the pictures; you do not hear the film. Pictures do not tell you what is said, who someone is, where it was, when, why it was filmed, or how it should feel. Take all of that from what the person wrote, from any text they pointed to (the article, a script, subtitles), and from a file beside the video with the same name: `.txt`, `.md`, `.srt` or `.vtt`. Save it in `.goodpart/<name>/brief.md`, and read it again before every later change. If there is nothing, carry on.
3. **Watch and write.** Look at every sheet. Read `references/story-rules.md`, then write `.goodpart/<name>/story.json`, including `map`.
   Use the brief for what is said, names, places, dates, terms and tone. If it disagrees with the film, follow the film and tell the person. Never name a person from their looks, and never guess a place or a date.
   The sheets are coarse. Before you set a `peek` or a `focus`, look at the frame itself: `GP frame .goodpart/<name> 12.5 31` writes `frame_12.5.jpg` and `frame_31.jpg` there. Do this for every panel and every door.
4. **Build.** `GP build .goodpart/<name> goodpart --slug <name>`
   If the story breaks a rule, it lists every reason and stops. Fix the story, not the rule.
5. **Check and look.** `GP check goodpart --slug <name> --shots .goodpart/<name>/shots`
   In under a minute it tests this film in a real browser, in every language, and takes pictures of the wall and of every door, on a phone and a computer. If a check fails, it says which scene and why. Then look at all the pictures. A stranger should follow the story without playing the film. No picture may be black or have a black edge. Each door should show its subject whole on the phone too, with no cut-off lettering. If something is wrong, fix the story, build and check again.
   Without Chrome, Edge or another Chromium browser this step cannot run. Go on, leave the line about checks out of the hand-back, and write instead: `I could not test it in a browser. Please open every door once.`
6. **Put it on the page**, only if the person named one. Copy the page to `.goodpart/<name>/` first. Write `<!--good-part-->` where the film belongs; if they did not say where, choose the paragraph that talks about it. Then `GP embed PAGE.html goodpart --slug <name>`. It adds the tag and copies the film to a `goodpart` folder beside the page. No styling is needed; it follows the page.
   If the page is a post in a blog system, add `--public <its folder of static files>`: `public` for Astro, Next and Vite, `static` for Hugo, `.` for Jekyll, the copied folder for Eleventy. The film then goes there and the post gets addresses from the site root. Add `--base /blog` if the site lives under a path. For Hugo, do what the note says.
   For WordPress do not use `embed`: tell the person to install the GoodPart plugin (https://github.com/Adamchanadam/goodpart/releases/latest/download/goodpart-wordpress.zip), add the GoodPart block and choose the folder `goodpart/<name>`.
   How it looks on the page is set here, not in the film: `--panels 6` (1 up to all of the film's scenes; 1 looks like an ordinary player), `--theme gallery`, `cinema` or `soft` (without it the player matches the page: font, colours, corners), `--width 600`. Use what the person asked for; if they asked for nothing, leave these out.
   After any later `build` or `words`, run `embed` again to update that copy. It keeps the settings on the page unless you give new ones. It also puts in the player of this skill, and never an older one than the page has.
7. **Preview.** Run it in the background, because it keeps running: `GP preview goodpart --open`, which also opens it in the person's browser, or, if you did step 6 on an `.html` page, `GP preview <the folder of the page>`. Give the person the address it prints, and say it works only on this computer until you stop it. The preview page has controls for the scenes and the look, and its code follows them. If the person asked for a setting, add it to the address: `http://localhost:8000/?panels=6&theme=cinema&width=600`.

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
Not sure how? Tell me what your site is made with, and I will do it with you.

I wrote these after watching the film. Change any that sound wrong:
- Title: …
- Topics, one line each: …

Things the film does not say. Answer any you like, and I will put them in; it takes seconds:
- 0:42, the woman in the blue coat: who is she?
- 1:10, the harbour: which town?

Fewer scenes, another look or a narrower wall? Tell me in your own words.
Open the page through a web address. Double-clicking the file does not work.
```

If the person asked for a number of scenes, a look or a width, write it in the tag you hand back: `panels="6" theme="cinema" style="max-width:600px"`.

Ask at most three such questions, only where a name, place or date would make a line better, and give the time of each. Leave that part out if there is nothing to ask. Put the answers in `brief.md`, then change the lines as below.

If the film has sound (`"audio": true` in `analysis.json`), its story is told in words (a talk, an interview, a lesson, a voice-over) and you had no script or subtitles, add one line: `I saw the pictures only, not what is said. Send me the script or a subtitle file (.srt, .vtt, .txt) and I will make the lines match.` Treat what comes as part of the brief.

If you put it on a page of theirs, replace "To put it on your site" with:

```
It is in your page: <page>. To put it online, upload the page and the goodpart folder beside it (<size> MB), keeping them side by side. There is no code to paste.
```

In a blog system, say instead: `It is in your post: <post>. Build and publish your blog as usual.`

## Changing a line, or adding a language

If the person wants other words, change `story.json`, and the same line in every `story.<lang>.json`, and run `GP words .goodpart/<name> goodpart --slug <name>`, then `embed` again if it is on a page. It takes seconds and does not need the film. Other scenes or crops need `build`.

Write `story.<lang>.json` next to `story.json` (see the end of `references/story-rules.md`), then run the same command. The film shows the language of the page it is on.

## If something is off

| What you see | Do this |
|---|---|
| Titles, captions or black bars show up at the edge of the crops | Narrow `safe` (`[left, top, width, height]`) in `analysis.json` so that it leaves them out, keep each `focus` inside it, build again |
| A scene opens on a black or half-faded picture | The film fades there. Move `t` and `peek` to where the picture is fully lit. The list of cuts can miss slow fades |
| A door shows a dull or unclear picture | Add `door` to that topic with another moment, second or crop |
| The host limits file size | `GP build … --max-mb 30` |
| The host does not support range requests | Films load whole before they play, with a percentage. Long films over 45 MB do not play there and say so |
| The person wants the newest player on their site | Pages with `@1` in the address update by themselves. For a `goodpart` folder on their site: make sure this skill is the newest (`GP doctor` says so), then `GP update <that folder>`. For WordPress: Dashboard, Updates. No film has to be made again |
| The person wants fewer scenes, or another look | `embed` again with `--panels`, `--theme` or `--width`; or put `panels="6"`, `theme="gallery"`, `cinema` or `soft` on the tag; or the CSS variables `--gp-accent`, `--gp-radius`, `--gp-gap`, `--gp-font` |

`references/design-rules.md` (in Chinese) explains the layout rules. Read it only if you are changing the program itself.
