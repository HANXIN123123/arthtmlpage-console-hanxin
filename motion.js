// Presentation only. Delegation also covers cards mounted after project changes.
(() => {
  'use strict';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  // Hybrid devices can report no hover even when a mouse is attached.
  const lit = '.studio-art,.dash-metric,.connection-box,.th-colors>div,.pe-card,.google-btn,#fbConnectCard';
  const pressable = '.google-btn,.btn-confirm,.dash-button,.pe-button,.th-save,.th-reset,.schedule-day,.fb-actions button,.updates-trigger,.menu-item';
  let current = null, frame = 0, x = 0, y = 0;

  function clear() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    if (!current) return;
    current.classList.remove('fx-lit');
    for (const key of ['--fx-x','--fx-y','--fx-dx','--fx-dy']) current.style.removeProperty(key);
    current = null;
  }

  function paint() {
    frame = 0;
    if (!current?.isConnected) return clear();
    const r = current.getBoundingClientRect();
    if (!r.width || !r.height) return clear();
    const u = Math.min(1, Math.max(0, (x - r.left) / r.width));
    const v = Math.min(1, Math.max(0, (y - r.top) / r.height));
    current.style.setProperty('--fx-x', (u * 100).toFixed(1) + '%');
    current.style.setProperty('--fx-y', (v * 100).toFixed(1) + '%');
    if (current.matches('.studio-art')) {
      current.style.setProperty('--fx-dx', (2 * u - 1).toFixed(3));
      current.style.setProperty('--fx-dy', (2 * v - 1).toFixed(3));
    }
    current.classList.add('fx-lit');
  }

  const root = document.documentElement;
  function setInput(e) {
    const mouse = e.pointerType === 'mouse' && !reduce.matches;
    if (mouse !== root.classList.contains('fx-mouse')) {
      root.classList.toggle('fx-mouse', mouse);
      if (!mouse) clear();
    }
  }

  function point(e) {
    setInput(e);
    if (e.pointerType !== 'mouse' || e.buttons || reduce.matches) return;
    const next = e.target.closest(lit);
    if (next !== current) {
      clear();
      current = next;
    }
    if (!next) return;
    x = e.clientX;
    y = e.clientY;
    if (!frame) frame = requestAnimationFrame(paint);
  }

  function ripple(e) {
    setInput(e);
    if (reduce.matches || !e.isPrimary || e.button !== 0) return;
    const el = e.target.closest(pressable);
    if (!el || el.matches(':disabled,[aria-disabled=true]')) return;
    const r = el.getBoundingClientRect();
    const radius = Math.hypot(r.width, r.height);
    el.style.setProperty('--wave-x', (e.clientX - r.left).toFixed(1) + 'px');
    el.style.setProperty('--wave-y', (e.clientY - r.top).toFixed(1) + 'px');
    el.style.setProperty('--wave-r', Math.ceil(radius) + 'px');
    el.classList.add('fx-wave');
  }

  function finish(e) {
    if (e.animationName !== 'fx-wave') return;
    e.target.classList.remove('fx-wave');
    for (const key of ['--wave-x','--wave-y','--wave-r']) e.target.style.removeProperty(key);
  }

  document.addEventListener('pointermove', point, {passive:true});
  document.addEventListener('pointerdown', ripple, {passive:true});
  document.addEventListener('animationend', finish);
  document.addEventListener('animationcancel', finish);
  document.addEventListener('pointerout', e => {
    if (current && !current.contains(e.relatedTarget)) clear();
  }, {passive:true});
  document.addEventListener('scroll', clear, {capture:true,passive:true});
  window.addEventListener('blur', clear);
  window.addEventListener('pagehide', clear);
  reduce.addEventListener('change', clear);
  window.addEventListener('resize', clear, {passive:true});
})();
