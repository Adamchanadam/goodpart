"""Health check: do the program, the component, the plugin, the page and every document still agree?

    python tests/health.py

Reads only. Needs Python 3.10 and nothing else, no network, a second or so. Exit code 1 if anything disagrees.
What a program cannot judge (contradictions, repeats, a newcomer's view) is in skills/good-part-health/SKILL.md.
"""
import ast, gzip, html, json, re, sys, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent; bad = 0; sys.stdout.reconfigure(encoding='utf-8', errors='replace')
read = lambda p: (ROOT / p).read_text('utf-8')
def ok(name, wrong):
    global bad; wrong = [str(x) for x in (wrong or [])]; bad += bool(wrong)
    print(('✓ ' if not wrong else '✗ ') + name + ''.join('\n    ' + x for x in wrong[:12]) + (f'\n    … and {len(wrong) - 12} more' if len(wrong) > 12 else ''))
def head(t): print('\n' + t)

GP, JS, PHP = 'skills/good-part/scripts/goodpart.py', 'skills/good-part/assets/good-part.js', 'integrations/wordpress/goodpart.php'
READMES = ['README.md', 'README.zh-Hant.md', 'README.zh-Hans.md', 'README.ja.md']; GUIDES = ['docs/GUIDE.md', 'docs/GUIDE.zh-Hant.md']; SKILL = 'skills/good-part/SKILL.md'; RULES = 'skills/good-part/references/story-rules.md'
DOCS = [*READMES, *GUIDES, 'docs/BLOGS.md', 'docs/ARCHITECTURE.md', 'CONTRIBUTING.md', 'CHANGELOG.md', SKILL, RULES, 'skills/good-part/references/design-rules.md', 'skills/good-part-health/SKILL.md', 'integrations/wordpress/readme.txt']
T = {d: read(d) for d in DOCS}; page = read('index.html'); prog, comp, php = read(GP), read(JS), read(PHP); now = [d for d in DOCS if d != 'CHANGELOG.md']   # the changelog tells history

head('Versions')
v = json.loads(read('package.json'))['version']; lock = json.loads(read('package-lock.json')); found = {JS: re.search(r"static version = '(.+?)'", comp)[1], 'package-lock.json': lock['version'], 'package-lock.json, packages': lock['packages']['']['version'], PHP: re.search(r'Version:\s+(\S+)', php)[1], PHP + ', VERSION': re.search(r"VERSION = '(.+?)'", php)[1], 'plugin readme.txt, Stable tag': re.search(r'Stable tag: (\S+)', T[DOCS[-1]])[1], 'plugin readme.txt, changelog': re.search(r'= (\d+\.\d+\.\d+) =', T[DOCS[-1]])[1], 'CHANGELOG.md, newest': re.search(r'^## (\S+)', T['CHANGELOG.md'], re.M)[1], 'dist/good-part.min.js': re.search(r'GoodPart (\S+)', read('dist/good-part.min.js'))[1]}
ok(f'Every file says {v}', [f'{k}: {x}' for k, x in found.items() if x != v])
ok('dist is built from the source', [] if read('dist/good-part.js') == comp else ['run: npm install && npm run build'])

head('Commands and settings')
cmds = {}; name = None
for n in ast.walk(ast.parse(prog)):
    if isinstance(n, ast.Call) and getattr(n.func, 'attr', '') in ('add_parser', 'add_argument') and n.args and isinstance(n.args[0], ast.Constant):
        cmds.setdefault('calls', []).append((n.lineno, n.col_offset, n.func.attr, n.args[0].value, any(getattr(k.value, 'attr', '') == 'SUPPRESS' for k in n.keywords)))
calls, table, hidden = sorted(cmds.pop('calls')), {}, set()
for _, _, kind, word, quiet in calls:
    if kind == 'add_parser': name = word; table[name] = set()
    elif word.startswith('--') and name: hidden.add((name, word)) if quiet else table[name].add(word)
wrong, seen = [], {k: set() for k in table}
for d in now + ['index.html']:
    for m in re.finditer(r'(?:goodpart\.py|\bGP|^`?embed|\| `embed)[ `]*([a-z]*)([^\n|]*)', page if d == 'index.html' else T[d], re.M):
        c = 'embed' if 'embed' in m[0][:9] else m[1]; o = set(re.findall(r'(?<![\w-])--(?!gp-)[a-z][a-z-]*', m[2]))
        if c in table: seen[c] |= {''} | o; wrong += [f'{d}: {c} has no {x}' for x in o - table[c]]
        elif c and not re.match(r'\s*[)`.,。]|^$', m[2]) and c != 'below': wrong.append(f'{d}: no command called "{c}"')
