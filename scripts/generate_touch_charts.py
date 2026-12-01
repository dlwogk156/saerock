"""Recover the full original chart viewport and the authored orb variant motion.

The original SVG export only includes children visible inside the parent clip.
Its curve already spans all twelve months; restore missing guides from the
original layout and render the labels as live SUIT text without stretching.
The waveform has no authored motion (get_motion_context returned nodes=[]).
"""
from pathlib import Path
import copy
import json
import xml.etree.ElementTree as ET

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'public/assets/touch'
NS = 'http://www.w3.org/2000/svg'
ET.register_namespace('', NS)


def generate():
    layout = json.loads((ROOT / 'scripts/touch-year-layout.json').read_text())
    source = json.loads((ROOT / 'scripts/touch-graph-source.json').read_text())
    svg = ET.fromstring((ASSETS / 'yearly-graph.svg').read_text())
    paths = svg.findall('{%s}path' % NS)
    assert len(paths) == 13, 'Original clipped yearly SVG structure changed'
    full = ET.Element('{%s}svg' % NS, {'width': '800', 'height': '184', 'viewBox': '0 0 800 184', 'fill': 'none'})
    guides = [c for c in layout['children'] if c['type'] == 'LINE' and c['name'].endswith('안내선')]
    assert len(guides) == 12
    for guide in guides:
        element = copy.deepcopy(paths[0])
        element.set('transform', 'translate(%g 0)' % (guide['x'] - guides[0]['x']))
        element.set('data-node-id', guide['id'])
        full.append(element)
    for element in paths[5:8]:
        full.append(copy.deepcopy(element))
    full.append(copy.deepcopy(svg.find('{%s}defs' % NS)))
    (ASSETS / 'yearly-graph-full.svg').write_text(ET.tostring(full, encoding='unicode') + '\n')

    months = [{'label': c['name'], 'node': c['id'], 'x': c['x'], 'y': c['y'], 'width': c['w'], 'height': c['h']}
              for c in layout['children'] if c['type'] == 'TEXT' and c['name'].endswith('월')]
    assert len(months) == 12
    (ROOT / 'src/tabs/touch-chart-data.js').write_text('// Generated from original Figma graph coordinates.\nexport const TOUCH_YEAR_MONTHS = ' + json.dumps(months, ensure_ascii=False, indent=2) + ';\n')

    orb = ET.fromstring((ASSETS / 'analysis-orange-orb-source.svg').read_text())
    rect = orb.find('.//{%s}rect' % NS)
    offset_x, offset_y = float(rect.get('x')), float(rect.get('y'))
    # Four authored variants: 10ms AFTER_TIMEOUT then 1600ms ease-in-out each.
    duration_ms = 4 * (10 + 1600)
    variants = [next(n for n in source if n['id'] == node) for node in ['884:14734', '884:14738', '884:14742']]
    style = ET.Element('{%s}style' % NS)
    rules = []
    for letter in ['A', 'B', 'C']:
        group = next(n for n in orb.iter() if n.get('id') == 'blob ' + letter)
        circle = group.find('{%s}circle' % NS)
        initial = (float(circle.get('cx')), float(circle.get('cy')), float(circle.get('r')))
        frames = [initial]
        for variant in variants:
            child = next(c for c in variant['children'] if c['name'] == 'blob ' + letter)
            frames.append((offset_x + child['x'] + child['w'] / 2, offset_y + child['y'] + child['h'] / 2, child['w'] / 2))
        rules.append('[id="blob %s"] circle { animation: touch-source-orb-%s %gs ease-in-out infinite; }' % (letter, letter, duration_ms / 1000))
        rules.append('@keyframes touch-source-orb-%s {' % letter)
        for index, (cx, cy, radius) in enumerate(frames):
            start = index * 25
            rules.append('  %g%%, %.8f%% { cx: %.6fpx; cy: %.6fpx; r: %.6fpx; }' % (start, start + 10 / duration_ms * 100, cx, cy, radius))
        rules.append('  100%% { cx: %.6fpx; cy: %.6fpx; r: %.6fpx; }' % initial)
        rules.append('}')
    rules.append('@media (prefers-reduced-motion: reduce) { circle { animation: none !important; } }')
    style.text = '\n' + '\n'.join(rules) + '\n'
    orb.insert(0, style)
    (ASSETS / 'analysis-orange-orb.svg').write_text(ET.tostring(orb, encoding='unicode') + '\n')


if __name__ == '__main__':
    generate()
