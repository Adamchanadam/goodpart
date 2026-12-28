# Changelog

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
