"""把 dist 當成別人的網站來用：嚴格 CSP、中英範例、接口、八種介面語言、讀不到資料時的後備。"""
import json
from common import *

SHOTS = ROOT / 'shots'; SHOTS.mkdir(exist_ok=True)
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
    # 長片放在不支援分段讀取的伺服器：不下載整條，並講清楚原因
    import http.server
    class Plain(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
        def copyfile(self, a, o):
            try: super().copyfile(a, o)
            except OSError: pass
    h = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Plain, directory=str(ROOT))); threading.Thread(target=h.serve_forever, daemon=True).start(); q = json.loads((ROOT / 'examples/caminandes/film.json').read_text('utf-8')); q['video'].update(duration=1100, bytes=96_000_000); g = b.new_page(); g.route('**/film.json', lambda r: r.fulfill(json=q)); g.goto(f'http://127.0.0.1:{h.server_port}/examples/basic.html'); until(g, f'{Q}?.wall'); g.evaluate(f'{Q}.scrollIntoView()'); g.wait_for_timeout(2500); g.evaluate(f'{Q}.open(0)'); g.wait_for_timeout(2000); t = g.evaluate(f'{Q}.tell.textContent'); ok('長片遇到不支援分段的伺服器，會說明原因', 'long' in t.lower(), t); b.close()
finish()