ok('Documents name only commands and options that exist', wrong)
every = T[SKILL] + T['docs/GUIDE.md'] + T['docs/BLOGS.md'] + T['docs/ARCHITECTURE.md']
ok('Every command and option is explained in a document or in --help', [f'{c} {o}' for c, opts in table.items() for o in ['', *opts] if (not re.search(rf'(GP|goodpart\.py) {c}\b', every) if not o else o not in every and not re.search(rf"'{o}'[^;]*?help='", prog))])
def themes(s): return tuple(x for x in ('gallery', 'cinema', 'soft') if x in s)
places = {GP: re.search(r"choices=\((.+?)\)", prog)[1], PHP: re.search(r"'theme'\] \?\? '', array\((.+?)\)", php)[1], 'editor.js': read('integrations/wordpress/editor.js'), 'GoodPart.astro': re.search(r'theme\?: (.+)', read('integrations/GoodPart.astro'))[1], **{g: re.search(r'`theme`(.+)', T[g])[1] for g in GUIDES}, SKILL: T[SKILL], JS: comp}
ok('The three looks have the same names everywhere', [f'{k}: {themes(x)}' for k, x in places.items() if len(themes(x)) != 3])
attrs = {'src', 'panels', 'theme', 'lang', 'motion', 'style', 'id', 'class'}; tags = [(d, a) for d in now + ['index.html'] for t in re.findall(r'<good-part\b([^>]*)>', page if d == 'index.html' else T[d]) for a in re.findall(r'\s([a-z-]+)=', t)]
ok('Only real attributes in examples', [f'{d}: {a}' for d, a in tags if a not in attrs])
css = set(re.findall(r'--gp-[a-z]+', comp)); ok('CSS variables in the documents exist', sorted({f'{d}: {x}' for d in now for x in re.findall(r'--gp-[a-z]+', T[d]) if x not in css}))
ev = lambda s: set(re.findall(r"gp-(?:layer|play|pause|ended|error)\b", s)); ok('The five events: component, types and guide', [f'{k}: {sorted(ev(x))}' for k, x in {JS: comp, 'dist/good-part.d.ts': read('dist/good-part.d.ts'), GUIDES[0]: T[GUIDES[0]]}.items() if len(ev(x)) != 5])

head('Numbers')
num = lambda pat, s=prog: float(re.search(pat, s)[1]); minutes = int(num(r'MAX_SECONDS = (\d+)') / 60); lo, hi = map(int, re.search(r'MIN_PANELS, MAX_PANELS = (\d+), (\d+)', prog).groups()); kb = len(gzip.compress((ROOT / 'dist/good-part.min.js').read_bytes(), 9)) / 1024
size = int(num(r'bytes > (\d+)e6', comp)); langs = 2 + len(re.findall(r'^  "[a-z-]+": \[', comp[comp.index('const LANG = {'):], re.M))   # Traditional Chinese and English, then one row each
facts = [(f'{minutes} minutes at most', rf'\b{minutes}\s*(minutes|分)', [*READMES, SKILL]), (f'{lo + 1} to {hi} scenes', rf'{lo + 1} to {hi} panels', [RULES]), (f'1 to {hi} on the wall', rf'(?<!\d)(1\D{{1,14}}{hi}|{hi}\D{{1,14}}1)(?!\d)', READMES), (f'{langs} languages', rf'\b{langs} (languages|種|种)|{langs}.{{0,4}}(語|语)', READMES), (f'{size} MB without range requests', rf'\b{size} MB', [*GUIDES, SKILL]), ('at most 80 moments', rf'\b{int(num(r"MAX_MOMENTS = (.+)"))} moments', [RULES])]
units = [('note', r"need\(1 <= size\(p\.get\('note'\)\) <= (\d+)", r'\| `note` \| up to (\d+)'), ('why', r"size\(p\.get\('why'\)\) <= (\d+)", r'\| `why` \| up to (\d+)'), ('say', r"size\(x\['say'\]\) > (\d+)", r'`say` up to (\d+)'), ('name', r"size\(g\['name'\]\) > (\d+)", r'`name` up to (\d+)'), ('gist, least', r"if not (\d+) <= size\(g\.get\('gist'\)", r'each topic or chapter, (\d+) to'), ('gist, most', r"size\(g\.get\('gist'\)\) <= (\d+)", r'each topic or chapter, \d+ to (\d+)')]
ok('Limits in the documents match the program', [f'{d}: does not say {n}' for n, pat, ds in facts for d in ds if not re.search(pat, T[d])] + [f'{n}: the program says {a}, story-rules.md says {b}' for n, x, y in units for a, b in [([g for g in re.findall(x, prog) if g][0], re.search(y, T[RULES])[1])] if a != b])
said = {d: int(re.search(r'(\d+) KB', T[d])[1]) for d in READMES}; ok(f'The file size readers are told ({kb:.0f} KB compressed)', [f'{d}: {x} KB' for d, x in said.items() if not x - 5 <= kb <= x + 1])
side = {'.txt', '.md', '.srt', '.vtt'}; ok('The same text files beside the film', [f'{SKILL}: {x}' for x in side if f'`{x}`' not in T[SKILL]] + [f'{g}: {x}' for g in GUIDES for x in side - {'.md'} if x not in T[g]])

