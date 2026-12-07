"""Reproducible, offline static build. React is already bundled in vendor/."""
from pathlib import Path
import shutil
import base64
import re
import json
import hashlib
from generate_motion import generate
from generate_typography import generate as generate_typography
from generate_touch_charts import generate as generate_touch_charts

root = Path(__file__).resolve().parents[1]
generate()
generate_typography()
generate_touch_charts()
# Version every deployed dependency together: a cached stylesheet/module must
# never mix with a freshly deployed entry point. Standalone HTML stays inline.
fingerprint = hashlib.sha256()
for entry in [root / 'index.html', Path(__file__).resolve()] + sorted(p for folder in ['src', 'vendor', 'public/assets'] for p in (root / folder).rglob('*') if p.is_file()):
    fingerprint.update(entry.relative_to(root).as_posix().encode())
    fingerprint.update(entry.read_bytes())
revision = fingerprint.hexdigest()[:16]
dist = root / 'dist'
dist.mkdir(exist_ok=True)
shutil.copy2(root / 'index.html', dist / 'index.html')
for name in ['src', 'vendor']:
    shutil.copytree(root / name, dist / name, dirs_exist_ok=True)
shutil.copytree(root / 'public' / 'assets', dist / 'assets', dirs_exist_ok=True)
for file in (dist / 'src').rglob('*.js'):
    code = file.read_text()
    code = re.sub(r"(from\s+['\"])(\.{1,2}/[^'\"]+\.(?:js|mjs))(['\"])", lambda match: match[1] + match[2] + '?v=' + revision + match[3], code)
    if file.name == 'App.js':
        code = code.replace('const asset = name => ASSETS + name;', 'const asset = name => ASSETS + name + "?v=' + revision + '";')
    file.write_text(code)
for file in (dist / 'src').rglob('*.css'):
    css_dist = re.sub(r'(?:\.\./)+assets/[^\s\)\'\"]+', lambda match: match[0] + '?v=' + revision, file.read_text())
    file.write_text(css_dist)
entry = dist / 'index.html'
entry.write_text(re.sub(r'((?:href|src)="\.\/(?:src|assets)/[^"?]+)(")', lambda match: match[1] + '?v=' + revision + match[2], entry.read_text()))

# A second, self-contained build can be opened directly without a local server.
# Its imagery and fonts are the exact same local files as the standard build.
css = (root / 'src/styles.css').read_text()
css += '\n' + (root / 'src/around.css').read_text()
css += '\n' + (root / 'src/my.css').read_text()
css += '\n' + (root / 'src/tabs/touch.css').read_text()
css += '\n' + (root / 'src/typography.css').read_text()
motion_css = (root / 'src/motion.css').read_text()
app = (root / 'src/App.js').read_text()
flow = (root / 'src/flow.js').read_text().replace('export const ', 'const ').replace('export function ', 'function ')
layout = re.sub(r'^import .*?;\n', '', (root / 'src/layout.js').read_text(), flags=re.M).replace('export function ', 'function ')
room_scan = re.sub(r'^import .*?;\n', '', (root / 'src/room-scan.js').read_text(), flags=re.M).replace('export function ', 'function ').replace('const h = React.createElement;\n', '')
around_flow = (root / 'src/around-flow.js').read_text().replace('export const ', 'const ').replace('export function ', 'function ')
around = re.sub(r'^import .*?;\n', '', (root / 'src/around.js').read_text(), flags=re.M).replace('export function ', 'function ')
my_flow = (root / 'src/my-flow.js').read_text().replace('export const ', 'const ').replace('export function ', 'function ')
my = re.sub(r'^import .*?;\n', '', (root / 'src/my.js').read_text(), flags=re.M).replace('export function ', 'function ')
touch = re.sub(r'^import .*?;\n', '', (root / 'src/tabs/touch.js').read_text(), flags=re.M).replace('export function ', 'function ').replace('export const ', 'const ')
touch_dependencies = []
for name in ['touch-assets.js', 'touch-flow.js', 'touch-demo.js', 'touch-condition.js', 'touch-cache.js', 'touch-chart-data.js', 'touch-pages.js']:
    touch_dependencies.append(re.sub(r'^import .*?;\n', '', (root / 'src/tabs' / name).read_text(), flags=re.M).replace('export function ', 'function ').replace('export const ', 'const '))
