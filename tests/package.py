"""把 dist 當成別人的網站來用：嚴格 CSP、中英範例、接口、八種介面語言、讀不到資料時的後備。"""
import json
from common import *

SHOTS = ROOT / 'shots'; SHOTS.mkdir(exist_ok=True)
# 製片程式不可令用戶多裝、多下載或多連線：只用以下套件、程式和網址。要加，先得作者同意，並寫進說明
import ast
GP = ROOT / 'skills/good-part/scripts'; src = (GP / 'goodpart.py').read_text('utf-8'); tree = ast.parse(src)
used = {(n.module if isinstance(n, ast.ImportFrom) else x.name).split('.')[0] for n in ast.walk(tree) if isinstance(n, (ast.Import, ast.ImportFrom)) for x in n.names}; extra = sorted(used - set(sys.stdlib_module_names) - {'numpy', 'PIL', 'playwright'})
ok('製片程式只用 numpy、Pillow、Playwright 三個套件', not extra, extra)
need = sorted(re.split(r'[<>=!~\[ ]', x)[0].lower() for x in (GP / 'requirements.txt').read_text('utf-8').splitlines() if x.strip() and not x.startswith('#')); ok('requirements.txt 只列這三個', need == ['numpy', 'pillow', 'playwright'], need)
hidden = re.findall(r'__import__|import_module|\bexec\(|\beval\(|os\.system|Popen|check_output|check_call|urlretrieve|from_pretrained|snapshot_download', src); ok('沒有暗中載入、安裝或下載', not hidden, hidden)
calls = sorted(set(re.findall(r"\brun[(,] ?'([a-z][a-z0-9-]*)'", src))); ok('只執行 ffmpeg 和 ffprobe，全部經 run()', calls == ['ffmpeg', 'ffprobe'] and src.count('subprocess.') == 1, [calls, src.count('subprocess.')])
hosts = sorted(set(re.findall(r'https?://([^/\s\'"{]+)', src)) - {'localhost:8000', 'localhost:', '127.0.0.1:'}); ok('只連去 GitHub 查版本（一次）；jsDelivr 只是印出來的網址', hosts == ['cdn.jsdelivr.net', 'github.com'] and src.count('urlopen') == 1 and not re.search(r'\bsocket\b|http\.client|requests|httpx', src), [hosts, src.count('urlopen')])
with sync_playwright() as pw:
    b, bad = browser(pw), []; url = serve(ROOT, "default-src 'self'; media-src 'self' blob:") + '/examples/'
    for page, w in (('basic.html', 390), ('basic.html', 1100), ('chinese.html', 390), ('chinese.html', 1100)):
        c, g = visit(b, url + page, w, 780, w < 700, bad); g.locator('good-part .cell').nth(2).click(); g.wait_for_timeout(1800); s = g.evaluate(STATE); ok(f'{page} {w}px：點一格便播放', s['layer'] == 'play', s); g.keyboard.press('Escape'); g.wait_for_timeout(1400); g.locator('good-part .row button').first.click(); g.wait_for_timeout(1800); r = g.evaluate(f"(()=>{{const d=({Q}.shadowRoot||{Q}).querySelector('dialog'),r=d.querySelector('.space').getBoundingClientRect();return [d.scrollTop,r.top,Math.round(r.bottom-innerHeight)]}})()"); ok(f'{page} {w}px：第二層蓋滿畫面', r == [0, 0, 0], r); n = len(bad); g.screenshot(path=SHOTS / f'{page[:-5]}-{w}-door.png'); g.evaluate(f'{Q}.space.go(1)'); g.wait_for_timeout(1800); g.screenshot(path=SHOTS / f'{page[:-5]}-{w}-in.png'); bad[n:] = [x for x in bad[n:] if 'apply a stylesheet' not in x]; c.close()      # 拍圖工具會注入樣式，WebKit 因此報 CSP 錯誤；與元件無關
    c, g = visit(b, url + 'api.html', 390, 780, True, bad); g.click('#play'); g.wait_for_timeout(1800); s = g.evaluate(STATE); ok("go('play', 20) 由第 20 秒播放", s['layer'] == 'play' and 19 < s['t'] < 24, s); g.keyboard.press('Escape'); g.wait_for_timeout(1400); g.click('#browse'); g.wait_for_timeout(1600); g.keyboard.press('Escape'); g.wait_for_timeout(1400); log = g.evaluate("[...document.querySelectorAll('#log li')].map(x=>x.textContent.split(' ')[0])"); ok('事件齊全', {'gp-layer', 'gp-play'} <= set(log), log); c.close()
    # 每種語言都要有齊譯文；頁面設定甚麼語言，按鈕便是甚麼語言
    c, g = visit(b, url + 'basic.html', 390, 780, True, bad); W = g.evaluate("customElements.get('good-part').words"); size = len(W['en']); short = {k: len(v) for k, v in W.items() if len(v) != size or not all(v.values())}; ok(f'{len(W)} 種譯文都齊全', not short, short)
    for lang, want in (('zh-Hant', '瀏覽全片'), ('zh-CN', W['zh-hans']['瀏覽全片']), ('en-GB', W['en']['瀏覽全片']), ('ja', W['ja']['瀏覽全片']), ('ko', W['ko']['瀏覽全片']), ('es', W['es']['瀏覽全片']), ('fr', W['fr']['瀏覽全片']), ('de', W['de']['瀏覽全片']), ('pt', W['en']['瀏覽全片'])):
        got = g.evaluate("l=>{document.documentElement.lang=l;return document.querySelector('good-part').t('瀏覽全片')}", lang); ok(f'語言 {lang}：{got}', got == want, want)
    c.close(); ok('嚴格 CSP 下沒有程式錯誤', not bad, bad)
    g = b.new_page(); g.route('**/film.json', lambda r: r.abort()); g.goto(url + 'basic.html'); g.wait_for_timeout(800); ok('讀不到資料時，仍看得見影片連結', g.locator('good-part a').is_visible())
    # 升級的承諾：任何 1.x 元件都播得到 1.0 做的影片。這份 film-1.0.json 永遠不改；要改它，便是 2.0
    old = json.loads((ROOT / 'tests/film-1.0.json').read_text('utf-8')); c = b.new_context(viewport=dict(width=390, height=780)); c.add_init_script("localStorage.setItem('gp-pinch',9)"); g = c.new_page(); g.route('**/film.json', lambda r: r.fulfill(json=old)); g.goto(url + 'basic.html'); until(g, f'{Q}?.wall'); g.evaluate(f'{Q}.scrollIntoView()'); g.wait_for_timeout(1500); g.locator('good-part .cell').nth(2).click(); g.wait_for_timeout(1800); s = g.evaluate(STATE); g.keyboard.press('Escape'); g.wait_for_timeout(1400); g.locator('good-part .row button').first.click(); g.wait_for_timeout(1800); ok('1.0 的影片資料：播得到，也瀏覽得到', s['layer'] == 'play' and g.evaluate(STATE)['layer'] == 'browse', s); c.close()
    # 反過來：讀者的瀏覽器或網站仍是 1.0 的播放器，也要播得到今天做的影片；新舊播放器同在一頁也不出錯
    free = serve(ROOT); was = (ROOT / 'tests/player-1.0.js').read_text('utf-8')
    for page, name in (('/examples/basic.html', '短片'), ('/index.html#trip-1902', '長片')):
        bad2 = []; c = b.new_context(viewport=dict(width=390, height=780)); c.add_init_script("localStorage.setItem('gp-pinch',9)"); g = c.new_page(); g.on('pageerror', lambda e: bad2.append(str(e)[:200])); g.route('**/good-part*.js', lambda r: r.fulfill(body=was, content_type='text/javascript')); g.goto(free + page); until(g, f'{Q}?.wall'); g.evaluate(f'{Q}.scrollIntoView()'); g.wait_for_timeout(1500); g.locator('good-part .cell').nth(2).click(); g.wait_for_timeout(2200); s = g.evaluate(STATE); g.keyboard.press('Escape'); g.wait_for_timeout(1500); g.locator('good-part .row button').first.click(); g.wait_for_timeout(2000); ok(f"1.0 的播放器播今天的{name}", g.evaluate("customElements.get('good-part').version") == '1.0.0' and s['layer'] == 'play' and g.evaluate(STATE)['layer'] == 'browse' and not bad2, [s, bad2]); c.close()
    for first in ('old', 'new'):
        bad2 = []; g = b.new_page(); g.on('pageerror', lambda e: bad2.append(str(e)[:200])); g.route('**/player-old.js', lambda r: r.fulfill(body=was, content_type='text/javascript')); g.goto(url + 'basic.html') if first == 'new' else (g.route('**/good-part*.js', lambda r: r.fulfill(body=was, content_type='text/javascript')), g.goto(url + 'basic.html')); until(g, f'{Q}?.wall'); g.unroute('**/good-part*.js') if first == 'old' else None
        g.evaluate("src=>import(src)", '/player-old.js' if first == 'new' else '/dist/good-part.min.js?again'); g.wait_for_timeout(500); g.locator('good-part .cell').nth(1).click(); g.wait_for_timeout(1500); ok(f'同一頁有兩個版本（先載入{"舊" if first == "old" else "新"}的）', g.evaluate(STATE)['layer'] == 'play' and not bad2, bad2); g.close()
    # 1 至 3 格：由元件自己排，舊影片資料也適用；只有 1 格時像普通播放器，由頭播放
    for w in (390, 1000):
        c = b.new_context(viewport=dict(width=w, height=800)); c.add_init_script("localStorage.setItem('gp-pinch',9)"); g = c.new_page(); bad3 = []; g.on('pageerror', lambda e: bad3.append(str(e)[:200])); g.route('**/film.json', lambda r: r.fulfill(json=old)); g.goto(url + 'basic.html'); until(g, f'{Q}?.wall'); g.evaluate(f'{Q}.scrollIntoView()'); until(g, f'!{Q}.arriving'); g.wait_for_timeout(700)
        for n in (3, 2, 1):
            g.evaluate(f"{Q}.setAttribute('panels',{n})"); g.wait_for_timeout(400); r = g.evaluate(f"(()=>{{const f={Q},B=f.shown.map(i=>f.cells[i].getBoundingClientRect()),W=f.wall.getBoundingClientRect(),big=Math.max(...B.map(b=>b.width*b.height));return [f.shown.length,f.shown.includes(3),big>=B[f.shown.indexOf(3)].width*B[f.shown.indexOf(3)].height-1,f.texts.every(t=>t.hidden),Math.abs(Math.max(...B.map(b=>b.right))-W.right)<2,B.every(b=>b.height>60)]}})()"); ok(f'{w}px 顯示 {n} 格', r == [n, True, True, True, True, True], r)
        t = g.evaluate(f'[{Q}.why.textContent,{Q}.d.title]'); g.evaluate(f'{Q}.scrollIntoView()'); g.locator('good-part .cell:visible').click(); g.wait_for_timeout(1800); s = g.evaluate(STATE); ok(f'{w}px 只有 1 格：配片名，由頭播放', t[0] == t[1] and s['layer'] == 'play' and s['t'] < 4 and not bad3, [t, s, bad3]); g.keyboard.press('Escape'); g.wait_for_timeout(1400); g.locator('good-part .row button').first.click(); g.wait_for_timeout(1800); ok(f'{w}px 只有 1 格：仍可瀏覽全片', g.evaluate(STATE)['layer'] == 'browse'); c.close()
    # 長片放在不支援分段讀取的伺服器：不下載整條，並講清楚原因
    import http.server
    class Plain(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def copyfile(self, a, o):
            try: super().copyfile(a, o)
            except OSError: pass
    h = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Plain, directory=str(ROOT))); threading.Thread(target=h.serve_forever, daemon=True).start(); q = json.loads((ROOT / 'examples/caminandes/film.json').read_text('utf-8')); q['video'].update(duration=1100, bytes=96_000_000); g = b.new_page(); g.route('**/film.json', lambda r: r.fulfill(json=q)); g.goto(f'http://127.0.0.1:{h.server_port}/examples/basic.html'); until(g, f'{Q}?.wall'); g.evaluate(f'{Q}.scrollIntoView()'); g.wait_for_timeout(2500); g.evaluate(f'{Q}.open(0)'); g.wait_for_timeout(2000); t = g.evaluate(f'{Q}.tell.textContent'); ok('長片遇到不支援分段的伺服器，會說明原因', 'long' in t.lower(), t); b.close()
finish()
