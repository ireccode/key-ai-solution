// Key AI Solution page navigation and small interaction helpers.
document.addEventListener('DOMContentLoaded', function () {
  const menuButton = document.getElementById('mobileMenuToggle');
  const legacyNav = document.getElementById('navLinks');
  const dividerNav = document.querySelector('[data-divider-nav]');

  function setMenuOpen(open) {
    if (!dividerNav || !menuButton) return;
    dividerNav.classList.toggle('active', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Close section navigation' : 'Open section navigation');
  }

  menuButton?.addEventListener('click', () => setMenuOpen(menuButton.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') setMenuOpen(false);
  });

  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (event) => {
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      event.preventDefault();
      target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      if (location.hash !== href) history.pushState(null, '', href);
      setMenuOpen(false);
      legacyNav?.classList.remove('active');
    });
  });

  document.querySelectorAll('.login-button').forEach((button) => {
    button.addEventListener('click', () => {
      console.log('Login functionality is not enabled on this page.');
    });
  });
});
