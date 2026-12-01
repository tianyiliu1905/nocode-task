"""Build the local catalog from the Generative Icons SVGs used by the demo."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent.parent
items=[dict(name=p.stem,group='Generative Icons · Outline',path=str(p.relative_to(root)),svg=p.read_text()) for p in sorted((root/'assets/icons/generative-icons').glob('*.svg'))]
template=(root/'scripts/icon-catalog-template.html').read_text()
(root/'icons.html').write_text(template.replace('__ICONS__',json.dumps(items,ensure_ascii=False).replace('</','<\\/')))
print(f'Collected {len(items)} Generative Icons into icons.html')
