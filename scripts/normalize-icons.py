"""Unified 24px icon geometry; keep native display sizes used by the app."""
from pathlib import Path
import re,xml.etree.ElementTree as ET
root=Path(__file__).resolve().parent.parent
box='<rect x="2.75" y="2.75" width="18.5" height="18.5" rx="2"/>'
cube='<path d="m11 2.95-7.25 4.2a2 2 0 0 0-1 1.73v6.24a2 2 0 0 0 1 1.73l7.25 4.2a2 2 0 0 0 2 0l7.25-4.2a2 2 0 0 0 1-1.73V8.88a2 2 0 0 0-1-1.73L13 2.95a2 2 0 0 0-2 0ZM3.1 7.7 12 12.8l8.9-5.1M12 12.8v8.4"/>'
star='<path d="m12 3 2.7 5.5 6.1.9c.5.1.7.7.3 1.1l-4.4 4.3 1 6c.1.5-.4.9-.9.6L12 18.6l-5.4 2.8c-.5.3-1-.1-.9-.6l1-6-4.4-4.3c-.4-.4-.2-1 .3-1.1l6.1-.9L11.4 3c.2-.5 1-.5 1.2 0"/>'
folder='<path d="M2.75 19.25v-14a2 2 0 0 1 2-2h4.1a2 2 0 0 1 1.4.6l2.3 2.3a2 2 0 0 0 1.4.6h5.3a2 2 0 0 1 2 2v10.5a2 2 0 0 1-2 2H4.75a2 2 0 0 1-2-2Z"/>'
plus='<path d="M8 12h8m-4-4v8"/>'
shapes={
'33465':'<path d="M4.75 2.75h14.5a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4.4L12 21.25l-2.85-2.5h-4.4a2 2 0 0 1-2-2v-12a2 2 0 0 1 2-2Z"/>'+plus,
'a76c2':'<path d="M12 4.75C9.5 3 6.5 2.75 2.75 2.75v17.5c3.75 0 6.75.25 9.25 1 2.5-.75 5.5-1 9.25-1V2.75c-3.75 0-6.75.25-9.25 2ZM12 4.75v16.5"/>',
'ba5a7':cube,'24b66':cube,'2be8c':cube,'61807':star,'cd3fe':star,
'7b886':'<circle cx="12" cy="12" r="9.25"/><path d="M12 6.75V12l4 2.5"/>',
'e851d':'<circle cx="8.5" cy="7" r="3.75"/><path d="M2.75 20.75v-2a5.75 5.75 0 0 1 11.5 0v2Zm12-17.3a3.75 3.75 0 0 1 0 7.1m2 3a5.5 5.5 0 0 1 4.5 5.2v2h-3.5"/>',
'e8e5c':box+'<path d="M8.5 2.75v18.5m8-13-3.5 3.75 3.5 3.75"/>',
'68c86':'<path d="m5.5 9 6.5 6 6.5-6"/>',
'e6619':'<path d="m18.8 12-7.6 7.6a5 5 0 0 1-7.1-7.1l8.8-8.8a3.5 3.5 0 0 1 5 5l-8.5 8.5a2 2 0 0 1-2.8-2.8l8-8"/>',
'5e394':'<path d="m11 3-7.6 4.1a1.25 1.25 0 0 0 0 2.2l7.6 4.1a2 2 0 0 0 2 0l7.6-4.1a1.25 1.25 0 0 0 0-2.2L13 3a2 2 0 0 0-2 0ZM2.75 13l8.25 4.5a2 2 0 0 0 2 0L21.25 13M2.75 17l8.25 4.2a2 2 0 0 0 2 0l8.25-4.2"/>',
'899cd':'<rect x="2.75" y="7.5" width="18.5" height="9" rx="3" transform="rotate(45 12 12)"/><rect x="2.75" y="7.5" width="18.5" height="9" rx="3" transform="rotate(-45 12 12)"/>',
'2d549':'<path d="m7 17 10-10a1.5 1.5 0 0 1 2 2L9 19a1.5 1.5 0 0 1-2-2Zm8-8 2 2M5 2.75v4.5M2.75 5h4.5m11-2.25v3.5m-1.75-1.75H20M3 13H1.75M12 3V1.75M20 16h2.25M15 21v1.25"/>',
'c2641':'<path d="M12 21.25V2.75m-7 7 7-7 7 7"/>',
'dce72':'<path d="m8 4 12 12M4 8l12 12"/>',
'14f56':folder,'d7fc4':folder+'<path d="M8 14h8m-4-4v8"/>',
'1ce68':'<circle cx="10.5" cy="10.5" r="7.75"/><path d="m16 16 5.25 5.25"/>',
'55488':'<path d="m5 5 14 14M19 5 5 19"/>',
'5b83a':box+plus,'b9d7b':box+plus,
'749f0':'<path d="M3 6.75h18M8.5 6.75v-2a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2M5 6.75l.8 12.6a2 2 0 0 0 2 1.9h8.4a2 2 0 0 0 2-1.9L19 6.75M10 11v6m4-6v6"/>',
'8f001':'<path d="m9 3-.8 3-3 .8-1.7 3 2.2 2.2-.8 3 2.2 2.2 3-.8 2.2 2.2 3-1.7.8-3 3-.8v-3l-3-.8-.8-3-3-1.7L12 6.8 9 6Z" transform="translate(0 1)"/><circle cx="12" cy="12" r="3"/>',
'aa244':'<path d="M3 21.25V4.75a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16.5M15 8h4a2 2 0 0 1 2 2v11.25M7 7h4M7 11h4M7 15h4M2.75 21.25h18.5"/>'}
# Gear uses rounded lobes; the contour shares the 2-unit corner vocabulary.
shapes['8f001']='<path d="m9 3-.5 2.3-2 .9-2.1-.8-2 3.4L4.2 10v2l-1.8 1.2 2 3.4 2.1-.8 2 .9L9 19h4l.5-2.3 2-.9 2.1.8 2-3.4-1.8-1.2v-2l1.8-1.2-2-3.4-2.1.8-2-.9L13 3Z" transform="translate(1 1)"/><circle cx="12" cy="12" r="3"/>'
# Bounds measured in the rendered SVG catalog; fit the longest outline axis
# to 20 units including the 1.5 stroke, then center without stretching.
measured = {
 '14f56':(2.75,3.25,18.5,18),'d7fc4':(2.75,3.25,18.5,18),
 '24b66':(2.75,2.68205,18.5,18.6359),'ba5a7':(2.75,2.68205,18.5,18.6359),'2be8c':(2.75,2.68205,18.5,18.6359),
 '2d549':(1.75,1.75,20.5,20.5),'5e394':(2.743717,2.732051,18.512568,18.735901),
 '61807':(2.087211,2.625,19.22558,18.878336),'cd3fe':(2.087211,2.625,19.22558,18.878336),
 '899cd':(2.277282,2.277282,19.445438,19.445438),'8f001':(3.4,4,17.2,16),
 'e6619':(2.62954,2.664466,16.305996,18.405991), 'e851d':(2.75,3.25,18.5,17.5)
}
for key,(x,y,w,h) in measured.items():
 scale=18.5/max(w,h);tx=12-(x+w/2)*scale;ty=12-(y+h/2)*scale
 shapes[key]=f'<g transform="translate({tx:.6f} {ty:.6f}) scale({scale:.6f})" stroke-width="{1.5/scale:.6f}">{shapes[key]}</g>'
