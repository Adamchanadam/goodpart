# Changelog

## 1.4.2 (2026-12-29)

- `/good-part update` looks for a new version, gets it, and tells you which one you have. It does not ask for a film.
- `doctor` always shows the version, and whether it is the newest.

## 1.4.1 (2026-12-29)

- When `build` stops because the story breaks a rule, you can fix the story and build again. In 1.4.0 the second try could be refused with "holds other files".

## 1.4.0 (2026-12-29)

- Installing takes one sentence to your AI tool: "Install GoodPart from https://github.com/Adamchanadam/goodpart". The AI does the rest. No Git, Node.js, FFmpeg or admin rights needed. [How it goes](docs/GUIDE.md#how-it-goes)
- `goodpart.py setup` gets the missing tools in one go into `~/.goodpart`, and adds the skill to the AI tools on the computer: Claude Code, Codex, Antigravity, Gemini CLI, Cursor and others. Usually under 60 MB; an FFmpeg or Python package you already have is used.
- The final check uses your own Chrome or Edge directly. Playwright is no longer needed to make films.
- `goodpart.py frame` takes single frames out of a film.
- The sentence to copy, on the demo page and in the README, is in your language, and needs no file path.
- When you turn from one door to the next, the old title leaves with its door. It used to jump to the bottom of the screen.
- Films made of a single shot no longer stop at the first step with a recent FFmpeg.
- `--slug` takes one folder name only, and `build` stops before it would replace files or a home page that are not GoodPart's.

## 1.3.0 (2026-12-28)

- Show one, two or three scenes: `panels="1"`. With one, it looks and plays like an ordinary video player, from the beginning, and readers can still browse the whole film. Films already made need no change.

## 1.2.0 (2026-12-28)

- The demo page lets you change the number of scenes, the width and the look. The code and the sentence for your AI follow.
- The preview page has the same controls for the scenes and the look.
- Tell the AI what the film does not show: names, place, date, mood. It uses them in every line, and lists what it could not tell. [How](docs/GUIDE.md#tell-the-ai-about-your-film)
- `embed` takes `--panels`, `--theme` and `--width`. The WordPress block has the same settings.
- New versions: `doctor` says when one is out, `goodpart.py update` puts the newest player in a site's folder, and the WordPress plugin shows on the Updates page. [How to update](docs/GUIDE.md#update)
- Type `/good-part` and nothing else: the AI finds or asks for the film, once, and starts. It asks before installing a missing tool, and works without the final check if you prefer. [How it goes](docs/GUIDE.md#how-it-goes)
- A health check for contributors: `python tests/health.py`, and `skills/good-part-health` for the part that needs reading.
- `embed` never puts an older player over a newer one.
- The final check opens the Chrome or Edge you already have, on Windows, macOS and Linux.
- Speech recognition is removed, so making a film never downloads a speech model. The AI works from the pictures; to give it what is said, put a script or a subtitle file (`.srt`, `.vtt`, `.txt`) with the film's name beside the video. [How](docs/GUIDE.md#tell-the-ai-about-your-film)

## 1.1.1 (2026-12-28)

- A question on the wall now shows a play mark and the time it plays from, instead of a "See the answer" link.
- The demo page shows a picture for each film.

## 1.1.0 (2026-12-28)

- `goodpart/astro`: a `<GoodPart film="my-film" />` component for Astro.
- `goodpart/eleventy`: a `{% goodpart "my-film" %}` shortcode for Eleventy.
- A WordPress plugin: upload the ZIP, add the GoodPart block, choose the film's folder.
- Importing the component on a server no longer fails.
- Safari: browsing the film now fills the whole screen, and light effects no longer stay behind on slow phones.

## 1.0.0 (2026-12-28)

First version.

- An AI finds the topics and the moments worth seeing, and writes a line for each. The player is built from that.
- Three layers: a wall of moving scenes in the article, a door for each topic, and a player that starts at the moment you pick.
- Films up to 20 minutes. Over 5 minutes they get chapters, a highlights button and loading in parts.
- Follows the look and language of the page, dark pages and reduced motion included.
- Buttons in eight languages. One film can carry its story in several.
- A skill for AI coding agents that turns a video file into a film folder: `doctor`, `analyze`, `build`, `check`, `words`, `embed`, `preview`.
- Works in WordPress, Astro, Hugo, Jekyll, Eleventy and plain HTML.
- `go()` and the events `gp-layer`, `gp-play`, `gp-pause`, `gp-ended`, `gp-error`.
