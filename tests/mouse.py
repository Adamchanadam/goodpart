"""電腦滑鼠、滾輪和鍵盤。"""
from common import *

with sync_playwright() as pw:
    b, bad = browser(pw), []; W, H = 1280, 800; c, g = visit(b, serve(ROOT) + '/examples/basic.html', W, H, False, bad); st = lambda: g.evaluate(STATE)
    rest = lambda: until(g, f'!{Q}.space||Math.abs({Q}.space.to-{Q}.space.c)<.01&&Math.abs({Q}.space.tX-{Q}.space.X)<.01'); wheel = lambda dx, dy, t=1300: (g.mouse.wheel(dx, dy), g.wait_for_timeout(t), rest(), st())[-1]   # 慢電腦上等它停定才讀
    key = lambda k: (g.keyboard.press(k), g.wait_for_timeout(1300), rest(), st())[-1]
    cell = lambda k: g.evaluate(f"(()=>{{const c={Q}.cells[{Q}.shown[{k}]].getBoundingClientRect();return [c.x+c.width/2,c.y+c.height/2]}})()")
    ok('這個瀏覽器有 WebGL2（沒有顯示卡的電腦跑 Firefox，要在前面加 xvfb-run）', g.evaluate("!!document.createElement('canvas').getContext('webgl2')"))
    x, y = cell(2); g.mouse.move(x - 20, y); g.mouse.move(x, y, steps=5); g.wait_for_timeout(700); ok('滑鼠移過去，只有那格預覽', g.evaluate(f"{Q}.cells.filter(c=>c.matches('.hot.live')).length===1&&{Q}.peeks.filter(v=>!v.paused).length===1"))
    g.mouse.click(x, y); g.wait_for_timeout(1800); ok('點一下便播放', st()['layer'] == 'play', st()); g.mouse.move(W / 2, 250); s = wheel(0, 100, 1800); ok('播放時向下滾，回到瀏覽', s['layer'] == 'browse', s)
    g.evaluate(f'{Q}.space.turn(0)'); rest(); g.wait_for_timeout(500); g.evaluate(f'{Q}.space.go(1)'); g.wait_for_timeout(500); rest(); a = st()['at']; s = wheel(0, 100);   # 由第一個主題的第一格開始，免得一滾便到了下一道門
    ok('瀏覽時向下滾，走前一格', s['at'] == a + 1, s); wheel(0, 100); s = wheel(0, -100); ok('向上滾，退一格', s['at'] == a + 1, s); d = s['door']; s = wheel(120, 0); ok('左右滾換主題', s['door'] == d + 1, s); [wheel(0, -100, 400) for _ in range(3)]; ok('在門口再向上滾，不會誤退出', st()['layer'] == 'browse', st())
    r = g.evaluate(f"(()=>{{const s={Q}.space,o=s.spots.filter(o=>o.k!==s.at0).at(-1);return [o.k,Math.min(innerWidth-12,o.r[0]+o.r[2]/2),o.r[1]+o.r[3]/2]}})()"); g.mouse.move(r[1] - 15, r[2]); g.mouse.move(r[1], r[2], steps=5); g.wait_for_timeout(400); ok('移到旁邊的門會亮起', st()['over'] == r[0], st()); g.mouse.click(r[1], r[2]); g.wait_for_timeout(1500); ok('點旁邊的門便走到眼前', st()['at'] == r[0], st())
    k = st()['at']; s = key('ArrowDown'); ok('鍵盤向下走進去', s['at'] == k + 1, s); s = key('ArrowUp'); ok('鍵盤向上退回', s['at'] == k, s); d = s['door']; s = key('ArrowLeft'); ok('鍵盤左右換主題', s['door'] == d - 1, s); s = key('Escape'); ok('Esc 返回文章', s['layer'] == 'article', s); ok('頁面沒有程式錯誤', not bad, bad); b.close()
finish()
