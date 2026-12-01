/* Local conversation prototype shared by portfolio works and project tasks. */
(() => {
 let cleanup=()=>{};
 window.destroyTaskConversation=()=>cleanup();
 window.renderTaskConversation=({main,app,task,cover,save,back,esc,icon})=>{
  const sidebar=document.querySelector('.sidebar');
  const wasCompact=app.classList.contains('compact');
  app.classList.remove('compact');app.classList.add('is-conversation');
  task.conversation ||= [];
  const cat='<span class="chat-cat-crop"><img src="assets/c8d76.png" alt=""></span>';
  main.innerHTML=`<section class="conversation"><header class="conversation-head"><div class="chat-heading"><button class="chat-nav-trigger" aria-label="展开导航" aria-expanded="false">${cat}</button><strong title="${esc(task.name)}">${esc(task.name)}</strong><span class="chat-save-state" role="status">已保存</span></div><div class="preview-toolbar"><span class="preview-label">${icon('ba5a7')} 页面预览</span><div><button class="ui-btn" data-chat="refresh" aria-label="刷新预览">刷新</button><button class="icon-btn" data-chat="expand" aria-label="放大预览" aria-pressed="false">${icon('qi-arrow-up-right')}</button><button class="ui-btn" data-route="${esc(back)}">返回任务</button></div></div></header><div class="conversation-body"><section class="chat-column" aria-label="任务对话"><div class="chat-messages" role="log" aria-label="对话记录"><div class="chat-request"><span>当前任务</span><strong>${esc(task.name)}</strong><p>${esc(task.description||'继续完善这个页面的布局、内容和交互。')}</p></div><div class="chat-reply"><span class="chat-assistant-avatar">${cat}</span><div><p>已打开「${esc(task.name)}」。你可以描述想调整的内容，在这里继续整理修改需求。</p><details class="chat-context"><summary>查看当前页面信息</summary><p>任务名称：${esc(task.name)}</p><p>创建人：${esc(task.owner||'贾宝玉')}</p></details><p class="chat-local-note">当前为交互演示，对话保存在本机，预览展示任务封面。</p></div></div><div class="chat-history"></div></div><form class="chat-composer"><textarea aria-label="描述修改需求" placeholder="描述你想调整的内容，一步一步完善页面…" rows="3"></textarea><div class="chat-composer-bottom"><span>对话 · 修改需求</span><button class="chat-send" type="submit" aria-label="发送" disabled>${icon('c2641',16)}</button></div></form></section><section class="chat-preview" aria-label="任务页面预览"><div class="chat-preview-surface"><img src="${cover}" alt="${esc(task.name)}页面预览"></div><div class="chat-preview-caption">${esc(task.name)}<span>预览</span></div></section></div></section>`;
  const trigger=main.querySelector('.chat-nav-trigger'),history=main.querySelector('.chat-history'),messages=main.querySelector('.chat-messages'),form=main.querySelector('.chat-composer'),input=form.querySelector('textarea'),send=form.querySelector('button');
  let timer;
  const open=()=>{clearTimeout(timer);app.classList.add('conversation-nav-open');trigger.setAttribute('aria-expanded','true');sidebar.inert=false};
  const close=()=>{clearTimeout(timer);app.classList.remove('conversation-nav-open');trigger.setAttribute('aria-expanded','false');sidebar.inert=true};
  const schedule=()=>{clearTimeout(timer);timer=setTimeout(()=>{if(!sidebar.matches(':hover')&&!trigger.matches(':hover')&&!sidebar.contains(document.activeElement)&&document.activeElement!==trigger)close()},180)};
  trigger.addEventListener('mouseenter',open);trigger.addEventListener('mouseleave',schedule);trigger.addEventListener('focus',open);trigger.addEventListener('blur',schedule);
  trigger.addEventListener('click',open);
  sidebar.addEventListener('mouseenter',open);sidebar.addEventListener('mouseleave',schedule);sidebar.addEventListener('focusout',schedule);
  const outside=e=>{if(!sidebar.contains(e.target)&&!trigger.contains(e.target))close()};
  const escape=e=>{if(e.key==='Escape'&&app.classList.contains('conversation-nav-open')){trigger.focus();close()}};
  const collapse=sidebar.querySelector('.collapse');
  const collapseFlyout=e=>{e.stopImmediatePropagation();trigger.focus();close()};
  collapse.addEventListener('click',collapseFlyout,true);
  document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);
  const paint=()=>{history.innerHTML=task.conversation.map(m=>`<div class="chat-message ${m.role==='user'?'from-user':'from-assistant'}"><span>${m.role==='user'?'你':'NoCode'}</span><p>${esc(m.text)}</p></div>`).join('');messages.scrollTop=messages.scrollHeight};
  input.value=task.conversationDraft||'';send.disabled=!input.value.trim();
  input.addEventListener('input',()=>{task.conversationDraft=input.value;send.disabled=!input.value.trim();save()});
  form.addEventListener('submit',e=>{e.preventDefault();const value=input.value.trim();if(!value)return;task.conversation.push({role:'user',text:value,created:Date.now()},{role:'assistant',text:'已记录这条修改需求。你可以继续补充页面细节；本演示不会实际生成或修改代码。',created:Date.now()});task.conversationDraft='';input.value='';send.disabled=true;save();paint();input.focus()});
  input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();form.requestSubmit()}});
  main.querySelector('[data-chat="expand"]').addEventListener('click',e=>{const on=main.querySelector('.conversation').classList.toggle('preview-expanded');e.currentTarget.setAttribute('aria-pressed',String(on));e.currentTarget.setAttribute('aria-label',on?'恢复分栏':'放大预览')});
  main.querySelector('[data-chat="refresh"]').addEventListener('click',()=>{main.querySelector('.chat-preview-surface img').src=cover;main.querySelector('.chat-save-state').textContent='预览已刷新'});
  close();paint();
  cleanup=()=>{clearTimeout(timer);collapse.removeEventListener('click',collapseFlyout,true);sidebar.removeEventListener('mouseenter',open);sidebar.removeEventListener('mouseleave',schedule);sidebar.removeEventListener('focusout',schedule);document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape);sidebar.inert=false;app.classList.remove('is-conversation','conversation-nav-open');app.classList.toggle('compact',wasCompact);cleanup=()=>{}};
 };
})();
