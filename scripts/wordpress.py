"""做 WordPress 外掛的壓縮檔：out/goodpart-wordpress.zip。版本號以 package.json 為準。"""
import json, re, subprocess, sys, zipfile
from pathlib import Path

root = Path(__file__).resolve().parent.parent; src = root / 'integrations/wordpress'; out = root / 'out'; out.mkdir(exist_ok=True); v = json.loads((root / 'package.json').read_text('utf-8'))['version']
subprocess.run([sys.executable, src / 'languages/make.py'], check=True)
for f, pat in (('goodpart.php', r'Version:\s+(\S+)'), ('goodpart.php', r"VERSION = '(.+?)'"), ('readme.txt', r'Stable tag: (\S+)')):
    if re.search(pat, (src / f).read_text('utf-8'))[1] != v: raise SystemExit(f'✗ {f} 的版本不是 {v}')
if re.search(r"'tested'\s+=> '(.+?)'", (src / 'goodpart.php').read_text('utf-8'))[1] != re.search(r'Tested up to: (\S+)', (src / 'readme.txt').read_text('utf-8'))[1]: raise SystemExit('✗ goodpart.php 和 readme.txt 的 WordPress 版本不同')
z = out / 'goodpart-wordpress.zip'
with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as o:
    for f in ('goodpart.php', 'block.json', 'editor.js', 'readme.txt', *(str(p.relative_to(src)) for p in sorted(src.glob('languages/*.json')))): o.write(src / f, f'goodpart/{f}')
    o.write(root / 'dist/good-part.min.js', 'goodpart/good-part.js'); o.write(root / 'LICENSE.txt', 'goodpart/LICENSE.txt')
print(f'✓ {z}（{z.stat().st_size / 1024:.0f} KB）')
