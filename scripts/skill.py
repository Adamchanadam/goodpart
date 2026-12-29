"""做技能的壓縮檔：out/good-part.zip。發布時附上；用戶的 AI 下載它，不用 Git，也不用 Node.js。"""
import re, zipfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent; src = root / 'skills/good-part'; z = root / 'out/good-part.zip'; z.parent.mkdir(exist_ok=True)
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as o:
    for f in sorted(p for p in src.rglob('*') if p.is_file() and '__pycache__' not in p.parts): o.write(f, 'good-part/' + f.relative_to(src).as_posix())
    o.write(root / 'LICENSE.txt', 'good-part/LICENSE.txt')
v = re.search(r"static version = '(.+?)'", (src / 'assets/good-part.js').read_text('utf-8'))[1]; print(f'✓ {z}（{v}，{z.stat().st_size / 1024:.0f} KB）')
