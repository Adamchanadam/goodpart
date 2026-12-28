"""手機手勢：每一種進入、走動和離開，用真觸控事件走一次。"""
from common import *

with sync_playwright() as pw:
    b, bad = browser(pw), []; c, g = visit(b, serve(ROOT) + '/examples/basic.html', 390, 760, True, bad); cd = c.new_cdp_session(g); st = lambda: g.evaluate(STATE)
    touch = lambda kind, pts: cd.send('Input.dispatchTouchEvent', dict(type=kind, touchPoints=[dict(x=x, y=y, id=i) for i, (x, y) in enumerate(pts)]))
    def path(f, n=10, hold=0):
        touch('touchStart', f(0))
        for i in range(1, n + 1): touch('touchMove', f(i / n)); g.wait_for_timeout(14)
        g.wait_for_timeout(hold); touch('touchEnd', []); g.wait_for_timeout(1600); return st()
    one = lambda x0, y0, x1, y1, **k: path(lambda t: [(x0 + (x1 - x0) * t, y0 + (y1 - y0) * t)], **k)
    two = lambda a, z, x, y: path(lambda t: [(x - a - (z - a) * t, y), (x + a + (z - a) * t, y)])
    tap = lambda x, y: (g.touchscreen.tap(x, y), g.wait_for_timeout(1600), st())[-1]; browse = lambda: (g.locator('good-part .row button').first.click(), g.wait_for_timeout(1600), st())[-1]; where = lambda s: (s['layer'], s['door'], s['at'])
    s = browse(); ok('按「瀏覽全片」到第一道門', where(s) == ('browse', 0, 0), s)
    s = one(300, 300, 120, 305); ok('左掃到下一個主題', (s['layer'], s['door']) == ('browse', 1), s); s = one(100, 300, 290, 305); ok('右掃返回', where(s) == ('browse', 0, 0), s)
    s = one(195, 480, 195, 310); ok('上推走進門內，並無聲預覽', where(s) == ('browse', 0, 1) and s['muted'], s); s = one(195, 480, 195, 310); ok('再推到下一格', where(s) == ('browse', 0, 2), s); s = one(195, 250, 195, 420); ok('下推退一格', where(s) == ('browse', 0, 1), s)
    s = one(195, 200, 195, 560, n=5); ok('大力下推，停在門口', where(s) == ('browse', 0, 0), s); s = one(195, 200, 195, 245, hold=100); ok('門口拉少許會彈回', s['layer'] == 'browse', s); s = one(195, 200, 195, 560); ok('門口拉多便返回文章', s['layer'] == 'article', s)
    browse(); s = tap(195, 300); ok('點門等於走進去', where(s) == ('browse', 0, 1), s); s = tap(195, 200); ok('點眼前那格便連聲播放', s['layer'] == 'play' and not s['muted'] and not s['paused'], s)
    s = one(195, 300, 195, 600); ok('播放時推走，回到瀏覽', s['layer'] == 'browse', s); s = two(40, 150, 195, 220); ok('兩指拉開便播放', s['layer'] == 'play', s); s = two(150, 50, 195, 300); ok('捏合回到瀏覽', s['layer'] == 'browse', s); s = two(150, 40, 195, 300); ok('再捏合回到文章', s['layer'] == 'article', s)
    g.evaluate(f'{Q}.scrollIntoView()'); g.wait_for_timeout(300); r = g.evaluate(f"(()=>{{const c={Q}.cells[{Q}.shown[2]].getBoundingClientRect();return [c.x+c.width/2,c.y+c.height/2]}})()"); s = two(30, 75, *r); ok('牆上兩指拉開少許，走進那一格', s['layer'] == 'browse' and s['at'] > 0, s); g.keyboard.press('Escape'); g.wait_for_timeout(1400); s = tap(*r); ok('牆上點一格便播放', s['layer'] == 'play' and not s['paused'], s); g.keyboard.press('Escape'); g.wait_for_timeout(1400); ok('由牆直接播放的，一次便返回文章', st()['layer'] == 'article', st())
    browse(); q = g.locator('good-part .dock .ruler').bounding_box(); s = one(q['x'] + 10, q['y'] + 30, q['x'] + q['width'] * .8, q['y'] + 30, hold=400); ok('拖時間尺到後段', s['layer'] == 'browse' and s['door'] > 1, s); g.locator('good-part .now').click(); g.wait_for_timeout(1600); ok('「播放」鍵有效', st()['layer'] == 'play', st()); ok('頁面沒有程式錯誤', not bad, bad); b.close()
finish()
