"""測試共用：會分段的本機伺服器、開瀏覽器、讀元件狀態。"""
import functools, http.server, os, re, sys, threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
Q = "document.querySelector('good-part')"
STATE = f"(()=>{{const f={Q},s=f.space;return {{layer:f.layer,p:+(f.p||0).toFixed(2),door:s?.cur,at:s?.at0,focus:s?.focus,over:s?.over,paused:f.v.paused,muted:f.v.muted,t:+f.v.currentTime.toFixed(1)}}}})()"
CHROME = ('/usr/bin/google-chrome', '/usr/bin/chromium', 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Google/Chrome/Application/chrome.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome')
results = []
NAME = os.environ.get('GP_BROWSER', 'chromium')      # chromium、firefox 或 webkit；手勢測試只限 chromium

class Handler(http.server.SimpleHTTPRequestHandler):
    csp = None
    def log_message(self, *a): pass
    def end_headers(self):
        if self.csp: self.send_header('Content-Security-Policy', self.csp)
        super().end_headers()
    def do_GET(self):
        path, rng = self.translate_path(self.path.split('?')[0]), self.headers.get('Range')
        try:
            if not rng or not os.path.isfile(path): return super().do_GET()
            size = os.path.getsize(path); m = re.match(r'bytes=(\d+)-(\d*)', rng); a = int(m[1]); b = min(size - 1, int(m[2]) if m[2] else size - 1)
            self.send_response(206); self.send_header('Content-Type', self.guess_type(path)); self.send_header('Accept-Ranges', 'bytes'); self.send_header('Content-Range', f'bytes {a}-{b}/{size}'); self.send_header('Content-Length', str(b - a + 1)); self.end_headers()
            with open(path, 'rb') as f:
                f.seek(a); left = b - a + 1
                while left > 0: chunk = f.read(min(65536, left)); self.wfile.write(chunk); left -= len(chunk)
        except OSError: pass

def serve(folder, csp=None):
    h = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(type('H', (Handler,), dict(csp=csp)), directory=str(folder)))
    threading.Thread(target=h.serve_forever, daemon=True).start(); return f'http://127.0.0.1:{h.server_port}'

def browser(pw):
    if NAME != 'chromium': return getattr(pw, NAME).launch(**(dict(firefox_user_prefs={'media.autoplay.default': 0, 'webgl.force-enabled': True}) if NAME == 'firefox' else {}))
    args = ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']; exe = next((x for x in CHROME if os.path.exists(x)), None)
    return pw.chromium.launch(executable_path=exe, args=args) if exe else pw.chromium.launch(args=args)

def visit(b, url, w, h, touch, bad):
    c = b.new_context(viewport=dict(width=w, height=h), has_touch=touch, **({} if NAME == 'firefox' else dict(is_mobile=touch))); c.add_init_script("localStorage.setItem('gp-pinch',9)"); g = c.new_page()
    g.on('pageerror', lambda e: bad.append(str(e)[:300])); g.on('console', lambda m: m.type == 'error' and 'favicon' not in m.text and '404' not in m.text and bad.append(m.text[:300]))
    g.goto(url); until(g, f'{Q}?.wall'); g.evaluate(f'{Q}.scrollIntoView()'); until(g, f'!{Q}.arriving&&{Q}.v.readyState>1&&{Q}.mapImg?.complete'); g.wait_for_timeout(500); return c, g

def until(g, js, seconds=30):                 # 不用 wait_for_function：嚴格的 CSP 會擋住它
    for _ in range(seconds * 10):
        if g.evaluate('()=>!!(' + js + ')'): return True
        g.wait_for_timeout(100)
    raise SystemExit('✗ 等不到：' + js)

def ok(name, good, note=''):
    results.append(bool(good)); print(('  ✓ ' if good else '  ✗ ') + name + ('' if good else f'　{note}'), flush=True)

def finish():
    bad = results.count(False); print(f'{len(results) - bad}/{len(results)} 項通過'); sys.exit(1 if bad else 0)

for o in (sys.stdout, sys.stderr): o.reconfigure(encoding='utf-8', errors='replace')
