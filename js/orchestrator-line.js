(function attachOrchestratorLine(root, factory) {
  const initOrchestratorLine = factory();
  if (typeof module === 'object' && module.exports) module.exports = initOrchestratorLine;
  if (root) root.initOrchestratorLine = initOrchestratorLine;
})(typeof globalThis === 'object' ? globalThis : this, function createOrchestratorLine() {
  function initOrchestratorLine({ root, windowRef } = {}) {
    if (!root || !windowRef) return null;
    const paths = [...root.querySelectorAll('[data-orchestrator-path]')];
    if (!paths.length) return null;
    const reduce = typeof windowRef.matchMedia === 'function'
      && windowRef.matchMedia('(prefers-reduced-motion: reduce)').matches;
    paths.forEach((path) => {
      let length = 0;
      try { length = path.getTotalLength(); } catch { length = 0; }
      if (!(length > 0)) length = 1;
      path.style.strokeDasharray = String(length);
      path.style.strokeDashoffset = String(length);
    });
    function refresh() {
      const raw = Number.parseFloat(windowRef.getComputedStyle(root).getPropertyValue('--sc-p'));
      const progress = reduce ? 1 : Number.isFinite(raw) ? Math.max(0, Math.min(1, raw)) : 0;
      paths.forEach((path) => {
        const length = Number.parseFloat(path.style.strokeDasharray) || 1;
        path.style.strokeDashoffset = String(length * (1 - progress));
      });
      const band = Math.max(1, Math.min(15, Math.ceil(progress * 16)));
      root.dataset.scVerifyState = progress <= 0 ? 'waiting' : progress >= 1 ? 'resolved' : `drawing-${band}`;
      return progress;
    }
    const onScroll = () => refresh();
    if (typeof windowRef.addEventListener === 'function') windowRef.addEventListener('scroll', onScroll, { passive: true });
    let pointerHandler = null;
    const fine = typeof windowRef.matchMedia === 'function'
      && windowRef.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (fine && !reduce) {
      const nodes = [...root.querySelectorAll('.orchestrator-node')];
      pointerHandler = (event) => {
        const box = root.getBoundingClientRect();
        const x = Math.max(-1, Math.min(1, ((event.clientX - box.left) / box.width - 0.5) * 2));
        const y = Math.max(-1, Math.min(1, ((event.clientY - box.top) / box.height - 0.5) * 2));
        nodes.forEach((node, i) => {
          const weight = (i + 1) / Math.max(nodes.length, 1);
          node.style.setProperty('--node-x', `${x * 4 * weight}px`);
          node.style.setProperty('--node-y', `${y * 4 * weight}px`);
        });
      };
      root.addEventListener('pointermove', pointerHandler, { passive: true });
      root.addEventListener('pointerleave', () => {
        nodes.forEach((node) => { node.style.removeProperty('--node-x'); node.style.removeProperty('--node-y'); });
      }, { passive: true });
    }
    refresh();
    return Object.freeze({ refresh, destroy() {
      windowRef.removeEventListener?.('scroll', onScroll);
      if (pointerHandler) root.removeEventListener('pointermove', pointerHandler);
    } });
  }
  return initOrchestratorLine;
});