head('Links and files')
def slug(t): return re.sub(r'\s', '-', ''.join(c for c in re.sub(r'\[(.+?)\]\(.+?\)', r'\1', t).strip().lower().replace('`', '') if c in ' -_' or unicodedata.category(c)[0] in 'LN'))
marks = {d: {slug(h) for h in re.findall(r'^#+ (.+)', T[d], re.M)} for d in DOCS}; wrong = []
for d in DOCS:
    if d.endswith('.txt'): continue
    for to in re.findall(r'\]\(([^)\s]+)\)', T[d]):
        if re.match(r'[a-z]+:', to): continue
        f, _, a = to.partition('#'); p = (ROOT / d).parent / f if f else ROOT / d
        if not p.exists(): wrong.append(f'{d}: {to}')
        elif a and p.is_file() and (r := p.resolve().relative_to(ROOT).as_posix()) in marks and a not in marks[r]: wrong.append(f'{d}: {to} (no such heading)')
ok('Links between documents work', wrong)
named = lambda s: {x for code in re.findall(r'`([^`\n]+)`', s) for x in re.findall(r'(?<![\w./-])(?:skills|scripts|tests|docs|integrations|examples|stories|promo|dist|references|assets)/[\w./-]*\w', code)}
ok('Files named in the text exist', sorted(f'{d}: {x}' for d in now for x in named(T[d]) if not any((b / x).exists() for b in (ROOT, (ROOT / d).parent, ROOT / 'skills/good-part'))))
want = {'README.md': 'en', 'README.zh-Hant.md': 'zh-Hant', 'README.zh-Hans.md': 'zh-Hans', 'README.ja.md': 'ja', GUIDES[0]: 'en', GUIDES[1]: 'zh-Hant', DOCS[-1]: 'en'}
ok('Each document opens the demo in its own language', [f'{d}: {x or "no language"}' for d, w in want.items() for x in re.findall(r'github\.io/goodpart/(?:\?lang=([\w-]+))?(?=[)\s])', T[d]) if x != w])

