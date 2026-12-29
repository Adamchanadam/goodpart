"""最小的瀏覽器遙控：直接用電腦已有的 Chrome、Edge 或其他 Chromium，不用另裝套件。只供 goodpart.py check 使用，只連本機。"""
import base64, json, os, secrets, shutil, socket, struct, subprocess, sys, tempfile, time
from pathlib import Path


def places():
    """這部電腦上的 Chromium 瀏覽器，Chrome 和 Edge 先。Windows 問系統登記，Mac 和 Linux 找慣常位置。"""
    found = []
    if os.name == 'nt':
        import winreg
        for name in ('chrome.exe', 'msedge.exe', 'brave.exe'):
            for root in (winreg.HKEY_CURRENT_USER, winreg.HKEY_LOCAL_MACHINE):
                try: found.append(winreg.QueryValue(root, rf'Software\Microsoft\Windows\CurrentVersion\App Paths\{name}').strip('"'))
                except OSError: pass
        for base in filter(None, map(os.environ.get, ('PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA'))): found += [f'{base}/{x}' for x in ('Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe', 'Chromium/Application/chrome.exe')]
    elif sys.platform == 'darwin': found += [f'{base}/{x}.app/Contents/MacOS/{x}' for x in ('Google Chrome', 'Microsoft Edge', 'Chromium', 'Brave Browser') for base in ('/Applications', Path.home() / 'Applications')]
    else: found += [shutil.which(x) for x in ('google-chrome', 'google-chrome-stable', 'microsoft-edge', 'chromium', 'chromium-browser', 'brave-browser')] + ['/opt/google/chrome/chrome', '/opt/microsoft/msedge/msedge']
    return list(dict.fromkeys(str(x) for x in [os.environ.get('GP_CHROME'), *found] if x and os.path.exists(x)))


def room():                                  # 不用系統的暫存位置：由 Microsoft Store 安裝的 Python 會把它轉去別處，瀏覽器便找不到
    d = Path.home() / '.goodpart/tmp'; d.mkdir(parents=True, exist_ok=True)
    for old in d.glob('chrome-*'):
        if time.time() - old.stat().st_mtime > 86400: shutil.rmtree(old, ignore_errors=True)      # 上次刪不走的
    return d


