/* Named-frame interaction prototype. All mutations are local to this browser. */
(() => {
'use strict';
const $=(q,r=document)=>r.querySelector(q), $$=(q,r=document)=>[...r.querySelectorAll(q)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
// Each slide has an independent workspace so edits in one demo cannot overwrite another.
const slide = new URLSearchParams(location.search).get('slide');
const key = slide ? 'nocode-interactions-v1-slide-' + slide : 'nocode-interactions-v1';
const uid=()=>crypto.randomUUID();
// Resolve covers at render time so existing local data also gets the new artwork.
const coverCatalog=[
 ['analytics','经营数据看板'],['operations','云资源运维台'],['studio','设计工作室官网'],['platform','智能工作流平台'],
 ['crm','客户关系管理'],['finance','财务结算中心'],['hr','人才招聘工作台'],['logistics','供应链调度台'],['support','客户服务中心'],['commerce','零售经营后台'],['security','安全监测中心'],['research','用户研究资料库'],['energy','能源管理平台'],['architecture','建筑事务所官网'],['audio','声学产品官网'],['travel','精品酒店预订'],['developer','开发者平台'],['events','设计峰会官网']
];
const coverNames=coverCatalog.map(([name])=>name);
const sampleWorks=['经营数据看板','云资源运维台','设计工作室官网','智能工作流平台'];
const sampleProjects=['数据产品设计','企业服务体验','品牌与网站','AI 产品探索','运营增长工具','设计系统实践','协作与效率','概念实验'];
const fileCoverNames=['slides-strategy','slides-review','sheet-budget','sheet-progress','doc-research','doc-brief'];
// Keep the extra generated samples available locally, outside the visible gallery.
const hiddenPhotoExampleIds=new Set(["photo-example-slides-photo-floral", "photo-example-web-photo-freshfood", "photo-example-web-photo-botanical", "photo-example-slides-photo-greenlife"]);
const photoCoverFiles={"web-photo-florist": "assets/covers/web-photo-florist.png", "web-photo-freshfood": "assets/covers/web-photo-freshfood.png", "web-photo-botanical": "assets/covers/web-photo-botanical.png", "slides-photo-floral": "assets/covers/file-slides-photo-floral.png", "slides-photo-food": "assets/covers/file-slides-photo-food.png", "slides-photo-greenlife": "assets/covers/file-slides-photo-greenlife.png"};
function coverFor(item,offset=0){if(offset===0&&photoCoverFiles[item.cover])return photoCoverFiles[item.cover]+'?v=formal-research-20261125';if(fileCoverNames.includes(item.cover))return 'assets/covers/file-'+item.cover+'.png?v=cool-mint-20261123';const hash=Array.from(String(item.id||item.name||'')).reduce((n,c)=>(n*31+c.charCodeAt(0))>>>0,0);return 'assets/covers/web-cn-'+(coverNames.includes(item.cover)&&offset===0?item.cover:coverNames[(hash+offset)%coverNames.length])+'.png?v=cool-mint-20261123'}
const main=$('.main'), app=$('#app'), homeHTML=main.innerHTML;
const icon=(name,size=18)=>`<span class="fig-icon s${size}">${window.GenerativeIcons.svg(name)}</span>`;
const controlIcon=()=>window.GenerativeIcons.svg("add-square","control-icon");
const btn=(text,action,cls='',id='')=>`<button type="button" class="ui-btn ${cls}" data-action="${action}" data-id="${esc(id)}">${text}</button>`;
const field=(name,label,value='',required=false,type='text',placeholder='')=>`<label class="field"><span>${required?'<b class="required">*</b> ':''}${label}</span><input name="${name}" type="${type}" value="${esc(value)}" ${required?'required':''} placeholder="${esc(placeholder)}" maxlength="500"></label>`;
const empty=message=>`<div class="empty">${message}</div>`;
const member=()=>({id:uid(),name:'贾宝玉',mis:'jiabaoyu',role:'负责人',owner:true});
function seed(){
 const teams=['贾宝玉','质效设计组','外卖c端app','hackathon小队'].map((name,i)=>({id:'t'+i,name,members:[member()]}));
 const projects=Array.from({length:8},(_,i)=>({id:'p'+i,team:'t0',name:sampleProjects[i],description:'',mine:i<6,members:[member()]}));
 const titles=sampleWorks;
 const works=titles.map((name,i)=>({id:'w'+i,team:'t0',project:i<2?'p0':'p2',name,cover:coverNames[i],type:i<2?'Website':'Tool',image:['9522e.png','0ccbb.png','d7de1.png','b43c3.png'][i],crop:['crop-one','','crop-three','crop-four'][i],owner:i===3?'林黛玉':'贾宝玉',mine:i!==3,status:i===3?'草稿':'已发布',favorite:i<2,shared:i===3,viewed:0,created:Date.now()-(4-i)*86400000}));
 const templates=['经营数据看板模板','智能工作流官网模板'].map((name,i)=>({id:'m'+i,team:'t0',name,cover:i===0?'analytics':'platform',description:i===0?'指标、趋势与业务明细的统一工作台':'面向智能产品的品牌展示与转化页面',projects:['p1'],repo:'',branch:'main',branchType:'',deploy:[],step:0}));
 return {version:1,team:'t0',teams,projects,works,templates,drafts:[{id:'d0',team:'t0',name:'hackathon-data-change',step:0,deploy:[],projects:[]},{id:'d1',team:'t0',name:'',step:0,deploy:[],projects:[]}]};
}
let state;try{state=JSON.parse(localStorage.getItem(key));if(state?.version!==1||!['teams','projects','works','templates','drafts'].every(k=>Array.isArray(state[k])))state=seed()}catch{state=seed()}
// Apply the selected literary names to existing local demo metadata as well.
if(!state.literaryNamesEdition){
 const names={'刘天宜':'贾宝玉','宜宝':'林黛玉','林舟':'薛宝钗','liutianyi06':'jiabaoyu'};
 state=JSON.parse(JSON.stringify(state),(_,value)=>typeof value==='string'&&Object.prototype.hasOwnProperty.call(names,value)?names[value]:value);
 state.literaryNamesEdition=1;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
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
 const files=examples.map(([cover,name,type],i)=>({id:'file-example-'+cover,team:'t0',project:'',name,cover,type,owner:'贾宝玉',mine:true,status:'已发布',favorite:false,viewed:0,created:Date.now()-(20-i)*86400000}));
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
  state.repositoryProjects.push({id,team:t.team,name,cover:t.cover,description:t.description||'连接代码仓库，让产品、设计与研发协同迭代。',repo:t.repo||'',owner:'林黛玉'});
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
  if(!state.works.some(w=>w.id===id))state.works.splice(2,0,{id,team:p.team,project:'',name:taskNames[p.cover],cover:p.cover,type:p.cover==='architecture'?'Website':'Tool',owner:p.members?.[0]?.name||'贾宝玉',mine:p.mine,status:'草稿',favorite:false,viewed:0,created:Date.now()});
  p.splitIntoTask=id;
 });
 state.standaloneTaskEdition=1;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
// Add photographic examples once, preserving existing works and custom edits.
if(!state.photoGreenExamples20261124){
 const examples=[["web-photo-florist", "花卉市场调查报告", "Website"], ["slides-photo-food", "生鲜消费市场分析", "PPT"]];
 const teamId=state.teams.find(t=>t.id==='t0')?.id||state.team;
 const created=Date.now();
 const added=examples.map(([cover,name,type],i)=>({id:'photo-example-'+cover,team:teamId,project:'',name,cover,type,owner:'贾宝玉',collaborators:i%2?['林黛玉']:[],mine:true,status:'已发布',favorite:false,viewed:0,created:created-i*3600000}));
 state.works.unshift(...added.filter(w=>!state.works.some(existing=>existing.id===w.id)));
 state.photoGreenExamples20261124=1;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
// Update only the two photographic demo fixtures, including previously saved state.
if(!state.formalPhotoCopy20261125){
 const titles={'photo-example-web-photo-florist':'花卉市场调查报告','photo-example-slides-photo-food':'生鲜消费市场分析'};
 state.works.forEach(w=>{if(titles[w.id])w.name=titles[w.id]});
 state.formalPhotoCopy20261125=1;
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
// One pastel palette per identity, shared by the switcher, cards and member lists.
const avatarNames=[...new Set(['贾宝玉',...state.teams.map(t=>t.name),...state.works.map(w=>w.owner),'林黛玉',...[...state.teams,...state.projects].flatMap(t=>(t.members||[]).map(m=>m.name))])];
function catAvatar(name,klass='avatar'){
 let index=avatarNames.indexOf(name);if(index<0){index=avatarNames.length;avatarNames.push(name)}
 const hue=Math.round((155+index*137.508)%360),bg=`hsl(${hue} 55% 93%)`,fur=`hsl(${hue} 42% 70%)`;
 return `<svg class="${klass} cat-avatar" viewBox="0 0 40 40" aria-hidden="true" focusable="false"><rect width="40" height="40" rx="10" fill="${bg}"/><path d="M8 42V29C8 22 8.5 12 10.5 8.5Q11.3 7 12.5 8.5L17 14Q21 12.5 25 14L26 7.5Q26.4 6.3 27.4 7.5L30.5 15Q35 19 33.5 26Q32.5 31 28 33L29 42Z" fill="${fur}"/></svg>`;
}
function personAvatar(name,klass='person-img'){
 const known={'贾宝玉':0,'林黛玉':1,'薛宝钗':2};
 const index=known[name]??Array.from(name||'').reduce((n,c)=>n+c.charCodeAt(0),0)%20;
 return `<img class="${klass} human-avatar" src="assets/avatars/soft-gradient/${String(index+1).padStart(2,'0')}.png" alt="${esc(name)}" title="${esc(name)}">`;
}
// Collaborators are display-only demo metadata, not access permissions.
const demoCollaborators={w0:['林黛玉'],w1:['林黛玉','薛宝钗'],'file-example-slides-strategy':['林黛玉','薛宝钗'],'file-example-sheet-budget':['薛宝钗'],p0:['林黛玉','薛宝钗'],p2:['林黛玉']};
function peopleFor(item){return [...new Set([item.owner||item.members?.[0]?.name||'贾宝玉',...(item.collaborators||demoCollaborators[item.id]||[]),...(item.members||[]).map(m=>m.name)])]}
function avatarStack(item){const people=peopleFor(item);return `<span class="avatar-stack" role="group" aria-label="${esc(people.join('、'))}">${people.slice(0,3).map(n=>personAvatar(n)).join('')}${people.length>3?`<span class="avatar-overflow">+${people.length-3}</span>`:''}</span>`}
let query='',mine=false,sort='new',status='全部',limit=6,creation=null,toastTimer;
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{toast('浏览器存储不可用，本次修改仅在当前页面保留')}}
function toast(message){const t=$('#toast');t.textContent=message;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,3200)}
// Project team selection is independent of the personal works library.
state.projectTeam ||= state.team;
const projectTeam=()=>state.teams.find(t=>t.id===state.projectTeam)||state.teams[0];
const team=()=>state.teams.find(t=>t.id===state.team)||state.teams[0];
const route=()=>location.hash.slice(1)||'home';
function navigate(path){closePopover();query='';mine=false;status='全部';limit=6;if(route()===path)render();else location.hash=path}
const currentProjects=()=>state.projects.filter(p=>!p.splitIntoTask);
function match(list){let a=list.filter(x=>x.name.toLowerCase().includes(query.toLowerCase())&&(!mine||x.mine!==false));if(sort==='name')a=a.slice().sort((a,b)=>a.name.localeCompare(b.name,'zh'));else if(sort==='old')a=a.slice().reverse();return a}
function searchBox(){return `<label class="search-box">${icon('1ce68',24)}<input type="search" id="search" aria-label="搜索" placeholder="搜索" value="${esc(query)}"></label>`}
function header(title,actions='',withSearch=true){return `<div class="screen-head">${title.startsWith('<')?title:`<h2>${title}</h2>`}<div class="head-actions">${withSearch?searchBox():''}${actions}</div></div>`}
function filters(withStatus=false,statusLabel='作品状态'){return `<div class="filters"><label><input type="checkbox" id="mine" ${mine?'checked':''}>我创建的</label>${withStatus?`<select id="status" aria-label="${esc(statusLabel)}">${['全部','已发布','草稿'].map(s=>`<option ${status===s?'selected':''}>${s}</option>`).join('')}</select>`:''}<select id="sort" aria-label="排序方式"><option value="new" ${sort==='new'?'selected':''}>默认排序</option><option value="old" ${sort==='old'?'selected':''}>最早创建</option><option value="name" ${sort==='name'?'selected':''}>名称排序</option></select></div>`}
const folderCoverColors={"assets/covers/web-cn-analytics.png":"#6f9755","assets/covers/web-cn-operations.png":"#347ab0","assets/covers/web-cn-studio.png":"#c6cc65","assets/covers/web-cn-platform.png":"#7967c9","assets/covers/web-cn-crm.png":"#509174","assets/covers/web-cn-finance.png":"#5479b8","assets/covers/web-cn-hr.png":"#9071c4","assets/covers/web-cn-logistics.png":"#4d9b8e","assets/covers/web-cn-support.png":"#72a563","assets/covers/web-cn-commerce.png":"#ed7c78","assets/covers/web-cn-security.png":"#c99445","assets/covers/web-cn-research.png":"#ad6879","assets/covers/web-cn-energy.png":"#55a577","assets/covers/web-cn-architecture.png":"#b6a087","assets/covers/web-cn-audio.png":"#7b8b9c","assets/covers/web-cn-travel.png":"#c39b79","assets/covers/web-cn-developer.png":"#7989ba","assets/covers/web-cn-events.png":"#af8ebc"};
function folderColor(item){return folderCoverColors[coverFor(item).split('?')[0]]||"#b9c2be"}
const folderPreviewIndex=new Map();
function folderPreviews(p){
 const entries=[p,...state.works.filter(w=>w.project===p.id),...state.templates.filter(t=>t.team===p.team&&(!t.projects.length||t.projects.includes(p.id)))];
 return entries.filter((item,i)=>entries.findIndex(other=>coverFor(other)===coverFor(item))===i);
}
function folderArrow(p,direction){return `<button type="button" class="folder-arrow ${direction<0?'previous':'next'}" data-action="folder-preview" data-id="${esc(p.id)}" data-direction="${direction}" aria-label="${direction<0?'上':'下'}一个预览：${esc(p.name)}">${icon(direction<0?'qi-chevron-left':'qi-chevron-right',16)}</button>`}
function folderDocuments(previews,index=0){
 return ['left','right','center'].map((position,i)=>{
  const item=previews[(index+i)%previews.length];
  const cover=coverFor(item,previews.length===1?i:0);
  return `<span class="folder-document folder-document-${position}" aria-hidden="true"><img src="${cover}" alt="" loading="lazy"></span>`;
 }).join('');
}
// Draw in actual CSS pixels so the front follows the preview's clipping radius.
function fitFolderOutlines(){
 $$('.folder-art-front',main).forEach(front=>{
  const svg=$('.folder-front',front),path=svg?.querySelector('path:last-child');
  const w=front.clientWidth,h=front.clientHeight;
  if(!path||!w||!h)return;
  const sx=w/300,sy=h/128,s=.3;
  const r=Math.min(parseFloat(getComputedStyle(front.closest('.folder-preview')).borderRadius)||20,w/2,h/2)-s;
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);
  path.setAttribute('d',`M${s} ${12*sy}Q${s} ${sy} ${12*sx} ${sy}H${174*sx}Q${180*sx} ${sy} ${184*sx} ${6*sy}L${198*sx} ${20*sy}Q${202*sx} ${24*sy} ${210*sx} ${24*sy}H${288*sx}Q${w-s} ${24*sy} ${w-s} ${36*sy}V${h-r-s}Q${w-s} ${h-s} ${w-r-s} ${h-s}H${r+s}Q${s} ${h-s} ${s} ${h-r-s}Z`);
 });
}
function projectCard(p){const previews=folderPreviews(p),preview=previews[(folderPreviewIndex.get(p.id)||0)%previews.length];let works=state.works.filter(w=>w.project===p.id),templates=state.templates.filter(t=>t.team===p.team&&(!t.projects.length||t.projects.includes(p.id)));return `<article class="project-card folder-card" style="--folder-tint:${folderColor(preview)}"><div class="folder-preview"><button class="project-cover" data-action="project" data-id="${p.id}" aria-label="打开项目 ${esc(p.name)}">${folderDocuments(previews,folderPreviewIndex.get(p.id)||0)}</button><div class="folder-art-front" aria-hidden="true"><svg class="folder-front" viewBox="0 0 300 128" preserveAspectRatio="none" aria-hidden="true"><path d="M0 12Q0 1 12 1H174Q180 1 184 6L198 20Q202 24 210 24H288Q299 24 300 36V128H0Z" fill="white"/><path d="M0.5 12Q0.5 1 12 1H174Q180 1 184 6L198 20Q202 24 210 24H288Q299.5 24 299.5 36V107.5Q299.5 127.5 279.5 127.5H20.5Q0.5 127.5 0.5 107.5Z" fill="none" stroke="#dedede" stroke-width="0.6" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></div></div><div class="project-meta"><div><button class="project-name" data-action="project" data-id="${p.id}">${esc(p.name.replace(/\s*·\s*合集$/,''))}</button><div class="project-count folder-people"><span>${works.length}作品 ${templates.length}模板</span></div></div><button class="icon-btn" data-action="project-settings" data-id="${p.id}" aria-label="合集操作：${esc(p.name)}" title="合集设置">${icon('qi-more')}</button></div></article>`}
function workPreview(w){
 const kind=({PPT:'slides',Excel:'sheet',Docs:'document'})[w.type]||'website';
 return `<div class="work-stage stage-${kind}" aria-hidden="true"><div class="file-mockup mock-${kind}"><img src="${coverFor(w)}" alt="" loading="lazy"></div></div>`;
}
function cardTime(item,now=Date.now()){
 const date=new Date(item.created);
 if(!item.created||!Number.isFinite(date.getTime())||date.getUTCFullYear()<2000)return '<span class="card-time">时间未记录</span>';
 const zone={timeZone:'Asia/Shanghai'};
 const full=new Intl.DateTimeFormat('zh-CN',{...zone,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(date);
 const calendarDay=value=>{const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',{...zone,year:'numeric',month:'numeric',day:'numeric'}).formatToParts(value).map(p=>[p.type,p.value]));return Date.UTC(+parts.year,+parts.month-1,+parts.day)/86400000};
 const days=calendarDay(new Date(now))-calendarDay(date);
 const label=days===0?new Intl.DateTimeFormat('zh-CN',{...zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(date):days===1?'昨天':days>=2&&days<7?`${days}天前`:new Intl.DateTimeFormat('en-US',{...zone,month:'2-digit',day:'2-digit'}).format(date);
 return `<time class="card-time" datetime="${date.toISOString()}" title="创建于 ${full}">${label}</time>`;
}
function workCard(w){return `<article class="work-card"><div class="work-cover">${workPreview(w)}<button class="open-work" data-action="open-work" data-id="${w.id}" aria-label="查看 ${esc(w.name)}"></button><div class="work-hover-actions">${btn('编辑','edit-work','primary',w.id)}</div><button class="icon-btn favorite-btn" data-action="favorite" data-id="${w.id}" aria-label="${w.favorite?'取消收藏':'收藏'} ${esc(w.name)}" aria-pressed="${!!w.favorite}">${icon('cd3fe')}</button></div><div class="work-info"><div class="work-text"><div class="work-title-row"><button class="work-name" data-action="open-work" data-id="${w.id}">${esc(w.name)}</button></div><div class="muted work-owner">${avatarStack(w)}<span>${esc(w.owner)}${peopleFor(w).length>1?' 等'+peopleFor(w).length+'人':''}</span>${cardTime(w)}</div></div><button class="icon-btn work-more" data-action="work-menu" data-id="${w.id}" aria-label="更多操作：${esc(w.name)}" aria-haspopup="menu" aria-expanded="false">${icon('qi-more')}</button></div></article>`}
function workGrid(works){const items=match(works).filter(w=>status==='全部'||w.status===status);return items.length?`<div class="cards">${items.map(workCard).join('')}</div>`:empty(query?'没有找到匹配的作品，换个关键词试试':'这里还没有作品')}
const selectedBranches=new Map();
const expandedProjects=new Set();
state.spaceTasks ||= [];
// Assign stable dates to legacy demo fixtures that previously used ordering counters.
if(!state.cardTimeEdition){
 const base=Date.now();
 state.works.forEach((w,i)=>{if(Number.isFinite(w.created)&&w.created<1000000000000)w.created=base-(i+1)*86400000});
 state.spaceTasks.forEach((t,i)=>{if(!t.created)t.created=base-(i+1)*3600000});
 state.cardTimeEdition=1;save();
}
function branchCard(t,selected,panelId='branch-tasks'){return `<article class="branch-card"><button class="branch-tab" role="tab" id="branch-tab-${esc(t.id)}" aria-controls="${esc(panelId)}" aria-selected="${t.id===selected}" tabindex="${t.id===selected?0:-1}" data-action="select-branch" data-id="${esc(t.id)}"><span class="branch-preview"><img src="${coverFor(t)}" alt="" loading="lazy"></span><span class="branch-info"><strong>${esc(t.name)}</strong><span class="branch-entry">${esc(t.entry||t.path||'/')}</span></span></button></article>`}
function tasksFor(t){return state.spaceTasks.filter(task=>task.templateId===t.id)}
// Keep five starter branches per sample project; retain removed fixtures locally.
if(!state.fiveBranchExamplesEdition){
 const extraNames=new Set(['列表与筛选','详情与编辑','移动端适配','权限与成员','消息与通知']);
 const extras=state.templates.filter(t=>/^scroll-example-repository-.+-[1-5]$/.test(t.id)&&extraNames.has(t.name));
 const ids=new Set(extras.map(t=>t.id));
 state.archivedDemoTemplates=[...(state.archivedDemoTemplates||[]),...extras];
 state.templates=state.templates.filter(t=>!ids.has(t.id));
 state.fiveBranchExamplesEdition=1;save();
}
// Expand the original demo team's project list without changing user-created teams.
if(!state.expandedProjectListEdition){
 const demoTeam=projectTeam().id;
 const samples=[
  ['logistics','供应链调度台','围绕订单、运单与配送调度协同工作。','林黛玉'],
  ['support','客户服务中心','整理咨询、工单和服务反馈。','贾宝玉'],
  ['analytics','经营数据看板','查看业务指标、趋势与经营明细。','薛宝钗'],
  ['platform','智能工作流平台','搭建和验证团队的自动化工作流程。','贾宝玉']
 ];
 const branches=[['产品 demo 用这个！','demo/product','/overview'],['想改样式？用这个','design/visual','/details'],['试试交互怎么走','design/interaction','/create'],['从稳定版开始吧','main','/']];
 samples.forEach(([cover,name,description,owner])=>{
  const id='repository-demo-'+cover;
  if(state.repositoryProjects.some(p=>p.id===id))return;
  state.repositoryProjects.push({id,team:demoTeam,name,description,cover,owner,mine:owner==='贾宝玉',members:[{name:'贾宝玉',mis:'jiabaoyu'},{name:owner==='贾宝玉'?'林黛玉':owner}]});
  branches.forEach(([branchName,branch,entry],i)=>state.templates.push({id:'demo-template-'+cover+'-'+i,team:demoTeam,repositoryProject:id,name:branchName,description,cover,owner,mine:owner==='贾宝玉',status:'已发布',projects:[],deploy:[],repo:'',branch,entry,step:0}));
 });
 state.expandedProjectListEdition=1;save();
}
function ensureTemplateScrollExamples(p){
 if(state.templateScrollExamples?.includes(p.id))return;
 const base=repositoryTemplates(p)[0];if(!base||!p.id.startsWith('repository-'))return;
 const examples=[['数据看板','/dashboard']];
 examples.forEach(([name,entry],i)=>{
  const id='scroll-example-'+p.id+'-'+i;
  if(state.templates.some(t=>t.id===id))return;
  state.templates.push({...base,id,name,entry,description:'用于'+name+'的页面模板',branch:'demo/'+entry.slice(1),repositoryProject:p.id});
  state.spaceTasks.push({id:uid(),templateId:id,name:name+'页面搭建',description:'基于模板完善页面内容与交互。',owner:'贾宝玉',cover:base.cover,status:'待开始',created:Date.now()});
 });
 (state.templateScrollExamples ||= []).push(p.id);save();
}
function ensureSpaceTasks(p,templates){
 if(state.spaceTaskExamples?.includes(p.id))return;
 const names=[['串联核心演示流程','完善关键数据展示'],['调整布局与间距','统一颜色与组件样式'],['验证表单提交反馈','补齐异常与空状态'],['梳理基础页面结构','检查导航与页面入口']];
 templates.forEach((t,i)=>{if(tasksFor(t).length)return;names[i%names.length].forEach((name,j)=>state.spaceTasks.push({id:uid(),templateId:t.id,name,description:`基于「${t.name}」，${j?'完善页面细节并检查呈现效果。':t.description||'搭建页面的核心内容与操作流程。'}`,status:j?'待开始':'进行中',owner:'贾宝玉',cover:t.cover,created:Date.now()-(i*2+j+1)*3600000}));});
 (state.spaceTaskExamples ||= []).push(p.id);save();
}
function projectPeople(p,templates,compact=false){
 const ids=new Set(templates.map(t=>t.id));
 const names=[...new Set([p.owner,...(p.members||[]).map(m=>m.name),...state.spaceTasks.filter(t=>ids.has(t.templateId)).map(t=>t.owner)].filter(Boolean))];
 if(compact)return `<span class="project-header-people" role="group" aria-label="项目人员：${esc(names.join('、'))}"><span class="project-header-people-list">${names.map(name=>`<span class="project-person">${personAvatar(name)}<span>${esc(name)}</span></span>`).join('')||'<span class="muted">暂无项目人员</span>'}</span></span>`;
 return `<section class="project-people" aria-label="项目人员"><h3>项目人员 <span>${names.length}</span></h3><div class="project-people-list">${names.map(name=>`<span class="project-person">${personAvatar(name)}<span>${esc(name)}</span></span>`).join('')||'<span class="muted">暂无项目人员</span>'}</div></section>`;
}
function taskWorkCard(task){
 return workCard(task)
  .replace('<article class="work-card">','<article class="work-card task-card">')
  .replace(/<div class="work-hover-actions">[\s\S]*?<\/div>/,'')
  .replaceAll('data-action="open-work"','data-action="edit-space-task"')
  .replaceAll('data-action="favorite"','data-action="favorite-space-task"')
  .replaceAll('data-action="work-menu"','data-action="space-task-menu"');
}
function taskPanel(t,panelId='branch-tasks'){
 const tasks=tasksFor(t);
 return `<section class="branch-tasks"><div class="task-area" id="${esc(panelId)}" role="tabpanel" aria-labelledby="branch-tab-${esc(t.id)}" tabindex="0">${tasks.length?`<div class="task-grid">${tasks.map(taskWorkCard).join('')}</div>`:empty('这个分支还没有任务')}</div><div class="template-create-action">${btn(controlIcon()+'基于此模版创建作品','use-template','create-from-template',t.id)}</div></section>`;
}
function addSpaceTemplate(projectId){
 const p=repositoryGroups().find(p=>p.id===(projectId||route().split('/')[1]));if(!p)return;
 const layer=dialog('添加模板',`<form>${field('name','模板名称','',true)}${field('description','模板描述','')}${field('entry','默认入口','/',true)}${footer('添加模板')}</form>`,{width:520});
 $('form',layer).onsubmit=e=>{e.preventDefault();const values=Object.fromEntries(new FormData(e.target));values.name=values.name.trim();if(!values.name)return;const t={id:uid(),team:p.team,repositoryProject:p.id,cover:p.cover,owner:'贾宝玉',mine:true,status:'草稿',projects:[],deploy:[],branch:'main',...values};if(p.templateId){state.repositoryProjects.push({...p,templateId:undefined});const original=state.templates.find(x=>x.id===p.templateId);if(original)original.repositoryProject=p.id;}state.templates.push(t);selectedBranches.set(p.id,t.id);save();closeDialog();render();toast('模板已添加')};
}
function editSpaceTask(templateId,task){
 const layer=dialog(task?'任务详情':'新建任务',`<form>${field('name','任务名称',task?.name||'',true)}<label class="field"><span>任务描述</span><textarea name="description">${esc(task?.description||'')}</textarea></label><label class="field"><span>状态</span><select name="status">${['待开始','进行中','已完成'].map(status=>`<option ${task?.status===status?'selected':''}>${status}</option>`).join('')}</select></label>${footer(task?'保存修改':'创建任务')}</form>`,{width:520});
 $('form',layer).onsubmit=e=>{e.preventDefault();const values=Object.fromEntries(new FormData(e.target));values.name=values.name.trim();if(!values.name)return;const t=state.templates.find(t=>t.id===templateId);if(task)Object.assign(task,values);else state.spaceTasks.unshift({id:uid(),templateId,owner:'贾宝玉',cover:t?.cover,created:Date.now(),...values});save();closeDialog();render();toast(task?'任务已保存':'任务已创建')};
}
function repositoryWorkCount(p,templates){
 const ids=new Set(templates.map(t=>t.id));
 const works=state.works.filter(w=>w.team===p.team&&(w.repositoryProject===p.id||ids.has(w.templateId)));
 const tasks=state.spaceTasks.filter(t=>ids.has(t.templateId));
 return new Set([...works,...tasks].map(item=>item.id)).size;
}
function repositoryRow(p,templates,selected){const projectTemplates=repositoryTemplates(p),workCount=repositoryWorkCount(p,projectTemplates);return `<section class="repository-row" aria-label="${esc(p.name)}"><div class="repository-summary"><img class="repository-cover" src="${coverFor(p)}" alt="${esc(p.name)}项目封面" loading="lazy"><h3>${esc(p.name)}</h3><p>${esc(p.description||'与产品、设计和研发一起协作，让想法落到真实项目中。')}</p><div class="repository-meta"><span>${projectTemplates.length} 个模板 · ${workCount} 个作品</span></div></div><div class="branch-grid" role="tablist" aria-orientation="vertical" aria-label="项目模板分支">${templates.map(t=>branchCard(t,selected)).join('')}</div><button class="add-space-template" data-action="add-space-template">${controlIcon()}添加模板</button></section>`}
function repositoryGroups(){
 const templates=state.templates.filter(t=>t.team===projectTeam().id),groups=(state.repositoryProjects||[]).filter(p=>p.team===projectTeam().id);
 templates.filter(t=>!groups.some(p=>p.id===t.repositoryProject)).forEach(t=>groups.push({id:'ungrouped-'+t.id,team:t.team,name:t.name,description:t.description,cover:t.cover,owner:t.owner||'贾宝玉',templateId:t.id}));
 return groups;
}
function repositoryTemplates(p){return state.templates.filter(t=>t.team===projectTeam().id&&(t.repositoryProject===p.id||t.id===p.templateId))}
function repositoryCard(p){
 ensureTemplateScrollExamples(p);
 const templates=repositoryTemplates(p);
 ensureSpaceTasks(p,templates);
 const count=repositoryWorkCount(p,templates),open=expandedProjects.has(p.id);
 const selected=templates.find(t=>t.id===selectedBranches.get(p.id))||templates[0];
 if(selected)selectedBranches.set(p.id,selected.id);
 return `<section class="project-accordion" data-project-id="${esc(p.id)}"><button class="space-card" id="project-toggle-${esc(p.id)}" data-action="toggle-project" data-id="${esc(p.id)}" aria-expanded="${open}" aria-controls="project-content-${esc(p.id)}"><span class="project-expand-caret" aria-hidden="true">${window.GenerativeIcons.svg("right","project-caret-icon")}</span><span class="space-card-body"><span class="space-card-title">${esc(p.name)}</span><span class="space-card-count">${templates.length} 个模板 · ${count} 个作品${projectPeople(p,templates,true)}</span></span></button><div class="project-reveal" ${open?'':'hidden'}><div class="inline-project-content" id="project-content-${esc(p.id)}" role="region" aria-labelledby="project-toggle-${esc(p.id)}"><span class="inline-column-label template-column-label">${window.GenerativeIcons.svg("copy","template-root-icon")}<span>模版</span><button class="add-space-template add-template-heading" data-action="add-space-template" data-id="${esc(p.id)}">${controlIcon()}添加模板</button></span><span class="inline-column-label works-column-label">作品</span><div class="inline-template-column"><div class="branch-grid" role="tablist" aria-orientation="vertical" aria-label="${esc(p.name)}的模板">${templates.map(t=>branchCard(t,selected?.id,'branch-tasks-'+p.id)).join('')}</div></div>${selected?taskPanel(selected,'branch-tasks-'+p.id):empty('没有找到匹配的模板')}</div></div></section>`;
}
function templateCard(t){return `<article class="template-card"><div class="template-cover"><div class="template-image"><img src="${coverFor(t)}" alt="网站首屏预览" loading="lazy"></div></div><div class="template-name">${icon('ba5a7')}${esc(t.name)}</div><div class="muted">${esc(t.description||'暂无描述')}</div><div class="template-owner">${personAvatar('林黛玉')}林黛玉 · 模板</div>${btn(icon('b9d7b')+'用此模板生成','use-template','',t.id)}</article>`}
function fitInlineProjectPanels(){
 if(main.dataset.page!=='templates')return;
 const viewport=main.getBoundingClientRect();
 const stickyBottom=$('.list-sticky',main)?.getBoundingClientRect().bottom||viewport.top;
 // Read every visible panel first, then write only limits that actually changed.
 const limits=$$('.project-reveal:not([hidden])',main).map(reveal=>{
  const header=reveal.previousElementSibling,panel=$('.inline-project-content',reveal);
  const top=reveal.getBoundingClientRect().top;
  const fallback=stickyBottom+(header?.getBoundingClientRect().height||48);
  const visibleTop=top>=viewport.top&&top<viewport.bottom-100?top:fallback;
  return [reveal,panel,Math.max(100,Math.floor(viewport.top+main.clientHeight-visibleTop-16))];
 });
 limits.forEach(([reveal,panel,height])=>{
  const limit=height+'px';
  if(panel.style.getPropertyValue('--project-panel-limit')!==limit)panel.style.setProperty('--project-panel-limit',limit);
  if(reveal.dataset.animating!=='true'&&expandedProjects.has(reveal.parentElement.dataset.projectId))reveal.style.height='auto';
 });
}
function toggleInlineProject(id,animate=true){
 const header=document.getElementById('project-toggle-'+id),panel=document.getElementById('project-content-'+id);
 if(!header||!panel)return;
 const reveal=panel.parentElement,opening=!expandedProjects.has(id);
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 // All geometry reads happen before mutations. Only the clicked project is sized.
 const currentHeight=reveal.hidden?0:reveal.getBoundingClientRect().height;
 let scrollDelta=0,limit=0;
 if(opening){
  const viewport=main.getBoundingClientRect(),headerRect=header.getBoundingClientRect();
  const stickyBottom=$('.list-sticky',main)?.getBoundingClientRect().bottom||viewport.top;
  if(viewport.bottom-headerRect.bottom<260)scrollDelta=headerRect.top-stickyBottom-8;
  limit=Math.max(100,Math.floor(viewport.top+main.clientHeight-headerRect.bottom+scrollDelta-16));
 }
 if(opening)expandedProjects.add(id);else expandedProjects.delete(id);
 header.classList.toggle('project-toggle-instant',!animate||reduce);
 header.setAttribute('aria-expanded',String(opening));
 panel.inert=!opening;
 // Freeze before unhiding: never lay out the newly opened panel at full height first.
 reveal.style.transition='none';
 reveal.style.height=currentHeight+'px';
 if(opening){
  const value=limit+'px';
  if(panel.style.getPropertyValue('--project-panel-limit')!==value)panel.style.setProperty('--project-panel-limit',value);
 }
 reveal.hidden=false;
 if(scrollDelta)main.scrollTop+=scrollDelta;
 const target=opening?Math.min(540,limit):0;
 if(!animate||reduce){
  delete reveal.dataset.animating;
  reveal.style.height=opening?'auto':'0px';
  reveal.hidden=!opening;
  reveal.style.removeProperty('transition');
  return;
 }
 // One flush commits the interrupted starting height; CSS performs the transition.
 void reveal.offsetHeight;
 reveal.dataset.animating='true';
 reveal.style.removeProperty('transition');
 reveal.style.height=target+'px';
}
document.addEventListener('transitionend',event=>{
 const reveal=event.target;
 if(!reveal.matches('.project-reveal')||event.propertyName!=='height')return;
 const open=expandedProjects.has(reveal.parentElement.dataset.projectId);
 delete reveal.dataset.animating;
 reveal.hidden=!open;
 reveal.style.height=open?'auto':'0px';
});
function render(){
 if(['favorites','recent','shared'].includes(route())){navigate('portfolio');return}
 window.destroyTaskConversation?.();
 const teamButton=$('.account');
 if(teamButton){$('.navigation').prepend(teamButton);teamButton.hidden=true;}
 window.destroyPromptRotation?.();
 window.destroyStretchCat?.();
 const r=route(),[page,pid]=r.split('/');main.dataset.page=page;document.title='NoCode · '+({home:'首页',portfolio:'作品',project:'项目详情',space:'项目空间',templates:'项目',favorites:'收藏',recent:'最近查看',shared:'分享给我的',chat:'任务对话'}[page]||'首页');main.classList.toggle('is-list',page!=='home');app.classList.toggle('is-home',page==='home');
 const nav=['home','portfolio','templates','favorites','recent','shared'];$$('.nav-item').forEach((b,i)=>{if(i<3){b.dataset.route=nav[i];b.disabled=false}else{delete b.dataset.route;b.disabled=true}b.setAttribute('aria-label',b.textContent.trim());b.title=b.textContent.trim();b.removeAttribute('data-message');if(nav[i]===page||(page==='project'&&i===1)||(page==='space'&&i===2))b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 $('.account').setAttribute('aria-label','切换团队：'+projectTeam().name);$('.identity').innerHTML=`${catAvatar(projectTeam().name)}${esc(projectTeam().name)}`;
 if(page==='chat'){
 const task=state.works.find(t=>t.id===pid)||state.spaceTasks.find(t=>t.id===pid);if(!task){navigate('portfolio');return}
 const template=state.templates.find(t=>t.id===task.templateId);
 const back=task.conversationReturn|| (template?.repositoryProject?'space/'+template.repositoryProject:'portfolio');
 window.renderTaskConversation({main,app,task,cover:coverFor(task),save,back,esc,icon});return;
 }
 if(page==='home'){main.innerHTML=homeHTML;bindHome();if(creation){const strip=document.createElement('div');strip.className='context-strip';strip.textContent=`当前创建：${creation.template?'基于 '+creation.template.name+' · ':''}${creation.project?.name||(state.repositoryProjects||[]).find(p=>p.id===creation.template?.repositoryProject)?.name||'独立作品'}`;main.prepend(strip);if(creation.template){$('#prompt').value='基于 '+creation.template.name+' 创建：';$('#prompt').dispatchEvent(new Event('input'))}}return}
 let html='';const works=state.works.filter(w=>!hiddenPhotoExampleIds.has(w.id)&&w.id!=='file-example-slides-strategy');
 if(page==='portfolio'){
 html='<div class="list-sticky">'+header('作品',btn(icon('d7fc4')+'新建合集','new-project')+btn(icon('5b83a')+'新建作品','new-work','primary'),false);
 const folders=currentProjects(), combined=folders.slice(0,2).map(p=>({...p,entryKind:'folder'}));
 // Lead with four collections; keep the remaining content below that row.
 works.forEach(w=>combined.push({...w,entryKind:'work'}));
 const entries=match(combined).filter(item=>status==='全部'||(item.entryKind==='work'&&item.status===status));
 html+=`<div class="section-head">${searchBox()}${filters(true)}</div></div>`;
 html+=entries.length?`<div class="cards mixed-cards">${entries.map(item=>item.entryKind==='folder'?projectCard(item):workCard(item)).join('')}</div>`:empty(query?'没有找到匹配的文件夹或作品':'没有符合条件的内容');
 }else if(page==='project'){
 const p=currentProjects().find(p=>p.id===pid);if(!p){navigate('portfolio');return}
 html=header(`<div class="crumb"><button data-route="portfolio">全部作品</button><span>/</span><h2>${esc(p.name.replace(/\s*·\s*合集$/,''))}</h2></div>`,btn('设置','project-settings','',pid)+btn(icon('5b83a')+'新建作品','new-work','primary',pid));
 html+=`<div class="section-head"><h3>作品</h3>${filters(true)}</div>`+workGrid(works.filter(w=>w.project===pid));
 }else if(page==='templates'){
 html='<div class="list-sticky">'+header('<div class="project-heading"><h2>项目</h2><div class="project-team-slot"></div></div>',btn(icon('24b66')+'新建项目','new-template','primary'),false);
 html+=`<div class="section-head">${searchBox()}${filters(true,'模板状态')}</div></div>`;
 let groups=repositoryGroups().filter(p=>!mine||(p.mine??p.owner==='贾宝玉'));
 if(sort==='name')groups.sort((a,b)=>a.name.localeCompare(b.name,'zh'));
 else if(sort==='old')groups.reverse();
 groups=groups.filter(p=>{
  const templates=repositoryTemplates(p),matching=templates.filter(t=>status==='全部'||(t.status||'已发布')===status);
  return (status==='全部'||matching.length)&&([p.name,p.description,...matching.flatMap(t=>[t.name,t.description,t.branch])].join(' ').toLowerCase().includes(query.toLowerCase()));
 });
 html+=groups.length?`<div class="space-grid">${groups.map(repositoryCard).join('')}</div>`:empty('没有找到匹配的项目');
 }else if(page==='space'){
 const p=repositoryGroups().find(p=>p.id===pid);if(!p){navigate('templates');return}
 html=header('<div class="crumb"><button data-route="templates">项目</button><span>/</span><h2>项目空间</h2></div>','',false);
 ensureTemplateScrollExamples(p);
 const templates=repositoryTemplates(p);
 ensureSpaceTasks(p,templates);
 const selected=templates.find(t=>t.id===selectedBranches.get(p.id))||templates[0];
 if(selected)selectedBranches.set(p.id,selected.id);
 html+=`<div class="project-space"><div class="repository-list">${repositoryRow(p,templates,selected?.id)}</div>${projectPeople(p,templates)}${selected?taskPanel(selected):empty('没有找到匹配的模板')}</div>`;
 }else{
 const title={favorites:'收藏',recent:'最近查看',shared:'分享给我的',chat:'任务对话'}[page];if(!title){navigate('home');return}
 let list=works.filter(w=>page==='favorites'?w.favorite:page==='recent'?w.viewed:w.shared);if(page==='recent')list.sort((a,b)=>b.viewed-a.viewed);
 html=header(title)+`<div class="section-head"><h3>作品</h3>${filters(true)}</div>`+workGrid(list);
 }
 main.innerHTML=`<section class="screen">${html}</section>`;
 fitFolderOutlines();
 if(page==='templates'){teamButton.hidden=false;$('.project-team-slot',main).append(teamButton);requestAnimationFrame(fitInlineProjectPanels);}
 $('#search',main)?.addEventListener('input',e=>{const pos=e.target.selectionStart;query=e.target.value;render();$('#search').focus();try{$('#search').setSelectionRange(pos,pos)}catch{}});
 $('#mine',main)?.addEventListener('change',e=>{mine=e.target.checked;render();$('#mine').focus()});$('#sort',main)?.addEventListener('change',e=>{sort=e.target.value;render();$('#sort').focus()});$('#status',main)?.addEventListener('change',e=>{status=e.target.value;render();$('#status').focus()});
}
function bindHome(){window.initStretchCat?.();window.initPromptRotation?.();const prompt=$('#prompt');prompt.addEventListener('input',()=>{$('#send').disabled=!prompt.value.trim();$('#composer').classList.toggle('has-text',!!prompt.value)});$$('.suggestions button').forEach(b=>b.onclick=()=>{prompt.value=b.textContent;prompt.dispatchEvent(new Event('input'));prompt.focus()});$('#attach').onclick=()=>$('#file').click();$('#file').onchange=e=>$('#attachment').textContent=e.target.files[0]?.name||'';$('#improve').onclick=()=>{if(!prompt.value.trim())return toast('先描述你想创建的内容');prompt.value+='，包含清晰的导航、核心操作和空状态提示。';prompt.dispatchEvent(new Event('input'))};$('#composer').onsubmit=e=>{e.preventDefault();if(!prompt.value.trim())return;const name=prompt.value.trim();state.works.unshift({id:uid(),team:team().id,project:creation?.project?.id||'',repositoryProject:creation?.template?.repositoryProject||'',templateId:creation?.template?.id||'',name:name.slice(0,32),description:name,type:'Website',owner:'贾宝玉',mine:true,status:'草稿',favorite:false,viewed:0,created:Date.now()});save();const dest=creation?.project?'project/'+creation.project.id:'portfolio';creation=null;navigate(dest);toast('已保存需求草稿')};}
let popover;
function closePopover(){$$('[data-action=work-menu][aria-expanded=true],[data-action=space-task-menu][aria-expanded=true]').forEach(b=>b.setAttribute('aria-expanded','false'));popover?.remove();popover=null;$('.account').setAttribute('aria-expanded','false')}
function workMenu(button,id){
 closePopover();const rect=button.getBoundingClientRect();button.setAttribute('aria-expanded','true');
 popover=document.createElement('div');popover.className='popover work-menu';popover.setAttribute('role','menu');
 popover.innerHTML=[['open-work','预览'],['work-settings','设置'],['copy-work','复制作品'],['delete-work','删除作品']].map(([action,label])=>`<button role="menuitem" data-action="${action}" data-id="${esc(id)}" ${action==='delete-work'?'class="danger"':''}>${label}</button>`).join('');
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
 popover.innerHTML=`<div class="menu-label">所有团队</div>`+state.teams.map(t=>`<button type="button" class="team-menu-item${t.id===projectTeam().id?' is-selected':''}" data-action="switch-team" data-id="${esc(t.id)}" ${t.id===projectTeam().id?'aria-current="true"':''}>${catAvatar(t.name,'team-dot')}<span class="team-menu-name">${esc(t.name)}</span>${t.id===projectTeam().id?window.GenerativeIcons.svg("check","team-menu-check"):''}</button>`).join('')+`<hr><button type="button" class="team-menu-item" data-action="new-team"><span class="team-menu-plus" aria-hidden="true">${icon('qi-add',16)}</span><span class="team-menu-name">新建团队</span></button>`;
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
function newProject(onCreated){const layer=dialog('新建合集',`<form>${field('name','合集名称','',true)}<label class="field"><span>合集描述</span><textarea name="description" maxlength="2000" placeholder="请输入合集描述"></textarea></label>${field('admin','合集管理员','jiabaoyu',true)}<div class="hint-box">合集创建后将自动归属于当前团队，可以在合集「设置」中继续配置规范和权限</div>${footer()}</form>`);layer.classList.add('new-project-dialog');$('form',layer).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),name=f.get('name').trim();if(!name)return;const p={id:uid(),team:team().id,name,description:f.get('description'),mine:true,members:[member()]};const admins=f.get('admin').split(/[,，\s]+/).filter(x=>x&&x!=='jiabaoyu');admins.forEach(mis=>p.members.push({id:uid(),name:mis,mis,role:'可管理'}));state.projects.unshift(p);save();closeDialog();if(onCreated)onCreated(p);else navigate('project/'+p.id);toast('合集已创建')}}
function memberRows(members,kind){return members.map(m=>`<div class="member-row">${personAvatar(m.name,'member-dot')}<span class="member-name">${esc(m.name)} <span class="muted">(${esc(m.mis)})</span></span><select class="member-role" data-member="${m.id}" aria-label="${esc(m.name)}的角色" ${m.owner?'disabled':''}>${(m.owner?['负责人']:kind==='team'?['团队成员']:['可管理','查看及开发','仅查看']).map(r=>`<option ${r===m.role?'selected':''}>${r}</option>`).join('')}</select>${!m.owner?`<button type="button" class="icon-btn" data-remove-member="${m.id}" aria-label="移除 ${esc(m.name)}">${icon('55488',16)}</button>`:''}</div>`).join('')}
function addMember(members,kind,refresh){const layer=dialog('添加成员',`<form><div class="radio-row">${['个人','部门','批量MIS号'].map((t,i)=>`<label><input type="radio" name="mode" value="${t}" ${i===0?'checked':''}>${t}</label>`).join('')}</div>${field('member','成员','',true,'text','输入 MIS 号')}<label class="field"><span>权限</span><select name="role">${(kind==='team'?['团队成员']:['查看及开发','可管理','仅查看']).map(r=>`<option>${r}</option>`).join('')}</select></label>${footer('确认添加')}</form>`,{width:548});$$('[name=mode]',layer).forEach(r=>r.onchange=()=>{$('[name=member]',layer).placeholder=r.value==='部门'?'支持输入完整部门链':r.value==='批量MIS号'?'多个 MIS 号用逗号分隔':'输入 MIS 号'});$('form',layer).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),names=f.get('member').trim().split(f.get('mode')==='批量MIS号'?/[,，\s]+/:/\n/).filter(Boolean);if(!names.length)return;names.forEach(name=>{if(!members.some(m=>m.mis===name))members.push({id:uid(),name,mis:name,role:f.get('role'),department:f.get('mode')==='部门'})});closeDialog();refresh()}}
function bindMembers(layer,members,kind,refresh){$('[data-add-member]',layer).onclick=()=>addMember(members,kind,refresh);$$('[data-member]',layer).forEach(s=>s.onchange=()=>{members.find(m=>m.id===s.dataset.member).role=s.value;save()});$$('[data-remove-member]',layer).forEach(b=>b.onclick=()=>{members.splice(members.findIndex(m=>m.id===b.dataset.removeMember),1);save();refresh()})}
function newTeam(){const members=[member()];let layer;const refresh=()=>{$('.member-list',layer).innerHTML=memberRows(members,'team');bindMembers(layer,members,'team',refresh)};layer=dialog('创建团队',`<form>${field('name','团队名称','',true)}<div class="members-title"><h3>成员权限</h3><button type="button" class="ui-btn" data-add-member>添加成员</button></div><div class="member-section-title">个人 / 团队</div><div class="member-list"></div>${footer()}</form>`,{width:548});refresh();$('form',layer).onsubmit=e=>{e.preventDefault();const name=$('[name=name]',layer).value.trim();if(!name)return;const t={id:uid(),name,members};state.teams.push(t);state.projectTeam=t.id;save();closeDialog();navigate('templates');toast('团队已创建')}}
function settings(p){const kind=p?'project':'team',model=p||projectTeam();let tab='members',layer;const tabPrefix='settings-'+uid();const refresh=()=>{const body=$('.settings-body',layer);body.innerHTML=tab==='members'?`<div class="members-title"><h3>成员权限</h3><button class="ui-btn" data-add-member>添加成员</button></div><div class="member-section-title">个人 / 团队</div>${memberRows(model.members,kind)}`:`<form>${field('name','项目名称',model.name,true)}<label class="field"><span>归属团队</span><input value="${esc(team().name)}" disabled></label><label class="field"><span>项目描述</span><textarea name="description" maxlength="2000">${esc(model.description)}</textarea></label><div class="dialog-actions"><button type="submit" class="ui-btn primary">保存修改</button></div></form>`;if(tab==='members')bindMembers(layer,model.members,kind,()=>{save();refresh()});else $('form',body).onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);if(!f.get('name').trim())return;model.name=f.get('name').trim();model.description=f.get('description');save();render();toast('项目设置已保存')};$$('[data-tab]',layer).forEach(b=>{b.setAttribute('aria-selected',b.dataset.tab===tab);b.tabIndex=b.dataset.tab===tab?0:-1});body.setAttribute('aria-labelledby',tabPrefix+'-'+tab)};layer=dialog(p?'项目设置':'团队设置',`<div class="tabs" role="tablist"><button id="${tabPrefix}-members" data-tab="members" role="tab" aria-controls="${tabPrefix}-panel">${p?'项目':'团队'}成员</button><button disabled title="暂不可用">开发规范</button><button id="${tabPrefix}-basic" data-tab="basic" role="tab" aria-controls="${tabPrefix}-panel" ${p?'':'disabled title="暂不可用"'}>基础设置</button></div><div class="settings-body" id="${tabPrefix}-panel" role="tabpanel" tabindex="0"></div>`,{width:800});$$('[data-tab]',layer).forEach(b=>{b.onclick=()=>{tab=b.dataset.tab;refresh()};b.onkeydown=e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const enabled=$$('[data-tab]:not([disabled])',layer),index=enabled.indexOf(b);const next=e.key==='Home'?0:e.key==='End'?enabled.length-1:(index+(e.key==='ArrowRight'?1:-1)+enabled.length)%enabled.length;tab=enabled[next].dataset.tab;refresh();enabled[next].focus()}});refresh()}
function openWork(id){const w=state.works.find(w=>w.id===id);if(!w)return;w.viewed=Date.now();save();dialog(w.name,`<img class="preview-image" src="${coverFor(w)}" alt="${esc(w.name)}首屏预览">${w.description?`<p>${esc(w.description)}</p>`:''}<div class="dialog-actions"><button class="ui-btn" data-close>关闭</button></div>`,{width:800});if(route()==='recent')render()}
function wizard(existing){
 const data=existing?structuredClone(existing):{id:uid(),team:projectTeam().id,name:'',description:'',repo:'',branch:'',branchType:'',command:'',path:'',host:'',deploy:[],projects:[],step:0};let committed=false,layer;
 const persist=()=>{const i=state.drafts.findIndex(d=>d.id===data.id);if(i>=0)state.drafts[i]=structuredClone(data);else state.drafts.unshift(structuredClone(data));save()};
 function collect(){const f=$('form',layer);if(!f)return;for(const el of $$('[data-key]',f))data[el.dataset.key]=el.value;for(const el of $$('[data-deploy-key]',f)){if(el.type==='radio'&&!el.checked)continue;const d=data.deploy[Number(el.dataset.index)];d[el.dataset.deployKey]=el.type==='checkbox'?el.checked:el.value}if(data.step===3)data.projects=$$('[name=scope]:checked',f).map(e=>e.value)}
 function draw(){const panel=$('.wizard-body',layer);let content='';
 if(data.step===0)content=field('name','模板名称',data.name,true)+`<label class="field"><span>模板描述</span><textarea name="description" maxlength="2000" placeholder="请输入模板描述">${esc(data.description)}</textarea></label>`;
 if(data.step===1)content=field('repo','仓库地址',data.repo,true,'url','https://')+`<div class="field-pair">${field('branch','签出分支',data.branch,true)}${field('branchType','分支类型',data.branchType,true,'text','填写分支类型')}</div>`+field('command','启动命令',data.command)+field('path','启动路径',data.path)+field('host','Host代理',data.host);
 if(data.step===2)content=`<div class="row-between"><h3>添加发布设置 <span class="muted">可选</span></h3><button type="button" class="ui-btn" data-add-deploy>${icon('qi-add',16)} 添加</button></div>`+data.deploy.map((d,i)=>`<div class="deploy-card"><div class="row-between"><div class="radio-row">${['Talos','Plus'].map(type=>`<label><input type="radio" name="deploy-type-${i}" data-deploy-key="type" data-index="${i}" value="${type}" ${d.type===type?'checked':''}>${type}</label>`).join('')}</div><button type="button" class="icon-btn" data-delete-deploy="${i}" aria-label="删除发布设置">${icon('749f0',16)}</button></div>${(d.type==='Talos'?[['version','Talos 版本',false],['pipeline','流水线ID',true],['url','发布地址',true]]:[['appkey','Appkey',true],['release','发布项名称',true],['lane','泳道名',false],['template','发布模板',true],['url','发布地址',true]]).map(([k,label,required])=>`<label class="field"><span>${required?'<b class="required">*</b> ':''}${label}</span><input data-deploy-key="${k}" data-index="${i}" value="${esc(d[k]||(k==='version'?'Talos2.0':''))}" ${required?'required':''} ${k==='url'?'type="url"':''}></label>`).join('')}</div>`).join('')+(data.deploy.length?'':'<div class="empty">暂未配置发布方式，可直接进入下一步</div>');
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
 case 'toggle-project':toggleInlineProject(id,e.detail!==0);break;
 case 'add-space-template':addSpaceTemplate(id);break;
 case 'preview-space-task':{const task=state.spaceTasks.find(t=>t.id===id);if(task)dialog(task.name,`<img class="preview-image" src="${coverFor(task)}" alt="${esc(task.name)}"><p>${esc(task.description)}</p>`,{width:800});break}
 case 'favorite-space-task':{const task=state.spaceTasks.find(t=>t.id===id);if(task){task.favorite=!task.favorite;save();render();$$('[data-action="favorite-space-task"]').find(b=>b.dataset.id===id)?.focus()}break}
 case 'space-task-menu':{closePopover();b.setAttribute('aria-expanded','true');const rect=b.getBoundingClientRect();popover=document.createElement('div');popover.className='popover work-menu';popover.setAttribute('role','menu');popover.innerHTML=`<button role="menuitem" data-action="preview-space-task" data-id="${esc(id)}">预览</button><button role="menuitem" data-action="space-task-settings" data-id="${esc(id)}">设置</button><button role="menuitem" data-action="delete-space-task" data-id="${esc(id)}" class="danger">删除任务</button>`;document.body.append(popover);popover.style.left=Math.max(12,Math.min(rect.right-popover.offsetWidth,innerWidth-popover.offsetWidth-12))+'px';popover.style.top=Math.max(12,Math.min(rect.bottom+6,innerHeight-popover.offsetHeight-12))+'px';$('button',popover).focus();break}
 case 'delete-space-task':{const task=state.spaceTasks.find(t=>t.id===id);if(!task)break;const layer=dialog('删除任务',`<p>确定删除「${esc(task.name)}」？</p><div class="dialog-actions"><button class="ui-btn" data-close>取消</button><button class="ui-btn danger" id="confirm-delete-task">删除</button></div>`,{width:420});$('#confirm-delete-task',layer).onclick=()=>{state.spaceTasks=state.spaceTasks.filter(t=>t.id!==id);save();closeDialog();render()};break}
 case 'select-branch':{const projectId=b.closest('[data-project-id]')?.dataset.projectId||route().split('/')[1];const p=repositoryGroups().find(p=>p.id===projectId);if(!p||!repositoryTemplates(p).some(t=>t.id===id))break;const top=b.closest('.branch-grid')?.scrollTop||0,mainTop=main.scrollTop;selectedBranches.set(p.id,id);render();main.scrollTop=mainTop;const tab=document.getElementById('branch-tab-'+id),list=tab?.closest('.branch-grid');if(list)list.scrollTop=top;tab?.focus({preventScroll:true});break}
 case 'new-space-task':editSpaceTask(id);break;
 case 'edit-space-task':{const task=state.spaceTasks.find(t=>t.id===id);if(task){task.conversationReturn=route();save();navigate('chat/'+id)}break}
 case 'space-task-settings':{const task=state.spaceTasks.find(t=>t.id===id);if(task)editSpaceTask(task.templateId,task);break}
 case 'folder-preview':{
  const p=state.projects.find(p=>p.id===id);if(!p)break;
  const previews=folderPreviews(p),next=((folderPreviewIndex.get(id)||0)+Number(b.dataset.direction)+previews.length)%previews.length;
  folderPreviewIndex.set(id,next);
  const cover=b.closest('.folder-preview').querySelector('.project-cover');
  b.closest('.folder-card').style.setProperty('--folder-tint',folderColor(previews[next]));
  cover.innerHTML=folderDocuments(previews,next);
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
 case 'switch-team':{
  if(route()!=='templates'||!state.teams.some(t=>t.id===id))break;
  state.projectTeam=id;save();closePopover();render();break;
 }
 case 'team-settings':settings();break;
 case 'project-settings':settings(state.projects.find(p=>p.id===id));break;
 case 'new-work':startWork(state.projects.find(p=>p.id===id));break;
 case 'favorite':{const w=state.works.find(w=>w.id===id);w.favorite=!w.favorite;save();render();const favorite=$$('[data-action=favorite]').find(b=>b.dataset.id===id);(favorite||$('#search'))?.focus();break}
 case 'work-menu':workMenu(b,id);break;
 case 'work-settings':editWork(id,true);break;
 case 'edit-work':{const task=state.works.find(t=>t.id===id);if(task){task.conversationReturn=route();save();navigate('chat/'+id)}break;}
 case 'copy-work':{const w=state.works.find(w=>w.id===id);if(!w)break;state.works.unshift({...structuredClone(w),id:uid(),name:w.name+' 副本',owner:'贾宝玉',mine:true,status:'草稿',favorite:false,shared:false,viewed:0,created:Date.now()});save();closePopover();render();toast('已复制作品');break}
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
document.addEventListener('keydown',e=>{
 const tab=e.target.closest('[role="tab"][data-action="select-branch"]');if(!tab||!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
 const tabs=$$('[role="tab"]',tab.closest('[role="tablist"]')),index=tabs.indexOf(tab);e.preventDefault();
 const next=e.key==='Home'?0:e.key==='End'?tabs.length-1:(index+(e.key==='ArrowDown'?1:-1)+tabs.length)%tabs.length;const nextId=tabs[next].id;tabs[next].click();document.getElementById(nextId)?.scrollIntoView({block:'nearest',inline:'nearest'});
});
window.addEventListener('hashchange',()=>{query='';mine=false;status='全部';limit=6;render()});window.addEventListener('resize',closePopover);
new ResizeObserver(()=>requestAnimationFrame(()=>{fitInlineProjectPanels();fitFolderOutlines()})).observe(main);
render();
})();
