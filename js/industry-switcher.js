(function attachIndustrySwitcher(root, factory) {
  const initIndustrySwitcher = factory();
  if (typeof module === 'object' && module.exports) {
    module.exports = initIndustrySwitcher;
  }
  if (root) {
    root.initIndustrySwitcher = initIndustrySwitcher;
  }
})(typeof globalThis === 'object' ? globalThis : this, function createIndustrySwitcher() {
  function initIndustrySwitcher({ root, windowRef } = {}) {
    if (!root || !windowRef || !windowRef.IndustryContent) return null;
    if (root.dataset.industryInitialized === 'true') return null;

    const { variants, stateFromHash, hashForState } = windowRef.IndustryContent;
    const headline = root.querySelector('[data-industry-headline]');
    const supportingCopy = root.querySelector('[data-industry-supporting-copy]');
    const cta = root.querySelector('[data-industry-cta]');
    const image = root.querySelector('[data-industry-image]');
    const mobileSource = root.querySelector('[data-industry-mobile-source]');
    const benefits = [...root.querySelectorAll('[data-industry-benefit]')];
    const buttons = [...root.querySelectorAll('[data-industry-switcher] [data-industry]')];

    if (!headline || !supportingCopy || !cta || !image || benefits.length !== 3 || buttons.length !== 3) {
      return null;
    }

    root.dataset.industryInitialized = 'true';
    let currentState = root.dataset.industryState || 'neutral';
    let pendingState = currentState;
    let requestId = 0;
    const mobileQuery = typeof windowRef.matchMedia === 'function'
      ? windowRef.matchMedia('(max-width: 760px)')
      : null;

    function isMobileViewport() {
      return mobileQuery ? mobileQuery.matches : Number(windowRef.innerWidth) <= 760;
    }

    function assetsForViewport(heroAssets) {
      if (heroAssets.background && isMobileViewport()) return [heroAssets.mobile].filter(Boolean);
      return [heroAssets.background, heroAssets.subject || heroAssets.mobile, ...Object.values(heroAssets.scrollLayers || {})].filter(Boolean);
    }

    function preloadAsset(url) {
      if (!url) return Promise.resolve();
      return new Promise((resolve, reject) => {
        const preload = new windowRef.Image();
        preload.onload = () => resolve();
        preload.onerror = () => reject(new Error(`Unable to load industry image: ${url}`));
        preload.src = url;
        if (preload.complete && preload.naturalWidth > 0) resolve();
      });
    }

    async function applyState(state, options = {}) {
      const nextState = Object.prototype.hasOwnProperty.call(variants, state) ? state : 'neutral';
      const force = options.force === true;
      const token = ++requestId;
      pendingState = nextState;
      if (nextState === currentState && !force) {
        root.classList.remove('is-industry-changing');
        root.removeAttribute('aria-busy');
        delete root.dataset.industryPending;
        root.removeAttribute('data-industry-load-error');
        return true;
      }

      const variant = variants[nextState];
      root.setAttribute('aria-busy', 'true');
      root.dataset.industryPending = nextState;
      root.classList.add('is-industry-changing');

      try {
        await Promise.all([...new Set(assetsForViewport(variant.heroAssets))].map(preloadAsset));
        if (token !== requestId) return false;

        if (mobileSource) {
          if (isMobileViewport() && variant.heroAssets.mobile) {
            mobileSource.setAttribute('srcset', variant.heroAssets.mobile);
          } else {
            mobileSource.setAttribute('srcset', variant.heroAssets.subject || variant.heroAssets.mobile || '');
          }
        }
        root.querySelectorAll('[data-automotive-scroll-layer]').forEach((layer) => {
          const source = variant.heroAssets.scrollLayers?.[layer.dataset.automotiveScrollLayer];
          if (source && !isMobileViewport()) layer.setAttribute('src', source);
          else layer.removeAttribute('src');
        });
        root.querySelectorAll('[data-industry-sequence-layer]').forEach((layer) => {
          const [layerState, layerKey] = layer.dataset.industrySequenceLayer.split(':');
          const source = layerState === nextState ? variant.heroAssets.scrollLayers?.[layerKey] : null;
          if (source && !isMobileViewport()) layer.setAttribute('src', source);
          else layer.removeAttribute('src');
        });
        image.src = variant.heroAssets.subject || variant.heroAssets.mobile || '';
        const backgroundUrl = variant.heroAssets.background
          ? new URL(variant.heroAssets.background, windowRef.document.baseURI).href
          : '';
        const backdrop = backgroundUrl
          ? `url("${backgroundUrl}")`
          : 'linear-gradient(135deg, #1b1522, #130c1c)';
        root.style.setProperty('--industry-background', backdrop);
        headline.textContent = variant.headline;
        supportingCopy.textContent = variant.supportingCopy;
        cta.textContent = variant.ctaLabel;
        cta.href = variant.ctaUrl;
        image.alt = nextState === 'neutral' ? 'Key AI Solution logo' : `${variant.label} scene`;
        benefits.forEach((item, index) => {
          item.textContent = variant.benefits[index];
        });
        root.dataset.industryBackground = variant.heroAssets.background || '';
        root.dataset.industryMobile = variant.heroAssets.mobile || '';
        root.dataset.industryState = nextState;
        root.removeAttribute('data-industry-load-error');
        buttons.forEach((button) => {
          button.setAttribute('aria-pressed', String(button.dataset.industry === nextState));
        });
        currentState = nextState;

        const removeTransition = () => {
          if (token === requestId) root.classList.remove('is-industry-changing');
        };
        if (typeof windowRef.requestAnimationFrame === 'function') {
          windowRef.requestAnimationFrame(() => windowRef.requestAnimationFrame(removeTransition));
        } else {
          removeTransition();
        }
        return true;
      } catch {
        if (token === requestId) {
          root.setAttribute('data-industry-load-error', nextState);
          root.classList.remove('is-industry-changing');
        }
        return false;
      } finally {
        if (token === requestId) {
          root.removeAttribute('aria-busy');
          delete root.dataset.industryPending;
        }
      }
    }

    function syncFromLocation() {
      void applyState(stateFromHash(windowRef.location.hash));
    }

    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const nextState = button.dataset.industry;
        if (!Object.prototype.hasOwnProperty.call(variants, nextState) || nextState === 'neutral') return;
        const nextHash = hashForState(nextState);
        if (windowRef.location.hash !== nextHash) {
          windowRef.history.pushState({ industry: nextState }, '', nextHash);
        }
        void applyState(nextState);
      });
    });

    windowRef.addEventListener('popstate', syncFromLocation);
    windowRef.addEventListener('hashchange', syncFromLocation);
    if (mobileQuery) {
      const handleViewportChange = () => void applyState(pendingState, { force: true });
      if (typeof mobileQuery.addEventListener === 'function') {
        mobileQuery.addEventListener('change', handleViewportChange);
      } else if (typeof mobileQuery.addListener === 'function') {
        mobileQuery.addListener(handleViewportChange);
      }
    }
    void applyState(stateFromHash(windowRef.location.hash));

    return Object.freeze({
      get state() {
        return currentState;
      },
      select: applyState,
    });
  }

  return initIndustrySwitcher;
});
