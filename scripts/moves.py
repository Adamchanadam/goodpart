"""拍示範頁「怎樣操作」的兩段實錄：真手勢、真元件，手指和游標事後畫上去。輸出 promo/moves-phone.mp4、moves-computer.mp4 和每一步的時間。"""
import sys; sys.path.insert(0, str(__import__('pathlib').Path(__file__).resolve().parent.parent / 'tests')); sys.path.insert(0, str(__import__('pathlib').Path(__file__).resolve().parent))
import json, math, subprocess, tempfile
from common import *
from hero import CLOCK
from PIL import Image, ImageDraw, ImageFilter

FPS = 30
ease = lambda x: (lambda t: t * t * (3 - 2 * t))(max(0, min(1, x)))
mix = lambda a, b, k: a + (b - a) * k

def record(name, W, H, S, touch, script, page):
    """script(g, box) 傳回 (手勢清單, 每一步開始的秒數, 全長)。手勢：(開始, 結束, 函數(k) → 手指位置清單)；滑鼠則是 (秒, 動作)。"""
    with sync_playwright() as pw, tempfile.TemporaryDirectory() as tmp:
        b = browser(pw); c = b.new_context(viewport=dict(width=W, height=H), device_scale_factor=S, has_touch=touch, is_mobile=touch); g = c.new_page(); g.on('pageerror', lambda e: print('ERR', e)); g.add_init_script("localStorage.setItem('gp-pinch',9);" + CLOCK); g.goto(serve(ROOT) + page); cd = c.new_cdp_session(g)
        step = lambda ms=1000 / FPS: g.evaluate(f'__step({ms})')
        for i in range(400):
            step(50)
            if i == 40: g.evaluate(f"document.querySelector('h1').scrollIntoView();scrollBy(0,-14)")
            if i > 80 and g.evaluate(f'!!({Q}.wall&&!{Q}.arriving&&{Q}.v.readyState>1&&{Q}.mapImg?.complete)'): break
        box = lambda q: g.evaluate(f"(()=>{{const r={q}.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2,r.width,r.height]}})()")
        play = script(g, box); down = []; marks = []; n = 0
        for f, (t, points, act) in enumerate(play):
            if act: act()
            if touch:
                P = [dict(x=x, y=y, id=i) for i, (x, y, on, *_) in enumerate(points) if on is True]
                if P and not down: cd.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=P))
                elif P: cd.send('Input.dispatchTouchEvent', dict(type='touchMove', touchPoints=P))
                elif down: cd.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
                down = P
            elif points: g.mouse.move(points[0][0], points[0][1])
            step(); g.wait_for_timeout(10); g.screenshot(path=f'{tmp}/{f:04}.jpg', type='jpeg', quality=95); marks.append(points); n += 1
        b.close()
        for f, points in enumerate(marks):                 # 手指是一個半透明圓點，按下時縮細變實；滑鼠是箭咀
            im = Image.open(f'{tmp}/{f:04}.jpg').convert('RGB'); K = 3; L = Image.new('RGBA', (im.width, im.height)); 
            for x, y, *rest in points:
                on = rest[0] if rest else 0; a = rest[1] if len(rest) > 1 else 1; r = (15 if on else 21) * S; sz = int(r * 2 + 40) if touch else int(130 * S); t = Image.new('RGBA', (sz * K, sz * K)); d = ImageDraw.Draw(t); m = sz * K / 2
                if touch:
                    d.ellipse([m - r * K, m - r * K, m + r * K, m + r * K], fill=(18, 18, 22, int((205 if on else 110) * a)), outline=(255, 255, 255, int(245 * a)), width=int(2.6 * S * K))
                else:
                    u = 1.15 * S * K; pts = [(0, 0), (0, 17), (4.2, 13.2), (7, 19.4), (9.8, 18.2), (7, 12.1), (12.4, 12.1)]; d.polygon([(m + px * u, m + py * u) for px, py in pts], fill=(255, 255, 255, 255), outline=(15, 15, 18, 255), width=int(1.3 * S * K))
                    if on in ('down', 'up'):             # 滾輪：游標旁一個小滑鼠，滾輪點向那邊走
                        k = rest[2]; ox, oy, w, h = m + 26 * S * K, m - 4 * S * K, 22 * S * K, 34 * S * K; d.rounded_rectangle([ox, oy, ox + w, oy + h], w / 2, fill=(20, 20, 24, int(190 * a)), outline=(255, 255, 255, int(235 * a)), width=int(1.8 * S * K)); q = (k if on == 'down' else 1 - k); cy = oy + h * (.26 + .4 * q); d.ellipse([ox + w / 2 - 2.8 * S * K, cy - 2.8 * S * K, ox + w / 2 + 2.8 * S * K, cy + 2.8 * S * K], fill=(255, 255, 255, int(255 * a)))
                    elif on: d.ellipse([m - 17 * S * K, m - 17 * S * K, m + 17 * S * K, m + 17 * S * K], outline=(255, 255, 255, 220), width=int(2.4 * S * K))
                t = t.resize((sz, sz), Image.LANCZOS); L.alpha_composite(t, (max(0, int(x * S - sz / 2)), max(0, int(y * S - sz / 2))))
            im.paste(L, (0, 0), L); im.save(f'{tmp}/{f:04}.jpg', quality=95)
        out = ROOT / 'promo' / f'{name}.mp4'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-framerate', str(FPS), '-i', f'{tmp}/%04d.jpg', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '26', '-maxrate', '2400k', '-bufsize', '4800k', '-pix_fmt', 'yuv420p', '-g', '30', '-movflags', '+faststart', str(out)], check=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(out), '-vf', 'fps=2,scale=200:-1,tile=10x5' if touch else 'fps=2,scale=300:-1,tile=6x7', '-frames:v', '1', f'/tmp/{name}.png'], check=True); print(name, n / FPS, 's', out.stat().st_size // 1024, 'KB')

