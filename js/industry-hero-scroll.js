(function attachIndustryHeroScroll(root, factory) {
  const initIndustryHeroScroll = factory();
  if (root) root.initIndustryHeroScroll = initIndustryHeroScroll;
})(typeof globalThis === 'object' ? globalThis : this, function createIndustryHeroScroll() {
  const clamp01 = (value) => Math.max(0, Math.min(1, value));
  const smooth = (value) => {
    const t = clamp01(value);
    return t * t * (3 - 2 * t);
  };
  const sequenceStates = new Set(['property', 'construction']);

  function initIndustryHeroScroll({ root, windowRef } = {}) {
    if (!root || !windowRef) return null;
    const hero = root.querySelector('.hero[data-sc-act]');
    if (!hero) return null;

    const pathsByState = Object.fromEntries([...sequenceStates].map((state) => {
      const paths = [...hero.querySelectorAll(`[data-line-scene="${state}"] [data-orchestrator-path]`)];
      const lengths = paths.map((path) => {
        let length = 0;
        try { length = path.getTotalLength(); } catch { length = 0; }
        if (!(length > 0)) length = 1;
        path.style.strokeDasharray = String(length);
        return length;
      });
      return [state, { paths, lengths }];
    }));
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
      const state = root.dataset.industryState;
      const active = sequenceStates.has(state)
        && !(mobileQuery ? mobileQuery.matches : Number(windowRef.innerWidth) <= 760);
      const reduced = Boolean(reduceQuery && reduceQuery.matches);
      let progress = active ? clamp01((Number(windowRef.scrollY || 0) - startY) / travel) : 0;
      if (active && reduced) progress = 1;

      const allOpacity = active ? 1 - smooth(progress / 0.42) : 0;
      const backgroundOpacity = active ? smooth(progress / 0.44) : 0;
      const linesOpacity = active ? smooth((progress - 0.56) / 0.38) : 0;
      const svgOpacity = linesOpacity;
      hero.style.setProperty(`--${state}-all-opacity`, allOpacity.toFixed(4));
      hero.style.setProperty(`--${state}-background-opacity`, backgroundOpacity.toFixed(4));
      hero.style.setProperty(`--${state}-light-lines-opacity`, linesOpacity.toFixed(4));
      hero.style.setProperty(`--${state}-svg-opacity`, svgOpacity.toFixed(4));
      hero.dataset.industrySequenceProgress = progress.toFixed(3);

      Object.entries(pathsByState).forEach(([pathState, collection]) => {
        const pathProgress = active && state === pathState ? smooth((progress - 0.56) / 0.38) : 1;
        collection.paths.forEach((path, index) => {
          path.style.strokeDashoffset = String(collection.lengths[index] * (1 - pathProgress));
        });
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

    function addMediaListener(query) {
      if (query?.addEventListener) query.addEventListener('change', schedule);
      else query?.addListener?.(schedule);
    }

    windowRef.addEventListener('scroll', schedule, { passive: true });
    windowRef.addEventListener('resize', onResize, { passive: true });
    const observer = typeof windowRef.MutationObserver === 'function'
      ? new windowRef.MutationObserver(() => { measure(); schedule(); })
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

  return initIndustryHeroScroll;
});
