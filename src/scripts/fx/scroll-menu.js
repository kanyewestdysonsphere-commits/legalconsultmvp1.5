/**
 * Framer code component "ScrollMenu" (ref/framer-code/ScrollMenu.tsx), the logic:
 * - edge: w > 1320 ? (w - 1320) / 2 + 20 : w >= 810 ? 20 : 16 (w = clientWidth); phone = w < 640.
 * - past = scrollY > max(showAfter, innerHeight * 0.2); scrolling back above closes the menu.
 * - burger toggles the popover; a pointerdown outside pill + popover, Escape (focus back
 *   to the burger) or picking a link closes it. Closing also collapses the sub-menu.
 * - a sub-menu button toggles its panel (height 0 <-> auto, 0.4s EASE).
 * - hovering the logo or the burger scales the pill backdrop (CSS spring).
 * Reduced motion: every transition is instant (Framer: duration 0), states unchanged.
 */
export function mount(root, { reduced }) {
  const showAfter = Number(root.dataset.showAfter) || 120;
  const pill = root.querySelector('.sm-pill');
  const pop = root.querySelector('.sm-pop');
  const burger = root.querySelector('.sm-burger');
  const logo = root.querySelector('.sm-logo');
  const groups = [...root.querySelectorAll('.sm-group')];
  const ac = new AbortController();
  const { signal } = ac;
  if (reduced) root.classList.add('is-instant');

  let past = false, open = false;
  const tabbables = () => pop.querySelectorAll('.sm-link, .sm-sub-toggle');

  const setExpanded = (g, v) => {
    const btn = g.querySelector('.sm-sub-toggle');
    const panel = g.querySelector('.sm-sub');
    const inner = g.querySelector('.sm-sub-inner');
    if (g.classList.contains('is-expanded') === v) return;
    g.classList.toggle('is-expanded', v);
    btn.setAttribute('aria-expanded', String(v));
    g.querySelectorAll('.sm-sublink').forEach((a) => (a.tabIndex = open && v ? 0 : -1));
    if (reduced) { panel.style.height = v ? 'auto' : '0px'; return; }
    // height 0 <-> auto: tween to the measured height, then release to auto.
    const from = panel.getBoundingClientRect().height;
    const to = v ? inner.getBoundingClientRect().height : 0;
    panel.style.height = from + 'px';
    panel.getBoundingClientRect();
    panel.style.height = to + 'px';
    const done = (e) => {
      if (e.propertyName !== 'height') return;
      panel.removeEventListener('transitionend', done);
      if (g.classList.contains('is-expanded')) panel.style.height = 'auto';
    };
    panel.addEventListener('transitionend', done);
  };

  const setOpen = (v) => {
    if (open === v) return;
    open = v;
    root.classList.toggle('is-open', v);
    burger.setAttribute('aria-label', v ? 'Închide meniul' : 'Deschide meniul');
    burger.setAttribute('aria-expanded', String(v));
    tabbables().forEach((el) => (el.tabIndex = v ? 0 : -1));
    if (!v) groups.forEach((g) => setExpanded(g, false));
  };

  const measure = () => {
    const w = document.documentElement.clientWidth;
    root.style.setProperty('--sm-edge', (w > 1320 ? (w - 1320) / 2 + 20 : w >= 810 ? 20 : 16) + 'px');
    root.classList.toggle('is-phone', w < 640);
  };
  const onScroll = () => {
    const p = window.scrollY > Math.max(showAfter, window.innerHeight * 0.2);
    if (p !== past) { past = p; root.classList.toggle('is-past', p); }
    if (!p) setOpen(false);
  };

  burger.addEventListener('click', (e) => { e.stopPropagation(); setOpen(!open); }, { signal });
  for (const el of [logo, burger]) {
    el.addEventListener('mouseenter', () => root.classList.add('is-hover'), { signal });
    el.addEventListener('mouseleave', () => root.classList.remove('is-hover'), { signal });
  }
  groups.forEach((g) => {
    g.querySelector('.sm-sub-toggle').addEventListener('click', (e) => {
      e.stopPropagation();
      setExpanded(g, !g.classList.contains('is-expanded'));
    }, { signal });
  });
  pop.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setOpen(false), { signal }));
  document.addEventListener('pointerdown', (e) => {
    if (!pop.contains(e.target) && !pill.contains(e.target)) setOpen(false);
  }, { signal });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { if (open) burger.focus(); setOpen(false); }
  }, { signal });
  window.addEventListener('resize', measure, { signal });
  window.addEventListener('scroll', onScroll, { passive: true, signal });
  measure();
  onScroll();
  return () => ac.abort();
}
