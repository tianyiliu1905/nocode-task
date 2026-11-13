"""Rebuild icons.html from SVG assets referenced by the application."""
from pathlib import Path
import re,json,html
root=Path(__file__).resolve().parent.parent
page=(root/'index.html').read_text();js=(root/'interactions.js').read_text()
names={'e8e5c':'折叠侧栏','68c86':'下拉','33465':'首页','a76c2':'作品集','ba5a7':'项目 / 模板','61807':'收藏','7b886':'最近查看','e851d':'分享给我的','e6619':'添加附件','5e394':'组件','899cd':'添加设计稿','2d549':'优化描述','2be8c':'应用模板','c2641':'发送','dce72':'输入框角标','14f56':'项目分组','1ce68':'搜索','24b66':'新建模板','55488':'关闭','5b83a':'新建作品','749f0':'删除','8f001':'项目设置','aa244':'团队设置','b9d7b':'创建作品','cd3fe':'收藏作品','d7fc4':'新建项目'}
nav={'e8e5c','68c86','33465','a76c2','ba5a7','61807','7b886','e851d'}
compose={'e6619','5e394','899cd','2d549','2be8c','c2641','dce72'}
refs=set(re.findall(r'assets/([\w-]+)\.svg',page+js))|set(re.findall(r"icon\('([^']+)'",js))
items=[]
for key in sorted(refs):
 if key in {'slogan','31f1a'}:continue
 path=root/'assets'/f'{key}.svg'
 if not path.exists():raise FileNotFoundError(path)
 items.append(dict(name=names.get(key,key),group='导航' if key in nav else '创作' if key in compose else '管理操作',path=f'assets/{key}.svg',svg=path.read_text()))
chrome_names=['侧栏','后退','前进','锁定','刷新','分享','新标签页','标签页概览']
for name,svg in zip(chrome_names,re.findall(r'<svg class="chrome-icon[^>]*>.*?</svg>',page)):
 svg=svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" fill="none" stroke="#666" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" ',1)
 items.append(dict(name=name,group='浏览器控件',path='index.html · 内联 SVG',svg=svg))
template=(root/'scripts/icon-catalog-template.html').read_text()
(root/'icons.html').write_text(template.replace('__ICONS__',json.dumps(items,ensure_ascii=False).replace('</','<\\/')))
print(f'Collected {len(items)} icons into icons.html')
