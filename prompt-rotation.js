window.initPromptRotation = function () {
  window.destroyPromptRotation?.();
  const form = document.querySelector('#composer'), input = document.querySelector('#prompt');
  if (!form || !input) return;
  const controller = new AbortController(), signal = controller.signal;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const examples = [
    ['一个数据分析看板，用来分析业务趋势', '数据看板'],
    ['一个企业官网，展示品牌与核心服务', '企业网站'],
    ['一个电商运营后台，管理订单和商品', '运营工具'],
    ['一个作品集网站，展示我的设计作品', '个人作品集']
  ];
  const overlay = document.createElement('div');
  overlay.className = 'prompt-examples';
  overlay.innerHTML = '<span class="prompt-prefix">使用 NoCode 创建</span><div class="prompt-window"><div class="prompt-example"><span class="prompt-example-text"></span><button type="button" class="prompt-tag"></button></div></div>';
  form.append(overlay);
  input.placeholder = '';
  const row = overlay.querySelector('.prompt-example'), text = overlay.querySelector('.prompt-example-text');
  const tag = overlay.querySelector('.prompt-tag');
  let index = 0, animations = [], disposed = false, busy = false;
  function render() {
    text.textContent = examples[index][0];
    tag.textContent = 'tab';
    tag.setAttribute('aria-label', '使用提示词：' + examples[index][0]);
  }
  function sync() {
    overlay.hidden = !!input.value;
    form.classList.toggle('show-prompt-caret', !input.value && document.activeElement === input);
  }
  // Slide Up timing from catpaw-desktop-ui/motion-lab/lab.js.
  const stagger = (i, gap, spread) => spread * (-Math.expm1(-i * gap / spread));
  async function advance() {
    if (disposed || busy || reduced.matches || document.hidden || document.activeElement === input || overlay.hidden || overlay.matches(':hover') || overlay.contains(document.activeElement)) return;
    busy = true;
    const outgoing = row.cloneNode(true);
    outgoing.inert = true; outgoing.setAttribute('aria-hidden', 'true');
    outgoing.classList.add('prompt-outgoing');
    row.before(outgoing);
    index = (index + 1) % examples.length; render();
    const label = text.textContent;
    text.setAttribute('aria-label', label); text.replaceChildren();
    const letters = Array.from(label).map(character => {
      const letter = document.createElement('span');
      letter.className = 'prompt-letter'; letter.textContent = character;
      letter.setAttribute('aria-hidden', 'true'); text.append(letter); return letter;
    });
    const roll = (node, from, to, delay, duration, fade = false) => node.animate(
      [{transform:from,opacity:fade?0:1},{transform:to,opacity:1}],
      {delay,duration,easing:'cubic-bezier(.32,.72,0,1)',fill:'both'}
    );
    animations = [roll(outgoing,'translateY(0)','translateY(-100%)',120,420),
      roll(tag,'translateY(110%)','translateY(0)',120,420,true),
      ...letters.map((letter,i)=>roll(letter,'translateY(110%)','translateY(0)',120+stagger(i,5,110),360+stagger(i,2,60),true))];
    try { await Promise.all(animations.map(a=>a.finished)); } catch { /* Route change cancels the roll. */ }
    outgoing.remove();
    if (!disposed) { text.textContent = label; text.removeAttribute('aria-label'); }
    animations.forEach(a=>a.cancel()); animations=[]; busy=false;
  }
  tag.addEventListener('click', () => {
    input.value = '使用 NoCode 创建' + examples[index][0];
    input.dispatchEvent(new Event('input')); input.focus();
  }, { signal });
  overlay.addEventListener('click', event => { if (!event.target.closest('button')) input.focus(); }, { signal });
  ['input', 'focus', 'blur'].forEach(type => input.addEventListener(type, sync, { signal }));
  render(); sync();
  const timer = setInterval(advance, 3600);
  window.destroyPromptRotation = () => { disposed = true; clearInterval(timer); animations.forEach(a=>a.cancel()); controller.abort(); overlay.remove(); form.classList.remove('show-prompt-caret'); };
};
