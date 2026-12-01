"""Translate original Figma layer transforms and easing into CSS keyframes."""
from pathlib import Path
import json

ROOT = Path(__file__).resolve().parents[1]

def multiply(a, b):
    return [
        [a[0][0]*b[0][0]+a[0][1]*b[1][0], a[0][0]*b[0][1]+a[0][1]*b[1][1], a[0][0]*b[0][2]+a[0][1]*b[1][2]+a[0][2]],
        [a[1][0]*b[0][0]+a[1][1]*b[1][0], a[1][0]*b[0][1]+a[1][1]*b[1][1], a[1][0]*b[0][2]+a[1][1]*b[1][2]+a[1][2]],
    ]

def inverse(a):
    det = a[0][0]*a[1][1]-a[0][1]*a[1][0]
    b = [[a[1][1]/det, -a[0][1]/det, 0], [-a[1][0]/det, a[0][0]/det, 0]]
    b[0][2] = -b[0][0]*a[0][2]-b[0][1]*a[1][2]
    b[1][2] = -b[1][0]*a[0][2]-b[1][1]*a[1][2]
    return b

def keyframe_matrix(base, target):
    matrix = base['relativeTransform']
    corners = [(matrix[0][0]*x+matrix[0][1]*y+matrix[0][2], matrix[1][0]*x+matrix[1][1]*y+matrix[1][2])
               for x in [0, base['width']] for y in [0, base['height']]]
    crop = [[1,0,min(x for x,y in corners)], [0,1,min(y for x,y in corners)]]
    scale = [[target['width']/base['width'],0,0], [0,target['height']/base['height'],0]]
    m = multiply(multiply(multiply(target['relativeTransform'],scale),inverse(matrix)),crop)
    values = [m[0][0],m[1][0],m[0][1],m[1][1],m[0][2],m[1][2]]
    return 'matrix(' + ','.join(f'{v:.8f}' for v in values) + ')'

def generate():
    geometry = json.loads((ROOT/'scripts/character-geometry.json').read_text())
    rotation = json.loads((ROOT/'scripts/spinner-track.json').read_text())
    # All times and easings are the original component variant transitions.
    phases = [(0,0,'linear'),(1000,0,'ease-in'),(1080,1,'linear'),(1090,1,'ease-out'),
              (1210,2,'linear'),(1710,2,'ease-in-out'),(2410,3,'linear'),(3410,3,'ease-in'),
              (3490,4,'linear'),(3500,4,'ease-out'),(3620,5,'linear'),(4120,5,'ease-in-out'),(4820,0,'linear')]
    css = ['/* Generated from original Figma component coordinates. Do not hand-edit. */']
    for index, part in enumerate(['face','eye2','eye1','leaf']):
        base = geometry[0]['layers'][index]
        transforms = [keyframe_matrix(base, state['layers'][index]) for state in geometry]
        css.append(f'.character-{part} {{ transform: {transforms[0]}; animation-name: character-{part}; }}')
        css.append('@keyframes character-' + part + ' {')
        for ms, state, easing in phases:
            css.append(f'  {ms/4820*100:.8f}% {{ transform: {transforms[state]}; animation-timing-function: {easing}; }}')
        css.append('}')
    css.append('@keyframes figma-spinner {')
    css += [f'  {i/(len(rotation)-1)*100:.8f}% {{ transform: rotate({deg}deg); }}' for i,deg in enumerate(rotation)]
    css.append('}')
    (ROOT/'src/motion.css').write_text('\n'.join(css)+'\n')

if __name__ == '__main__':
    generate()
