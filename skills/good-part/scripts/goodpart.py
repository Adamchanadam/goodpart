#!/usr/bin/env python3
"""GoodPart: turn a video file into a film folder for the <good-part> web component.
  goodpart.py doctor                           check that this computer has what is needed
  goodpart.py setup                            get what is missing, and add the skill to the AI tools here; needs no admin rights
  goodpart.py analyze VIDEO WORK               measure the film, find the cuts, draw overview sheets
  goodpart.py frame   WORK SECOND ...          take single frames out, to look at
  (then write WORK/story.json, following references/story-rules.md)
  goodpart.py build   WORK OUT --slug NAME     check the story, lay out, compress, assemble OUT/NAME/
  goodpart.py words   WORK OUT --slug NAME     apply changed lines or more languages (WORK/story.<lang>.json) without re-encoding
  goodpart.py embed   PAGE.html OUT --slug NAME   put it where the page says <!--good-part-->
  goodpart.py check   OUT --slug NAME          test this film in a real browser and take pictures of it; exits 1 if anything fails
  goodpart.py preview FOLDER                   open the films, or your own page, at http://localhost:8000/
"""
from concurrent.futures import ThreadPoolExecutor
from functools import partial
import argparse, functools, http.server, importlib, json, math, os, re, shutil, subprocess, sys, tempfile, time
from pathlib import Path
LIB = Path.home() / f'.goodpart/py{sys.version_info.major}{sys.version_info.minor}'   # setup 把套件放在這裡，不碰系統的 Python；按 Python 版本分開，換了版本也不會撞
if LIB.is_dir(): sys.path.insert(0, str(LIB))
try: import numpy as np
except ImportError: np = None                # 未裝套件時，doctor 和 setup 仍要能執行

ROOT = Path(__file__).resolve().parent.parent
ZIP = 'https://github.com/Adamchanadam/goodpart/releases/latest/download/good-part.zip'
DOOR = .8                                    # 門的闊高比
MIN_PANELS, MAX_PANELS = 4, 12   # 預先排好 4 格至全部；1 至 3 格由元件自己排（few()），所以不用寫進 film.json
SEE = .82                         # 每格重點範圍至少要看得見的比例
MAX_SECONDS = 1200         # 上限 20 分鐘
LONG = 300                 # 超過 5 分鐘便是長片：要分章，縮圖和菲林帶分頁，正片要由支援分段讀取的伺服器提供
MAX_MOMENTS = 80
PEEK_KB, FILM_KBPS = 320, 640
AREA = {1: 1.0, 2: 1.6, 3: 3.4}   # 每格的目標面積比例：小、中、主角
MODES = {                  # 闊度以 1 計；total=整面牆的目標面積；px=檢查文字的實際闊度
    'wide':   dict(total=lambda n: .36 + .0375 * n, per_row=5, min_w=.15, hero=.42, h=(.19, .46), px=(700, 1100), font=lambda W: min(20, max(16, W * .018))),
    'narrow': dict(total=lambda n: .25 * n, per_row=2, min_w=.38, hero=.6, h=(.28, .82), px=(328, 358), font=lambda W: 16),
}

