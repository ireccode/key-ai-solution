(function attachAutomotiveHero(root, factory) {
  const initAutomotiveHero = factory();
  if (root) root.initAutomotiveHero = initAutomotiveHero;
})(typeof globalThis === 'object' ? globalThis : this, function createAutomotiveHero() {
  const clamp01 = (value) => Math.max(0, Math.min(1, value));
  const smooth = (value) => {
    const t = clamp01(value);
    return t * t * (3 - 2 * t);
  };

  function initAutomotiveHero({ root, windowRef } = {}) {
    if (!root || !windowRef) return null;
    const hero = root.querySelector('.hero[data-sc-act]');
    if (!hero) return null;

    const linePaths = [...hero.querySelectorAll('[data-line-scene="automotive"] [data-orchestrator-path]')];
    const pathLengths = linePaths.map((path) => {
      let length = 0;
      try { length = path.getTotalLength(); } catch { length = 0; }
      if (!(length > 0)) length = 1;
      path.style.strokeDasharray = String(length);
      return length;
    });
    const mobileQuery = typeof windowRef.matchMedia === 'function'
      ? windowRef.matchMedia('(max-width: 760px)')
      : null;
    const reduceQuery = typeof windowRef.matchMedia === 'function'
      ? windowRef.matchMedia('(prefers-reduced-motion: reduce)')
      : null;
    let frame = 0;
    let startY = 0;
    let travel = 1;

    function measure() {
      const box = hero.getBoundingClientRect();
      startY = box.top + Number(windowRef.scrollY || 0);
      const sectionHeight = hero.offsetHeight || box.height || 1;
      const viewportHeight = Number(windowRef.innerHeight || sectionHeight);
      travel = Math.max(Math.min(sectionHeight, viewportHeight) * 0.36, 1);
    }

    function refresh() {
      frame = 0;
      const automotive = root.dataset.industryState === 'automotive';
      const mobile = mobileQuery ? mobileQuery.matches : Number(windowRef.innerWidth) <= 760;
      const reduced = Boolean(reduceQuery && reduceQuery.matches);
      const active = automotive && !mobile;
      let progress = active ? clamp01((Number(windowRef.scrollY || 0) - startY) / travel) : 0;
      if (active && reduced) progress = 1;

      const linesOpacity = active && !reduced ? 1 - smooth(progress / 0.38) : 0;
      const crossfade = active ? smooth((progress - 0.52) / 0.4) : 0;
      const baseOpacity = active ? 1 - crossfade : 1;
      const compositeOpacity = active ? crossfade : 0;
      hero.style.setProperty('--automotive-lines-opacity', linesOpacity.toFixed(4));
      hero.style.setProperty('--automotive-base-opacity', baseOpacity.toFixed(4));
      hero.style.setProperty('--automotive-composite-opacity', compositeOpacity.toFixed(4));
      hero.dataset.automotiveHeroProgress = progress.toFixed(3);

      const pathProgress = active ? progress : 1;
      linePaths.forEach((path, index) => {
        path.style.strokeDashoffset = String(pathLengths[index] * (1 - pathProgress));
      });
      return progress;
    }

    function schedule() {
      if (frame) return;
      if (typeof windowRef.requestAnimationFrame === 'function') frame = windowRef.requestAnimationFrame(refresh);
      else refresh();
    }

    function onResize() {
      measure();
      schedule();
    }

    function onIndustryChange() {
      measure();
      schedule();
    }

    function addMediaListener(query) {
      if (query?.addEventListener) query.addEventListener('change', schedule);
      else query?.addListener?.(schedule);
    }

    windowRef.addEventListener('scroll', schedule, { passive: true });
    windowRef.addEventListener('resize', onResize, { passive: true });
    const observer = typeof windowRef.MutationObserver === 'function'
      ? new windowRef.MutationObserver(onIndustryChange)
      : null;
    observer?.observe(root, { attributes: true, attributeFilter: ['data-industry-state'] });
    addMediaListener(mobileQuery);
    addMediaListener(reduceQuery);
    measure();
    refresh();

    return Object.freeze({
      refresh,
      destroy() {
        windowRef.removeEventListener?.('scroll', schedule);
        windowRef.removeEventListener?.('resize', onResize);
        observer?.disconnect();
        if (mobileQuery?.removeEventListener) mobileQuery.removeEventListener('change', schedule);
        else mobileQuery?.removeListener?.(schedule);
        if (reduceQuery?.removeEventListener) reduceQuery.removeEventListener('change', schedule);
        else reduceQuery?.removeListener?.(schedule);
        if (frame && typeof windowRef.cancelAnimationFrame === 'function') windowRef.cancelAnimationFrame(frame);
      },
    });
  }

  return initAutomotiveHero;
});