# Keep module-local h/hooks isolated in the single-file preview.
touch = 'const { TouchTab, touchNavigationTarget, TOUCH_OVERLAY_PARENTS } = (() => {\n' + '\n'.join(touch_dependencies) + '\n' + touch + '\nreturn { TouchTab, touchNavigationTarget, TOUCH_OVERLAY_PARENTS };\n})();'
runtime = (root / 'vendor/react.mjs').read_text()
runtime = runtime.replace('export const ', 'const ')
runtime = runtime.replace('export default React;', '')
app = re.sub(r'^import .*?;\n', '', app, flags=re.M)
app = app.replace('export function ', 'function ')
app = app.replace("const ASSETS = './assets/';", 'const ASSETS = "";')
embedded_assets = {}

mime_types = {'.svg': 'image/svg+xml', '.ttf': 'font/ttf', '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.mp4': 'video/mp4'}
for asset in (root / 'public/assets').rglob('*'):
    if not asset.is_file() or asset.suffix not in mime_types:
        continue
    asset_key = asset.relative_to(root / 'public/assets').as_posix()
    data = 'data:' + mime_types[asset.suffix] + ';base64,' + base64.b64encode(asset.read_bytes()).decode()
    css = re.sub(r'(?:\.\./)+assets/' + re.escape(asset_key), lambda _: data, css)
    app = app.replace("ASSETS + '" + asset_key + "'", repr(data))
    if asset.suffix not in ('.ttf', '.woff2'):
        embedded_assets[asset_key] = data
app = app.replace('const asset = name => ASSETS + name;', 'const EMBEDDED_ASSETS = ' + json.dumps(embedded_assets) + ';\nconst asset = name => EMBEDDED_ASSETS[name];')

html = (root / 'index.html').read_text()
html = re.sub(r'    <link rel="preload"[^>]*>\n', '', html)
# The desktop phone-frame stage is for the hosted site only; the standalone file stays full screen.
html = html.replace('    <link rel="stylesheet" href="./src/stage.css" />\n', '').replace('    <script src="./src/stage.js"></script>\n', '')
html = html.replace('<link rel="stylesheet" href="./src/styles.css" />', '<style>' + css + '</style>')
html = html.replace('<link rel="stylesheet" href="./src/around.css" />', '')
html = html.replace('<link rel="stylesheet" href="./src/my.css" />', '')
html = html.replace('<link rel="stylesheet" href="./src/tabs/touch.css" />', '')
html = html.replace('<link rel="stylesheet" href="./src/typography.css" />', '')
html = html.replace('<link rel="stylesheet" href="./src/motion.css" />', '<style>' + motion_css + '</style>')
html = html.replace('<script type="module" src="./src/App.js"></script>', '<script type="module">\n' + runtime + '\n' + flow + '\n' + layout + '\n' + room_scan + '\n' + around_flow + '\n' + around + '\n' + my_flow + '\n' + my + '\n' + touch + '\n' + app + '\n</script>')
(root / 'saerock-preview.html').write_text(html)
for name, route in [('saerock-home-preview.html', '/home'), ('saerock-around-preview.html', '/around'), ('saerock-my-preview.html', '/my'), ('saerock-touch-preview.html', '/touch')]:
    (root / name).write_text(html.replace('<script type="module">', '<script>if (!location.hash) location.hash = "' + route + '";</script>\n<script type="module">', 1))
print(f'Built: {dist}')
print(f'Standalone: {root / "saerock-preview.html"}')