for key,body in shapes.items():
 p=root/'assets'/f'{key}.svg';old=ET.fromstring(p.read_text());w=old.get('width','24');h=old.get('height','24');color='#fff' if key=='c2641' else '#202020'
 p.write_text(f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 24 24" fill="none" stroke="{color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">{body}</svg>\n')
chrome=[box+'<path d="M8.5 2.75v18.5"/>','<path d="m15 3-9 9 9 9"/>','<path d="m9 3 9 9-9 9"/>','<rect x="5" y="10" width="14" height="11.25" rx="2"/><path d="M8 10V6.75a4 4 0 0 1 8 0V10"/>','<path d="M20 8a9 9 0 1 0 0 8M20 3v5h-5"/>','<path d="M7 9H4.75a2 2 0 0 0-2 2v8.25a2 2 0 0 0 2 2h14.5a2 2 0 0 0 2-2V11a2 2 0 0 0-2-2H17M12 15V2.75m-4 4 4-4 4 4"/>','<path d="M12 2.75v18.5M2.75 12h18.5"/>','<rect x="7" y="2.75" width="14.25" height="14.25" rx="2"/><path d="M3 7v12.25a2 2 0 0 0 2 2H17"/>']
p=root/'index.html';s=p.read_text();i=iter(chrome)
def replace(m):
 cls=re.search(r'class="([^"]+)"',m.group()).group(1)
 return f'<svg class="{cls}" viewBox="0 0 24 24" aria-hidden="true">{next(i)}</svg>'
s=re.sub(r'<svg class="chrome-icon[^>]*>.*?</svg>',replace,s)
s=s.replace('.svg?v=rounded-contours','.svg?v=consistent-icons').replace('interactions.js?v=rounded-contours','interactions.js?v=consistent-icons');p.write_text(s)
p=root/'interactions.js';s=p.read_text().replace('.svg?v=rounded-contours','.svg?v=consistent-icons');p.write_text(s)
print('Normalized 26 app icons and 8 toolbar icons to a 24-unit canvas / 1.5-unit stroke.')
