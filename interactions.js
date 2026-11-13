/* Named-frame interaction prototype. All mutations are local to this browser. */
(() => {
'use strict';
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>[...r.querySelectorAll(q)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const key='nocode-interactions-v1', uid=()=>crypto.randomUUID();
// Resolve covers at render time so existing local data also gets the new artwork.
const coverCatalog=[
 ['analytics','经营数据看板'],['operations','云资源运维台'],['studio','设计工作室官网'],['platform','智能工作流平台'],
 ['crm','客户关系管理'],['finance','财务结算中心'],['hr','人才招聘工作台'],['logistics','供应链调度台'],['support','客户服务中心'],['commerce','零售经营后台'],['security','安全监测中心'],['research','用户研究资料库'],['energy','能源管理平台'],['architecture','建筑事务所官网'],['audio','声学产品官网'],['travel','精品酒店预订'],['developer','开发者平台'],['events','设计峰会官网']
];
const coverNames=coverCatalog.map(([name])=>name);
const sampleWorks=['经营数据看板','云资源运维台','设计工作室官网','智能工作流平台'];
const sampleProjects=['数据产品设计','企业服务体验','品牌与网站','AI 产品探索','运营增长工具','设计系统实践','协作与效率','概念实验'];
const fileCoverNames=['slides-strategy','slides-review','sheet-budget','sheet-progress','doc-research','doc-brief'];
function coverFor(item,offset=0){if(fileCoverNames.includes(item.cover))return 'assets/covers/file-'+item.cover+'.png';const hash=Array.from(String(item.id||item.name||'')).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);return 'assets/covers/web-cn-'+(coverNames.includes(item.cover)&&offset===0?item.cover:coverNames[(hash+offset)%coverNames.length])+'.png'}
const main=$('.main'), app=$('#app'), homeHTML=main.innerHTML;
const icon=(name,size=18)=>`<span class="fig-icon s${size}"><img src="assets/${name}.svg?v=consistent-icons" alt=""></span>`;
const btn=(text,action,cls='',id='')=>`<button type="button" class="ui-btn ${cls}" data-action="${action}" data-id="${esc(id)}">${text}</button>`;
const field=(name,label,value='',required=false,type='text',placeholder='')=>`<label class="field"><span>${required?'<b class="required">*</b> ':''}${label}</span><input name="${name}" type="${type}" value="${esc(value)}" ${required?'required':''} placeholder="${esc(placeholder)}" maxlength="500"></label>`;
const empty=message=>`<div class="empty">${message}</div>`;
const member=()=>({id:uid(),name:'刘天宜',mis:'liutianyi06',role:'负责人',owner:true});
function seed(){
 const teams=['刘天宜','质效设计组','外卖c端app','hackathon小队'].map((name,i)=>({id:'t'+i,name,members:[member()]}));
 const projects=Array.from({length:8},(_,i)=>({id:'p'+i,team:'t0',name:sampleProjects[i],description:'',mine:i<6,members:[member()]}));
 const titles=sampleWorks;
 const works=titles.map((name,i)=>({id:'w'+i,team:'t0',project:i<2?'p0':'p2',name,cover:coverNames[i],type:i<2?'Website':'Tool',image:['9522e.png','0ccbb.png','d7de1.png','b43c3.png'][i],crop:['crop-one','','crop-three','crop-four'][i],owner:i===3?'宜宝':'刘天宜',mine:i!==3,status:i===3?'草稿':'已发布',favorite:i<2,shared:i===3,viewed:0,created:4-i}));
 const templates=['经营数据看板模板','智能工作流官网模板'].map((name,i)=>({id:'m'+i,team:'t0',name,cover:i===0?'analytics':'platform',description:i===0?'指标、趋势与业务明细的统一工作台':'面向智能产品的品牌展示与转化页面',projects:['p1'],repo:'',branch:'main',branchType:'',deploy:[],step:0}));
 return {version:1,team:'t0',teams,projects,works,templates,drafts:[{id:'d0',team:'t0',name:'hackathon-data-change',step:0,deploy:[],projects:[]},{id:'d1',team:'t0',name:'',step:0,deploy:[],projects:[]}]};
}
let state;try{state=JSON.parse(localStorage.getItem(key));if(state?.version!==1||!['teams','projects','works','templates','drafts'].every(k=>Array.isArray(state[k])))state=seed()}catch{state=seed()}
// Refresh only known starter content; keep user-created items and custom names.
if(!state.websiteCoverEdition){
 const oldNames=['大额单提报管理工具','融资咨询进展','智能机器人构建平台','数据展示页面'];
 state.works.forEach(w=>{const i=Number(w.id.replace(/^w/,''));if(/^w[0-3]$/.test(w.id)){w.cover=coverNames[i];if(w.name===oldNames[i])w.name=sampleWorks[i]}});
 state.projects.forEach(p=>{if(/^p[0-7]$/.test(p.id)&&['2025hackathon','c端营销会场'].includes(p.name))p.name=sampleProjects[Number(p.id.slice(1))]});
 state.templates.forEach(t=>{if(t.id==='m0'||t.id==='m1'){const i=Number(t.id.slice(1));t.cover=i===0?'analytics':'platform';if(['hackathon-ui-change','hackathon-dataset'].includes(t.name)){t.name=i===0?'经营数据看板模板':'智能工作流官网模板';t.description=i===0?'指标、趋势与业务明细的统一工作台':'面向智能产品的品牌展示与转化页面'}}});
 state.websiteCoverEdition=1;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
// Give every existing portfolio entry its own artwork, persisted by item ID.
if(state.uniqueCoverEdition!==3){
 const entries=[...state.works,...state.templates,...state.projects];
 entries.forEach((item,i)=>{const [cover,title]=coverCatalog[i%coverCatalog.length];item.cover=cover;if(state.templates.includes(item))item.description=({finance:'收支趋势、账户余额与发票明细',hr:'职位管理、候选人筛选与面试安排',logistics:'配送路线、运单追踪与车辆调度'})[cover]||title+'的页面布局与交互组件';item.name=title+(state.projects.includes(item)?' · 合集':state.templates.includes(item)?' · 模板':'');if(state.works.includes(item))item.type=['analytics','operations','crm','finance','hr','logistics','support','commerce','security','research','energy'].includes(cover)?'Tool':'Website';});
 state.uniqueCoverEdition=3;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
if(!state.fileMockupEdition){
 const examples=[['slides-strategy','产品体验升级方案','PPT'],['sheet-budget','项目预算表','Excel'],['doc-research','用户访谈摘要','Docs'],['slides-review','季度设计复盘','PPT'],['sheet-progress','设计进度表','Excel'],['doc-brief','设计需求说明','Docs']];
 const files=examples.map(([cover,name,type],i)=>({id:'file-example-'+cover,team:'t0',project:'',name,cover,type,owner:'刘天宜',mine:true,status:'已发布',favorite:false,viewed:0,created:20-i}));
 state.works.splice(2,0,...files.filter(f=>!state.works.some(w=>w.id===f.id)));
 state.fileMockupEdition=1;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
// Name the current demonstration workspace without losing its existing content.
if(!state.qualityTeamEdition){
 const active=state.teams.find(t=>t.id===state.team)||state.teams[0];
 const quality=state.teams.find(t=>t.name==='质效设计组');
 if(active&&active!==quality){if(quality)quality.name=active.name;active.name='质效设计组'}
 state.qualityTeamEdition=1;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
// Repository projects are distinct from the user's portfolio collections.
if(!state.repositoryProjectEdition){
 state.repositoryProjects=[];
 const purposes=[['产品 Demo','演示核心业务流程','demo/product','/overview'],['视觉修改用','调整页面布局与视觉细节','design/visual','/details'],['交互验证','验证表单与操作流程','design/interaction','/create'],['稳定基础版','从稳定版本开始探索','main','/']];
 const originals=state.templates.slice();
 originals.forEach((t,i)=>{
  const id='repository-'+t.id,name=t.name.replace(/ · 模板$/,'');
  state.repositoryProjects.push({id,team:t.team,name,cover:t.cover,description:t.description||'连接代码仓库，让产品、设计与研发协同迭代。',repo:t.repo||'',owner:'宜宝'});
  purposes.forEach(([name,description,branch,entry],j)=>{
   const template=j?{...t,id:'branch-'+t.id+'-'+j}:t;
   Object.assign(template,{repositoryProject:id,name,description,branch:j===0&&t.branch?t.branch:branch,entry,projects:[...t.projects]});
   if(j)state.templates.push(template);
  });
 });
 state.repositoryProjectEdition=1;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
// Refresh only the starter branch copy; preserve custom template names.
if(!state.friendlyTemplateCopyEdition){
 const copy={
  '产品 Demo':['产品 demo 用这个！','要演示产品流程，就从这里开始'],
  '视觉修改用':['想改样式？用这个','调调布局、颜色，让页面更好看'],
  '交互验证':['试试交互怎么走','点点表单和按钮，看看顺不顺手'],
  '稳定基础版':['从稳定版开始吧','想从现有版本接着改，就选它']
 };
 state.templates.forEach(t=>{if(t.repositoryProject&&copy[t.name]){const [name,description]=copy[t.name];Object.assign(t,{name,description})}});
 state.friendlyTemplateCopyEdition=1;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
// Give each sample repository its own task-oriented branch language.
if(!state.projectSpecificCopyEdition){
 const copy={
  finance:[
   ['结算流程，演示走起！','从账单到结算，把流程讲清楚'],
   ['账单页面再清爽点','调整金额、明细和状态的呈现'],
   ['试试对账顺不顺','走一遍筛选、核对和确认操作'],
   ['沿用这版结算后台','从现有财务页面开始改']
  ],
  hr:[
   ['招聘方案，用它演示','把职位到录用的过程串起来'],
   ['候选人页面改改看','让简历重点和面试反馈更好找'],
   ['面试安排，先跑一遍','试试邀约、排期和反馈流程'],
   ['从现有招聘台开始','保留熟悉的流程，接着优化']
  ],
  logistics:[
   ['调度方案，讲给大家看','用订单和路线演示配送方案'],
   ['运单信息再理一理','让进度、异常和负责人更清楚'],
   ['派单流程试试看','走一遍分配、改派和签收'],
   ['就在这版调度台上改','从现有订单和配送页面起步']
  ]
 };
 const slots={'demo/product':0,'design/visual':1,'design/interaction':2,'main':3};
 (state.repositoryProjects||[]).forEach(p=>{
  const entries=copy[p.cover];if(!entries)return;
  state.templates.filter(t=>t.repositoryProject===p.id).forEach(t=>{
   const slot=slots[t.branch]??['产品 demo 用这个！','想改样式？用这个','试试交互怎么走','从稳定版开始吧'].indexOf(t.name);
   if(slot!==undefined&&['产品 demo 用这个！','想改样式？用这个','试试交互怎么走','从稳定版开始吧'].includes(t.name)){
    [t.name,t.description]=entries[slot];
   }
  });
 });
 state.projectSpecificCopyEdition=1;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
// Split a few empty starter collections into standalone tasks; retain their source records.
if(!state.standaloneTaskEdition){
 const taskNames={research:'整理用户研究资料',energy:'优化能源管理看板',architecture:'设计建筑事务所官网'};
 state.projects.forEach(p=>{
  if(!taskNames[p.cover]||p.name!==coverCatalog.find(([cover])=>cover===p.cover)?.[1]+' · 合集'||state.works.some(w=>w.project===p.id)||state.templates.some(t=>t.projects.includes(p.id)))return;
  const id='collection-task-'+p.id;
  if(!state.works.some(w=>w.id===id))state.works.splice(2,0,{id,team:p.team,project:'',name:taskNames[p.cover],cover:p.cover,type:p.cover==='architecture'?'Website':'Tool',owner:p.members?.[0]?.name||'刘天宜',mine:p.mine,status:'草稿',favorite:false,viewed:0,created:Date.now()});
  p.splitIntoTask=id;
 });
 state.standaloneTaskEdition=1;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
// One pastel palette per identity, shared by the switcher, cards and member lists.
const avatarNames=[...new Set(['刘天宜',...state.teams.map(t=>t.name),...state.works.map(w=>w.owner),'宜宝',...[...state.teams,...state.projects].flatMap(t=>(t.members||[]).map(m=>m.name))])];
function catAvatar(name,klass='avatar'){
 let index=avatarNames.indexOf(name);if(index<0){index=avatarNames.length;avatarNames.push(name)}
 const hue=Math.round((155+index*137.508)%360),bg=`hsl(${hue} 55% 93%)`,fur=`hsl(${hue} 42% 70%)`;
 return `<svg class="${klass} cat-avatar" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><rect width="40" height="40" rx="10" fill="${bg}"/><path d="M8 42V29C8 22 8.5 12 10.5 8.5Q11.3 7 12.5 8.5L17 14Q21 12.5 25 14L26 7.5Q26.4 6.3 27.4 7.5L30.5 15Q35 19 33.5 26Q32.5 31 28 33L29 42Z" fill="${fur}"/></svg>`;
}
function personAvatar(name,klass='person-img'){
 const known={'刘天宜':0,'宜宝':1,'林舟':2};
 const index=known[name]??Array.from(name||'').reduce((n,c)=>n+c.charCodeAt(0),0)%3;
 return `<img class="${klass} human-avatar" src="assets/avatars/person-${['mint','lavender','blue'][index]}.png?v=balanced-eyes" alt="${esc(name)}" title="${esc(name)}">`;
}
// Collaborators are display-only demo metadata, not access permissions.
const demoCollaborators={w0:['宜宝'],w1:['宜宝','林舟'],'file-example-slides-strategy':['宜宝','林舟'],'file-example-sheet-budget':['林舟'],p0:['宜宝','林舟'],p2:['宜宝']};
function peopleFor(item){return [...new Set([item.owner||item.members?.[0]?.name||'刘天宜',...(item.collaborators||demoCollaborators[item.id]||[]),...(item.members||[]).map(m=>m.name)])]}
function avatarStack(item){const people=peopleFor(item);return `<span class="avatar-stack" role="group" aria-label="${esc(people.join('、'))}">${people.slice(0,3).map(n=>personAvatar(n)).join('')}${people.length>3?`<span class="avatar-overflow">+${people.length-3}</span>`:''}</span>`}
let query='',mine=false,sort='new',status='全部',limit=6,creation=null,toastTimer;
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{toast('浏览器存储不可用，本次修改仅在当前页面保留')}}
function toast(message){const t=$('#toast');t.textContent=message;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,3200)}
const team=()=>state.teams.find(t=>t.id===state.team)||state.teams[0];
const route=()=>location.hash.slice(1)||'home';
function navigate(path){closePopover();query='';mine=false;status='全部';limit=6;if(route()===path)render();else location.hash=path}
const currentProjects=()=>state.projects.filter(p=>p.team===team().id&&!p.splitIntoTask);
function match(list){let a=list.filter(x=>x.name.toLowerCase().includes(query.toLowerCase())&&(!mine||x.mine!==false));if(sort==='name')a=a.slice().sort((a,b)=>a.name.localeCompare(b.name,'zh'));else if(sort==='old')a=a.slice().reverse();return a}
function searchBox(){return `<label class="search-box">${icon('1ce68',24)}<input type="search" id="search" aria-label="搜索" placeholder="搜索" value="${esc(query)}"></label>`}
function header(title,actions='',withSearch=true){return `<div class="screen-head">${title.startsWith('<')?title:`<h2>${title}</h2>`}<div class="head-actions">${withSearch?searchBox():''}${actions}</div></div>`}
function filters(withStatus=false,statusLabel='作品状态'){return `<div class="filters"><label><input type="checkbox" id="mine" ${mine?'checked':''}>我创建的</label>${withStatus?`<select id="status" aria-label="${esc(statusLabel)}">${['全部','已发布','草稿'].map(s=>`<option ${status===s?'selected':''}>${s}</option>`).join('')}</select>`:''}<select id="sort" aria-label="排序方式"><option value="new" ${sort==='new'?'selected':''}>默认排序</option><option value="old" ${sort==='old'?'selected':''}>最早创建</option><option value="name" ${sort==='name'?'selected':''}>名称排序</option></select></div>`}
const folderCoverColors={"assets/covers/web-cn-analytics.png":"#6f9755","assets/covers/web-cn-operations.png":"#347ab0","assets/covers/web-cn-studio.png":"#c6cc65","assets/covers/web-cn-platform.png":"#7967c9","assets/covers/web-cn-crm.png":"#509174","assets/covers/web-cn-finance.png":"#5479b8","assets/covers/web-cn-hr.png":"#9071c4","assets/covers/web-cn-logistics.png":"#4d9b8e","assets/covers/web-cn-support.png":"#72a563","assets/covers/web-cn-commerce.png":"#ed7c78","assets/covers/web-cn-security.png":"#c99445","assets/covers/web-cn-research.png":"#ad6879","assets/covers/web-cn-energy.png":"#55a577","assets/covers/web-cn-architecture.png":"#b6a087","assets/covers/web-cn-audio.png":"#7b8b9c","assets/covers/web-cn-travel.png":"#c39b79","assets/covers/web-cn-developer.png":"#7989ba","assets/covers/web-cn-events.png":"#af8ebc"};
function folderColor(item){return folderCoverColors[coverFor(item)]||"#b9c2be"}
const folderPreviewIndex=new Map();
function folderPreviews(p){
 const entries=[p,...state.works.filter(w=>w.project===p.id),...state.templates.filter(t=>t.team===p.team&&(!t.projects.length||t.projects.includes(p.id)))];
 return entries.filter((item,i)=>entries.findIndex(other=>coverFor(other)===coverFor(item))===i);
}
function folderArrow(p,direction){return `<button type="button" class="folder-arrow ${direction<0?'previous':'next'}" data-action="folder-preview" data-id="${esc(p.id)}" data-direction="${direction}" aria-label="${direction<0?'上':'下'}一个预览：${esc(p.name)}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" aria-hidden="true"><path d="${direction<0?'m14 7-5 5 5 5':'m10 7 5 5-5 5'}" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`}
function projectCard(p){const previews=folderPreviews(p),preview=previews[(folderPreviewIndex.get(p.id)||0)%previews.length];let works=state.works.filter(w=>w.project===p.id),templates=state.templates.filter(t=>t.team===p.team&&(!t.projects.length||t.projects.includes(p.id)));return `<article class="project-card folder-card" style="--folder-tint:${folderColor(preview)}"><div class="folder-preview"><button class="project-cover" data-action="project" data-id="${p.id}" aria-label="打开项目 ${esc(p.name)}"><span class="folder-sheet folder-sheet-back" aria-hidden="true"></span><span class="folder-sheet folder-sheet-middle" aria-hidden="true"></span><img src="${coverFor(preview)}" alt="${esc(preview.name)}首屏预览" loading="lazy"></button>${previews.length>1?folderArrow(p,-1)+folderArrow(p,1):''}</div><div class="project-meta"><svg class="folder-front" viewBox="0 0 300 128" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12Q0 1 12 1H174Q180 1 184 6L198 20Q202 24 210 24H288Q299 24 300 36V128H0Z" fill="white"/><path d="M0 12Q0 1 12 1H174Q180 1 184 6L198 20Q202 24 210 24H288Q299 24 300 36" fill="none" stroke="#dedede" vector-effect="non-scaling-stroke"/></svg><div><span class="collection-label">合集</span><button class="project-name" data-action="project" data-id="${p.id}">${esc(p.name.replace(/\s*·\s*合集$/,''))}</button><div class="project-count folder-people"><span>${works.length}作品 ${templates.length}模板</span></div></div><button class="icon-btn" data-action="project-settings" data-id="${p.id}" aria-label="设置 ${esc(p.name)}">${icon('8f001',24)}</button></div></article>`}
function workPreview(w){
 const kind=({PPT:'slides',Excel:'sheet',Docs:'document'})[w.type]||'mac';
 const bar=kind==='sheet'?'<div class="mock-toolbar"><span class="mock-app-dot"></span><span>工作簿</span><span class="mock-toolbar-line"></span></div>':kind==='slides'?'<div class="mock-toolbar"><span class="mock-app-dot"></span><span>演示文稿</span><span class="mock-toolbar-line"></span></div>':'';
 return `<div class="work-stage stage-${kind}" aria-hidden="true"><div class="file-mockup mock-${kind}">${bar}<img src="${coverFor(w)}" alt="" loading="lazy">${kind==='mac'?'<span class="mac-base"></span>':''}</div></div>`;
}
function workCard(w){return `<article class="work-card"><div class="work-cover">${workPreview(w)}<button class="open-work" data-action="open-work" data-id="${w.id}" aria-label="查看 ${esc(w.name)}"></button><div class="work-hover-actions">${btn('预览','open-work','',w.id)}${btn('编辑','edit-work','primary',w.id)}</div><button class="icon-btn favorite-btn" data-action="favorite" data-id="${w.id}" aria-label="${w.favorite?'取消收藏':'收藏'} ${esc(w.name)}" aria-pressed="${!!w.favorite}">${icon('cd3fe')}</button></div><div class="work-info"><div class="work-text"><div class="work-title-row"><button class="work-name" data-action="open-work" data-id="${w.id}">${esc(w.name)}</button></div><div class="muted work-owner">${avatarStack(w)}<span>${esc(w.owner)}${peopleFor(w).length>1?' 等'+peopleFor(w).length+'人':''} · ${w.status==='草稿'?'草稿':'已发布'}</span></div></div><button class="icon-btn work-more" data-action="work-menu" data-id="${w.id}" aria-label="更多操作：${esc(w.name)}" aria-haspopup="menu" aria-expanded="false"><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="19" cy="12" r="1.7"/></svg></button></div></article>`}
function workGrid(works){const items=match(works).filter(w=>status==='全部'||w.status===status);return items.length?`<div class="cards">${items.map(workCard).join('')}</div>`:empty(query?'没有找到匹配的作品，换个关键词试试':'这里还没有作品')}
function branchCard(t){return `<article class="branch-card"><button class="branch-preview" data-action="preview-template" data-id="${esc(t.id)}" aria-label="预览 ${esc(t.name)}"><img src="${coverFor(t)}" alt="${esc(t.name)}默认入口预览" loading="lazy"></button><div class="branch-info"><h3>${esc(t.name)}</h3><p>${esc(t.description||'从此模板开始修改')}</p><span class="branch-entry" title="默认入口">${esc(t.entry||t.path||'/')}</span><button class="branch-start" data-action="use-template" data-id="${esc(t.id)}">用此模板生成 <span aria-hidden="true">↗</span></button></div></article>`}
function repositoryRow(p,templates){const projectTemplates=state.templates.filter(t=>t.repositoryProject===p.id||t.id===p.templateId),templateIds=new Set(projectTemplates.map(t=>t.id)),workCount=state.works.filter(w=>w.team===team().id&&(w.repositoryProject===p.id||templateIds.has(w.templateId))).length;return `<section class="repository-row" aria-label="${esc(p.name)}"><div class="repository-summary"><img class="repository-cover" src="${coverFor(p)}" alt="${esc(p.name)}项目封面" loading="lazy"><h3>${esc(p.name)}</h3><p>${esc(p.description||'与产品、设计和研发一起协作，让想法落到真实项目中。')}</p><div class="repository-meta">${personAvatar(p.owner||'宜宝')}<span>${esc(p.owner||'宜宝')}</span><span>· ${projectTemplates.length} 个模板 · ${workCount} 个作品</span></div></div><div class="branch-grid">${templates.map(branchCard).join('')}</div></section>`}
function templateCard(t){return `<article class="template-card"><div class="template-cover"><div class="template-image"><img src="${coverFor(t)}" alt="网站首屏预览" loading="lazy"></div></div><div class="template-name">${icon('ba5a7')}${esc(t.name)}</div><div class="muted">${esc(t.description||'暂无描述')}</div><div class="template-owner">${personAvatar('宜宝')}宜宝 · 模板</div>${btn(icon('b9d7b')+'用此模板生成','use-template','',t.id)}</article>`}
function render(){
 window.destroyPromptRotation?.();
 window.destroyStretchCat?.();
 const r=route(),[page,pid]=r.split('/');main.dataset.page=page;document.title='NoCode · '+({home:'首页',portfolio:'作品',project:'项目详情',templates:'项目',favorites:'收藏',recent:'最近查看',shared:'分享给我的'}[page]||'首页');main.classList.toggle('is-list',page!=='home');app.classList.toggle('is-home',page==='home');
 const nav=['home','portfolio','templates','favorites','recent','shared'];$$('.nav-item').forEach((b,i)=>{b.dataset.route=nav[i];b.setAttribute('aria-label',b.textContent.trim());b.title=b.textContent.trim();b.removeAttribute('data-message');if(nav[i]===page||(page==='project'&&i===1))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 $('.account').setAttribute('aria-label','切换团队：'+team().name);$('.identity').innerHTML=`${catAvatar(team().name)}${esc(team().name)}`;
 if(page==='home'){main.innerHTML=homeHTML;bindHome();if(creation){const strip=document.createElement('div');strip.className='context-strip';strip.textContent=`当前创建：${creation.template?'基于 '+creation.template.name+' · ':''}${creation.project?.name||(state.repositoryProjects||[]).find(p=>p.id===creation.template?.repositoryProject)?.name||'独立作品'}`;main.prepend(strip);if(creation.template){$('#prompt').value='基于 '+creation.template.name+' 创建：';$('#prompt').dispatchEvent(new Event('input'))}}return}
 let html='';const works=state.works.filter(w=>w.team===team().id);
 if(page==='portfolio'){
 html=header('作品',btn(icon('d7fc4')+'新建合集','new-project')+btn(icon('5b83a')+'新建作品','new-work','primary'),false);
 const folders=currentProjects(), combined=[];
 // One collection: interleave folders and works, then apply shared filters/sorting.
 for(let i=0;i<Math.max(folders.length,Math.ceil(works.length/3));i++){
   if(folders[i])combined.push({...folders[i],entryKind:'folder'});
   works.slice(i*3,i*3+3).forEach(w=>combined.push({...w,entryKind:'work'}));
 }
 const entries=match(combined).filter(item=>status==='全部'||(item.entryKind==='work'&&item.status===status));
 html+=`<div class="section-head">${searchBox()}${filters(true)}</div>`;
 html+=entries.length?`<div class="cards mixed-cards">${entries.map(item=>item.entryKind==='folder'?projectCard(item):workCard(item)).join('')}</div>`:empty(query?'没有找到匹配的文件夹或作品':'没有符合条件的内容');
 }else if(page==='project'){
 const p=currentProjects().find(p=>p.id===pid);if(!p){navigate('portfolio');return}
 html=header(`<div class="crumb"><button data-route="portfolio">全部作品</button><span>/</span><h2>${esc(p.name)}</h2></div>`,btn('合集设置','project-settings','',pid)+btn(icon('5b83a')+'新建作品','new-work','primary',pid));
 html+=`<div class="section-head"><h3>合集作品</h3>${filters(true)}</div>`+workGrid(works.filter(w=>w.project===pid));
 }else if(page==='templates'){
 html=header('项目',btn(icon('24b66')+'新建模板','new-template','primary'),false);
 html+=`<div class="section-head">${searchBox()}${filters(true,'模板状态')}</div>`;
 const templates=state.templates.filter(t=>t.team===team().id),groups=(state.repositoryProjects||[]).filter(p=>p.team===team().id);
 const ungrouped=templates.filter(t=>!groups.some(p=>p.id===t.repositoryProject));
 ungrouped.forEach(t=>groups.push({id:'ungrouped-'+t.id,name:t.name,description:t.description,cover:t.cover,owner:t.owner||'刘天宜',templateId:t.id}));
 let filteredGroups=groups.filter(p=>!mine||(p.mine??p.owner==='刘天宜'));
 if(sort==='name')filteredGroups.sort((a,b)=>a.name.localeCompare(b.name,'zh'));
 else if(sort==='old')filteredGroups.reverse();
 const rows=filteredGroups.map(p=>{const all=templates.filter(t=>(t.repositoryProject===p.id||t.id===p.templateId)&&(status==='全部'||(t.status||'已发布')===status));const ts=p.name.toLowerCase().includes(query.toLowerCase())?all:all.filter(t=>[t.name,t.description,t.branch].join(' ').toLowerCase().includes(query.toLowerCase()));return ts.length?repositoryRow(p,ts):''}).filter(Boolean);
 html+=rows.length?`<div class="repository-list">${rows.join('')}</div>`:empty('没有找到匹配的项目或模板');
 }else{
 const title={favorites:'收藏',recent:'最近查看',shared:'分享给我的'}[page];if(!title){navigate('home');return}
 let list=works.filter(w=>page==='favorites'?w.favorite:page==='recent'?w.viewed:w.shared);if(page==='recent')list.sort((a,b)=>b.viewed-a.viewed);
 html=header(title)+`<div class="section-head"><h3>作品</h3>${filters(true)}</div>`+workGrid(list);
 }
 main.innerHTML=`<section class="screen">${html}</section>`;
 $('#search',main)?.addEventListener('input',e=>{const pos=e.target.selectionStart;query=e.target.value;render();$('#search').focus();try{$('#search').setSelectionRange(pos,pos)}catch{}});
 $('#mine',main)?.addEventListener('change',e=>{mine=e.target.checked;render();$('#mine').focus()});$('#sort',main)?.addEventListener('change',e=>{sort=e.target.value;render();$('#sort').focus()});$('#status',main)?.addEventListener('change',e=>{status=e.target.value;render();$('#status').focus()});
}
function bindHome(){window.initStretchCat?.();window.initPromptRotation?.();const prompt=$('#prompt');prompt.addEventListener('input',()=>{$('#send').disabled=!prompt.value.trim();$('#composer').classList.toggle('has-text',!!prompt.value)});$$('.suggestions button').forEach(b=>b.onclick=()=>{prompt.value=b.textContent;prompt.dispatchEvent(new Event('input'));prompt.focus()});$('#attach').onclick=()=>$('#file').click();$('#file').onchange=e=>$('#attachment').textContent=e.target.files[0]?.name||'';$('#improve').onclick=()=>{if(!prompt.value.trim())return toast('先描述你想创建的内容');prompt.value+='，包含清晰的导航、核心操作和空状态提示。';prompt.dispatchEvent(new Event('input'))};$('#composer').onsubmit=e=>{e.preventDefault();if(!prompt.value.trim())return;const name=prompt.value.trim();state.works.unshift({id:uid(),team:team().id,project:creation?.project?.id||'',repositoryProject:creation?.template?.repositoryProject||'',templateId:creation?.template?.id||'',name:name.slice(0,32),description:name,type:'Website',owner:'刘天宜',mine:true,status:'草稿',favorite:false,viewed:0,created:Date.now()});save();const dest=creation?.project?'project/'+creation.project.id:'portfolio';creation=null;navigate(dest);toast('已保存需求草稿')};}
let popover;
function closePopover(){$$('[data-action=work-menu][aria-expanded=true]').forEach(b=>b.setAttribute('aria-expanded','false'));popover?.remove();popover=null;$('.account').setAttribute('aria-expanded','false')}
function workMenu(button,id){
 closePopover();const rect=button.getBoundingClientRect();button.setAttribute('aria-expanded','true');
 popover=document.createElement('div');popover.className='popover work-menu';popover.setAttribute('role','menu');
 popover.innerHTML=[['work-settings','设置'],['copy-work','复制作品'],['delete-work','删除作品']].map(([action,label])=>`<button role="menuitem" data-action="${action}" data-id="${esc(id)}" ${action==='delete-work'?'class="danger"':''}>${label}</button>`).join('');
 document.body.append(popover);popover.style.left=Math.max(12,Math.min(rect.right-popover.offsetWidth,innerWidth-popover.offsetWidth-12))+'px';popover.style.top=Math.max(12,Math.min(rect.bottom+6,innerHeight-popover.offsetHeight-12))+'px';$('button',popover).focus();
}
function editWork(id,settingsOnly=false){
 const w=state.works.find(w=>w.id===id);if(!w)return;
 const layer=dialog(settingsOnly?'作品设置':'编辑作品',`<form>${field('name','作品名称',w.name,true)}<label class="field"><span>${settingsOnly?'作品描述':'修改需求'}</span><textarea name="description">${esc(w.description||'')}</textarea></label>${footer('保存修改')}</form>`,{width:560});
 $('form',layer).onsubmit=e=>{e.preventDefault();const data=new FormData(e.target),name=data.get('name').trim();if(!name)return;w.name=name;w.description=data.get('description');save();closeDialog();render();toast('已保存修改')};
}
function openTeams(){
 if(popover)return closePopover();
 const b=$('.account'),rect=b.getBoundingClientRect();
 popover=document.createElement('div');popover.className='popover team-popover';
 popover.setAttribute('aria-label','团队切换');
 popover.innerHTML=`<button type="button" class="team-menu-item" data-action="team-settings">${icon('aa244',24)}<span class="team-menu-name">本团队设置</span></button><hr><div class="menu-label">所有团队</div>`+state.teams.map(t=>`<button type="button" class="team-menu-item${t.id===team().id?' is-selected':''}" data-action="switch-team" data-id="${esc(t.id)}" ${t.id===team().id?'aria-current="true"':''}>${catAvatar(t.name,'team-dot')}<span class="team-menu-name">${esc(t.name)}</span>${t.id===team().id?'<svg class="team-menu-check" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="m5 10 3.5 3.5L15 7" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>':''}</button>`).join('')+`<hr><button type="button" class="team-menu-item" data-action="new-team"><span class="team-menu-plus" aria-hidden="true">＋</span><span class="team-menu-name">新建团队</span></button>`;
 popover.style.width=Math.min(Math.max(rect.width,220),innerWidth-24)+'px';
 document.body.append(popover);
 popover.style.left=Math.max(12,Math.min(rect.left,innerWidth-popover.offsetWidth-12))+'px';
 popover.style.top=Math.max(12,Math.min(rect.bottom+6,innerHeight-popover.offsetHeight-12))+'px';
 b.setAttribute('aria-expanded','true');$('button',popover).focus();
}
const dialogs=[];
function dialog(title,body,{width=680,onClose}={}){closePopover();const previous=document.activeElement, layer=document.createElement('div');layer.className='dialog-layer';layer.innerHTML=`<section class="dialog-panel" role="dialog" aria-modal="true" aria-labelledby="dialog-title-${dialogs.length}" style="--dialog-width:${width}px"><div class="dialog-head"><h2 id="dialog-title-${dialogs.length}">${esc(title)}</h2><button type="button" class="icon-btn" data-close aria-label="关闭">${icon('55488',24)}</button></div>${body}</section>`;const prev=dialogs.at(-1);if(prev)prev.layer.inert=true;else{$('.sidebar').inert=true;main.inert=true}app.append(layer);const d={layer,previous,onClose};dialogs.push(d);layer.addEventListener('click',e=>{if(e.target===layer||e.target.closest('[data-close]'))closeDialog()});queueMicrotask(()=>($('input:not([disabled]),textarea,select:not([disabled])',layer)||$('button',layer))?.focus());return layer}
function closeDialog(){const d=dialogs.pop();if(!d)return;d.onClose?.();d.layer.remove();if(dialogs.length)dialogs.at(-1).layer.inert=false;else{$('.sidebar').inert=false;main.inert=false}if(d.previous?.isConnected)d.previous.focus()}
const footer=(label='确认创建')=>`<div class="dialog-actions"><button type="button" class="ui-btn" data-close>取消</button><button class="ui-btn primary" type="submit">${label}</button></div>`;
function newProject(onCreated){const layer=dialog('新建合集',`<form>${field('name','合集名称','',true)}<label class="field"><span>归属团队</span><input value="${esc(team().name)}" disabled></label><label class="field"><span>合集描述</span><textarea name="description" maxlength="2000" placeholder="请输入合集描述"></textarea></label>${field('admin','合集管理员','liutianyi06',true)}<div class="hint-box">合集创建后将自动归属于当前团队，可以在合集「设置」中继续配置规范和权限</div>${footer()}</form>`);$('form',layer).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),name=f.get('name').trim();if(!name)return;const p={id:uid(),team:team().id,name,description:f.get('description'),mine:true,members:[member()]};const admins=f.get('admin').split(/[,，\s]+/).filter(x=>x&&x!=='liutianyi06');admins.forEach(mis=>p.members.push({id:uid(),name:mis,mis,role:'可管理'}));state.projects.unshift(p);save();closeDialog();if(onCreated)onCreated(p);else navigate('project/'+p.id);toast('合集已创建')}}
function memberRows(members,kind){return members.map(m=>`<div class="member-row">${personAvatar(m.name,'member-dot')}<span class="member-name">${esc(m.name)} <span class="muted">(${esc(m.mis)})</span></span><select class="member-role" data-member="${m.id}" aria-label="${esc(m.name)}的角色" ${m.owner?'disabled':''}>${(m.owner?['负责人']:kind==='team'?['团队成员']:['可管理','查看及开发','仅查看']).map(r=>`<option ${r===m.role?'selected':''}>${r}</option>`).join('')}</select>${!m.owner?`<button type="button" class="icon-btn" data-remove-member="${m.id}" aria-label="移除 ${esc(m.name)}">×</button>`:''}</div>`).join('')}
function addMember(members,kind,refresh){const layer=dialog('添加成员',`<form><div class="radio-row">${['个人','部门','批量MIS号'].map((t,i)=>`<label><input type="radio" name="mode" value="${t}" ${i===0?'checked':''}>${t}</label>`).join('')}</div>${field('member','成员','',true,'text','输入 MIS 号')}<label class="field"><span>权限</span><select name="role">${(kind==='team'?['团队成员']:['查看及开发','可管理','仅查看']).map(r=>`<option>${r}</option>`).join('')}</select></label>${footer('确认添加')}</form>`,{width:548});$$('[name=mode]',layer).forEach(r=>r.onchange=()=>{$('[name=member]',layer).placeholder=r.value==='部门'?'支持输入完整部门链':r.value==='批量MIS号'?'多个 MIS 号用逗号分隔':'输入 MIS 号'});$('form',layer).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),names=f.get('member').trim().split(f.get('mode')==='批量MIS号'?/[,，\s]+/:/\n/).filter(Boolean);if(!names.length)return;names.forEach(name=>{if(!members.some(m=>m.mis===name))members.push({id:uid(),name,mis:name,role:f.get('role'),department:f.get('mode')==='部门'})});closeDialog();refresh()}}
function bindMembers(layer,members,kind,refresh){$('[data-add-member]',layer).onclick=()=>addMember(members,kind,refresh);$$('[data-member]',layer).forEach(s=>s.onchange=()=>{members.find(m=>m.id===s.dataset.member).role=s.value;save()});$$('[data-remove-member]',layer).forEach(b=>b.onclick=()=>{members.splice(members.findIndex(m=>m.id===b.dataset.removeMember),1);save();refresh()})}
function newTeam(){const members=[member()];let layer;const refresh=()=>{$('.member-list',layer).innerHTML=memberRows(members,'team');bindMembers(layer,members,'team',refresh)};layer=dialog('创建团队',`<form>${field('name','团队名称','',true)}<div class="members-title"><h3>成员权限</h3><button type="button" class="ui-btn" data-add-member>添加成员</button></div><div class="member-section-title">个人 / 团队</div><div class="member-list"></div>${footer()}</form>`,{width:548});refresh();$('form',layer).onsubmit=e=>{e.preventDefault();const name=$('[name=name]',layer).value.trim();if(!name)return;const t={id:uid(),name,members};state.teams.push(t);state.team=t.id;save();closeDialog();navigate('portfolio');toast('团队已创建')}}
function settings(p){const kind=p?'project':'team',model=p||team();let tab='members',layer;const tabPrefix='settings-'+uid();const refresh=()=>{const body=$('.settings-body',layer);body.innerHTML=tab==='members'?`<div class="members-title"><h3>成员权限</h3><button class="ui-btn" data-add-member>添加成员</button></div><div class="member-section-title">个人 / 团队</div>${memberRows(model.members,kind)}`:`<form>${field('name','项目名称',model.name,true)}<label class="field"><span>归属团队</span><input value="${esc(team().name)}" disabled></label><label class="field"><span>项目描述</span><textarea name="description" maxlength="2000">${esc(model.description)}</textarea></label><div class="dialog-actions"><button type="submit" class="ui-btn primary">保存修改</button></div></form>`;if(tab==='members')bindMembers(layer,model.members,kind,()=>{save();refresh()});else $('form',body).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);if(!f.get('name').trim())return;model.name=f.get('name').trim();model.description=f.get('description');save();render();toast('项目设置已保存')};$$('[data-tab]',layer).forEach(b=>{b.setAttribute('aria-selected',b.dataset.tab===tab);b.tabIndex=b.dataset.tab===tab?0:-1});body.setAttribute('aria-labelledby',tabPrefix+'-'+tab)};layer=dialog(p?'项目设置':'团队设置',`<div class="tabs" role="tablist"><button id="${tabPrefix}-members" data-tab="members" role="tab" aria-controls="${tabPrefix}-panel">${p?'项目':'团队'}成员</button><button disabled title="暂不可用">开发规范</button><button id="${tabPrefix}-basic" data-tab="basic" role="tab" aria-controls="${tabPrefix}-panel" ${p?'':'disabled title="暂不可用"'}>基础设置</button></div><div class="settings-body" id="${tabPrefix}-panel" role="tabpanel" tabindex="0"></div>`,{width:800});$$('[data-tab]',layer).forEach(b=>{b.onclick=()=>{tab=b.dataset.tab;refresh()};b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const enabled=$$('[data-tab]:not([disabled])',layer),index=enabled.indexOf(b);const next=e.key==='Home'?0:e.key==='End'?enabled.length-1:(index+(e.key==='ArrowRight'?1:-1)+enabled.length)%enabled.length;tab=enabled[next].dataset.tab;refresh();enabled[next].focus()}});refresh()}
function openWork(id){const w=state.works.find(w=>w.id===id);if(!w)return;w.viewed=Date.now();save();dialog(w.name,`<img class="preview-image" src="${coverFor(w)}" alt="${esc(w.name)}首屏预览">${w.description?`<p>${esc(w.description)}</p>`:''}<div class="dialog-actions"><button class="ui-btn" data-close>关闭</button></div>`,{width:800});if(route()==='recent')render()}
function wizard(existing){
 const data=existing?structuredClone(existing):{id:uid(),team:team().id,name:'',description:'',repo:'',branch:'',branchType:'',command:'',path:'',host:'',deploy:[],projects:[],step:0};let committed=false,layer;
 const persist=()=>{const i=state.drafts.findIndex(d=>d.id===data.id);if(i>=0)state.drafts[i]=structuredClone(data);else state.drafts.unshift(structuredClone(data));save()};
 function collect(){const f=$('form',layer);if(!f)return;for(const el of $$('[data-key]',f))data[el.dataset.key]=el.value;for(const el of $$('[data-deploy-key]',f)){if(el.type==='radio'&&!el.checked)continue;const d=data.deploy[Number(el.dataset.index)];d[el.dataset.deployKey]=el.type==='checkbox'?el.checked:el.value}if(data.step===3)data.projects=$$('[name=scope]:checked',f).map(e=>e.value)}
 function draw(){const panel=$('.wizard-body',layer);let content='';
 if(data.step===0)content=field('name','模板名称',data.name,true)+`<label class="field"><span>模板描述</span><textarea name="description" maxlength="2000" placeholder="请输入模板描述">${esc(data.description)}</textarea></label>`;
 if(data.step===1)content=field('repo','仓库地址',data.repo,true,'url','https://')+`<div class="field-pair">${field('branch','签出分支',data.branch,true)}${field('branchType','分支类型',data.branchType,true,'text','填写分支类型')}</div>`+field('command','启动命令',data.command)+field('path','启动路径',data.path)+field('host','Host代理',data.host);
 if(data.step===2)content=`<div class="row-between"><h3>添加发布设置 <span class="muted">可选</span></h3><button type="button" class="ui-btn" data-add-deploy>＋ 添加</button></div>`+data.deploy.map((d,i)=>`<div class="deploy-card"><div class="row-between"><div class="radio-row">${['Talos','Plus'].map(type=>`<label><input type="radio" name="deploy-type-${i}" data-deploy-key="type" data-index="${i}" value="${type}" ${d.type===type?'checked':''}>${type}</label>`).join('')}</div><button type="button" class="icon-btn" data-delete-deploy="${i}" aria-label="删除发布设置">${icon('749f0',16)}</button></div>${(d.type==='Talos'?[['version','Talos 版本',false],['pipeline','流水线ID',true],['url','发布地址',true]]:[['appkey','Appkey',true],['release','发布项名称',true],['lane','泳道名',false],['template','发布模板',true],['url','发布地址',true]]).map(([k,label,required])=>`<label class="field"><span>${required?'<b class="required">*</b> ':''}${label}</span><input data-deploy-key="${k}" data-index="${i}" value="${esc(d[k]||(k==='version'?'Talos2.0':''))}" ${required?'required':''} ${k==='url'?'type="url"':''}></label>`).join('')}</div>`).join('')+(data.deploy.length?'':'<div class="empty">暂未配置发布方式，可直接进入下一步</div>');
 if(data.step===3)content=`<label class="field"><span>生效范围 <span class="muted">可选</span></span></label><p class="form-note">未选择项目时，对当前团队的所有项目生效。</p><div class="scope-list">${currentProjects().map(p=>`<label><input type="checkbox" name="scope" value="${p.id}" ${data.projects.includes(p.id)?'checked':''}>${esc(p.name)}</label>`).join('')}</div><button type="button" class="ui-btn" data-create-scope>＋ 新建项目</button>`;
 panel.innerHTML=`<div class="wizard-progress"><img src="assets/${['e732e','74356','345c8','8d1de'][data.step]}.svg" alt=""></div><div class="wizard-steps">${[['基本信息','填写模板名称和描述'],['仓库配置','配置仓库和启动信息'],['发布设置','可选选择部署类型'],['生效范围','选择应用项目']].map(([label,hint],i)=>`<div class="wizard-step ${i===data.step?'current':i<data.step?'done':''}" ${i===data.step?'aria-current="step"':''}><strong>${label}</strong><small>${hint}</small></div>`).join('')}</div><form>${content}<p class="error-text" role="alert"></p><div class="dialog-actions"><button type="button" class="ui-btn save-draft" data-save-draft>存为草稿</button>${data.step?'<button type="button" class="ui-btn" data-back>上一步</button>':'<button type="button" class="ui-btn" data-close>取消</button>'}<button type="submit" class="ui-btn primary">${data.step===3?'确认创建':'下一步'}</button></div></form>`;
 // Associate the simple fields with the persisted draft model.
 $$('[name]',panel).forEach(el=>{if(['name','description','repo','branch','branchType','command','path','host'].includes(el.name))el.dataset.key=el.name});
 $('[data-back]',panel)?.addEventListener('click',()=>{collect();data.step--;draw()});$('[data-save-draft]',panel).onclick=()=>{collect();closeDialog();toast('模板草稿已保存')};
 $('[data-add-deploy]',panel)?.addEventListener('click',()=>{collect();data.deploy.push({type:'Talos',version:'Talos2.0'});draw()});
 $$('[data-delete-deploy]',panel).forEach(b=>b.onclick=()=>{collect();data.deploy.splice(Number(b.dataset.deleteDeploy),1);draw()});
 $$('input[type=radio]',panel).forEach(r=>r.onchange=()=>{collect();data.deploy[Number(r.dataset.index)].type=r.value;draw()});
 $('[data-create-scope]',panel)?.addEventListener('click',()=>{collect();newProject(p=>{data.projects.push(p.id);draw()})});
 $('form',panel).onsubmit=e=>{e.preventDefault();collect();const invalid=$$('[required]',panel).find(el=>!el.value.trim());if(invalid){$('.error-text',panel).textContent='请填写完整的必填项';invalid.focus();return}if(data.step<3){data.step++;persist();draw();$('input,textarea,button',panel)?.focus()}else{state.templates.unshift({...structuredClone(data),name:data.name.trim()});state.drafts=state.drafts.filter(d=>d.id!==data.id);save();committed=true;closeDialog();navigate('templates');toast('模板已创建')}};
 }
 layer=dialog('新建模板','<div class="wizard-body"></div>',{width:680,onClose:()=>{if(!committed){collect();persist()}render()}});draw();
}
function startWork(project,template){creation={project,template};navigate('home')}
document.addEventListener('click',e=>{
 if(e.target.closest('.skip-link')){e.preventDefault();main.focus();return}
 const routeButton=e.target.closest('[data-route]');if(routeButton){creation=null;navigate(routeButton.dataset.route);return}
 const b=e.target.closest('[data-action]');if(!b){const message=e.target.closest('[data-message]');if(message)toast(message.dataset.message);return}
 const id=b.dataset.id;switch(b.dataset.action){
 case 'folder-preview':{
  const p=state.projects.find(p=>p.id===id);if(!p)break;
  const previews=folderPreviews(p),next=((folderPreviewIndex.get(id)||0)+Number(b.dataset.direction)+previews.length)%previews.length;
  folderPreviewIndex.set(id,next);
  const image=b.closest('.folder-preview').querySelector('.project-cover img');
  b.closest('.folder-card').style.setProperty('--folder-tint',folderColor(previews[next]));
  image.src=coverFor(previews[next]);image.alt=previews[next].name+'首屏预览';
  break;
 }
 case 'preview-template':{
  const t=state.templates.find(t=>t.id===id);if(!t)break;
  dialog(t.name,`<img class="preview-image" src="${coverFor(t)}" alt="${esc(t.name)}默认入口预览"><p class="muted">默认入口：${esc(t.entry||t.path||'/')}</p><div class="dialog-actions">${btn('用此模板生成','use-template','primary',t.id)}</div>`);break;
 }
 case 'project':navigate('project/'+id);break;
 case 'more-projects':limit+=6;render();break;
 case 'new-project':newProject();break;
 case 'new-team':newTeam();break;
 case 'switch-team':state.team=id;save();creation=null;navigate('home');break;
 case 'team-settings':settings();break;
 case 'project-settings':settings(state.projects.find(p=>p.id===id));break;
 case 'new-work':startWork(state.projects.find(p=>p.id===id));break;
 case 'favorite':{const w=state.works.find(w=>w.id===id);w.favorite=!w.favorite;save();render();const favorite=$$('[data-action=favorite]').find(b=>b.dataset.id===id);(favorite||$('#search'))?.focus();break}
 case 'work-menu':workMenu(b,id);break;
 case 'work-settings':editWork(id,true);break;
 case 'edit-work':editWork(id);break;
 case 'copy-work':{const w=state.works.find(w=>w.id===id);if(!w)break;state.works.unshift({...structuredClone(w),id:uid(),name:w.name+' 副本',owner:'刘天宜',mine:true,status:'草稿',favorite:false,shared:false,viewed:0,created:Date.now()});save();closePopover();render();toast('已复制作品');break}
 case 'delete-work':{const w=state.works.find(w=>w.id===id);if(!w)break;const layer=dialog('删除作品',`<p>确定删除「${esc(w.name)}」？删除后无法恢复。</p><div class="dialog-actions"><button class="ui-btn" data-close>取消</button><button class="ui-btn danger" id="confirm-delete-work">删除作品</button></div>`,{width:420});$('#confirm-delete-work',layer).onclick=()=>{state.works=state.works.filter(w=>w.id!==id);save();closeDialog();render();toast('作品已删除')};break}
 case 'open-work':openWork(id);break;
 case 'new-template':wizard();break;
 case 'edit-draft':wizard(state.drafts.find(d=>d.id===id));break;
 case 'delete-draft':{const layer=dialog('删除草稿','<p>删除后无法恢复，确定删除这个模板草稿？</p><div class="dialog-actions"><button class="ui-btn" data-close>取消</button><button class="ui-btn danger" id="confirm-delete">删除</button></div>',{width:420});$('#confirm-delete',layer).onclick=()=>{state.drafts=state.drafts.filter(d=>d.id!==id);save();closeDialog();render()};break}
 case 'use-template':{if(dialogs.length)closeDialog();const t=state.templates.find(t=>t.id===id),p=currentProjects().find(p=>route()==='project/'+p.id)||(!t.repositoryProject&&currentProjects().find(p=>t.projects.includes(p.id)));startWork(p||undefined,t);break}
 }
});
$('.account').removeAttribute('data-message');$('.account').setAttribute('aria-haspopup','true');$('.account').onclick=openTeams;
$('.collapse').onclick=()=>{app.classList.toggle('compact');$('.collapse').setAttribute('aria-expanded',!app.classList.contains('compact'))};
document.addEventListener('pointerdown',e=>{if(popover&&!popover.contains(e.target)&&!$('.account').contains(e.target))closePopover()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(dialogs.length)closeDialog();else closePopover();return}if(e.key==='Tab'&&dialogs.length){const root=dialogs.at(-1).layer,focusable=$$('button:not([disabled]),input:not([disabled]),textarea,select:not([disabled]),[tabindex="0"]',root).filter(e=>e.getClientRects().length&&e.tabIndex>=0);if(!focusable.length)return;const first=focusable[0],last=focusable.at(-1);if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}}});
window.addEventListener('hashchange',()=>{query='';mine=false;status='全部';limit=6;render()});window.addEventListener('resize',closePopover);
render();
})();
