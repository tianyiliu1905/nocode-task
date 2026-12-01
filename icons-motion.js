/* One-shot native SVG motion; no player, network requests or animation loops. */
(() => {
  'use strict';
  const api = window.GenerativeIcons;
  const data = window.GenerativeIconMotionData;
  const staticSvg = api.svg.bind(api);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const hover = matchMedia('(hover: hover) and (pointer: fine)');
  const pending = new Map();
  const hovered = new WeakSet();
  let serial = 0;

  api.svg = (name, klass = '') => {
    const fallback = staticSvg(name, klass);
    const key = fallback.match(/data-icon="([^"]+)"/)[1];
    // Search and project disclosure controls keep a stable, static glyph.
    if (key === 'search' || klass.split(/\s+/).includes('project-caret-icon')) {
      return fallback.replace('data-icon=', 'data-gi-motion="static" data-icon=');
    }
    if (reduced.matches || !data[key]) return fallback;
    const prefix = `gim${++serial}_`;
    let svg = data[key].svg;
    const ids = [...svg.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]);
    if (ids.length) {
      const pattern = new RegExp('\\b(?:' + ids.join('|') + ')\\b', 'g');
      svg = svg.replace(pattern, id => prefix + id);
    }
    // Display size remains controlled by the existing component CSS.
    svg = svg.replace(/\s(?:width|height)="[^"]*"/g, (attribute, offset) =>
      offset < svg.indexOf('>') ? '' : attribute);
    return svg.replace('<svg ', `<svg class="${klass} generative-icon" data-icon="${key}" data-gi-motion="ready" aria-hidden="true" focusable="false" `);
  };

  const classes = svg => [...svg.classList].filter(c => c !== 'generative-icon').join(' ');
  const replace = svg => {
    if (!svg.isConnected) return;
    svg.outerHTML = api.svg(svg.dataset.icon, classes(svg));
  };
  function hydrate(root) {
    const icons = [...(root.querySelectorAll?.('svg.generative-icon[data-icon]') || [])];
    if (root.matches?.('svg.generative-icon[data-icon]')) icons.unshift(root);
    for (const svg of icons) {
      if (!reduced.matches && !svg.dataset.giMotion) replace(svg);
    }
  }

  function play(svg) {
    if (reduced.matches || document.hidden || pending.has(svg) || !svg.isConnected) return;
    const icon = data[svg.dataset.icon];
    if (!icon || svg.dataset.giMotion !== 'ready') return;
    const marker = svg.querySelector(icon.stateful ? 'set[id$="_a"]' : 'set[id$="_m"]');
    if (!marker?.beginElement) return;
    const timeouts = [];
    pending.set(svg, timeouts);
    svg.dataset.giMotion = 'playing';
    marker.beginElement();
    if (icon.stateful) {
      // Play the library's authored return action, rather than reversing keyframes.
      timeouts.push(setTimeout(() => {
        if (svg.isConnected) svg.querySelector('set[id$="_b"]')?.beginElement();
      }, icon.forward * 1000 + 20));
    }
    timeouts.push(setTimeout(() => {
      pending.delete(svg);
      replace(svg); // Return to a clean rest pose, also clearing SMIL event history.
    }, (icon.forward + icon.reverse) * 1000 + 50));
  }

  const control = target => target instanceof Element
    ? target.closest('button,a,label,.search-box,[role="button"],[role="tab"]') : null;
  function activate(host) {
    if (!host || host.matches(':disabled,[aria-disabled="true"]') || host.closest('[inert]')) return;
    for (const svg of host.querySelectorAll('svg[data-gi-motion="ready"]')) play(svg);
  }
  document.addEventListener('pointerover', event => {
    if (!hover.matches || event.pointerType === 'touch') return;
    const host = control(event.target);
    if (host && !hovered.has(host)) {
      hovered.add(host);
      activate(host);
    }
  });
  document.addEventListener('pointerout', event => {
    const host = control(event.target);
    if (host && (!event.relatedTarget || !host.contains(event.relatedTarget))) hovered.delete(host);
  });
  document.addEventListener('click', event => {
    if (event.detail > 0) activate(control(event.target));
  }, true);
  reduced.addEventListener('change', () => {
    for (const timers of pending.values()) timers.forEach(clearTimeout);
    pending.clear();
    document.querySelectorAll('svg.generative-icon[data-icon]').forEach(replace);
  });
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) return;
    for (const [svg, timers] of pending) {
      timers.forEach(clearTimeout);
      replace(svg);
    }
    pending.clear();
  });
  new MutationObserver(records => {
    for (const record of records) for (const node of record.addedNodes) {
      if (node.nodeType === 1) hydrate(node);
    }
    // Route changes remove animated nodes; release their timers immediately.
    for (const [svg, timers] of pending) if (!svg.isConnected) {
      timers.forEach(clearTimeout);
      pending.delete(svg);
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  hydrate(document);
})();
