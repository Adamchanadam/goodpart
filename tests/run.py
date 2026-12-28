"""一次跑齊。平常約 3 分鐘；--full 另對三個範例跑完整驗收，再加約 30 分鐘。"""
import os, shutil, subprocess, sys
from pathlib import Path

root = Path(__file__).resolve().parent.parent; jobs = [('健康檢查', ['tests/health.py']), ('手機手勢', ['tests/gestures.py']), ('滑鼠和鍵盤', ['tests/mouse.py']), ('套件和語言', ['tests/package.py'])]
if '--full' in sys.argv:
    gp = 'skills/good-part/scripts/goodpart.py'; out = root / 'out'; shutil.rmtree(out, ignore_errors=True); shutil.copytree(root / 'examples', out); shutil.copy(root / 'dist/good-part.js', out)
    for n in ('caminandes', 'moon-tour', 'trip-1902'): jobs += [(f'完整驗收 {n}', [gp, 'check', str(out), '--slug', n, '--full', '--shots', str(root / 'shots' / n)])]
if os.environ.get('GP_BROWSER', 'chromium') != 'chromium': jobs = [j for j in jobs if j[0] != '手機手勢']      # 多點觸控只有 Chromium 模擬得到
bad = []
for name, cmd in jobs:
    print(f'—— {name}', flush=True)
    if subprocess.run([sys.executable, *cmd], cwd=root).returncode: bad.append(name)
print('全部通過' if not bad else '未通過：' + '、'.join(bad)); sys.exit(1 if bad else 0)