head('Translations')
blocks = lambda s: [x.strip() for x in re.findall(r'^```html\n(.*?)^```', s, re.M | re.S)]; heads = lambda s: [len(h) for h in re.findall(r'^(#+) ', s, re.M)]; rows = lambda s: len(re.findall(r'^\|', s, re.M)); links = lambda s: sorted(re.sub(r'(\?lang=|GUIDE|README)[\w.-]*', r'\1', x).split('#')[0] for x in re.findall(r'\]\((.+?)\)', s))
for what, f in (('headings', heads), ('code to copy', blocks), ('table rows', rows), ('links', links)): ok(f'The four READMEs have the same {what}', [f'{d} differs from README.md' for d in READMES[1:] if f(T[d]) != f(T['README.md'])])
both = [re.findall(p, T[GUIDES[0]]) == re.findall(p, T[GUIDES[1]]) for p in (r'^\| `(\w+)` \|', r'npx skills [a-z-]+|npm [a-z]+ goodpart|goodpart\.py update')]; ok('Both guides name the same settings and ways to update', [] if all(both) and rows(T[GUIDES[0]]) == rows(T[GUIDES[1]]) else ['compare the tables in docs/GUIDE.md and docs/GUIDE.zh-Hant.md'])
W = page[page.index('const W={'):]; W = W[:W.index('\n};') if '\n};' in W else W.index('};')]; sets = {m[1]: set(re.findall(r"[{,]\s*([a-zA-Z]+):(?=[\"'`\[])", m[2])) for m in re.finditer(r"^\s*'?([a-z]{2}(?:-[A-Za-z]+)?)'?:(\{.*?\})(?=,?$)", W, re.M | re.S)}
used = set(re.findall(r'data-t="(\w+)"', page)); first = sets.get('en', set())
ok(f'The demo page: {len(sets)} languages with the same texts', ([] if len(sets) == langs else [f'found {sorted(sets)}']) + [f'{k}: {sorted(x ^ first)}' for k, x in sets.items() if x != first] + [f'no text for {x}' for x in used - first])
po = {p.name: json.loads(p.read_text('utf-8'))['locale_data']['messages'] for p in sorted((ROOT / 'integrations/wordpress/languages').glob('*.json'))}; asked = {html.unescape(x.replace("\\'", "'")) for x in re.findall(r"__\( '((?:[^'\\]|\\.)*)', 'goodpart'", read('integrations/wordpress/editor.js'))}
ok(f'The WordPress block: {len(po)} translations, {len(asked)} texts', [f'{k}: {x}' for k, m in po.items() for x in sorted(asked - set(m))] + [f'{k}: no longer used: {x}' for k, m in po.items() for x in sorted(set(m) - asked - {''}) if x not in php and x not in read('integrations/wordpress/block.json')])

head('Wording')
public = {**T, 'index.html': page, GP: prog, PHP: php}
ok('No private paths, keys or notes to ourselves', [f'{d}: {m[0]}' for d, s in public.items() for m in re.finditer(r'C:\\\\?Users|/home/\w+/|/mnt/user-data|\b(?:gh[pousr]|npm)_[A-Za-z0-9]{20,}|sk-[A-Za-z0-9]{20,}|\bTODO\b|\bFIXME\b|not (?:yet )?(?:been )?(?:tested|reviewed)|未測試|未审阅|未審閱|待辦', s) if d != 'skills/good-part-health/SKILL.md'])
ok('Nothing about features that are gone', [f'{d}: {m[0]}' for d, s in public.items() if d != 'CHANGELOG.md' for m in re.finditer(r'(?i)whisper|transcript\.txt|FrameQuote|See the answer', s) if d not in ('skills/good-part/references/design-rules.md', 'skills/good-part-health/SKILL.md')])
for d in (SKILL, 'skills/good-part-health/SKILL.md'):
    f = re.match(r'---\n(.*?)\n---', T[d], re.S)[1]; n = re.search(r'^name: (.+)', f, re.M)[1]; k = len(re.search(r'^description: (.+)', f, re.M)[1]); steps = [int(x) for x in re.findall(r'^(\d+)\. \*\*', T[d], re.M)]
    ok(f'{n}: the skill file is well formed', ([] if n == Path(d).parent.name else ['name is not the folder name']) + ([] if k <= 1024 else [f'description has {k} characters, 1024 at most']) + ([] if T[d].count('\n') < 500 else ['over 500 lines']) + ([] if steps == list(range(1, len(steps) + 1)) else [f'steps {steps}']) + [f'step {x} does not exist' for x in re.findall(r'\bstep (\d+)', T[d]) if int(x) not in steps])
seen = {}; same = []
for d in now:
    if d in READMES[1:] or d == GUIDES[1]: continue
    for s in {re.sub(r'\s+', ' ', re.sub(r'[*`>|]', '', x)).strip() for x in re.split(r'(?<=[.!?。])\s+|\n', re.sub(r'^```.*?^```', '', T[d], flags=re.M | re.S))}:
        if len(s) > 45 and not s.startswith('http'): seen.setdefault(s.lower(), []).append(d)
same = [f'{" + ".join(d)}: {s[:90]}' for s, d in seen.items() if len(d) > 1]
if same: print('\nThe same sentence in two places. Keep one and link to it, unless the readers never meet:' + ''.join('\n    ' + x for x in same))
print('\n' + ('Healthy.' if not bad else f'{bad} checks do not agree. Fix the source, not the check.')); sys.exit(1 if bad else 0)
