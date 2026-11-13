window.initStretchCat = function () {
  window.destroyStretchCat?.();
  if (!document.querySelector("#cat")) return;
  const controller = new AbortController();
  const listen = (target, type, handler, options = {}) => target.addEventListener(type, handler, { ...options, signal: controller.signal });
  const cat = document.querySelector('#cat');
  const head = document.querySelector('#head');
  const bridge = document.querySelector('#bridge');
  const slider = document.querySelector('#stretch');
  const amount = document.querySelector('#amount');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let x = 0, y = 0, vx = 0, vy = 0, frame = 0, pointer = null, startPoint, startOffset, lastTime = 0;
  const max = Number(cat.dataset.maxStretch) || 390;
  const openEyes = head.querySelector('.cat-open-eyes');
  const happyEyes = head.querySelector('.cat-happy-eyes');
  let happyTimer;
  function smile() {
    clearTimeout(happyTimer);
    openEyes.style.opacity = '0';
    happyEyes.style.opacity = '1';
    happyTimer = setTimeout(() => {
      happyEyes.style.opacity = '0';
      openEyes.style.opacity = '1';
      scheduleEyes();
    }, 1400);
  }
  listen(cat, 'dblclick', event => { event.preventDefault(); smile(); });
  listen(cat, 'keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); smile(); }
  });
  // Each pupil uses its own center in the moving head's coordinate space.
  const eyes = [
    { node: document.querySelector('#pupil-left'), x: 299.78, y: 123.29, rx: 17.66, ry: 13.25 },
    { node: document.querySelector('#pupil-right'), x: 363.82, y: 121.09, rx: 14.35, ry: 12.14 }
  ];
  // Retarget from each pupil's current position for a subtle trailing gaze.
  function setEyeMotion() {
    eyes.forEach(eye => {
      eye.node.style.transition = reduced.matches ? 'none' : 'transform 150ms cubic-bezier(0.23, 1, 0.32, 1)';
    });
  }
  setEyeMotion();
  listen(reduced, 'change', setEyeMotion);
  let gaze = null, gazeFrame = 0;
  function updateEyes() {
    const matrix = head.getScreenCTM();
    if (!matrix) return;
    const target = gaze && new DOMPoint(gaze.x, gaze.y).matrixTransform(matrix.inverse());
    eyes.forEach(eye => {
      const dx = target ? target.x - eye.x : 65;
      const dy = target ? target.y - eye.y : 0;
      const distance = Math.hypot(dx, dy);
      const strength = Math.min(distance / 65, 1);
      const x = distance ? dx / distance * eye.rx * strength : 0;
      const y = distance ? dy / distance * eye.ry * strength : 0;
      eye.node.style.transform = `translate(${x}px, ${y}px)`;
    });
  }
  function scheduleEyes() {
    if (!gazeFrame) gazeFrame = requestAnimationFrame(() => { gazeFrame = 0; updateEyes(); });
  }
  listen(window, 'pointermove', event => {
    if (!event.isPrimary) return;
    gaze = { x: event.clientX, y: event.clientY }; scheduleEyes();
  }, { passive: true });
  function resetEyes() { gaze = null; scheduleEyes(); }
  listen(document.documentElement, 'pointerleave', resetEyes);
  listen(window, 'blur', resetEyes);
  listen(window, 'pointercancel', resetEyes);
  listen(window, 'pointerup', event => { if (event.pointerType === 'touch') resetEyes(); });
  listen(window, 'resize', scheduleEyes);
  listen(window, 'scroll', scheduleEyes, { passive: true, capture: true });
  scheduleEyes();
  function paint(nextX, nextY = 0) {
    x = nextX; y = nextY;
    head.style.transform = `translate(${x}px, ${y}px)`;
    // A rounded, flexible body joins the fixed rump to the moving head.
    bridge.setAttribute('d', `M161.54 135.31 C${200 + x * .35} 135.31 ${200 + x * .65} ${135.31 + y} ${240 + x} ${135.31 + y}`);
    const percent = Math.round(Math.min(100, Math.hypot(x, y) / max * 100));
    if (slider) slider.value = percent;
    if (amount) amount.value = `${percent}%`;
    cat.setAttribute('aria-valuenow', percent);
    scheduleEyes();
  }
  function stop() { cancelAnimationFrame(frame); frame = 0; }
  function spring(targetX = 0, targetY = 0) {
    stop();
    if (reduced.matches) { vx = vy = 0; paint(targetX, targetY); return; }
    let previous = performance.now();
    function tick(now) {
      const dt = Math.min((now - previous) / 1000, 0.032); previous = now;
      vx += ((targetX - x) * 240 - vx * 23) * dt;
      vy += ((targetY - y) * 240 - vy * 23) * dt;
      paint(x + vx * dt, y + vy * dt);
      if (Math.hypot(x - targetX, y - targetY) < .15 && Math.hypot(vx, vy) < 1) {
        paint(targetX, targetY); vx = vy = 0; frame = 0;
      } else frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }
  function localPoint(event) {
    return new DOMPoint(event.clientX, event.clientY).matrixTransform(cat.ownerSVGElement.getScreenCTM().inverse());
  }
  function constrain(dx) {
    const distance = Math.max(0, dx);
    const limited = distance > max ? max + 60 * (1 - Math.exp(-(distance - max) / 180)) : distance;
    return { x: limited, y: 0 };
  }
  listen(cat, 'pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    stop(); pointer = event.pointerId; cat.setPointerCapture(pointer);
    startPoint = localPoint(event); startOffset = { x, y }; lastTime = performance.now(); vx = vy = 0;
  });
  listen(cat, 'pointermove', event => {
    if (event.pointerId !== pointer) return;
    const point = localPoint(event);
    const next = constrain(startOffset.x + point.x - startPoint.x, startOffset.y + point.y - startPoint.y);
    const now = performance.now(), dt = Math.max((now - lastTime) / 1000, .008);
    vx = Math.max(-1800, Math.min(1800, (next.x - x) / dt));
    vy = Math.max(-1800, Math.min(1800, (next.y - y) / dt));
    lastTime = now; paint(next.x, next.y);
  });
  function release(event) {
    if (event.pointerId !== pointer) return;
    pointer = null;
    if (performance.now() - lastTime > 80 || event.type !== 'pointerup') vx = vy = 0;
    spring();
  }
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(type => listen(cat, type, release));
  listen(window, 'blur', () => { pointer = null; vx = vy = 0; spring(); });
  if (slider) listen(slider, 'input', () => { stop(); vx = vy = 0; paint(Number(slider.value) / 100 * max); });
  listen(cat, 'keydown', event => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End', 'Escape'].includes(event.key)) return;
    event.preventDefault(); stop(); vx = vy = 0;
    if (event.key === 'Escape' || event.key === 'Home') { spring(); return; }
    if (event.key === 'End') { paint(max); return; }
    // Convert screen directions so the mirrored homepage cat follows the same keys.
    const matrix = cat.ownerSVGElement.getScreenCTM();
    const dx = event.key === 'ArrowRight' ? 26 : event.key === 'ArrowLeft' ? -26 : 0;
    const dy = event.key === 'ArrowDown' ? 26 : event.key === 'ArrowUp' ? -26 : 0;
    const next = constrain(x + dx * Math.sign(matrix.a), y + dy * Math.sign(matrix.d));
    paint(next.x, next.y);
  });
  const reset = document.querySelector('#reset'), demo = document.querySelector('#demo');
  if (reset) listen(reset, 'click', () => { vx = vy = 0; spring(); });
  if (demo) listen(demo, 'click', () => { vx = vy = 0; spring(Math.hypot(x, y) > 100 ? 0 : 310); });
  window.destroyStretchCat = () => { controller.abort(); stop(); cancelAnimationFrame(gazeFrame); clearTimeout(happyTimer); };
};
window.initStretchCat();
