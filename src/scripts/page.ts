/** Header state, nav scroll-spy and scroll reveal. Only toggles attributes/classes, never element.style (strict CSP). */
const header = document.querySelector<HTMLElement>('.site-header');

if (header) {
  const sync = () => {
    header.dataset.scrolled = String(window.scrollY > 8);
  };
  sync();
  window.addEventListener('scroll', sync, { passive: true });
}

const spy = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      const link = header?.querySelector<HTMLElement>(`.nav-link[href="#${target.id}"]`);
      if (!link) continue;
      link.dataset.active = String(isIntersecting);
      if (isIntersecting) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  },
  // A thin line 40% down the viewport: at most one section crosses it at a time.
  { rootMargin: '-40% 0px -59.9% 0px' }
);
for (const link of header?.querySelectorAll('.nav-link') ?? []) {
  const section = document.querySelector(link.getAttribute('href') ?? '');
  if (section) spy.observe(section);
}

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px' }
  );

  for (const block of document.querySelectorAll('[data-reveal]')) {
    if (block.getBoundingClientRect().top < window.innerHeight) continue;
    block.classList.add('reveal-wait');
    observer.observe(block);
  }
}
