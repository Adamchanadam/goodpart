---
name: good-part-health
description: Health check of the GoodPart repository itself, from top to bottom - program, component, WordPress plugin, demo page, every document and rule - for contradictions, repeats, gaps and stale text. Use before a release, after a feature is added or removed, or when someone asks for a GoodPart health check. Not for making a film; that is good-part.
license: MIT
metadata:
  internal: true
---

# GoodPart health check

For anyone who changes GoodPart, with any AI tool, on Windows, macOS or Linux. Work in a full clone of the repository. A program checks what can be calculated; you read for what cannot.

Rules for the whole run: fix the source, never the check. Change as little as possible. Do not add features, documents or rules. Do not commit, push or publish unless the person asked for it.

## Steps

1. **Run the program.** `python tests/health.py` (or `python3`, `py -3`). It takes about a second and changes nothing. Fix every line marked `✗`, then run it again until it says `Healthy.`
2. **Read everything once, in the order a person meets it**: `README.md`, `index.html`, `skills/good-part/SKILL.md`, `skills/good-part/references/story-rules.md`, `docs/GUIDE.md`, `docs/BLOGS.md`, `integrations/wordpress/readme.txt`, `CONTRIBUTING.md`, `docs/ARCHITECTURE.md`, `skills/good-part/references/design-rules.md`, `CHANGELOG.md`. Then the translations, side by side with the English: the other three READMEs, `docs/GUIDE.zh-Hant.md`, `const W` in `index.html` and `integrations/wordpress/languages/make.py`. Then the messages that `skills/good-part/scripts/goodpart.py` prints. Do not search for keywords instead of reading. Write down each finding with its file and line:
   - **Contradiction**: two places tell the reader, or the AI, to do different things.
   - **Repeat**: the same fact explained twice. Keep it in its home (below) and link to it.
   - **Gap**: the program can do something that no document mentions, or a reader is left without a next step.
   - **Stale**: text about something that changed or is gone.
   - **Noise**: a sentence that helps no reader decide or act. Notes about our own work belong nowhere in public.
3. **Be four newcomers, on paper.** Follow `skills/good-part/SKILL.md` to the letter, as an AI that has never seen it, for each case. Note what the person sees first, how many questions they get, and whether they ever need to know a command:
   - they type `/good-part` and nothing else, in a folder without videos;
   - the same, in a folder with three videos;
   - they give a film and nothing more;
   - they give a film, names, a mood, a look and a blog post.
   A newcomer gets one short message at most before the work begins, and only the film is required.
4. **Look for hidden costs.** For every command, list what it downloads, installs, opens or sends, how large it is, and whether the person agreed first. Nothing may be downloaded or installed without the person's yes, even when a package that would do it is already there.
5. **Fix and prove.** Fix the findings at their source. Then run step 1 again, and the tests that `CONTRIBUTING.md` names for what you changed.
6. **Report**, in the person's language, in this shape:

```
Health check of GoodPart <version>: <n> found, <n> fixed
Fixed: <what was wrong, and what a user would have noticed>
For you to decide: <only what changes what users get>
Not checked: <what this run could not reach, such as a real iPhone>
```

## The home of each fact

| Fact | Home | Others |
|---|---|---|
| Why someone would want it | `README.md` | the demo page shows it |
| What the AI does, asks and hands back | `skills/good-part/SKILL.md` | the guide tells the person's side of it |
| Limits and wording rules for the story | `skills/good-part/references/story-rules.md` | the program enforces them |
| What a missing tool is, its size, and how to install it | `doctor` in `skills/good-part/scripts/goodpart.py` | documents say "run `doctor`" |
| Settings, updates, gestures, hosting, events | `docs/GUIDE.md` | `docs/GUIDE.zh-Hant.md` says the same |
| Each blog system | `docs/BLOGS.md` | the README links to it |
| The WordPress plugin, for people who find it in WordPress | `integrations/wordpress/readme.txt` | may repeat a little: its readers never see the rest |
| Why it looks and moves as it does | `skills/good-part/references/design-rules.md` | |
| How the code fits together, and the tests | `docs/ARCHITECTURE.md` | |
| Version number | `static version` in the component | everything else must match |

If you find a kind of mistake that a program could have caught, add it to `tests/health.py`, so that nobody has to find it by reading again.
