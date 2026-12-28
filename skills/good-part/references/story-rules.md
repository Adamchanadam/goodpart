# How to write story.json

The aim: someone who never presses play still follows the story, and is left with one or two things they want to find out.

## Choosing the scenes

1. Say the film in one sentence: what leads to what.
2. Pick 5 to 12 panels along that line. Each is a result of the one before. About 8 for a one-minute film, 10 for three minutes.
3. One panel is the lead (`weight` 3): the most memorable picture in the film, usually a clear face or subject. Not a screen full of text.
4. `weight` 2 for the next most important, at most 40% of the panels, not counting the lead. The rest are 1.

## Language and length

- Put `"lang"` at the top level: `en`, `zh-Hant`, `ja`. All text is in that one language.
- Length is counted in **units**. A Chinese, Japanese or Korean character is 1 unit; any other letter or mark is half; spaces are 0. So 22 units is about 44 English letters.
- Write what a native speaker would say. Do not translate word for word.
- Concrete, spoken, one thing per line. No "stunning" or "amazing". Nothing that is neither in the film nor in the person's brief.
- Use that language's own punctuation and quotation marks.
- With a brief, be specific: "Mei opens the shop at six", not "A woman opens a shop". `note` still says what the picture shows, for people who cannot see it.
- Use short everyday words. A name or term that a reader may not know needs its meaning beside it.

## Panels: the wall

| Field | Rule |
|---|---|
| `t` | second where this scene starts; a click plays from here. Snaps to a cut within 0.6 s. The picture there must be fully lit, not in the middle of a fade |
| `peek` | silent preview `[start, end]`, 1.5 to 4.2 s, inside the scene, with visible movement. The still picture is the last frame of the preview, so the end must be clear |
| `focus` | what must be seen, `[left, top, width, height]`, each from 0 to 1 of the full picture. Frame the subject only, not black bars, titles or subtitles |
| `note` | up to 18 units. What the picture shows, for screen readers |
| `why` | up to 20 units. How the previous scene led to this one; for panel 1, where we are. Shown while the scene moves |

## Texts: one to three, 6 to 26 units each

- `say`: sets the scene. At most one, at the start.
- `ask`: a question whose answer really is in the film. `to` is the panel to open: the one with the answer, or the one that leads straight into it. `answer_at` is the second the answer appears. That panel's `peek` must end before it; the program checks.
- `before`: the panel number the text comes before. For the very end, use the number of panels plus 1.
- You do not hear the film. Use what is said in it only when the brief holds a script or subtitles. Take times from the picture; subtitle times are a guide.

```json
{
 "title": "The llama and the fence",
 "lang": "en",
 "credit": {"label": "Caminandes: Gran Dillama © Blender Foundation, CC BY 3.0", "url": "https://www.caminandes.com"},
 "panels": [
  {"t": 9, "peek": [10.6, 13.8], "weight": 1, "focus": [0.15, 0.2, 0.42, 0.62],
   "note": "A llama on a dry plain", "why": "Nothing here but dust"}
 ],
 "texts": [
  {"say": "One llama. One leafy bush. One electric fence.", "before": 1},
  {"ask": "The leaves are right there. Does he get a bite?", "before": 9, "to": 9, "answer_at": 110.3}
 ]
}
```

The example shows one panel; a real story has at least 5. `credit` is shown under the wall. It is required when the film is not the person's own. Look for the owner and licence in the end titles and in `tags` in `analysis.json`.

# map: browsing the whole film

The aim: the reader sees what each topic says and walks into the one they care about. Ask "what would a reader want to know?", not "how do I cut this into equal parts?".

| Field | Rule |
|---|---|
| `moments` | 12 to 18 for films up to three minutes; as few as 10 if the pictures are alike. `id` a short name; `t` the second to play from, different for each; `at` the second to take the picture from; `focus` as above; `say` up to 22 units; `panel` the matching panel number, and every panel must have one; `"big": 1` on the most important in each topic |
| `topics` | for films up to 5 minutes. Groups of 2 to 5 moments covering all of them, in the order they appear. `name` up to 8 units, `gist`, and `items`, the list of ids. If the film is about one thing only, leave out `topics` and put one `gist` in `map` |
| `chapters` | for films over 5 minutes, where they are required and replace `topics`. 3 to 8 chapters, 3 to 12 moments each, in time order. Up to 80 moments in all, about 4 a minute; fewer is better. Mark 1 to 5 highlights in each chapter with `"big": 1` (moments with a `panel` count too). The highlights alone must make sense |
| `gist` | one line for each topic or chapter, 10 to 48 units, written on the door. Give the conclusion, not "this part introduces…". Someone who reads only the gists should understand the film |
| `door` | optional. The door picture is the topic's first `big` moment, cropped upright. To change it: `{"id": one of its moments, "at": another second, "focus": another crop}`. Choose a picture with a face or one clear subject. Avoid small print |

No repeats:

- Each moment says something no other moment says. If it cannot, drop it or merge it.
- In the same place, change the view: wide, close, text, action. The program compares every pair and refuses two that look alike.
- `say` tells what happens then. It does not repeat the topic's name or gist, and does not start with "Shows" or "Introduces".

```json
"map": {
 "moments": [
  {"id": "dust", "t": 9, "at": 11, "focus": [0.15, 0.2, 0.42, 0.62], "say": "Nothing to eat but dust", "panel": 1}
 ],
 "topics": [
  {"name": "The bush", "gist": "A dry plain, an empty stomach, and one green bush on the far side of a fence.", "items": ["dust", "chew", "bush"]}
 ]
}
```

# story.<lang>.json: the same film in another language

Pictures and times stay the same, so this file has words only, in the same order and number as `story.json`:

```json
{
 "title": "草泥馬與電網",
 "panels": [["草泥馬站在荒原上", "這裡只有沙塵"]],
 "texts": ["一隻草泥馬，一叢灌木，一道電網。"],
 "moments": ["除了沙塵，沒有東西吃"],
 "groups": [["灌木", "荒原乾旱，肚子空空，唯一的綠色灌木卻在圍欄另一邊。"]]
}
```

`panels` holds `[note, why]`, `moments` holds each `say`, `groups` holds `[name, gist]` for each topic or chapter. The same length rules apply. Use a full language code in the file name: `story.zh-Hant.json`, `story.ja.json`.
