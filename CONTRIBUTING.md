# Contributing

[Report a problem](https://github.com/Adamchanadam/goodpart/issues/new?template=bug.yml) or [improve a translation](https://github.com/Adamchanadam/goodpart/issues/new?template=translation.yml).

## Changing the code

- The component has one source file: `skills/good-part/assets/good-part.js`. `dist/` is made from it with `npm install && npm run build`. Do not edit `dist/`.
- The program that makes films is `skills/good-part/scripts/goodpart.py`.
- Run `python -m pip install -r requirements.txt`, then `python tests/run.py` (about 3 minutes). Add `--full` before a release (about half an hour); it runs `check --full`, which tries every step of the component. The plain `check` looks only at one film.
- Run `python tests/health.py` often: in a second it finds versions, commands, settings, links and translations that no longer agree. Before a release, ask your AI: `Follow skills/good-part-health/SKILL.md`. It reads everything from top to bottom, for contradictions, repeats and gaps.
- `python scripts/skill.py` and `python scripts/wordpress.py` make the two files that go with every release: `good-part.zip` and `goodpart-wordpress.zip`.
- If a film folder comes out wrong, fix the rule or the story, not the output.
- No new dependencies in the component.

Comments, test names and `docs/ARCHITECTURE.md` are in Chinese. Issues and pull requests in English or Chinese are fine.