SPACE = os.environ.get('GP_MOTION', 'reveal')           # 三層的檢查預設用「顯像」；可設 GP_MOTION=space 再跑一次
VARIED = 12                                 # 全片任何兩刻的畫面差異中位數；低於此數便是畫面太單一
SAME = 14                                   # 影片空間內任何兩格的畫面差異下限（0 至 255 的平均差）
def browser(pw):                             # 真的開一次：先用電腦已有的 Chrome 或 Edge，再用其他 Chromium，最後才用 Playwright 下載的。Windows、Mac、Linux 同一套，不寫死位置
    gl = dict(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'], timeout=20000); why = ''
    for how in ({'channel': 'chrome'}, {'channel': 'msedge'}, *({'executable_path': x} for x in map(shutil.which, ('google-chrome', 'chromium', 'chromium-browser', 'microsoft-edge', 'brave-browser')) if x), {}):
        try: return pw.chromium.launch(**how, **gl)
        except Exception as e: why = str(e)
    raise SystemExit(f'✗ No browser could be started. Google Chrome or Microsoft Edge will do\n{why[:300]}')
def die(msg): sys.exit('✗ ' + msg)
# ───────── 版本 ───────── 只有一個來源：元件內的 static version
def version(p): m = re.search(r'static version ?= ?[\'"](\d+)\.(\d+)\.(\d+)', Path(p).read_text('utf-8', 'replace')) if Path(p).is_file() else None; return tuple(map(int, m.groups())) if m else (0, 0, 0)
dots = lambda v: '.'.join(map(str, v))
def player(folder):                          # 把這個技能的播放器放進資料夾；那裡已有更新的便不動，絕不倒退。傳回（原有，現有）
    mine, there = ROOT / 'assets/good-part.js', Path(folder) / 'good-part.js'; a, b = version(there), version(mine)
    if a > b: return a, a
    if not there.is_file() or there.read_bytes() != mine.read_bytes(): shutil.copy(mine, there)
    return a, b
def newest():                                # GitHub 最新發布的版本。只問一次，最多等 3 秒；離線、被擋或任何錯誤都當作沒有新版
    import threading, urllib.request
    got = []
    def ask():
        try:
            with urllib.request.urlopen(urllib.request.Request('https://github.com/Adamchanadam/goodpart/releases/latest', method='HEAD', headers={'User-Agent': 'GoodPart'}), timeout=3) as r: got.append(tuple(map(int, re.search(r'/releases/tag/v(\d+)\.(\d+)\.(\d+)$', r.url).groups())))
        except Exception: pass
    t = threading.Thread(target=ask, daemon=True); t.start(); t.join(3); return got[0] if got else (0, 0, 0)
def update(a):
    """換掉網站資料夾內的播放器，影片不動。"""
    d = Path(a.folder); d = d if d.name != 'good-part.js' else d.parent
    if not (d / 'good-part.js').is_file(): die(f'There is no good-part.js in {d}' + ('. This site uses good-part.min.js: download the new one from https://cdn.jsdelivr.net/gh/Adamchanadam/goodpart@1/dist/good-part.min.js' if (d / 'good-part.min.js').is_file() else ''))
    was, now = player(d); print(f'✓ The player in {d} is {dots(now)}. ' + ('It was already up to date.' if was == now else ('Its version could not be read before. ' if was == (0, 0, 0) else f'It was {dots(was)}. ') + 'Publish the site as usual. The films did not change.'))
def size(x): return math.ceil(sum(1 if ord(c) > 0x2E7F else .5 for c in x or '' if not c.isspace()))   # 字數：中日韓字計 1，其他字母和符號計半個，所以各種語言用同一把尺
@functools.lru_cache(None)
def ffmpeg():                                # 電腦原有的若功能齊全便用它，不用下載；否則用 setup 附來的。兩者都要查：舊版附來的也可能欠功能
    def bundled():
        os.environ.pop('IMAGEIO_FFMPEG_EXE', None)
        try: import imageio_ffmpeg; return imageio_ffmpeg.get_ffmpeg_exe()
        except Exception: return None
    for find in (lambda: shutil.which('ffmpeg'), bundled):
        exe = find()
        if not exe: continue
        try: has = ''.join(subprocess.run([exe, '-hide_banner', x], capture_output=True, encoding='utf-8', errors='replace').stdout for x in ('-encoders', '-filters'))
        except OSError: continue
        if all(re.search(rf'^ \S+ +{x} ', has, re.M) for x in ('libx264', 'libwebp', 'aac', 'drawtext', 'gblur')): return exe
def run(*a, fine=False):
    if not ffmpeg(): die('FFmpeg was not found. Run "goodpart.py setup"')
    r = subprocess.run([ffmpeg(), *map(str, a[1:])], capture_output=True, encoding='utf-8', errors='replace')
    if r.returncode and not fine: die(f'{a[0]} failed: {r.stderr[-600:]}')
    return r
def probe(src):                              # 只用 ffmpeg 讀影片資料，不用另一個程式 ffprobe
    s = run('ffmpeg', '-hide_banner', '-i', src, fine=True).stderr; d = re.search(r'^  Duration: (?:(\d+):(\d+):([\d.]+)|N/A)', s, re.M); v = re.search(r'^  Stream #[^\n]*?: Video: (?![^\n]*attached pic)[^\n]*?[ ,](\d{2,5})x(\d{2,5})[ ,\[][^\n]*((?:\n {4,}[^\n]*)*)', s, re.M)      # 只認行首固定的縮排：標題和檔名內相似的字不算
    if not d or not v: die('This file has no video in it that can be read')
    if not d[1]: die('This file does not say how long it is, as some screen recordings do not. Save it again as MP4, and use that')
    turn = re.search(r'rotat\w*\s*(?:of|:)\s*(-?\d+)', v[3]); tags = {}
    for k, x in re.findall(r'^    (\w+)\s*: (.*)$', s[:d.start()], re.M): tags.setdefault(k.lower(), x.strip())
    return dict(duration=int(d[1]) * 3600 + int(d[2]) * 60 + float(d[3]), w=int(v[1]), h=int(v[2]), turn=abs(int(turn[1])) if turn else 0, audio=bool(re.search(r'^  Stream #[^\n]*?: Audio: ', s, re.M)), tags=tags)
def frame(a):
    A = analysis(Path(a.work)); [run('ffmpeg', '-v', 'error', '-y', '-ss', t, '-i', A['source'], '-frames:v', 1, '-vf', "scale='min(1280,iw)':-2", '-q:v', 3, Path(a.work) / f'frame_{t:g}.jpg') for t in a.seconds]; print('✓', *[f'{a.work}/frame_{t:g}.jpg' for t in a.seconds])
def many(jobs):                              # 幾個 ffmpeg 同時跑；先後不影響結果
    with ThreadPoolExecutor(max(2, min(4, os.cpu_count() or 2))) as ex: return [f.result() for f in [ex.submit(j) for j in jobs]]
def load(p): return json.loads(Path(p).read_text('utf-8'))
def save(p, o, tight=False): Path(p).write_text(json.dumps(o, ensure_ascii=False, **(dict(separators=(',', ':')) if tight else dict(indent=1))), 'utf-8')

def analysis(w, film=True):                      # 原片搬了位置或換了電腦，便在工作夾內按檔名再找
    A = load(w / 'analysis.json'); name = re.split(r'[\\/]', A['source'])[-1]; src = next((p for p in (Path(A['source']), w / A['source'], w / name) if p.is_file()), None)
    if not src and not film: return A
    if not src: die(f'The source film "{name}" was not found. Put it in {w} and run this again')
    A['source'] = str(src.resolve()); return A
FONT = next((f for f in ('C:/Windows/Fonts/arial.ttf', '/System/Library/Fonts/Supplemental/Arial.ttf') if os.path.exists(f)), None)   # Windows 和 macOS 要指明字型，ffmpeg 才寫得到秒數

# ───────── 1 analyze ─────────
def analyze(a):
    src, w = Path(a.video).resolve(), Path(a.work); w.mkdir(parents=True, exist_ok=True)
    if not src.is_file(): die(f'There is no file {src}')
    info = probe(src); dur = info['duration']
    if dur > MAX_SECONDS: die(f'This film is {dur / 60:.1f} minutes long. The limit is {MAX_SECONDS // 60}. Cut it, or use only the part you want')
    W, H = (info['h'], info['w']) if info['turn'] in (90, 270) else (info['w'], info['h'])
    # 影片只讀一次，同時得出：剪接點、亮度、固定邊緣、總覽圖
    for old in w.glob('sheet_*.jpg'): old.unlink()
    sw, sh = 160, max(2, round(160 * H / W / 2) * 2); n = 48; step = max(1.0, dur / (64 if dur <= LONG else 160)); cols = 8 if H > W else 4; tw = 216 if H > W else 430; font = "fontfile='" + FONT.replace(':', '\\:') + "':" if FONT else ''
    log = run('ffmpeg', '-v', 'info', '-y', '-i', src, '-filter_complex', f"[0:v]split=4[a][b][c][d];[a]scale=270:-2,select='eq(n,0)+gt(scene,0.25)',metadata=print[s];[b]fps=10,scale=32:18,format=gray[l];[c]fps={n/dur:.5f},scale={sw}:{sh},format=gray[f];[d]scale={tw}:-2,drawtext={font}text='%{{pts\\:hms}}':fontcolor=yellow:fontsize=20:box=1:boxcolor=black:x=4:y=4,fps=1/{step:.4f}:round=down,tile={cols}x4[t]",
        '-map', '[s]', '-f', 'null', '-', '-map', '[l]', '-f', 'rawvideo', w / 'lum.raw', '-map', '[f]', '-f', 'rawvideo', w / 'edge.raw', '-map', '[t]', '-q:v', '3', w / 'sheet_%d.jpg').stderr
    cuts = [0.0] + [round(float(t), 3) for t in re.findall(r'pts_time:([\d.]+)', log)[1:]]   # 第一格必選：整條片沒有換鏡時，新版 ffmpeg 見到沒有輸出便當作失敗
    # 淡出淡入沒有硬剪接，靠亮度找：暗到近乎全黑，兩邊都明顯較亮，最暗一刻便是換場
    g = (w / 'lum.raw').read_bytes(); raw = (w / 'edge.raw').read_bytes(); (w / 'lum.raw').unlink(); (w / 'edge.raw').unlink()
    lum = np.frombuffer(g, np.uint8)[:len(g)//576*576].reshape(-1, 576).astype(np.float32).mean(1)
    for i in range(5, len(lum) - 5):
        lo, hi = max(0, i - 15), min(len(lum), i + 16)
        if lum[i] < 8 and lum[i] == lum[lo:hi].min() and min(lum[lo:i].max(), lum[i:hi].max()) > max(14, lum[i] * 3):
            peak = lum[i:hi].max(); t = round(next(j for j in range(i, hi) if lum[j] >= .6 * peak) / 10 + .1, 3)   # 由畫面亮起那刻算起，不是最黑那刻：點格才不會落在黑畫面
            if min(abs(t - c) for c in cuts) > .8: cuts.append(t)
    cuts.sort()
    # 安全範圍：片頭字、狀態列、黑邊等整條片都不變的邊緣，不應佔用分格
    f = np.frombuffer(raw, np.uint8)[:len(raw)//(sw*sh)*sw*sh].reshape(-1, sh, sw).astype(np.float32)
    move = np.percentile(np.abs(f - np.median(f, 0)), 80, 0)   # 八成時間都不變才算固定邊緣；直片橫片接在一起的影片，兩邊只是有時全黑
    # 不停換鏡而邊緣仍不變，才證明那是片頭字或黑邊；鏡頭不換時，不變的可能只是背景牆，只當全黑的邊是黑邊
    if len(cuts) < 4: move = np.where(np.percentile(f, 95, 0) < 20, 0, 99)
    def span(line):
        on = np.flatnonzero(line > 3.0); m = len(line)
        lo, hi = (on[0] / m, (on[-1] + 1) / m) if len(on) else (0, 1)
        return (0, 1) if hi - lo < .5 else (lo if lo > .02 else 0, hi if hi < .98 else 1)
    (y0, y1), (x0, x1) = span(move.mean(1)), span(move.mean(0))
    px, py = 1 / sw, 1 / sh   # 量度時一點的大小；收入一點，格邊才不會見到黑線
    safe = [x0 and x0 + px, y0 and y0 + py, 0, 0]; safe[2] = (x1 if x1 == 1 else x1 - px) - safe[0]; safe[3] = (y1 if y1 == 1 else y1 - py) - safe[1]
    out = dict(source=str(src), duration=round(dur, 3), w=W, h=H, cuts=cuts, safe=[round(float(x), 3) for x in safe], audio=info['audio'])
    tags = {k: v for k, v in info['tags'].items() if k in ('title', 'artist', 'copyright', 'comment', 'description')}
    if tags: out['tags'] = tags
    # 畫面種類：由頭到尾幾乎同一個畫面的片（例如對鏡說話），多格預覽只會重複
    small = f[:, ::4, ::4].reshape(len(f), -1); gap = np.abs(small[:, None] - small[None]).mean(2); out['variety'] = round(float(np.median(gap[np.triu_indices(len(f), 1)])), 1)
    if out['variety'] < VARIED: out['warning'] = 'This film looks the same from start to finish, so there are no distinct scenes to show. GoodPart suits films with changing pictures. Tell the person so, and do not force it'
    save(w / 'analysis.json', out); print(json.dumps(out, ensure_ascii=False)); print('Overview sheets:', *[p.name for p in sorted(w.glob('sheet_*.jpg'), key=lambda f: int(f.stem[6:]))], f'(one frame every {step:.2f} s)')

# ───────── 2 build：驗證 ─────────
def validate(s, A):
    e = []; need = lambda ok, m: ok or e.append(m); need(not A.get('warning'), A.get('warning', '')); P, T = s.get('panels', []), s.get('texts', [])
    need(s.get('title'), 'title is empty'); need(MIN_PANELS < len(P) <= MAX_PANELS, f'panels: {MIN_PANELS + 1} to {MAX_PANELS} needed, {len(P)} given')
    need([p.get('weight') for p in P].count(3) == 1, 'exactly one panel must have weight 3'); need(sum(p.get('weight') == 2 for p in P) <= math.ceil(len(P) * .4), 'at most 40% of panels may have weight 2')
    sx, sy, sw, sh = A['safe']
    for i, p in enumerate(P, 1):
        near = min(A['cuts'], key=lambda c: abs(c - p['t'])); p['t'] = near if abs(near - p['t']) <= .6 else p['t']   # 起點貼齊剪接點
        nxt = P[i]['t'] - .6 if i < len(P) else A['duration']; a, b = p['peek']; x, y, w, h = p['focus']
        need(p.get('weight') in AREA, f'panel {i}: weight must be 1, 2 or 3'); need(p['t'] - .05 <= a < b <= nxt + .65, f'panel {i}: peek must stay inside its scene, {p["t"]}–{nxt:.1f}')
        need(1.5 <= b - a <= 4.2, f'panel {i}: peek must last 1.5 to 4.2 seconds'); need(w > .1 and h > .05 and x >= sx - .02 and y >= sy - .02 and x + w <= sx + sw + .02 and y + h <= sy + sh + .02, f'panel {i}: focus goes outside the safe area {A["safe"]}')
        need(1 <= size(p.get('note')) <= 18, f'panel {i}: note must be 1 to 18 units, now {size(p.get("note"))}'); need(1 <= size(p.get('why')) <= 20, f'panel {i}: why must be 1 to 20 units, now {size(p.get("why"))}')
    need(all(P[i]['t'] < P[i+1]['t'] for i in range(len(P)-1)), 'panels must be in time order'); need(1 <= len(T) <= 3, 'texts: 1 to 3 needed')
    need(sum('say' in t for t in T) <= 1, 'texts: at most one say')
    for t in T:
        need(('say' in t) != ('ask' in t), 'each text is either say or ask'); need(6 <= size(t.get('say') or t.get('ask')) <= 26, f'text must be 6 to 26 units, now {size(t.get("say") or t.get("ask"))}: {t.get("say") or t.get("ask")}'); need(1 <= t.get('before', 0) <= len(P) + 1, 'before must be a panel number')
        if 'ask' in t:
            k = t.get('to', 0); need(1 <= k <= len(P), 'ask needs to: the panel that holds the answer')
            if 1 <= k <= len(P): need(P[k-1]['peek'][1] <= t.get('answer_at', 0), f'"{t["ask"]}": the preview of panel {k} gives the answer away. Its peek must end before answer_at')
    need(re.fullmatch(r'[a-z]{2,3}(-[A-Za-z0-9]{2,8})*', s.get('lang') or 'en'), 'lang must be a language code such as en, fr or zh-Hant, not ' + str(s.get('lang')))
    if s.get('map') and all('say' in x for x in s['map'].get('moments', [])): e += wording(s['map'])
    if e: die('story.json does not meet the rules:\n  - ' + '\n  - '.join(e))

# ───────── 2 build：排版（嚴格橫行，逐行求最佳，再用動態規劃選分行）─────────
def seen(it, w, h):
    """與元件 crop() 同一算法：這個尺寸下，重點範圍看得見多少。"""
    A, (sx, sy, sw, sh), (fx, fy, fw, fh) = it['A'], it['safe'], it['focus']
    V = max(w / sw, h * A / sh, min(w / fw, h * A / fh)); H = V / A
    at = lambda c, size, lo, ln, full: min(max(c * full - size / 2, lo * full), (lo + ln) * full - size) / full
    l, t = at(fx + fw / 2, w, sx, sw, V), at(fy + fh / 2, h, sy, sh, H)
    return max(0, min(fx + fw, l + w / V) - max(fx, l)) * max(0, min(fy + fh, t + h / H) - max(fy, t)) / (fw * fh)

def solve(items, M):
    total = M['total'](sum(i['k'] == 'p' for i in items)); n = len(items); asum = sum(i['area'] for i in items if i['k'] == 'p')
    def fits(it, w, h):
        if it['k'] == 'p': return seen(it, w * .97, h) >= SEE and seen(it, w, h) >= SEE   # .97：間距較大的主題
        for W in M['px']:
            f = M['font'](W); per = int((w * W - 10) // f)
            if per < 7: return False
            if math.ceil(it['n'] * 1.12 / per) * 1.5 * f + (34 if it['ask'] else 0) > h * W: return False
        return True
    def row(seg):
        if len(seg) > M['per_row']: return None
        if all(i['k'] == 't' for i in seg):
            if len(seg) > 1 or M['per_row'] > 2: return None
            W = min(M['px']); f = M['font'](W); lines = math.ceil(seg[0]['n'] * 1.05 / ((W - 10) // f))
            return (.15, ((lines * 1.5 * f + (34 if seg[0]['ask'] else 0) + 12) / W, [1.0]))
        best = None
        for h in np.arange(M['h'][0], M['h'][1] + .001, .01):
            ws = []
            for i in seg:
                a = total * i['area'] / asum if i['k'] == 'p' else .034 * i['n'] / 18 if M['per_row'] > 2 else .16
                ws.append(math.exp(((math.log(a) - math.log(h)) + 1.3 * (math.log(i['r']) + math.log(h))) / 2.3))
            t = sum(ws); ws = [x / t for x in ws]
            if min(ws) < M['min_w'] or not all(fits(i, x, h) for i, x in zip(seg, ws)): continue
            if any(i.get('hero') and x < M['hero'] for i, x in zip(seg, ws)): continue
            c = 0
            for i, x in zip(seg, ws):
                if i['k'] == 't': c += .25 * math.log(x / .2) ** 2 if M['per_row'] > 2 else 0; continue
                a = total * i['area'] / asum; c += math.log(x * h / a) ** 2 + 1.3 * math.log(x / h / i['r']) ** 2
            if best is None or c < best[0]: best = (c, (float(h), ws))
        return best
    dp = [(0, [])] + [None] * n
    for j in range(1, n + 1):
        for i in range(j):
            if dp[i] is None: continue
            r = row(items[i:j])
            if r and (dp[j] is None or dp[i][0] + r[0] < dp[j][0]): dp[j] = (dp[i][0] + r[0], dp[i][1] + [(i, j, *r[1])])
    if dp[n] is None: die('No layout fits. Shorten the texts or use fewer panels')
    return [dict(h=round(h, 4), items=[[items[k]['k'], items[k]['i'], round(w, 4)] for k, w in zip(range(i, j), ws)]) for i, j, h, ws in dp[n][1]]

def pick(P, texts, n):
    """減格次序：先走份量最輕、與鄰格時間最近的；第一格和主角格必留。"""
    keep = list(range(len(P))); asked = {t['to'] - 1 for t in texts if 'to' in t}
    while len(keep) > n:
        def value(k):
            i = keep[k]; near = min(abs(P[i]['t'] - P[keep[j]]['t']) for j in (k - 1, k + 1) if 0 <= j < len(keep))
            return (i == 0) * 100 + (P[i]['weight'] == 3) * 100 + P[i]['weight'] * 10 + (i in asked) * 5 + near / 1000
        keep.pop(min(range(len(keep)), key=value))
    return keep

def layout(s, A, n):
    P, T, keep = s['panels'], s['texts'], pick(s['panels'], s['texts'], n); seq = []; last = -1
    txt = lambda lo, hi: [dict(k='t', i=j, n=len(t.get('say') or t['ask']), ask='ask' in t, r=1.35, area=0) for j, t in enumerate(T) if lo < t['before'] - 1 <= hi]
    for i in keep:
        f = P[i]['focus']; seq += txt(last, i); last = i
        seq.append(dict(k='p', i=i, r=min(1.9, max(.6, f[2] * A['w'] / (f[3] * A['h']))), area=AREA[P[i]['weight']], hero=P[i]['weight'] == 3, focus=f, safe=A['safe'], A=A['w'] / A['h']))
    seq += txt(last, 99)
    return {m: solve(seq, M) for m, M in MODES.items()}

# ───────── 2 build：壓縮與組裝 ─────────
def mine(f): return '<title>GoodPart preview</title>' in f.read_text('utf-8', 'replace')
def ours(out, med):                          # 之後會清空 med、改寫 index.html：先確定兩者都是 GoodPart 自己做的
    half = lambda f: all(re.fullmatch(r'\d+\.png', x.name) for x in f.iterdir()) if f.name == 'tmp' and f.is_dir() else re.fullmatch(r'(p?\d+|full|fold|(door|map|strip)\d*)\.(webp|mp4)', f.name)      # tmp：1.4.0 中途停下時留下的
    if med.exists() and not (med / 'film.json').is_file() and not all(map(half, med.iterdir())): die(f'{med} holds other files. Choose another --slug or another folder')
    if (i := out / 'index.html').is_file() and not mine(i): die(f'{i} is a page of your own. Choose another folder for the films, such as goodpart')
def build(a):
    w, out = Path(a.work), Path(a.out); ours(out, out / a.slug); A, s = analysis(w), load(w / 'story.json'); validate(s, A)
    for i, p in enumerate(s['panels'], 1):
        x = [c for c in A['cuts'] if p['peek'][0] + .2 < c < p['peek'][1] - .2]
        if x: print(f'  note: the preview of panel {i} runs across a cut at {x[0]}')
    if not s.get('credit'): print('  note: no credit. If the film is not the person\'s own, add one'+(f'. The file says: {A["tags"]}' if A.get('tags') else ''))
    med = out / a.slug
    if med.exists(): shutil.rmtree(med)
    med.mkdir(parents=True); src, tall = A['source'], A['h'] > A['w']
    scale = lambda short: f"scale={short}:-2:flags=area" if tall else f"scale=-2:{short}:flags=area"
    long = A['duration'] > LONG; W = words(w, s, A); M = space(s, A, med, scale)   # 先查規格，不合便即時停，不用等壓縮
    if long and not M: die('Films over 5 minutes need map.chapters, so readers can find the part they want')
    kbps = FILM_KBPS if not long else 440
    if a.max_mb: kbps = min(kbps, int(a.max_mb * 8192 / A['duration'] * .94))
    x264 = lambda crf, cap, cores=1: ['-c:v', 'libx264', '-profile:v', 'main', '-preset', 'veryfast', '-crf', crf, '-maxrate', f'{cap}k', '-bufsize', f'{cap}k', '-threads', cores, '-fflags', '+bitexact', '-flags', '+bitexact', '-pix_fmt', 'yuv420p', '-movflags', '+faststart']
    soft = ',gblur=sigma=0.6'
    jobs = []
    for i, p in enumerate(s['panels'], 1):
        t0, t1 = p['peek']
        jobs += [partial(run, 'ffmpeg', '-v', 'error', '-y', '-ss', t0, '-t', round(t1 - t0, 3), '-i', src, '-an', '-vf', scale(432) + soft, *x264(25, 480), '-g', 15, med / f'p{i}.mp4'),
                 partial(run, 'ffmpeg', '-v', 'error', '-y', '-ss', round(t1 - .1, 3), '-i', src, '-frames:v', 1, '-vf', scale(540) + soft, '-c:v', 'libwebp', '-quality', 70, med / f'{i}.webp')]
    # 菲林帶：每頁 60 格，播放器用它做可左右滾動的進度條；長片每 5 秒一格，分頁載入。摺頁：同一批時刻的較大版本，10 欄一張圖
    step = max(1.0, A['duration'] / 60) if not long else 5.0; n = max(1, int(A['duration'] / step)); sw = round(112 * A['w'] / A['h'] / 2) * 2; strip = dict(n=n, step=round(step, 5), w=sw, h=112); webp = lambda q: ('-frames:v', 1, '-c:v', 'libwebp', '-quality', q)
    film = [*x264(25 if not a.max_mb else 27, kbps - (80 if not long else 56), 4), '-g', 30 if not long else 60, '-c:a', 'aac', '-ac', 2 if not long else 1, '-b:a', '80k' if not long else '56k', med / 'full.mp4']
    if long:
        strip.update(per=60, pages=[]); jobs.insert(0, partial(run, 'ffmpeg', '-v', 'error', '-y', '-i', src, '-vf', scale(540) + soft, *film))
        for k in range(-(-n // 60)):
            c = min(60, n - k * 60); jobs.append(partial(run, 'ffmpeg', '-v', 'error', '-y', '-ss', k * 60 * step, '-t', c * step, '-i', src, '-an', '-vf', f'fps=1/{step:.5f}:start_time=0,scale={sw}:112:flags=area,tile={c}x1', *webp(60), med / f'strip{k + 1}.webp')); strip['pages'].append(dict(src=f'strip{k + 1}.webp', n=c))
    else:
        strip = dict(src='strip.webp', **strip); jobs.insert(0, partial(run, 'ffmpeg', '-v', 'error', '-y', '-i', src, '-filter_complex', f"[0:v]split=3[a][b][c];[a]{scale(540)}{soft}[v];[b]fps=1/{step:.5f},scale={sw}:112:flags=area,tile={n}x1[s];[c]fps=1/{step:.5f},{scale(200)},tile=10x{-(-n // 10)}[f]", '-map', '[v]', '-map', '0:a:0?', *film, '-map', '[s]', *webp(60), med / 'strip.webp', '-map', '[f]', *webp(55), med / 'fold.webp'))
    many(jobs)
    save(med / 'film.json', dict(title=s['title'], **({'lang': s['lang']} if s.get('lang') else {}), **({'credit': s['credit']} if s.get('credit') else {}), **({'map': M} if M else {}), **({} if long else {'fold': 'fold.webp'}), cuts=[c for i, c in enumerate(A['cuts']) if i == len(A['cuts']) - 1 or A['cuts'][i + 1] - c > .5], strip=strip, video=dict(src='full.mp4', bytes=(med / 'full.mp4').stat().st_size, duration=A['duration'], w=A['w'], h=A['h']), safe=A['safe'],
        panels=[dict(t=p['t'], still=f'{i}.webp', peek=f'p{i}.mp4', **{'from': p['peek'][0]}, focus=p['focus'], note=p['note'], why=p['why']) for i, p in enumerate(s['panels'], 1)],
        texts=lines(s), link=s.get('link'),
        layouts={str(n): layout(s, A, n) for n in range(MIN_PANELS, len(s['panels']) + 1)}, **({'words': W} if W else {})), True)
    player(out)
    films = page(out, 'preview.html', out / 'index.html'); print('✓ Built', out / a.slug, '|', ', '.join(f['title'] for f in films))

# —— 影片空間：AI 標明每個時刻講甚麼、與甚麼有關；程式查證沒有重複的畫面，再拼成一張圖 ——
def page(out, kind, to=None):
    films = [dict(slug=f.parent.name, title=q['title'], n=len(q['panels']), lang=q.get('lang', ''), langs=list(q.get('words', {})), mb=round(sum(x.stat().st_size for x in f.parent.iterdir()) / 1e6, 1), top=round(q['video']['bytes'] / 1e6, 1), link=q.get('link')) for f in sorted(out.glob('*/film.json'), key=lambda f: -f.stat().st_mtime) for q in [load(f)]]
    html = (ROOT / 'assets' / kind).read_text('utf-8').replace('/*FILMS*/[]', json.dumps(films, ensure_ascii=False).replace('<', '\\u003c'))
    if to: to.write_text(html, 'utf-8'); return films
    return html
def crop_of(m, A):                           # 每格的形狀取自重點範圍，所以同一主題內有直有橫、有全景有特寫
    return min(2.1, max(.62, m['focus'][2] * A['w'] / (m['focus'][3] * A['h'])))
def doors(m, A, med):                        # 每個主題一道門：由原片取一幅直身大圖，取景跟隨那一格的重點範圍
    M, out, jobs = {x['id']: x for x in m['moments']}, [], []; ids = list(M); px, py, pw, ph = A['safe']; e = .012; px, pw = (px + e, pw - 2 * e) if pw < 1 else (px, pw); py, ph = (py + e, ph - 2 * e) if ph < 1 else (py, ph)   # 黑邊再收入少許，門邊才不會見到一條黑線
    for j, g in enumerate(m.get('chapters') or m.get('topics') or [dict(items=ids)]):
        d = g.get('door') or m.get('door') or {}; x = M[d.get('id') or next((i for i in g['items'] if M[i].get('big')), g['items'][0])]; fx, fy, fw, fh = d.get('focus', x['focus']); at = d.get('at', x['at'])
        k = A['h'] / A['w']; lx, ly, lw, lh = d.get('within', [px, py, pw, ph]); h = min(lh, max(fh, fw / (DOOR * k), .5)); w = min(lw, h * DOOR * k); X = min(max(fx + fw / 2 - w / 2, lx), lx + lw - w); Y = min(max(fy + fh / 2 - h / 2, ly), ly + lh - h)
        jobs.append(partial(run, 'ffmpeg', '-v', 'error', '-y', '-ss', at, '-i', A['source'], '-frames:v', 1, '-vf', f"crop=iw*{w:.5f}:ih*{h:.5f}:iw*{X:.5f}:ih*{Y:.5f},scale='min(900,iw)':-2", '-quality', 74, med / f'door{j + 1}.webp')); out.append(dict(src=f'door{j + 1}.webp', i=ids.index(x['id']), box=[round(n, 4) for n in (X, Y, w, h)]))
    many(jobs); return out
def groups(m): return m.get('chapters') or m.get('topics') or []
def wording(m):
    bad = [f"{x['id']}: say is {size(x['say'])} units, the limit is 22: {x['say']}" for x in m['moments'] if size(x['say']) > 22] + [f"\"{g['name']}\": name is {size(g['name'])} units, the limit is 8" for g in groups(m) if size(g['name']) > 8]
    for name, g in [(g['name'], g) for g in groups(m)] or [('map', m)]:
        if not 10 <= size(g.get('gist')) <= 48: bad.append(f"\"{name}\": gist must be 10 to 48 units, now {size(g.get('gist'))}")
    return bad

# —— 其他語言：story.<語言>.json 只寫文字，次序與 story.json 相同；畫面、時間和影片共用 ——
def lines(s): return [{**{k: t[k] for k in ('say', 'ask') if k in t}, 'to': t.get('to') or min(t['before'], len(s['panels']))} for t in s['texts']]
def words(w, s, A):
    out = {}
    for f in sorted(w.glob('story.*.json')):
        L, T = f.name[6:-5], load(f); x = json.loads(json.dumps(s)); m = x.get('map') or {}; want = dict(panels=len(x['panels']), texts=len(x['texts']), moments=len(m.get('moments', [])), groups=len(groups(m)))
        got = {k: len(T.get(k, [])) for k in want}
        if got != want: die(f'{f.name} does not match story.json. Needed {want}, found {got}')
        x['title'] = T['title']
        for p, (note, why) in zip(x['panels'], T['panels']): p.update(note=note, why=why)
        for t, v in zip(x['texts'], T['texts']): t['ask' if 'ask' in t else 'say'] = v
        for k, v in zip(m.get('moments', []), T['moments']): k['say'] = v
        for g, (name, gist) in zip(groups(m), T['groups']): g.update(name=name, gist=gist)
        validate(x, A); bad = wording(m) if m else []
        if bad: die(f'{f.name}:\n  ' + '\n  '.join(bad))
        out[L] = dict(T, layouts={str(n): layout(x, A, n) for n in range(MIN_PANELS, len(x['panels']) + 1)})
    return out
def rewords(a):                              # 只改字或加語言，不用原片，也不用重新壓縮
    w, f = Path(a.work), Path(a.out) / a.slug / 'film.json'; A, s, q = analysis(w, False), load(w / 'story.json'), load(f); validate(s, A); m, M = s.get('map') or {}, q.get('map') or {}
    if [p['t'] for p in s['panels']] != [p['t'] for p in q['panels']] or [x['t'] for x in m.get('moments', [])] != [x['t'] for x in M.get('moments', [])] or len(groups(m)) != len(groups(M)): die('story.json now has other scenes, not only other words. Run build instead')
    bad = wording(m) if m else []
    if bad: die('story.json:\n  ' + '\n  '.join(bad))
    q['title'] = s['title']; q['layouts'] = {str(n): layout(s, A, n) for n in range(MIN_PANELS, len(s['panels']) + 1)}
    for k in ('lang', 'credit'):
        if s.get(k): q[k] = s[k]
    for p, x in zip(q['panels'], s['panels']): p.update(note=x['note'], why=x['why'])
    q['texts'] = lines(s)
    for p, x in zip(M.get('moments', []), m.get('moments', [])): p['say'] = x['say']
    for p, x in zip(groups(M), groups(m)): p.update(name=x['name'], gist=x['gist'])
    if 'gist' in M and m.get('gist'): M['gist'] = m['gist']
    q.pop('words', None); W = words(w, s, A)
    if W: q['words'] = W
    save(f, q, True); player(a.out); print('✓ Words updated. Languages:', ', '.join([s.get('lang', '?'), *W]))

def space(s, A, med, scale):
    m = s.get('map')
    if not m: return None
    M, ids, bad = m['moments'], [x['id'] for x in m['moments']], []
    if len(set(ids)) != len(ids): bad.append('two moments share an id')
    if len({x['say'] for x in M}) != len(M): bad.append('two moments have the same say')
    for i in range(len(s['panels'])):
        if not any(x.get('panel') == i + 1 for x in M): bad.append(f'panel {i + 1} has no moment')
    bad += wording(m)
    for x in M:
        if not (0 <= x['t'] <= x['at'] + .01 <= A['duration']): bad.append(f"{x['id']}: t must not be after at, and both must be inside the film")
    for i, x in enumerate(M):
        for y in M[:i]:
            if int(x['t']) == int(y['t']): bad.append(f"{y['id']} and {x['id']} both play from second {int(x['t'])}. Move one")
    if m.get('topics'):
        got = [i for g in m['topics'] for i in g['items']]
        if sorted(got) != sorted(ids): bad.append(f'topics: missing or repeated moments: {set(ids) ^ set(got)}')
        for g in m['topics']:
            if not 2 <= len(g['items']) <= 5: bad.append(f"\"{g['name']}\": 2 to 5 moments needed")
    C = m.get('chapters')
    for name, g in [(g['name'], g) for g in C or m.get('topics') or []] or [('map', m)]:
        if g.get('door') and g['door'].get('id') not in g.get('items', ids): bad.append(f"\"{name}\": door.id must be one of its own moments")
    if A['duration'] > LONG:
        if not C: bad.append('films over 5 minutes need map.chapters')
        if len(M) > MAX_MOMENTS: bad.append(f'at most {MAX_MOMENTS} moments, now {len(M)}')
    elif C: bad.append('films up to 5 minutes use topics, not chapters')
    if C:
        when = {x['id']: x['t'] for x in M}; got = [i for g in C for i in g['items']]
        if not 3 <= len(C) <= 8: bad.append(f'3 to 8 chapters needed, now {len(C)}')
        if sorted(got) != sorted(ids): bad.append(f'chapters: missing or repeated moments: {set(ids) ^ set(got)}')
        elif [when[i] for i in got] != sorted(when.values()): bad.append('chapters and their moments must be in time order')
        for g in C:
            star = sum(bool(x.get('big') or x.get('panel')) for x in M if x['id'] in g['items'])
            if not 3 <= len(g['items']) <= 12: bad.append(f"\"{g['name']}\": 3 to 12 moments needed")
            if not 1 <= star <= 5: bad.append(f"\"{g['name']}\": 1 to 5 highlights needed (big, or on the wall), now {star}")
    from PIL import Image
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as tmp:        # 不放在 med：中途停下時，成品資料夾不可留下雜物
        tmp = Path(tmp); many([partial(run, 'ffmpeg', '-v', 'error', '-y', '-ss', x['at'], '-i', A['source'], '-frames:v', 1, '-vf', scale(400), tmp / f'{k}.png') for k, x in enumerate(M)]); pics = [Image.open(tmp / f'{k}.png').convert('RGB') for k in range(len(M))]
    w, h = pics[0].size; cols = max(1, min(len(M), 3600 // w)); page = {i: j for j, g in enumerate(C or []) for i in g['items']}; sheet = Image.new('RGB', (cols * w, -(-len(M) // cols) * h))
    thumb = []
    for k, (x, im) in enumerate(zip(M, pics)):
        sheet.paste(im, (k % cols * w, k // cols * h)); fx, fy, fw, fh = x['focus']; thumb.append(im.crop((int(fx * w), int(fy * h), int((fx + fw) * w), int((fy + fh) * h))).resize((16, 16)).tobytes())
    for i in range(len(M)):
        for j in range(i):
            d = sum(abs(p - q) for p, q in zip(thumb[i], thumb[j])) / 768
            if d < SAME: bad.append(f"{M[j]['id']} and {M[i]['id']} look too alike (difference {d:.0f}, {SAME} needed). Pick another moment, another focus, or merge them")
    if bad: die('map:\n  ' + '\n  '.join(bad))
    at = ids.index; pages, small, spot = [], None, {}
    if C:                                    # 每章一頁清晰圖，另有一張全片小圖，走近才取清晰的一頁
        for j, g in enumerate(C):
            n = len(g['items']); pc = max(1, min(n, 3600 // w)); im = Image.new('RGB', (pc * w, -(-n // pc) * h))
            for k, i in enumerate(g['items']): im.paste(pics[at(i)], (k % pc * w, k // pc * h)); spot[i] = dict(p=j, k=k)
            im.save(med / f'map{j + 1}.webp', quality=68, method=6); pages.append(dict(src=f'map{j + 1}.webp', cols=pc))
        sw, sh = round(w / 4), round(h / 4); sc = max(1, min(len(M), 3600 // sw)); im = Image.new('RGB', (sc * sw, -(-len(M) // sc) * sh))
        for k, p in enumerate(pics): im.paste(p.resize((sw, sh), Image.LANCZOS), (k % sc * sw, k // sc * sh))
        im.save(med / 'map0.webp', quality=60, method=6); small = dict(src='map0.webp', w=sw, h=sh, cols=sc)
    else: sheet.save(med / 'map.webp', quality=68, method=6)
    return dict(**(dict(pages=pages, small=small, chapters=[dict(name=g['name'], gist=g['gist'], items=[at(i) for i in g['items']]) for g in C]) if C else dict(src='map.webp', cols=cols)), w=w, h=h, moments=[dict(**spot.get(x['id'], {}), t=x['t'], say=x['say'], focus=x['focus'], ar=round(crop_of(x, A), 3), **({'panel': x['panel'] - 1} if x.get('panel') else {}), **({'big': 1} if x.get('big') else {})) for x in M],
        **({'topics': [dict(name=g['name'], gist=g['gist'], items=[at(i) for i in g['items']]) for g in m['topics']]} if m.get('topics') else {}), **({'gist': m['gist']} if m.get('gist') and not C and not m.get('topics') else {}), doors=doors(m, A, med))

def embed(a):
    """把元件貼進網頁或 Markdown：AI 只須在想放的位置寫 <!--good-part-->。已經貼過的，便只更新影片檔。--public 是部落格系統存放靜態檔案的資料夾。"""
    page, out = Path(a.page), Path(a.out); h = page.read_text('utf-8'); mark = '<!--good-part-->'; q = load(out / a.slug / 'film.json')
    root = f'{a.base.rstrip("/")}/goodpart' if a.public else 'goodpart'; folder = (Path(a.public) if a.public else page.parent) / 'goodpart'; link = f'<a href="{root}/{a.slug}/full.mp4">{q["title"].replace("<", "&lt;")}</a></good-part>'
    old = re.compile(rf'(<good-part src="{re.escape(root)}/{re.escape(a.slug)}/film\.json"[^>]*>).*?</good-part>', re.S); again = mark not in h and old.search(h)
    if not again and h.count(mark) != 1: die(f'The page must contain {mark} exactly once, where the film belongs. Found {h.count(mark)}')
    if a.public and not Path(a.public).is_dir(): die(f'There is no folder {a.public}')
    folder.mkdir(exist_ok=True); same = folder.resolve() == out.resolve()
    player(folder)
    if not same: shutil.rmtree(folder / a.slug, ignore_errors=True); shutil.copytree(out / a.slug, folder / a.slug)
    def dress(head):                         # 只改有說明的設定，網頁上原有的其他設定不動
        style = (re.search(r'\sstyle="([^"]*)"', head) or ['', ''])[1]; keep = [x.strip() for x in style.split(';') if x.strip() and not re.match(r'\s*max-width\s*:', x)]
        for k, v in (('panels', a.panels), ('theme', a.theme), ('style', a.width and ';'.join([*keep, f'max-width:{a.width}px']))):
            if v: head = re.sub(rf'\s{k}="[^"]*"', '', head)[:-1] + f' {k}="{v}">'
        return head
    head = dress(f'<good-part src="{root}/{a.slug}/film.json">')
    if again: h = old.sub(lambda m: dress(m[1]) + link, h)
    else:
        tag = head + link
        if 'good-part.js' not in h and 'good-part.min.js' not in h: tag = f'<script type="module" src="{root}/good-part.js"></script>\n' + tag
        h = h.replace(mark, tag)
    hugo = next((f for f in (Path(a.public).resolve().parent.glob('*.toml') if a.public else ()) if f.stem in ('hugo', 'config')), None)   # Hugo 預設會刪走 Markdown 內的 HTML
    if hugo and not re.search(r'unsafe\s*=\s*true', hugo.read_text('utf-8')): print(f'  note: Hugo removes HTML from Markdown unless {hugo} has [markup.goldmark.renderer] with unsafe = true')
    page.write_text(h, 'utf-8'); mb = sum(x.stat().st_size for x in (folder / a.slug).iterdir()) / 1e6
    print(f'✓ {"Updated in" if again else "Added to"} {page}\n  ' + (f'The film is in {folder} ({mb:.1f} MB). Build and publish the site as usual.' if a.public else f'Upload the page and the folder {folder} beside it ({mb:.1f} MB). There is no code to paste.'))

# ───────── 3 check ─────────
as_motion = lambda slug, m: "localStorage.setItem('gp-demo-4',%s)" % json.dumps(json.dumps(dict(film=slug, motion=m)))

MOVE = """()=>{const f=document.querySelector('good-part'),RA=requestAnimationFrame,out={};let tt=1;window.requestAnimationFrame=()=>0;
  const run=(n,go,mid)=>{go();cancelAnimationFrame(f.raf);f.last=tt;const V=[],P=[];for(let i=0;i<90;i++){if(mid&&i===mid[0])mid[1]();tt+=1000/60;f.tick(tt);V.push(f.pv);P.push(f.p);if(f.mode!=='open')break}out[n]={end:f.mode==='open'?f.p:0,jump:Math.max(...V.slice(1).map((v,i)=>Math.abs(v-V[i]))),ms:Math.round(P.findIndex((x,i)=>P.slice(i).every(y=>Math.abs(y-P.at(-1))<.01))*16.7)}};
  run('文章到瀏覽',()=>f.explore());run('瀏覽到播放',()=>f.map.play(f.map.focus));f.fresh=true;run('播放到瀏覽',()=>f.close());run('瀏覽到文章',()=>f.close());run('文章到播放',()=>f.open(f.shown[1]));run('播放到文章',()=>f.close());
  run('進入途中返回',()=>f.open(f.shown[1]),[6,()=>f.close()]);window.requestAnimationFrame=RA;return out}"""

def check_long(b, url, q, ok, shots, errs, still):    # 長片：逐章載入、每章去得到、尺上展開、只播重點
    Q = "document.querySelector('good-part')"; S = f'{Q}.space'; m = q['map']; c = b.new_context(viewport=dict(width=390, height=760), has_touch=True); c.add_init_script(as_motion(url.split('#')[1], SPACE)); g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); got = []; g.on('request', lambda r: got.append(r.url.split('/')[-1]))
    g.goto(url); g.wait_for_selector('good-part .cell', state='attached', timeout=60000); g.evaluate("document.querySelector('good-part').scrollIntoView()"); g.wait_for_function(f'{Q}?.v?.readyState>=1&&{Q}.mapImg?.complete', timeout=60000); g.wait_for_timeout(1500)
    ok('長片：未進入前，不下載門和清晰的縮圖頁', not any(re.match(r'(map[1-9]|door)', x) for x in got), got)
    g.get_by_role('button', name='瀏覽全片').first.click(); g.wait_for_function(still, timeout=9000); bad = []
    for i, ch in enumerate(m['chapters']):
        g.evaluate(f"{S}.look({ch['items'][-1]})"); g.wait_for_function(still, timeout=9000); g.wait_for_timeout(400); live = g.evaluate(f"[...{S}.scene.store.keys()].filter(k=>/map[1-9]/.test(k)).length")
        if g.evaluate(f'{S}.stop()') != i or live > 3 or not g.evaluate(f"!!{S}.scene.store.get({Q}.href({json.dumps(m['pages'][i]['src'])}))?.t"): bad.append((ch['name'], live))
    ok('長片：每一章都去得到，清晰圖同時最多 3 頁', not bad, bad); g.screenshot(path=shots / 'long-last.png')
    r = g.locator('good-part .dock .ruler').bounding_box(); Y = r['y'] + 30; g.evaluate(f'{S}.look({S}.order[0])'); g.wait_for_function(still, timeout=9000); g.wait_for_timeout(300); g.mouse.move(r['x'] + 20, Y); g.mouse.down(); g.mouse.move(r['x'] + r['width'] - 8, Y, steps=8); g.wait_for_timeout(1300); wide = g.evaluate(f'{S}.rule.wideAt'); g.mouse.move(r['x'] + g.evaluate(f'{S}.rule.X.at(-3)'), Y, steps=6); g.wait_for_timeout(1200); at = g.evaluate(f'[{S}.order.indexOf({S}.focus),{S}.stop()]'); g.mouse.up()
    ok('長片：在尺上停一停，那一章便就地展開，可以再揀細', wide == len(m['chapters']) - 1 and at[1] == wide and at[0] == len(m['moments']) - 3, [wide, at]); g.wait_for_function(still, timeout=9000)
    g.evaluate(f'{S}.turn(0)'); g.wait_for_function(still, timeout=9000); g.locator('good-part .now').click(); g.wait_for_function(f'{Q}.p===1&&!{Q}.v.paused', timeout=9000); g.wait_for_timeout(500); cut = g.evaluate(f'{Q}.short()')
    j = next((k for k in range(1, len(cut)) if cut[k][0] - cut[k - 1][1] > 1), None); g.evaluate(f'{Q}.v.currentTime={cut[j - 1][1] - .8}' if j else '0'); g.wait_for_timeout(3000); t = g.evaluate(f'{Q}.v.currentTime')
    ok('長片：「看重點」由一段跳到下一段', not j or cut[j][0] <= t < cut[j][1], [cut[:4], j, t]); g.evaluate(f'{Q}.reel.focus()'); g.locator('good-part .film .ruler').click(position=dict(x=30, y=30)); g.wait_for_timeout(700); ok('長片：自己拖動後，便照常連續播放', not g.evaluate(f'!!{Q}.brief')); c.close()

def check_again(b, url, q, ok, errs):          # 反覆進出：每種進入和離開方法配搭，每次都要進得去、出得來；再查滑鼠
    Q = "document.querySelector('good-part')"; bad = []
    for touch in (True, False):
        c = b.new_context(viewport=dict(width=390 if touch else 1200, height=760), has_touch=touch, is_mobile=touch); c.add_init_script(as_motion(url.split('#')[1], SPACE) + ";localStorage.setItem('gp-pinch',9)"); g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.goto(url); g.wait_for_selector('good-part .cell', state='attached', timeout=60000); g.evaluate("document.querySelector('good-part').scrollIntoView()"); g.wait_for_function(f'{Q}?.v?.readyState>=1&&!{Q}.arriving', timeout=60000); g.wait_for_timeout(300); cd = c.new_cdp_session(g)
        T = lambda t, pts: cd.send('Input.dispatchTouchEvent', dict(type=t, touchPoints=[dict(x=x, y=y, id=i) for i, (x, y) in enumerate(pts)]))
        def cell(k): return g.evaluate(f"(()=>{{const c={Q}.cells.filter(n=>!n.hidden).map(n=>n.getBoundingClientRect()).filter(r=>r.top>-5&&r.top+r.height/2<innerHeight-60),r=c[{k}%c.length];return [r.x+r.width/2,r.y+r.height/2]}})()")
        def tap(k): (g.touchscreen.tap if touch else g.mouse.click)(*cell(k))
        def hold(k):
            x, y = cell(k)
            if touch: T('touchStart', [(x, y)]); g.wait_for_timeout(2700); T('touchEnd', [])
            else: g.mouse.move(x, y); g.mouse.down(); g.wait_for_timeout(2700); g.mouse.up()
        def esc(): g.keyboard.press('Escape')
        def key(): g.locator('good-part .ctrl button').last.click(timeout=3000)
        def push():
            if touch:
                T('touchStart', [(195, 200)])
                for j in range(1, 13): T('touchMove', [(195, 200 + 26 * j)]); g.wait_for_timeout(14)
                T('touchEnd', [])
            else: g.mouse.move(600, 200); g.mouse.down(); g.mouse.move(610, 560, steps=12); g.mouse.up()
        def wheel(): g.mouse.move(600, 250); g.mouse.wheel(0, 100)
        for n, (i, o) in enumerate([(hold, esc), (tap, key), (tap, push), (hold, push), (tap, esc), (tap, esc if touch else wheel), (tap, key)]):
            i(n + 1); g.wait_for_timeout(1300)
            if g.evaluate(f'{Q}.layer') != 'play': bad.append(('手機' if touch else '滑鼠', n, i.__name__, '進不去'))
            else: o()
            for _ in range(4):
                g.wait_for_timeout(900)
                if g.evaluate(f'{Q}.mode') != 'open': break
                esc()
            if g.evaluate(f'{Q}.mode') == 'open': bad.append(('手機' if touch else '滑鼠', n, o.__name__, '出不來')); break
        if not touch:
            x, y = cell(1); g.mouse.move(x - 20, y); g.mouse.move(x, y, steps=5); g.wait_for_timeout(700); ok('滑鼠移到一格，那格即時預覽，其他格停下', g.evaluate(f"{Q}.cells.filter(c=>c.matches('.hot.live')).length===1&&{Q}.peeks.filter(v=>!v.paused).length===1"))
            g.evaluate(f'{Q}.open({Q}.shown[1])'); g.wait_for_function(f'{Q}.p===1', timeout=9000); g.locator('good-part .ctrl button[aria-label="瀏覽全片"]').click(); g.wait_for_timeout(1500); ok('播放器可以去瀏覽全片', g.evaluate(f'{Q}.layer') == 'browse')
            r = g.evaluate(f"(()=>{{const s={Q}.space,o=s.spots.filter(o=>o.k!==s.at0).at(-1);return [o.k,Math.min(innerWidth-12,o.r[0]+o.r[2]/2),o.r[1]+o.r[3]/2,s.c]}})()"); g.mouse.move(r[1] - 15, r[2]); g.mouse.move(r[1], r[2], steps=5); g.wait_for_timeout(500); at = g.evaluate(f'[{Q}.space.over,{Q}.space.c]'); g.mouse.click(r[1], r[2]); g.wait_for_timeout(1500); came = g.evaluate(f'{Q}.space.at0')
            for _ in range(3):   # 走到的可能是一道門：點門先走進去，再點眼前那格才播放
                if g.evaluate(f'{Q}.layer') != 'browse': break
                w = g.evaluate(f'{Q}.space.win'); g.mouse.move(w[0] + w[2] / 2, w[1] + w[3] / 2, steps=4); g.mouse.click(w[0] + w[2] / 2, w[1] + w[3] / 2); g.wait_for_timeout(1500)
            ok('瀏覽時滑鼠移過去會亮起、頁面不動；點旁邊的便走到眼前，點眼前的便播放', at == [r[0], r[3]] and came == r[0] and g.evaluate(f'{Q}.layer') == 'play', [r, at, came, g.evaluate(f'{Q}.layer')])
            g.keyboard.press('Escape'); g.wait_for_timeout(150); g.evaluate(f"{Q}.setAttribute('panels','5')"); g.wait_for_timeout(900)
            while g.evaluate(f'{Q}.mode') == 'open': g.keyboard.press('Escape'); g.wait_for_timeout(1000)
            ok('縮回途中改設定，影片牆仍看得見', g.evaluate(f"!{Q}.wall.classList.contains('lent')&&getComputedStyle({Q}.cells[{Q}.shown[0]]).visibility==='visible'"))
        c.close()
    ok('反覆進出播放器，每次都進得去、出得來', not bad, bad)

# 逐站看一次：主角完整、重點看得見、字不壓畫面、不出界
REST = """(()=>{const f=%s,s=f.space,W=innerWidth,out=[];const box=n=>{const r=n.getBoundingClientRect();return [r.left,r.top,r.right,r.bottom]},hit=(a,b)=>Math.min(Math.min(a[2],b[2])-Math.max(a[0],b[0]),Math.min(a[3],b[3])-Math.max(a[1],b[1]));s.px=s.py=0;
        for(const o of s.st){s.c=s.to=o.k;s.v=0;s.cur=s.tX=s.X=o.c;s.stand(o.k,true);f.draw(.5);const r=s.win,R=[r[0],r[1],r[0]+r[2],r[1]+r[3]],h=box(o.h),e=[];if(o.h.hidden)e.push('沒有字');if(R[0]<-1||R[1]<-1||R[2]>W+1||R[3]>s.view+2)e.push('主格出界');if(h[0]<0||h[1]<-1||h[2]>W||h[3]>s.view)e.push('字出界 '+h.map(Math.round));
            if(o.door){if(h[0]<R[0]||h[2]>R[2]+1||h[1]<R[1]||h[3]>R[3])e.push('門上的字出門')}else{if(hit(h,R)>1)e.push('大字壓住畫面');const [x,y,w,q]=o.m.focus,vw=r[2]/r[4],vh=r[3]/(r[4]/s.A),see=Math.max(0,Math.min(x+w,r[5]+vw)-Math.max(x,r[5]))*Math.max(0,Math.min(y+q,r[6]+vh)-Math.max(y,r[6]))/(w*q);if(see<.72)e.push('重點只見 '+see.toFixed(2));
                const n=s.st[o.k+1];if(n&&!n.door&&!n.n.hidden){const b=box(n.n);if(hit(b,R)>2)e.push('旁邊的字壓住主格');if(b[0]<0||b[2]>W+1||b[3]>s.view+2)e.push('旁邊的字出界 '+b.map(Math.round))}else if(n&&!n.door&&!s.low)e.push('沒有下一格的說明')}
            if(e.length)out.push([o.k,o.door?o.name:o.m.say,...e])}s.jump(s.doors[0].i,true);f.draw(.5);return out})()""" % "document.querySelector('good-part')"

def check_space(b, url, q, ok, shots, errs):    # 影片空間：排得美、走得通、三層進退都對
    Q = "document.querySelector('good-part')"
    still = f'{Q}.p===.5&&{Q}.goal===.5&&{Q}.space.calm&&{Q}.space.dk===1'
    for W, Hh in ((360, 640), (390, 760), (844, 390), (820, 1100), (1200, 800)):
        c = b.new_context(viewport=dict(width=W, height=Hh), has_touch=W < 1000); c.add_init_script(as_motion(url.split('#')[1], SPACE)); g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.goto(url); g.wait_for_selector('good-part .cell', state='attached', timeout=60000); g.evaluate("document.querySelector('good-part').scrollIntoView()"); g.wait_for_function(f'{Q}?.v?.readyState>=2&&{Q}.mapImg?.complete', timeout=60000); nm = f'空間 {W}×{Hh}'
        hold = g.evaluate(f'{Q}.peeks.length+1'); ok(f'{nm}：每條片最多用 3 個播放器，一頁可放多條', hold <= 3 and g.evaluate(f"{Q}.shadowRoot.querySelectorAll('video').length") <= 3, f'{hold} 個')
        if g.evaluate(f"{Q}.motion==='reveal'"):
            try: g.wait_for_function(f"!{Q}.arriving&&!{Q}.wall.classList.contains('dark')&&!{Q}.wall.querySelector('.sweep')", timeout=6000); lit = True
            except Exception: lit = False
            ok(f'{nm}：入場的光會完結，畫面全部清晰', lit and g.evaluate(f"{Q}.cells.every(c=>c.hidden||+getComputedStyle(c.children[0]).opacity>.99||c.classList.contains('has'))"))
            mv = g.evaluate(MOVE); goal = {'文章到瀏覽': .5, '瀏覽到播放': 1, '播放到瀏覽': .5, '瀏覽到文章': 0, '文章到播放': 1, '播放到文章': 0, '進入途中返回': 0}
            ok(f'{nm}：每段轉換到達正確的一層，途中返回會回到文章', all(abs(mv[n]['end'] - e) < .01 for n, e in goal.items()), {n: round(x['end'], 2) for n, x in mv.items()})
            ok(f'{nm}：轉換速度沒有突變', all(x['jump'] < (1.6 if '途中' in n else .7) for n, x in mv.items()), {n: round(x['jump'], 2) for n, x in mv.items()}); ok(f'{nm}：每段轉換 0.65 秒內到位', all(x['ms'] < 650 for n, x in mv.items() if '途中' not in n), {n: x['ms'] for n, x in mv.items()})
        g.get_by_role('button', name='瀏覽全片').first.click(); g.wait_for_function(still, timeout=9000)
        g.wait_for_function(still, timeout=9000); S = f'{Q}.space'; g.wait_for_timeout(400); now = lambda: g.evaluate(f'[{S}.cur,{S}.at0,{S}.focus,{Q}.goal]'); T = q['map'].get('chapters') or q['map'].get('topics') or [None]
        ok(f'{nm}：一打開是第一道門，每個主題一道', now()[:2] == [0, 0] and g.evaluate(f'{S}.doors.length') == len(T), now()); x = g.evaluate(REST); ok(f'{nm}：逐站檢查，主角完整、重點看得見、字不壓畫面也不出界', not x, x[:6]); g.wait_for_function(still, timeout=9000)
        if W in (390, 1200):
            g.wait_for_timeout(400); g.screenshot(path=shots / f'space-{W}-door.png'); cd2 = c.new_cdp_session(g) if W < 1000 else None
            def drag(x0, y0, x1, y1, settle=still, hold=0, n=10):
                if cd2:
                    cd2.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=[dict(x=x0, y=y0, id=0)]))
                    for j in range(1, n + 1) if (x0, y0) != (x1, y1) else (): cd2.send('Input.dispatchTouchEvent', dict(type='touchMove', touchPoints=[dict(x=x0 + (x1 - x0) * j / n, y=y0 + (y1 - y0) * j / n, id=0)])); g.wait_for_timeout(16)
                    g.wait_for_timeout(hold); cd2.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
                else:
                    g.mouse.move(x0, y0); g.mouse.down()
                    for j in range(1, n + 1) if (x0, y0) != (x1, y1) else (): g.mouse.move(x0 + (x1 - x0) * j / n, y0 + (y1 - y0) * j / n); g.wait_for_timeout(16)
                    g.wait_for_timeout(hold); g.mouse.up()
                g.wait_for_timeout(80); g.wait_for_function(settle, timeout=9000); g.wait_for_timeout(60)
            X, Y = W * .5, Hh * .45
            if len(T) > 1:
                drag(X + 90, Y, X - 110, Y); one = now(); drag(X - 90, Y, X + 110, Y); back = now(); drag(X + 20, Y, X - 12, Y, hold=140); little = now(); ok(f'{nm}：左右推換主題，推得少會彈回', [one[0], back[0], little[0]] == [1, 0, 0] and one[3] == .5, [one, back, little])
            drag(X, Y + 80, X, Y - 90); a = now(); ok(f'{nm}：向上推走進去，不會誤開播放', a[:2] == [0, 1] and g.evaluate(f'{Q}.p===.5&&({Q}.v.paused||{Q}.v.muted)'), a)
            try: g.wait_for_function(f'{S}.vivid>.9&&!{Q}.v.paused&&{Q}.v.muted', timeout=9000); good = True
            except Exception: good = False
            ok(f'{nm}：停定後，眼前那格無聲地動', good); g.screenshot(path=shots / f'space-{W}-in.png'); drag(X, Hh * .8, X, Hh * .1, n=4); far = now(); ok(f'{nm}：大力一撥，最遠去到下一道門', far[1] <= (g.evaluate(f'{S}.doors[1]?.k??{S}.st.length-1')) and far[1] > 1, far)
            g.evaluate(f'{S}.go(0)'); g.wait_for_timeout(80); g.wait_for_function(still, timeout=9000); [(g.keyboard.press('ArrowDown'), g.wait_for_timeout(60), g.wait_for_function(still, timeout=9000)) for _ in range(2)]; k2 = now(); g.keyboard.press('ArrowUp'); g.wait_for_timeout(60); g.wait_for_function(still, timeout=9000); k1 = now(); g.keyboard.press('ArrowRight'); g.wait_for_timeout(60); g.wait_for_function(still, timeout=9000); ok(f'{nm}：鍵盤上下走、左右換主題', [k2[1], k1[1], now()[0]] == [2, 1, min(1, len(T) - 1)], [k2, k1, now()])
            box = lambda sel: g.evaluate(f'(()=>{{const r={S}.{sel}.getBoundingClientRect();return [r.left,r.top+r.height/2,r.width]}})()'); idx = lambda: g.evaluate(f'[{S}.order.indexOf({S}.focus),{S}.stop(),{Q}.goal]')
            g.evaluate(f'{S}.look({S}.order[0])'); g.wait_for_function(still, timeout=9000); X = g.evaluate(f'{S}.rule.X'); L, Y, _ = box('rule.root'); vis = g.evaluate(f'{S}.rule.X.filter((x,i)=>!{S}.rule.parts||{S}.rule.part(i)==={S}.rule.wideAt)'); gaps = min([b1 - a1 for a1, b1 in zip(vis, vis[1:])] or [99]); n = len(X); last = g.evaluate(f'{S}.rule.parts?.at(-1).from??null'); n = n if last is None else last + 2; far = min(4, len(vis) - 1)   # 長片：按在收窄了的一章，停在那章第一格
            drag(L + 2, Y + 8, L + X[far] + 1, Y + 8, hold=130); a4 = idx(); drag(L + X[-2], Y + 8, L + X[-2], Y + 8, hold=130); tap = idx(); ok(f'{nm}：時間尺拖到哪裡、按在哪裡，便停在哪一格', a4[0] == far and tap[0] == n - 2 and a4[2] == tap[2] == .5, f'{a4} {tap}，刻度最窄 {gaps:.0f}px')
            i = g.evaluate(f'{S}.focus'); r = g.evaluate(f'{S}.win'); (g.touchscreen.tap if W < 1000 else g.mouse.click)(r[0] + r[2] / 2, r[1] + r[3] / 2); g.wait_for_function(f'{Q}.p===1&&!{Q}.v.paused&&{Q}.target==null', timeout=9000); t = g.evaluate(f'{Q}.v.currentTime'); T0 = q['map']['moments'][i]['t']; ok(f'{nm}：點眼前那格，由那一刻連聲播放', T0 - .1 <= t < T0 + 14 and g.evaluate(f'!{Q}.v.muted&&{Q}.v.volume===1'), f'{T0} → {t:.1f} 秒'); drag2 = lambda x0, x1, y, settle: drag(x0, y, x1, y, settle, 130)
            r = g.evaluate(f'(()=>{{const r={Q}.rule.root.getBoundingClientRect();return [r.left,r.top+r.height/2,r.width]}})()'); X = g.evaluate(f'{Q}.rule.X'); g.evaluate(f"addEventListener('pointerup',()=>window.goal={Q}.rule.t({Q}.rule.hand),{{capture:true,once:true}})"); drag2(r[0] + r[2] * .8, r[0] + X[3], r[1], f'!{Q}.scrub&&!{Q}.v.seeking&&!{Q}.v.paused'); goal, at = g.evaluate(f'[window.goal,{Q}.v.currentTime]'); ok(f'{nm}：播放器的時間尺一拖便到，放手後繼續播', abs(at - goal) < 2.5, f'{goal:.1f} → {at:.1f} 秒'); i = g.evaluate(f'{Q}.space.at({Q}.v.currentTime)')
            g.wait_for_timeout(500); g.screenshot(path=shots / f'space-{W}-play.png'); g.keyboard.press('Escape'); g.wait_for_function(still, timeout=9000); ok(f'{nm}：縮回先回到瀏覽，停在正在看的一格', g.evaluate(f'({Q}.v.paused||{Q}.v.muted)&&!{Q}.space.gate&&[{i},{Q}.space.at({Q}.v.currentTime)].includes({Q}.space.focus)'))
            g.keyboard.press('Escape'); g.wait_for_function(f'{Q}.mode==="idle"', timeout=9000); ok(f'{nm}：再縮回便回到牆上，不留痕跡', g.evaluate(f"!{Q}.box.open&&!{Q}.wall.className.match(/lent|away/)"))
            for j in range(len(q['panels'])):
                e = g.evaluate(f"(()=>{{const f={Q},n=f.cells[{j}];n.scrollIntoView({{block:'center'}});const c=n.getBoundingClientRect();f.enter({j});cancelAnimationFrame(f.raf);const s=f.space,w=s.win,off=Math.max(Math.abs(w[0]-c.x),Math.abs(w[1]-c.y),Math.abs(w[2]-c.width),Math.abs(w[3]-c.height));let jump=0,last=s.win;for(let i=1;i<=50;i++){{const p=i/50;f.p=p;f.draw(p);const v=s.win;jump=Math.max(jump,Math.abs(v[0]+v[2]/2-last[0]-last[2]/2),Math.abs(v[1]+v[3]/2-last[1]-last[3]/2),Math.abs(v[2]-last[2]));last=v}}const e=f.eye,end=Math.max(Math.abs(last[0]-e.x1),Math.abs(last[1]-e.y1),Math.abs(last[2]-e.Pw));f.p=0;f.draw(0);f.box.close();f.mode='idle';f.wall.classList.remove('lent');s.scene.g.readPixels(0,0,1,1,6408,5121,new Uint8Array(4));return [off,jump/Math.max(innerWidth,innerHeight),end]}})()")
                if e[0] > 1.5 or e[1] > .1 or e[2] > 1.5: ok(f'{nm}：牆上第 {j + 1} 格連貫進入播放', False, e)
            ok(f'{nm}：每一格都由牆上原位出發，連貫到達播放器', True)
            tx = g.locator('good-part .text').last; tx.scroll_into_view_if_needed(); tx.click(); at = g.evaluate(f'{Q}.target??{Q}.v.currentTime'); g.wait_for_function(f'{Q}.p===1&&!{Q}.v.paused', timeout=9000); ok(f'{nm}：點文字格會播放它所說的一幕', abs(at - q['panels'][q['texts'][-1]['to'] - 1]['t']) < 3, at); g.keyboard.press('Escape'); g.wait_for_function(f'{Q}.mode==="idle"', timeout=9000); ok(f'{nm}：由牆直接播放的，縮回一次便回到牆上', g.evaluate(f'!{Q}.box.open&&!{Q}.v.muted'))
        if W == 390:
            cd = c.new_cdp_session(g); g.locator('good-part .cell').nth(2).scroll_into_view_if_needed(); bx = g.locator('good-part .cell').nth(2).bounding_box()
            def two(a, z, x, y):
                pts = lambda r: [dict(x=x - r, y=y, id=0), dict(x=x + r, y=y, id=1)]; cd.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=pts(a)))
                for j in range(1, 11): cd.send('Input.dispatchTouchEvent', dict(type='touchMove', touchPoints=pts(a + (z - a) * j / 10))); g.wait_for_timeout(16)
                g.wait_for_timeout(120); cd.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
            # 按住和上下推：按一會放手要回牆上；繼續按住會自己進入；推得少彈回播放，推得多便返回
            one = lambda kind, pts: cd.send('Input.dispatchTouchEvent', dict(type=kind, touchPoints=[dict(x=x, y=y, id=0) for x, y in pts])); at = (bx['x'] + bx['width'] / 2, bx['y'] + min(bx['height'] / 2, 60)); state = lambda: g.evaluate(f'[{Q}.mode,{Q}.goal,{Q}.v.paused,{Q}.v.muted]')
            one('touchStart', [at]); g.wait_for_timeout(900); held = state(); one('touchEnd', []); g.wait_for_function(f'{Q}.mode==="idle"', timeout=9000); g.wait_for_timeout(400); ok('按住牆上一格：原位無聲播放，放手便回牆上', held[2] is False and held[3] is True and g.evaluate(f'!{Q}.v.muted'), held)
            one('touchStart', [at]); g.wait_for_function(f'{Q}.p===1&&{Q}.goal===1', timeout=9000); one('touchEnd', []); g.wait_for_timeout(500); ok('繼續按住：自己放大進入播放，放手後有聲', state() == ['open', 1, False, False], state())
            def swipe(d):
                one('touchStart', [(195, 330)])
                for j in range(1, 11): one('touchMove', [(195, 330 + d * j / 10)]); g.wait_for_timeout(16)
                g.wait_for_timeout(120); one('touchEnd', []); g.wait_for_timeout(1300); return state()
            little, up = swipe(-50), swipe(-250); ok('播放時推少許會彈回，向上推會返回', little[:3] == ['open', 1, False] and up[0] == 'idle', f'{little} {up}')
            g.locator('good-part .cell').nth(2).click(); g.wait_for_function(f'{Q}.p===1&&!{Q}.v.paused', timeout=9000); down = swipe(250); ok('向下推同樣會返回', down[0] == 'idle', down); bx = g.locator('good-part .cell').nth(2).bounding_box()
            two(30, 80, bx['x'] + bx['width'] / 2, bx['y'] + bx['height'] / 2); g.wait_for_function(still, timeout=9000); ok('兩指拉開一半：停在瀏覽，沒有聲音', g.evaluate(f'{Q}.v.paused||{Q}.v.muted'))
            two(40, 140, 195, 250); g.wait_for_function(f'{Q}.p===1&&!{Q}.v.paused', timeout=9000); ok('瀏覽時再拉開：進入播放', True); g.wait_for_timeout(400)
            two(140, 60, 195, 300); g.wait_for_function(still, timeout=9000); ok('播放時捏合：回到瀏覽，沒有聲音', g.evaluate(f'{Q}.v.paused||{Q}.v.muted')); two(140, 40, 195, 250); g.wait_for_function(f'{Q}.mode==="idle"', timeout=9000); ok('瀏覽時再捏合：回到牆上', g.evaluate(f'!{Q}.box.open'))
            g.locator('good-part .row button').first.click(); g.wait_for_function(still, timeout=9000); little = swipe(40)[:2]; again = swipe(330); ok('在門口向下拉：少許會彈回，拉多便返回文章', little == ['open', .5] and again[0] == 'idle', f'{little} {again}')
        c.close()
    # 通用性：沒有主題、沒有重點句、沒有門的圖，也照樣好用；裝置不支援立體畫面時，牆和播放不受影響
    if q['map'].get('chapters'): return check_long(b, url, q, ok, shots, errs, still)
    def bare(tag, init='', edit=lambda m: None):
        c = b.new_context(viewport=dict(width=390, height=760), has_touch=True); c.add_init_script(as_motion(url.split('#')[1], SPACE) + ';' + init); g = c.new_page(); g.on('pageerror', lambda e: errs.append(tag + str(e))); plain = json.loads(json.dumps(q)); edit(plain['map']); g.route('**/film.json', lambda r: r.fulfill(json=plain))
        g.goto(url); g.wait_for_selector('good-part .cell', state='attached', timeout=60000); g.evaluate("document.querySelector('good-part').scrollIntoView()"); g.wait_for_function(f'{Q}?.v?.readyState>=2&&{Q}.mapImg?.complete', timeout=60000); g.wait_for_timeout(1500); return c, g
    c, g = bare('無主題 ', edit=lambda m: [m.pop(k, None) for k in ('topics', 'gist', 'doors')]); g.get_by_role('button', name='瀏覽全片').first.click(); g.wait_for_function(still, timeout=9000); g.wait_for_timeout(500); g.screenshot(path=shots / 'space-plain.png'); x = g.evaluate(REST)
    ok('沒有主題和門的圖時，只有一道門，照樣排得齊，底欄不高過 130', not x and g.evaluate(f"{Q}.space.doors.length===1&&{Q}.space.dock.offsetHeight<130"), [x[:4], g.evaluate(f'{Q}.space.dock.offsetHeight')]); c.close()
    c, g = bare('無立體畫面 ', "const G=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(t,...a){return t.startsWith('webgl')?null:G.call(this,t,...a)}"); hid = not g.get_by_role('button', name='瀏覽全片').first.is_visible(); g.locator('good-part .cell').nth(1).click(); g.wait_for_function(f'{Q}.p===1&&!{Q}.v.paused', timeout=9000); g.keyboard.press('Escape'); g.wait_for_function(f'{Q}.mode==="idle"', timeout=9000); ok('裝置不支援立體畫面時，收起「瀏覽全片」，牆和播放照常', hid); c.close()

class H(http.server.SimpleHTTPRequestHandler):
    ranged, pages = False, {}
    def log_message(*_): pass
    def copyfile(s, a, b):
        try: super().copyfile(a, b)
        except OSError: pass
    def do_GET(s):
        if s.path in s.pages:
            b = s.pages[s.path].encode(); s.send_response(200); s.send_header('Content-Type', 'text/html; charset=utf-8'); s.send_header('Content-Length', str(len(b))); s.end_headers(); s.wfile.write(b); return
        m, f = re.match(r'bytes=(\d+)-(\d*)', s.headers.get('Range', '')), Path(s.translate_path(s.path))
        if not (s.ranged and m and f.is_file()): return super().do_GET()
        n = f.stat().st_size; lo = int(m[1]); hi = min(int(m[2] or n - 1), n - 1); s.send_response(206)
        for k, v in (('Content-Type', s.guess_type(str(f))), ('Accept-Ranges', 'bytes'), ('Content-Range', f'bytes {lo}-{hi}/{n}'), ('Content-Length', hi - lo + 1)): s.send_header(k, str(v))
        s.end_headers()
        try:
            with f.open('rb') as h: h.seek(lo); s.wfile.write(h.read(hi - lo + 1))
        except OSError: pass
def preview(a):                              # 影片資料夾有預覽頁；別的資料夾便當成網站，原樣打開
    out = Path(a.out).resolve(); films = list(out.glob('*/film.json')); pages = sorted(out.glob('*.html')); films = films if not (out / 'index.html').is_file() or mine(out / 'index.html') else []      # 用戶自己的首頁：當成網站打開，不改寫
    if not films and not pages: die(f'No films and no web pages in {out}')
    if films: page(out, 'preview.html', out / 'index.html')
    for port in range(a.port, a.port + 20):      # 這個埠已有人用，便試下一個
        try: h = http.server.ThreadingHTTPServer(('127.0.0.1', port), functools.partial(type('R', (H,), dict(ranged=True)), directory=str(out))); break
        except OSError: continue
    else: die('No free port')
    root = f'http://localhost:{port}/'; print('Preview:', root if films else '  '.join(root + p.name for p in pages[:8]), '  (runs until you stop it, Ctrl+C)', flush=True)
    if a.open: import webbrowser; webbrowser.open(root if films else root + pages[0].name)
    try: h.serve_forever()
    except KeyboardInterrupt: pass

def check(a):
    """只查這條片：檔案大小、每種語言和格數的排版、每道門和每一刻、播放。順便拍下手機和電腦看到甚麼。元件本身的完整測試用 --full。"""
    if a.full: return check_all(a)
    from PIL import Image
    from chrome import Chrome, Page
    import signal; signal.signal(signal.SIGTERM, lambda *_: sys.exit(1))      # 被 AI 工具限時中止時，也會先關掉瀏覽器
    import threading
    out = Path(a.out); q = load(out / a.slug / 'film.json'); shots = Path(a.shots or tempfile.mkdtemp()); shots.mkdir(parents=True, exist_ok=True); Q = "document.querySelector('good-part')"; walls, doors, bad, count = [], [], [], 0
    def ok(good, why):
        nonlocal count; count += 1
        if not good: bad.append(why)
    kb = lambda f: (out / a.slug / f).stat().st_size / 1024
    for i, p in enumerate(q['panels'], 1): ok(kb(p['peek']) <= PEEK_KB, f'panel {i}: the preview is {kb(p["peek"]):.0f} KB, the limit is {PEEK_KB}. Make peek shorter')
    FIT = """(()=>{const f=%s,vis=f.shown.map(i=>{const v=f.cells[i].dataset.view.split(',').map(Number),[x,y,w,h]=f.d.panels[i].focus;return Math.max(0,Math.min(x+w,v[0]+v[2])-Math.max(x,v[0]))*Math.max(0,Math.min(y+h,v[1]+v[3])-Math.max(y,v[1]))/(w*h)}),m=Math.min(...vis);return {over:document.documentElement.scrollWidth-innerWidth,text:Math.max(0,...f.texts.filter(t=>!t.hidden).map(t=>t.scrollHeight-t.clientHeight)),see:m,at:f.shown[vis.indexOf(m)]+1}})()""" % Q
    SAY = {'沒有字': 'has no words', '主格出界': 'the picture leaves the screen', '字出界': 'the words leave the screen', '門上的字出門': 'the words do not fit on the door', '大字壓住畫面': 'the words cover the picture', '重點只見': 'the focus is cut, seen only', '旁邊的字壓住主格': 'the next caption covers the picture', '旁邊的字出界': 'the next caption leaves the screen', '沒有下一格的說明': 'the next caption is missing'}
    def plain(x):
        for k, v in SAY.items(): x = str(x).replace(k, v)
        return x
    h = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(type('R', (H,), dict(ranged=True, pages={'/check.html': page(out, 'preview.html')})), directory=str(out))); threading.Thread(target=h.serve_forever, daemon=True).start()
    langs = [q.get('lang') or 'en', *q.get('words', {})]; still = f'{Q}.p===.5&&{Q}.goal===.5&&{Q}.space.calm'
    try: b = Chrome()
    except (RuntimeError, OSError) as e: die(f'{e}. The film folder is already made and is not changed')
    try:
        for W, Hh in ((390, 780), (1200, 780)):
            where = 'phone' if W < 700 else 'computer'; g = Page(b, W, Hh, W < 700, "localStorage.setItem('gp-pinch',9)", lambda e: bad.append(f'page error: {e}')); g.goto(f'http://127.0.0.1:{h.server_port}/check.html#{a.slug}')
            for L in langs:
                if L != langs[0]: g.evaluate(f'(lang={json.dumps(L)},show())')
                g.wait_for_function(f'!!{Q}?.wall', timeout=60000); g.evaluate(f'{Q}.scrollIntoView()'); g.wait_for_function(f'!{Q}.arriving&&{Q}.v.readyState>1&&{Q}.mapImg?.complete!==false', timeout=60000)
                for n in range(len(q['panels']), 0, -1):
                    g.evaluate(f"{Q}.setAttribute('panels',{n})"); g.wait_for_timeout(60); x = g.evaluate(FIT); at = f'{where}, {L}, {n} panels'
                    ok(x['over'] <= 0, f'{at}: the page scrolls sideways'); ok(x['text'] <= 1, f'{at}: a text does not fit'); ok(x['see'] >= SEE - .03, f'{at}: panel {x["at"]} shows only {x["see"]:.0%} of its focus')
                g.evaluate(f"{Q}.removeAttribute('panels')"); g.wait_for_timeout(200)
                if L == langs[0]: g.evaluate(f"{Q}.halt()"); g.wait_for_timeout(450); f = shots / f'_w{W}.png'; g.screenshot(f, Q); walls.append(Image.open(f).convert('RGB'))
                if q.get('map') and not g.evaluate(f'{Q}.mapBtn.hidden'):
                    g.evaluate(f'{Q}.explore()'); g.wait_for_function(still, timeout=20000); found = g.evaluate(REST); ok(not found, '; '.join(f'{where}, {L}, "{x[1]}": {plain(", ".join(map(str, x[2:])))}' for x in found)); count += g.evaluate(f'{Q}.space.st.length') - 1
                    if L == langs[0]:
                        row = []
                        for k in range(g.evaluate(f'{Q}.space.doors.length')): g.evaluate(f'{Q}.space.jump({Q}.space.doors[{k}].i,true)'); g.wait_for_timeout(250); g.wait_for_function(still, timeout=9000); f = shots / f'_d{W}-{k}.png'; g.screenshot(f); row.append(Image.open(f).convert('RGB'))
                        doors.append(row)
                    g.evaluate(f"{Q}.go('article')"); g.wait_for_function(f'{Q}.mode==="idle"||{Q}.mode==="relay"', timeout=20000)
                if L == langs[0]:
                    k = len(q['panels']) // 2; T = q['panels'][k]['t']; g.click(f'{Q}.cells[{k}]')
                    try: g.wait_for_function(f'!{Q}.v.paused&&{Q}.v.currentTime>{T}&&{Q}.v.currentTime<{T}+8&&!{Q}.v.muted', timeout=20000); good = True
                    except Exception: good = False
                    ok(good, f'{where}: panel {k + 1} does not play from {T}'); g.evaluate(f"{Q}.go('article')"); g.wait_for_function(f'{Q}.mode==="idle"||{Q}.mode==="relay"', timeout=20000)
            g.close()
    except (RuntimeError, TimeoutError) as e: die(f'The film did not work in the browser. {e}' + ''.join('\n  ✗ ' + x for x in bad))
    finally: b.close(); h.shutdown()
    def join(rows, name):
        S = Image.new('RGB', (max(sum(i.width + 8 for i in r) for r in rows), sum(max(i.height for i in r) + 8 for r in rows)), '#888'); y = 0
        for r in rows:
            x = 0
            for i in r: S.paste(i, (x, y)); x += i.width + 8
            y += max(i.height for i in r) + 8
        S.save(shots / name)
    small = lambda i, w: i.resize((w, round(i.height * w / i.width))); join([[walls[0], small(walls[1], 900)]], 'wall.png'); names = ['wall.png']
    for row, name, w, n in zip(doors, ('doors-phone.png', 'doors-computer.png'), (300, 640), (5, 3)): I = [small(i, w) for i in row]; join([I[k:k + n] for k in range(0, len(I), n)], name); names.append(name)
    for f in shots.glob('_[wd][0-9]*.png'): f.unlink()
    print(f'Checks: {count - len(bad)} of {count} passed.', *['✗ ' + x for x in bad], 'Now look at these pictures:', *[str(shots / n) for n in names], sep='\n  '); sys.exit(1 if bad else 0)

NEEDS = {'numpy': ('numpy', 16), 'PIL': ('Pillow', 7), 'imageio_ffmpeg': ('imageio-ffmpeg', 35)}   # 載入用的名稱：安裝用的名稱（與 requirements.txt 相同）和大約大小 MB
def works(m):                                # 真的載入一次：上次下載到一半的，也算欠缺
    try: importlib.import_module(m); return True
    except Exception: return False
def missing(): return [m for m in NEEDS if not (ffmpeg() if m == 'imageio_ffmpeg' else works(m))]      # 已有的不再下載
megabytes = lambda need: sum(NEEDS[m][1] for m in need)
def homes():                                 # 各 AI 工具讀技能的位置：.agents 是共用的（Codex、Gemini CLI、Cursor 等）；Claude 和 Antigravity 另有自己的，裝了才放
    own, g = Path(os.environ.get('CLAUDE_CONFIG_DIR') or Path.home() / '.claude'), Path.home() / '.gemini'
    return [Path.home() / '.agents/skills', *([own / 'skills'] if own.is_dir() else []), *([g / 'config/skills'] if any((g / x).exists() for x in ('antigravity', 'antigravity-ide', 'antigravity-cli', 'config')) else [])]
def setup(a):
    """一次過裝好：套件放進 ~/.goodpart，技能放進各 AI 工具的位置。不用管理員權限，可以重複執行。"""
    if sys.version_info < (3, 10): die(f'Python 3.10 or newer is needed, this is {sys.version_info.major}.{sys.version_info.minor}')
    need = missing()
    if need:
        print(f'Getting {", ".join(NEEDS[m][0] for m in need)}, about {megabytes(need)} MB, into {LIB} …', flush=True); pip = [sys.executable, '-m', 'pip']
        if subprocess.run([*pip, '--version'], capture_output=True).returncode and subprocess.run([sys.executable, '-m', 'ensurepip'], capture_output=True).returncode: die('This Python has no pip. ' + ('Run: sudo apt install python3-pip' if sys.platform == 'linux' else 'Install Python from python.org'))
        r = subprocess.run([*pip, 'install', '--quiet', '--no-user', '--disable-pip-version-check', '--upgrade', '--only-binary=:all:', '--target', str(LIB), *(x for x in (ROOT / 'scripts/requirements.txt').read_text('utf-8').splitlines() if any(x.startswith(NEEDS[m][0]) for m in need))], capture_output=True, encoding='utf-8', errors='replace')
        if r.returncode: die('The download did not finish. Run this again. ' + r.stderr[-500:])
    done = []; where = [h.resolve() for h in homes()]
    for home in homes():
        to = home / 'good-part'; real = to.resolve()
        if real == ROOT.resolve() or real in done or real.parent not in where: continue          # 已在這裡，或由 npx 連到同一份，或是用戶自己連去別處的
        if to.exists() and not re.search(r'^name: good-part$', (to / 'SKILL.md').read_text('utf-8', 'replace') if (to / 'SKILL.md').is_file() else '', re.M): die(f'{to} holds something else. Move it away, then run this again')
        if version(to / 'assets/good-part.js') > version(ROOT / 'assets/good-part.js'): continue      # 不倒退
        fresh, old = home / '.good-part-new', home / '.good-part-old'          # 先放好新的，再換名：中途停下，也不會只剩一半
        try:
            home.mkdir(parents=True, exist_ok=True); [shutil.rmtree(x, ignore_errors=True) for x in (fresh, old)]; shutil.copytree(ROOT, fresh, ignore=shutil.ignore_patterns('__pycache__'))
            if to.exists(): real.rename(old)
            fresh.rename(real)
        except OSError as e: die(f'{to} could not be replaced ({e.strerror or e}). Close the other AI tools and run this again')
        shutil.rmtree(old, ignore_errors=True); done.append(real)
    print(f'✓ GoodPart {dots(version(ROOT / "assets/good-part.js"))} is ready. From a new chat, /good-part works in any folder ($good-part in Codex).')
    print('  Skill: ' + '  '.join(str(h / 'good-part') for h in homes()))

def doctor(a):
    bad = 0; row = lambda ok, name, note='': print(f"  {'ok      ' if ok else 'missing '}  {name:<24}{'' if ok else note}")
    print('GoodPart doctor'); need = missing(); old = sys.version_info < (3, 10); row(not old, f'Python {sys.version_info.major}.{sys.version_info.minor}', '3.10 or newer is needed')
    row(not need, 'Tools for making films', f'"goodpart.py setup" gets them: about {megabytes(need)} MB, once, no admin rights')
    from chrome import Chrome
    try: Chrome().close(); seen = True
    except Exception: seen = False
    row(seen, 'Browser for the check', 'Chrome or Edge is used for the final check only. Films can be made without it')
    mine, new = version(ROOT / 'assets/good-part.js'), newest()
    if new > mine: print(f'  new       GoodPart {dots(new)} is out, this is {dots(mine)}. To update, download {ZIP}, unpack it, and run its goodpart.py setup')
    else: print(f'  {"ok      " if any(new) else "unknown "}  GoodPart {dots(mine):<15}' + ('  the newest version' if any(new) else '  could not reach GitHub to look for a newer one'))
    print('Not ready. Python is too old.' if old else 'Not set up yet.' if need else 'Ready.' if seen else 'Ready, without the final check.'); sys.exit(1 if need or old else 0)

def check_all(a):                            # 開發元件時用：約 7 分鐘
    try: from playwright.sync_api import sync_playwright
    except ImportError: die('--full is for work on the component, and needs Playwright: python -m pip install playwright')
    import threading
    out = Path(a.out); q = load(out / a.slug / 'film.json'); res = []; ok = lambda name, good, note='': res.append((bool(good), name, str(note)))
    kb = lambda f: (out / a.slug / f).stat().st_size / 1024
    big = max(kb(p['peek']) for p in q['panels']); ok('每段預覽不超過 %d KB' % PEEK_KB, big <= PEEK_KB, f'最大 {big:.0f} KB')
    first = kb('p1.mp4') + sum(kb(p['still']) for p in q['panels']); ok('首格開始動所需不超過 900 KB', first <= 900, f'{first:.0f} KB')
    def serve(ranged):
        h = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(type('R', (H,), dict(ranged=ranged, pages={'/check.html': page(out, 'demo.html')})), directory=str(out))); threading.Thread(target=h.serve_forever, daemon=True).start()
        return f'http://127.0.0.1:{h.server_port}/check.html#{a.slug}'
    plain, ranged = serve(False), serve(True); Q = "document.querySelector('good-part')"; shots = Path(a.shots or tempfile.mkdtemp()); shots.mkdir(parents=True, exist_ok=True)
    LOOK = """(()=>{const f=%s,d=f.d,S=f.shadowRoot,cs=(n,p)=>getComputedStyle(n)[p];
        const vis=f.shown.map(i=>{const v=f.cells[i].dataset.view.split(',').map(Number),[x,y,w,h]=d.panels[i].focus;return Math.max(0,Math.min(x+w,v[0]+v[2])-Math.max(x,v[0]))*Math.max(0,Math.min(y+h,v[1]+v[3])-Math.max(y,v[1]))/(w*h)});
        const px=s=>{const c=document.createElement('canvas').getContext('2d',{willReadFrequently:true});c.fillStyle=s;c.fillRect(0,0,1,1);return [...c.getImageData(0,0,1,1).data]};
        const lum=c=>c.slice(0,3).map(v=>(v/=255)<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((s,v,i)=>s+v*[.2126,.7152,.0722][i],0),cr=(a,b)=>{const [x,y]=[lum(a),lum(b)].sort((m,n)=>n-m);return (x+.05)/(y+.05)};
        let bg=px('#fff');for(let n=S.querySelector('.sheet');n;n=n.parentElement||n.getRootNode().host){const s=cs(n,'backgroundColor');if(!/, 0\\)$|transparent/.test(s)){bg=px(s);break}}
        const main=S.querySelector('.main'),ask=S.querySelector('.ask span:last-child'),site=document.querySelector('.cta');
        return {over:document.documentElement.scrollWidth-innerWidth,text:Math.max(...f.texts.map(t=>t.scrollHeight-t.clientHeight)),vis:Math.min(...vis),at:f.shown[vis.indexOf(Math.min(...vis))]+1,n:f.shown.length,
          con:Math.min(cr(px(cs(f.texts[0],'color')),bg),ask?cr(px(cs(ask,'color')),bg):21,cr(px(cs(main.firstChild,'color')),px(cs(main,'backgroundColor')))),
          round:cs(f.cells[f.shown[0]],'borderTopLeftRadius'),same:cs(main,'backgroundColor')===cs(site,'backgroundColor')&&cs(f.texts[0],'fontFamily')===cs(document.body,'fontFamily')&&cs(f.texts[0],'color')===cs(document.body,'color')}})()""" % Q
    with sync_playwright() as pw:
        b = browser(pw); errs = []; N = len(q['panels'])
        for W in (360, 390, 768, 1200):
            g = b.new_page(viewport=dict(width=W, height=860)); g.on('pageerror', lambda e: errs.append(str(e))); g.goto(plain); g.wait_for_function(f'{Q}?.shown?.length'); g.wait_for_timeout(300)
            cases = [(f'網站「{x}」自動融合', dict(site=x, theme='', panels=N), f'{W}-{x}') for x in ('magazine', 'tech', 'business', 'living')]
            if W in (390, 1200): cases += [(f'主題 {x}', dict(site='magazine', theme=x, panels=N), f'{W}-{x}') for x in ('gallery', 'cinema', 'soft')] + [(f'顯示 {k} 格', dict(site='business', theme='', panels=k), f'{W}-n{k}') for k in range(1, N)]
            for name, state, shot in cases:
                g.evaluate('s=>demo.set(s)', state); g.wait_for_timeout(260); r = g.evaluate(LOOK); nm = f'{W}px {name}'
                ok(f'{nm}：版面沒有溢出', r['over'] <= 0 and r['text'] <= 1, r); ok(f'{nm}：重點看得見', r['vis'] >= SEE - .03, f"第 {r['at']} 格 {r['vis']:.0%}"); ok(f'{nm}：文字對比達 4.5', r['con'] >= 4.5, f"{r['con']:.1f}"); ok(f'{nm}：格數正確', r['n'] == state['panels'], r['n'])
                if not state['theme']: ok(f'{nm}：主色、字體、文字色與網站一致', r['same']); ok(f'{nm}：圓角跟隨網站', r['round'] == dict(magazine='0px', tech='8px', business='10px', living='16px')[state['site']], r['round'])
                if W in (390, 1200): g.wait_for_timeout(250); g.screenshot(path=shots / f'{shot}.png', full_page=True)
            g.close()
        g = b.new_page(viewport=dict(width=1200, height=1000)); g.goto(plain); g.wait_for_function(f'{Q}?.mode==="relay"'); g.evaluate("demo.set({site:'magazine',theme:'',panels:99})"); g.wait_for_function(f'{Q}.wall.classList.contains("relay")', timeout=9000); g.wait_for_timeout(500); one, dim, hint = [], [], []   # 入場完結後才量度
        for _ in range(16):
            g.wait_for_timeout(550); x = g.evaluate(f"(()=>{{const c={Q}.cells.filter(c=>!c.hidden),l=c.filter(n=>n.classList.contains('live')),o=n=>+getComputedStyle(n).opacity;return [l.length,{Q}.peeks.filter(v=>!v.paused).length,c.filter(n=>o(n)>.9).length,c.filter(n=>+getComputedStyle(n,'::before').opacity>.9).length]}})()"); one.append(x[0] <= 1 and x[1] <= 1); dim.append(x[2]); hint.append(x[3])
        ok('同一時間只有一格是焦點', all(one)); ok('焦點以外的格都淡出', max(dim) <= 1, dim); ok('播放提示只在焦點格出現', max(hint) <= 1, hint); g.screenshot(path=shots / 'focus.png'); g.close()
        for W, url, how in ((390, plain, '不支援分段的伺服器'), (1200, ranged, '支援串流的伺服器')):
            c = b.new_context(viewport=dict(width=W, height=860)); c.add_init_script(as_motion(a.slug, 'cinema')); g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); n = c.new_cdp_session(g); n.send('Network.enable')
            n.send('Network.emulateNetworkConditions', dict(offline=False, latency=60, downloadThroughput=1.25e6, uploadThroughput=6e5)); nm = f'{W}px {how}'
            t = time.time(); g.goto(url, wait_until='commit'); g.wait_for_function(f'{Q}?.wall&&({Q}.wall.scrollIntoView({{block:"start"}}),({Q}.peeks.some(v=>v.currentTime>.03)||{Q}.wall.classList.contains("rise")))', timeout=20000); t = time.time() - t; ok(f'{nm}：首格（或入場的光）2 秒內開始動', t < 2, f'{t:.2f} 秒（10 Mbps）')
            t = time.time(); g.wait_for_function(f'{Q}.v.readyState>=2', timeout=60000); ready = time.time() - t
            k = g.evaluate(f'{Q}.shown[{Q}.shown.length>>1]'); T = q['panels'][k]['t']; g.locator('good-part .cell').nth(k).scroll_into_view_if_needed(); Y0 = g.evaluate('scrollY'); t = time.time(); g.locator('good-part .cell').nth(k).click(); g.wait_for_function(f'!{Q}.v.paused&&{Q}.v.currentTime>{T}+.05', timeout=15000); t = time.time() - t
            ok(f'{nm}：點格 2 秒內由該幕播放', t < 2 and g.evaluate(f'{Q}.v.currentTime') < T + 2, f'{t:.2f} 秒；正片在開頁後再等 {ready:.1f} 秒便備妥'); ok(f'{nm}：播放有聲', g.evaluate(f'!{Q}.v.muted&&{Q}.v.volume===1'))
            ok(f'{nm}：放大時網頁沒有移位', abs(g.evaluate('scrollY') - Y0) < 2)
            nx = q['panels'][k + 1]['t']; g.evaluate(f'{Q}.v.currentTime={nx}-.6'); g.wait_for_function(f'{Q}.v.currentTime>{nx}+.3', timeout=8000); ok(f'{nm}：一直播到下一幕，不重複', g.evaluate(f'{Q}.v.currentTime') < nx + 3)
            g.screenshot(path=shots / f'{W}-player.png'); ok(f'{nm}：畫面上沒有圖示遮擋', g.evaluate(f"!{Q}.v.controls&&{Q}.tell.textContent===''"))
            sync = lambda: g.evaluate(f'Math.abs({Q}.reel.scrollLeft/{Q}.pps-{Q}.v.currentTime)'); ok(f'{nm}：菲林帶跟隨影片', sync() < .25, f'{sync():.2f} 秒')
            box = g.locator('good-part .reel').bounding_box(); X, Y = box['x'] + box['width'] / 2, box['y'] + 28; t0 = g.evaluate(f'{Q}.v.currentTime'); pps = g.evaluate(f'{Q}.pps')
            g.mouse.move(X, Y); g.mouse.down(); g.mouse.move(X + 60, Y, steps=6); g.mouse.move(X + 120, Y, steps=6); g.wait_for_timeout(250); mid = g.evaluate(f'[{Q}.v.paused,{Q}.v.currentTime]'); g.mouse.up(); g.wait_for_timeout(300)
            try: g.wait_for_function(f'!{Q}.v.paused&&!{Q}.v.seeking&&{Q}.v.currentTime>{mid[1]}+.1', timeout=5000)
            except Exception: pass
            t1 = g.evaluate(f'[{Q}.v.paused,{Q}.v.currentTime]')
            ok(f'{nm}：拖動菲林帶會跳播，放手後續播', mid[0] and abs(mid[1] - (t0 - 120 / pps)) < 1 and not t1[0] and t1[1] > mid[1], f'{t0:.1f} → {mid[1]:.1f} 秒')
            full = g.locator('good-part .ctrl button[aria-label="全螢幕"]'); ok(f'{nm}：全螢幕鍵看得見', full.is_visible()); full.click(); g.wait_for_timeout(700); on = g.evaluate(f'document.fullscreenElement==={Q}&&{Q}.player.classList.contains("wide")'); g.keyboard.press('f'); g.wait_for_timeout(600); ok(f'{nm}：可進入和離開全螢幕，影片不停', on and g.evaluate(f'!document.fullscreenElement&&{Q}.mode==="open"&&!{Q}.v.paused'))
            hop = g.locator('good-part .ctrl button').nth(2)
            if hop.is_visible(): hop.click(); g.wait_for_timeout(700); ok(f'{nm}：下一幕按鈕有效', any(0 <= g.evaluate(f'{Q}.v.currentTime') - p['t'] < 2 for p in q['panels']))
            if (q.get('map') or {}).get('chapters'): c.close(); continue   # 以下是「電影鏡頭」等只供短片的動作；長片的返回、手勢和文字格由 check_space 檢查
            g.wait_for_function(f'{Q}.p===1', timeout=9000); g.locator('good-part .ctrl button').last.click()
            try: g.wait_for_function(f'{Q}.mode==="idle"', timeout=9000)
            except Exception: pass
            ok(f'{nm}：可返回文章', g.evaluate(f'{Q}.v.paused&&{Q}.mode==="idle"&&!{Q}.box.open'))
            cw = g.locator('good-part .cell').nth(k); cw.scroll_into_view_if_needed(); bw = cw.bounding_box(); g.mouse.move(bw['x'] + bw['width'] / 2, bw['y'] + bw['height'] / 2); g.mouse.wheel(0, 100); g.wait_for_timeout(300); still = g.evaluate(f'{Q}.mode!=="open"'); g.evaluate(f'{Q}.open({k})'); g.wait_for_function(f'{Q}.p===1', timeout=9000); g.wait_for_timeout(300); g.mouse.move(W / 2, 200); g.mouse.wheel(0, 100)
            try: g.wait_for_function(f'{Q}.mode==="idle"', timeout=5000)
            except Exception: pass
            ok(f'{nm}：文章上滾輪不會放大，播放時滾輪向下會退回', still and g.evaluate(f'{Q}.mode==="idle"'))
            # 動作風格：三種都要在短時間內平復，不變形、不重疊、不撐闊頁面、不留痕跡，期間可操作
            for kind in ('fold', 'cinema', 'sharp', 'dots'):
                t = g.evaluate("""async kind=>{const f=document.querySelector('good-part'),L=[...f.shown.map(i=>f.cells[i]),...f.texts],z=ms=>new Promise(r=>setTimeout(r,ms)),wide=document.documentElement.scrollWidth;f.setAttribute('motion',kind);
                  f.open(f.shown[1]);while(f.p<1)await z(16);while(f.rest.live)await z(16);await z(120);const flat=f.screen.style.transform+f.screen.style.filter;f.close();while(f.mode!=='idle')await z(8);
                  let move=0,dim=1,blur=0,bend=0,hit=0,over=0,t0=performance.now();while(f.wall.classList.contains('shaking')&&performance.now()-t0<9000){const B=L.map(n=>n.getBoundingClientRect());for(const n of L){const m=new DOMMatrix(n.style.transform);move=Math.max(move,Math.hypot(m.e,m.f));bend=Math.max(bend,Math.abs(m.a-m.d));dim=Math.min(dim,+(n.style.opacity||1));blur=Math.max(blur,parseFloat(n.style.filter.slice(5))||0)}
                    for(let a=0;a<B.length;a++)for(let b=a+1;b<B.length;b++){const x=Math.min(B[a].right,B[b].right)-Math.max(B[a].left,B[b].left),y=Math.min(B[a].bottom,B[b].bottom)-Math.max(B[a].top,B[b].top);if(x>1&&y>1)hit=Math.max(hit,Math.min(x,y))}over=Math.max(over,document.documentElement.scrollWidth-wide);await z(16)}
                  const r={flat,move,dim,blur,bend,hit,over,rest:f.rest.t,left:L.filter(n=>n.style.transform||n.style.filter||n.style.opacity).length,canvas:!!f.light?.canvas.isConnected,block:f.box.open};f.setAttribute('motion','cinema');return r}""", kind)
                seen = dict(fold=not t['move'] and not t['blur'] and t['dim'] == 1, dots=.5 < t['move'] < 6, sharp=t['dim'] < .85 and not t['move'], cinema=not t['move'] and not t['blur'] and t['dim'] == 1)[kind]
                ok(f'{nm}：動作風格 {kind} 有效，並在 0.8 秒內平復', seen and t['rest'] < .8 and t['flat'] == 'none' and not t['left'] and not t['canvas'], t); ok(f'{nm}：動作風格 {kind} 不變形、不重疊、不撐闊頁面、不阻礙操作', not t['bend'] and t['hit'] < 1.5 and not t['over'] and not t['block'], t)
            m = g.evaluate(f"""(()=>{{const f={Q};f.setAttribute('motion','fold');f.enter(f.shown[1]);cancelAnimationFrame(f.raf);const e=f.eye,K=f.d.strip,bad=f.light.canvas.parentNode===f.box?[]:['畫布不在頁面'];let n=0;
              for(const w of e.rows)w.gaps.forEach((G,k)=>{{const g=G.flatMap(a=>a.f);for(const a of G)if(new Set(a.f.map(i=>f.d.cuts.findLastIndex(c=>c<=i*K.step+.05))).size>1)bad.push('跨鏡頭');if(w.items[k].t==null)return;const next=w.items.slice(k+1).find(i=>i.t!=null);n+=g.length;for(let i=1;i<g.length;i++)if(g[i]!==g[i-1]+1)bad.push('次序');for(const i of g)if(i*K.step<w.items[k].t||next&&i*K.step>=next.t)bad.push('時刻')}});
              let seen=0,leaves=f.light.leaves;f.light.leaves=function(d,map){{if(map==='time')seen=Math.max(seen,d.length/14);return leaves.call(this,d,map)}};for(let p=0;p<=1;p+=.05)f.draw(p,.001);delete f.light.leaves;const err=f.light.g.getError(),atlas=f.foldImg?.naturalWidth>0;f.wall.classList.remove('away');f.box.close();f.mode='idle';f.setAttribute('motion','cinema');return {{bad,n,seen,err,atlas}}}})()""")
            ok(f'{nm}：長牆展開中間的每一刻，次序與影片一致', not m['bad'] and m['seen'] > 12 and not m['err'] and m['atlas'], m)
            g.evaluate(f"{Q}.open({Q}.shown[1])"); g.wait_for_function(f'{Q}.p===1', timeout=9000); y = g.evaluate(f"(async()=>{{const f={Q},z=()=>new Promise(r=>setTimeout(r,8));f.close();while(f.p>.6)await z();scrollBy(0,60);await z();let off=0;while(f.mode!=='idle'){{await new Promise(requestAnimationFrame);const a=f.eye.C,b=f.eye.c.getBoundingClientRect();off=Math.max(off,Math.abs(a.top-b.top))}}return off}})()"); g.wait_for_timeout(1200)
            ok(f'{nm}：縮回途中捲動網頁，畫面跟着走', y < 1.5, f'{y:.1f}px')
            # 起點必須與牆上那格（或文字）完全重疊；由 0 到 1 必須連貫，沒有跳動
            for motion in ('fold', 'cinema'):
              g.evaluate(f"{Q}.setAttribute('motion','{motion}')")
              for kind, count in (('cells', N), ('texts', len(q['texts']))):
                  for i in range(count):
                      e = g.evaluate(f"(()=>{{const f={Q},n=f.{kind}[{i}];n.scrollIntoView({{block:'center'}});const c=n.getBoundingClientRect(),to='{kind}'==='cells'?{i}:f.d.texts[{i}].to-1;f.enter(to,undefined,'{kind}'==='cells'?undefined:n);cancelAnimationFrame(f.raf);const w=f.win,off=Math.max(Math.abs(w[0]-c.left),Math.abs(w[1]-c.top),Math.abs(w[2]-c.width),Math.abs(w[3]-c.height));let jump=0,last=f.win,out=0;for(let p=0;p<=1.0001;p+=.02){{f.draw(Math.min(p,1));const v=f.win,a=f.cut;out=Math.max(out,-a[0],-a[1],a[0]+a[2]-1,a[1]+a[3]-1);jump=Math.max(jump,...v.map((x,k)=>Math.abs(x-last[k])));last=v}}f.wall.classList.remove('away');f.box.close();f.mode='idle';return [off,jump/Math.max(innerWidth,innerHeight),Number.isFinite(out)?out:9]}})()")
                      if e[2] > .004: ok(f'{nm}：{motion} {kind} {i+1} 放大時不會畫出影片範圍以外', False, f'超出 {e[2]:.1%}')
                      if e[0] > 1.5 or e[1] > .09: ok(f'{nm}：{motion} {kind} {i+1} 原位、連貫放大', False, f'偏差 {e[0]:.1f}px，最大步幅 {e[1]:.0%}')
            g.evaluate(f"{Q}.setAttribute('motion','cinema')")
            ok(f'{nm}：所有影片格和文字格由原位連貫放大，全程不超出影片範圍', True); ok(f'{nm}：光點過場可運作', g.evaluate(f'!!{Q}.light&&{Q}.light.g.getError()===0'))
            tx = g.locator('good-part .text').first; tx.scroll_into_view_if_needed(); tx.click(); g.wait_for_function(f'{Q}.mode==="open"&&!{Q}.v.paused&&{Q}.p===1', timeout=9000); ok(f'{nm}：點文字格會放大並播放它所說的一幕', abs(g.evaluate(f'{Q}.v.currentTime') - q['panels'][q['texts'][0]['to'] - 1]['t']) < 4)
            g.keyboard.press('Escape'); g.wait_for_function(f'{Q}.mode==="idle"', timeout=9000)
            if W == 390:   # 兩指拉開放大、捏合縮回
                m = b.new_context(viewport=dict(width=W, height=860), has_touch=True, is_mobile=True); m.add_init_script(as_motion(a.slug, 'cinema')); h = m.new_page(); h.on('pageerror', lambda e: errs.append(str(e))); h.goto(url); h.wait_for_selector('good-part .cell', state='attached', timeout=60000); h.evaluate("document.querySelector('good-part').scrollIntoView()"); h.wait_for_function(f'{Q}?.v?.readyState>=2', timeout=60000); cd = m.new_cdp_session(h)
                h.locator('good-part .cell').nth(k).scroll_into_view_if_needed(); bx = h.locator('good-part .cell').nth(k).bounding_box(); X, Y = bx['x'] + bx['width'] / 2, bx['y'] + bx['height'] / 2; y0 = h.evaluate('scrollY')
                def two(a, b_, cx=X, cy=Y, stop=None):
                    pts = lambda r: [dict(x=cx - r, y=cy, id=0), dict(x=cx + r, y=cy, id=1)]; cd.send('Input.dispatchTouchEvent', dict(type='touchStart', touchPoints=pts(a)))
                    for j in range(1, 9): cd.send('Input.dispatchTouchEvent', dict(type='touchMove', touchPoints=pts(a + (b_ - a) * j / 8))); h.wait_for_timeout(16)
                    if stop: h.screenshot(path=shots / stop)
                    cd.send('Input.dispatchTouchEvent', dict(type='touchEnd', touchPoints=[]))
                two(20, 40, stop='pinch-mid.png'); h.wait_for_function(f'{Q}.p===1&&!{Q}.v.paused', timeout=9000); h.wait_for_timeout(400); ok('兩指拉開會放大並播放', h.evaluate(f'{Q}.mode==="open"&&!{Q}.v.paused&&{Q}.v.currentTime>{T}'))
                two(110, 40, 195, 300)
                try: h.wait_for_function(f'{Q}.mode==="idle"', timeout=9000)
                except Exception: pass
                ok('兩指捏合會縮回，網頁位置不變', h.evaluate(f'{Q}.mode==="idle"&&!{Q}.box.open') and abs(h.evaluate('scrollY') - y0) < 2, h.evaluate(f'[{Q}.mode,scrollY]')); m.close()
            c.close()
        if q.get('map'): check_space(b, ranged, q, ok, shots, errs); check_again(b, ranged, q, ok, errs)
        ok('頁面沒有程式錯誤', not errs, errs[:2]); b.close()
    bad = [r for r in res if not r[0]]; save(shots / 'report.json', [dict(ok=g, name=n, note=t) for g, n, t in res])
    print(f'Checks: {len(res) - len(bad)} of {len(res)} passed. Screenshots and report: {shots}'); [print('  ✗', n, t) for _, n, t in bad]; [print('  ·', n, t) for g, n, t in res if g and '秒' in n]; sys.exit(1 if bad else 0)

p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter); c = p.add_subparsers(required=True)
x = c.add_parser('doctor', help='what is missing, and how to install it'); x.set_defaults(f=doctor)
x = c.add_parser('setup', help='get what is missing, and add the skill to the AI tools on this computer'); x.set_defaults(f=setup)
x = c.add_parser('preview', help='show finished films on this computer'); x.add_argument('out'); x.add_argument('--port', type=int, default=8000, help='first port to try; if it is taken, the next one'); x.add_argument('--open', action='store_true', help='open it in your browser'); x.set_defaults(f=preview)
x = c.add_parser('analyze', help='measure a video and make overview pictures'); x.add_argument('video'); x.add_argument('work'); x.add_argument('--no-speech', action='store_true', help=argparse.SUPPRESS); x.set_defaults(f=analyze)   # --no-speech 已沒有作用：程式不再聽寫聲音。保留只為舊指示仍然寫着它時不會出錯
x = c.add_parser('frame', help='take single frames out of the film, to look at'); x.add_argument('work'); x.add_argument('seconds', nargs='+', type=float); x.set_defaults(f=frame)
x = c.add_parser('build', help='make the film folder from story.json'); x.add_argument('work'); x.add_argument('out'); x.add_argument('--slug', required=True); x.add_argument('--max-mb', type=float, help='largest size of the film file, for hosts with a limit'); x.set_defaults(f=build)
x = c.add_parser('words', help='change only the words of a finished film'); x.add_argument('work'); x.add_argument('out'); x.add_argument('--slug', required=True); x.set_defaults(f=rewords)
x = c.add_parser('embed', help='put a finished film in a page or post'); x.add_argument('page'); x.add_argument('out'); x.add_argument('--slug', required=True); x.add_argument('--panels', type=int, help='how many scenes to show, from 1'); x.add_argument('--theme', choices=('gallery', 'cinema', 'soft'), help='a look of its own; without it the player matches the page'); x.add_argument('--width', type=int, help='largest width in pixels'); x.add_argument('--public', help='for a blog system: its folder of static files, such as public or static'); x.add_argument('--base', default='', help='with --public: the path the site lives under, such as /blog'); x.set_defaults(f=embed)
x = c.add_parser('update', help='put the newest player in a site\'s goodpart folder'); x.add_argument('folder'); x.set_defaults(f=update)
x = c.add_parser('check', help='test one film in a real browser'); x.add_argument('out'); x.add_argument('--slug', required=True); x.add_argument('--shots'); x.add_argument('--full', action='store_true', help='for work on the component itself: every step in a real browser, about 7 minutes'); x.set_defaults(f=check)
if __name__ == '__main__':
    for o in (sys.stdout, sys.stderr): o.reconfigure(encoding='utf-8', errors='replace')          # Windows 的終端機預設不是 UTF-8
    a = p.parse_args()
    if not re.fullmatch(r'\w[\w.-]*', getattr(a, 'slug', 'x')): die('--slug must be one folder name: letters, digits, hyphens, dots and underscores, such as my-film')   # 之後會清空同名資料夾，所以不可是 . 或 ..，也不可含斜線
    if np is None and a.f not in (doctor, setup, preview, update, embed): die('Some tools are missing. Run "goodpart.py setup"')
    a.f(a)