def frames(length, tracks, acts=()):                        # tracks: (開始, 結束, k → [(x, y, 按下, 濃度)])
    acts = sorted(acts, key=lambda a: a[0])
    for f in range(int(length * FPS)):
        t = f / FPS; pts = []
        for a, z, fn in tracks:
            if a <= t < z: pts = fn(t - a)
        todo = [a[1] for a in acts if t <= a[0] < t + 1 / FPS]
        yield t, pts, (lambda T=todo: [x() for x in T]) if todo else None

def tap(at, x, y): return (at - .45, at + .35, lambda u: [(x, y + 26 * (1 - ease(u / .4)), .45 <= u < .56, ease(u / .3) * (1 - ease((u - .56) / .24)))])
def drag(at, dur, a, z): return (at - .4, at + dur + .3, lambda u: [(mix(a[0], z[0], ease((u - .4) / dur)), mix(a[1], z[1], ease((u - .4) / dur)), .4 <= u < .4 + dur, ease(u / .3) * (1 - ease((u - .4 - dur) / .25)))])
def two(at, dur, x, y, r0, r1): return (at - .4, at + dur + .3, lambda u: [(x + s * mix(r0, r1, ease((u - .4) / dur)) * .72, y - s * mix(r0, r1, ease((u - .4) / dur)) * .7, .4 <= u < .4 + dur, ease(u / .3) * (1 - ease((u - .4 - dur) / .25))) for s in (-1, 1)])

def phone(g, box):
    g.evaluate("document.querySelector('article p').style.display='none'"); c = box(f'{Q}.cells[1]'); m = box(f'{Q}.mapBtn'); y0 = g.evaluate('scrollY'); go = m[1] - 640
    move = lambda k: lambda: g.evaluate(f'scrollTo(0,{y0 + go * k})')
    T = [tap(1.3, c[0], c[1]), drag(3.9, .5, (200, 300), (205, 640)),
         (5.4, 6.7, lambda u: [(210, mix(620, 250, ease((u - .4) / .55)), 2 if .4 <= u < .95 else 0, ease(u / .3) * (1 - ease((u - .95) / .25)))]),
         tap(7.4, m[0], 640), drag(9.7, .4, (300, 330), (90, 330)), drag(12.1, .45, (200, 560), (200, 250)), two(14.7, .55, 200, 300, 34, 130), two(17.3, .5, 200, 330, 130, 34)]
    return frames(19.4, T, [(5.8 + i / FPS, move(ease(i / FPS / .6))) for i in range(int(.6 * FPS) + 2)])

def computer(g, box):
    c = box(f'{Q}.cells[1]'); e = box(f'{Q}.cells[0]'); W, H = 1000, 640
    way = [(0, 520, 560), (.9, e[0], e[1]), (1.7, e[0] + 6, e[1] + 2), (2.4, c[0], c[1]), (4.0, c[0] + 8, c[1] + 4), (5.4, 500, 330), (9.0, 500, 330), (10.2, 700, 300), (10.7, 380, 300), (11.6, 500, 320), (20, 500, 320)]
    def at(u):
        for (a, x, y), (b_, X, Y) in zip(way, way[1:]):
            if a <= u < b_: k = ease((u - a) / (b_ - a)); return mix(x, X, k), mix(y, Y, k)
        return way[-1][1:]
    click = (3.4, 3.65); held = (10.2, 10.75)
    rolls = [(6.2, 'down'), (7.8, 'up'), (8.4, 'up'), (12.4, 'down'), (13.9, 'down')]
    def cursor(u):
        for t, way_ in rolls:
            if t - .35 <= u < t + .25: return [(*at(u), way_, min(ease((u - t + .35) / .15), 1 - ease((u - t - .1) / .15)), ease((u - t + .2) / .35))]
        return [(*at(u), click[0] <= u < click[1] or held[0] <= u < held[1])]
    T = [(0, 99, cursor)]
    A = [(3.5, lambda: g.mouse.down()), (3.6, lambda: g.mouse.up()), (6.2, lambda: g.mouse.wheel(0, 100)), (7.8, lambda: g.mouse.wheel(0, -100)), (8.4, lambda: g.mouse.wheel(0, -100)), (10.2, lambda: g.mouse.down()), (10.72, lambda: g.mouse.up()), (12.4, lambda: g.mouse.wheel(0, 100)), (13.9, lambda: g.mouse.wheel(0, 100))]
    return frames(16, T, A)

if 'computer' not in sys.argv[1:]: record('moves-phone', 390, 780, 1.4, True, phone, '/examples/basic.html')
if 'phone' not in sys.argv[1:]: record('moves-computer', 1000, 640, 1, False, computer, '/examples/basic.html')
