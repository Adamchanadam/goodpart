"""由範例重新拍宣傳圖和社交預覽圖，放進 promo/。只用可公開的影片。"""
import sys; sys.path.insert(0, str(__import__('pathlib').Path(__file__).resolve().parent.parent / 'tests'))
from common import *

out = ROOT / 'promo'; out.mkdir(exist_ok=True)
with sync_playwright() as pw:
    b = browser(pw); url = serve(ROOT) + '/examples/'
    for page, tag in (('basic.html', 'en'), ('chinese.html', 'zh')):
        for w, h, name in ((390, 780, 'phone'), (1280, 800, 'desktop')):
            c = b.new_context(viewport=dict(width=w, height=h), device_scale_factor=2, has_touch=w < 700, is_mobile=w < 700); c.add_init_script("localStorage.setItem('gp-pinch',9)"); g = c.new_page(); g.goto(url + page); until(g, f'{Q}?.wall'); g.evaluate(f"document.querySelector('article p').scrollIntoView()"); until(g, f'!{Q}.arriving&&{Q}.v.readyState>1&&{Q}.mapImg?.complete'); g.wait_for_timeout(1800)
            shot = lambda k: g.screenshot(path=out / f'{tag}-{name}-{k}.jpg', type='jpeg', quality=86); shot('1-wall'); g.locator('good-part .row button').first.click(); g.wait_for_timeout(2500); g.evaluate(f'{Q}.space.turn(2)'); g.wait_for_timeout(2500); shot('2-door'); g.evaluate(f'{Q}.space.go({Q}.space.at0+2)'); g.wait_for_timeout(3000); shot('3-inside'); c.close()
    g = b.new_page(viewport=dict(width=1280, height=640)); g.goto(serve(ROOT) + '/LICENSE.txt'); g.set_content('''<body style="margin:0;background:#08090b;color:#fff;font-family:Inter,system-ui,sans-serif;overflow:hidden"><div style="position:absolute;left:80px;top:226px;width:380px"><div style="font-size:60px;font-weight:650;letter-spacing:-.03em">GoodPart</div><div style="font-size:30px;line-height:1.35;color:#c4c8ce;margin-top:12px">Start at the<br>good part.</div></div><img style="position:absolute;left:520px;top:80px;height:560px;border-radius:14px 0 0 0" src="/promo/en-desktop-2-door.jpg"></body>'''); g.wait_for_function('document.images[0].complete&&document.images[0].naturalWidth>0'); g.screenshot(path=out / 'social.png')
    b.close()
print('已更新', out)