class Chrome:
    def __init__(self):
        why = 'none was found on this computer'
        for exe in places():
            try: return self.start(exe)
            except Exception as e: why = f'{exe}: {e}'; self.close()
        raise RuntimeError(f'No browser could be started. Google Chrome or Microsoft Edge will do ({why})')

    def start(self, exe):
        self.home, self.ids, self.pages, self.wire = tempfile.mkdtemp(prefix='chrome-', dir=room()), 0, {}, None
        flags = ['--headless=new', '--remote-debugging-port=0', f'--user-data-dir={self.home}', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-sync', '--disable-background-networking', '--disable-component-update', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--hide-scrollbars', '--mute-audio', '--force-color-profile=srgb', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']
        if sys.platform == 'linux': flags += ['--disable-dev-shm-usage', *(['--no-sandbox'] if os.geteuid() == 0 else [])]      # 以 root 執行時，Chrome 只肯在沒有沙盒下開啟
        self.app = subprocess.Popen([exe, *flags, 'about:blank'], stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); note = Path(self.home) / 'DevToolsActivePort'; end = time.time() + 30
        while not (note.is_file() and len(note.read_text().split()) == 2):
            if self.app.poll() is not None or time.time() > end: raise RuntimeError('it did not open')
            time.sleep(.05)
        port, path = note.read_text().split(); self.wire = socket.create_connection(('127.0.0.1', int(port)), 60); self.read = self.wire.makefile('rb')
        self.wire.sendall(f'GET {path} HTTP/1.1\r\nHost: 127.0.0.1:{port}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Key: {base64.b64encode(secrets.token_bytes(16)).decode()}\r\nSec-WebSocket-Version: 13\r\n\r\n'.encode())
        if b' 101 ' not in self.read.readline(): raise RuntimeError('it refused the connection')
        while self.read.readline().strip(): pass

    def send(self, data, kind=1):
        n, mask = len(data), secrets.token_bytes(4); head = bytes([0x80 | kind]) + (bytes([0x80 | n]) if n < 126 else b'\xfe' + struct.pack('>H', n) if n < 65536 else b'\xff' + struct.pack('>Q', n))
        self.wire.sendall(head + mask + bytes(c ^ mask[i & 3] for i, c in enumerate(data)))

    def next(self):
        whole = b''
        while True:
            a, b = self.need(2); n = b & 127; n = struct.unpack('>H', self.need(2))[0] if n == 126 else struct.unpack('>Q', self.need(8))[0] if n == 127 else n; part = self.need(n); kind = a & 15
            if kind == 8: raise RuntimeError('The browser closed')
            if kind == 9: self.send(part, 10); continue
            if kind == 10: continue
            whole += part
            if a & 0x80: return json.loads(whole)

    def need(self, n):
        x = self.read.read(n)
        if len(x) < n: raise RuntimeError('The browser stopped')
        return x

    def call(self, method, page=None, **params):
        self.ids += 1; me = self.ids; self.send(json.dumps(dict(id=me, method=method, params=params, **({'sessionId': page} if page else {}))).encode())
        while True:
            m = self.next()
            if m.get('method') == 'Runtime.exceptionThrown' and m.get('sessionId') in self.pages: d = m['params']['exceptionDetails']; self.pages[m['sessionId']]((d.get('exception') or {}).get('description') or d['text'])
            if m.get('id') == me:
                if 'error' in m: raise RuntimeError(f"{method}: {m['error']['message']}")
                return m['result']

    def close(self):
        try: self.call('Browser.close')
        except Exception: pass
        app = getattr(self, 'app', None)
        if app:
            try: app.wait(8)
            except subprocess.TimeoutExpired: app.kill(); app.wait()
            self.app = None
        if getattr(self, 'wire', None): self.read.close(); self.wire.close(); self.wire = None
        for _ in range(20):                  # Windows 要等瀏覽器放手才刪得到
            if not getattr(self, 'home', None) or not os.path.exists(self.home): break
            shutil.rmtree(self.home, ignore_errors=True); time.sleep(.1)


class Page:
    def __init__(self, chrome, width, height, phone, script, on_error):
        self.b = chrome; self.box = chrome.call('Target.createBrowserContext')['browserContextId']; it = chrome.call('Target.createTarget', url='about:blank', browserContextId=self.box, width=width, height=height)['targetId']; self.me = chrome.call('Target.attachToTarget', targetId=it, flatten=True)['sessionId']; chrome.pages[self.me] = on_error
        self.do('Page.enable'); self.do('Runtime.enable'); self.do('Emulation.setDeviceMetricsOverride', width=width, height=height, deviceScaleFactor=1, mobile=phone); self.do('Emulation.setFocusEmulationEnabled', enabled=True)
        if phone: self.do('Emulation.setTouchEmulationEnabled', enabled=True, maxTouchPoints=1)
        self.do('Page.addScriptToEvaluateOnNewDocument', source=script)

    def do(self, method, **params): return self.b.call(method, self.me, **params)

    def goto(self, url): self.do('Page.navigate', url=url); self.wait_for_function(f'location.href==={json.dumps(url)}&&document.readyState==="complete"', 60000)

    def evaluate(self, code):
        r = self.do('Runtime.evaluate', expression=code, returnByValue=True, awaitPromise=True, userGesture=True)
        if 'exceptionDetails' in r: d = r['exceptionDetails']; raise RuntimeError((d.get('exception') or {}).get('description') or d['text'])
        return r['result'].get('value')

    def wait_for_timeout(self, ms): time.sleep(ms / 1000); self.evaluate('0')

    def wait_for_function(self, code, timeout=30000):
        end, last = time.time() + timeout / 1000, ''
        while time.time() < end:
            try:
                if self.evaluate(f'!!({code})'): return
            except RuntimeError as e: last = str(e)[:200]          # 頁面未準備好；再試
            time.sleep(.05)
        raise TimeoutError(f'waited {timeout / 1000:.0f} s for: {code[:160]} {last}')

    def rect(self, node): return self.evaluate(f'(()=>{{const b=({node}).getBoundingClientRect();return [b.x,b.y,b.width,b.height,scrollX,scrollY]}})()')

    def screenshot(self, path, node=None):
        x, y, w, h, X, Y = self.rect(node) if node else (0, 0, 0, 0, 0, 0); more = dict(clip=dict(x=x + X, y=y + Y, width=w, height=h, scale=1), captureBeyondViewport=True) if node else {}
        Path(path).write_bytes(base64.b64decode(self.do('Page.captureScreenshot', format='png', **more)['data']))

    def click(self, node):
        self.evaluate(f'({node}).scrollIntoView({{block:"center",behavior:"instant"}})'); self.wait_for_timeout(120); x, y, w, h, _, _ = self.rect(node)
        for kind, more in (('mouseMoved', {}), ('mousePressed', dict(button='left', buttons=1, clickCount=1)), ('mouseReleased', dict(button='left', clickCount=1))): self.do('Input.dispatchMouseEvent', type=kind, x=x + w / 2, y=y + h / 2, **more)

    def close(self): self.b.call('Target.disposeBrowserContext', browserContextId=self.box); self.b.pages.pop(self.me, None)
