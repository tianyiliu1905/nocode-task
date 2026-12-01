"""Install vendored QingIcon line assets without changing official path geometry."""
from pathlib import Path
import json,re,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parent.parent
mapping=json.loads((root/'assets/qingicon/manifest.json').read_text())
for key,name in mapping.items():
 p=root/'assets'/f'{key}.svg'
 old=ET.fromstring(p.read_text()) if p.exists() else None
 s=(root/'assets/qingicon'/f'{name}.svg').read_text()
 s=re.sub(r'width="24"',f'width="{old.get("width","24") if old is not None else 24}"',s,count=1)
 s=re.sub(r'height="24"',f'height="{old.get("height","24") if old is not None else 24}"',s,count=1)
 s=s.replace('stroke="black"','stroke="#fff"' if key=='c2641' else 'stroke="#202020"').replace('stroke-width="2"','stroke-width="1.5"')
 p.write_text(s)
print(f'Installed {len(mapping)} QingIcon assets')
