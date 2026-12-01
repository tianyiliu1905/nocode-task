"""Bundle the official Light SVG exports for offline playback."""
from pathlib import Path
import json

root = Path(__file__).resolve().parent.parent
assets = root / 'assets/icons/generative-icons'
manifest = json.loads((assets / 'manifest.json').read_text())
icons = {}
for path in sorted((assets / 'animated').glob('*.svg')):
    icon = manifest['icons'][path.stem]
    action = next(m for m in icon['motions'] if m['motionId'] == 'light')
    def duration(m):
        return max(min(m['frames'] - 1, round(m['active'] * m['fps'] + .499)), m['rest']) / m['fps']
    icons[path.stem] = dict(svg=path.read_text(), stateful=icon['stateful'],
                            forward=duration(action),
                            reverse=duration(action['reverse']) if icon['stateful'] else 0)
(root / 'icons-motion-data.js').write_text(
    '/* Official Generative Icons Light exports — MIT; see assets/icons/generative-icons/LICENSE. */\n'
    + 'window.GenerativeIconMotionData=' + json.dumps(icons) + ';\n')
print(f'Bundled {len(icons)} Light animations')
