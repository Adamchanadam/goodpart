# The stories behind the examples

Each folder holds what the AI wrote (`story.json`, and `story.<lang>.json` for other languages) and what the program measured (`analysis.json`). Read them as worked examples of [the story rules](../skills/good-part/references/story-rules.md).

To build one again, put the film in its folder under the name shown, then run `goodpart.py build stories/<name> out --slug <name>`.

| Folder | Film file | Where it comes from |
|---|---|---|
| `caminandes` | `caminandes.mp4` | https://download.blender.org/demo/movies/caminandes_gran_dillama.mp4.zip (1080p) |
| `moon-tour` | `moon-tour.mp4` | https://svs.gsfc.nasa.gov/4619/ (the version without narration, 1080p) |
| `trip-1902` | `trip-1902.mp4` | https://archive.org/details/ATripToTheMoonGeorgeMelies (cropped to 928 × 720, no sound) |
