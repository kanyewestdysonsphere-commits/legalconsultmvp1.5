/**
 * Framer "Navbar" Phone <-> Phone Open (ref/comp/Navbar.txt): tapping the
 * "Logo, Menu" bar toggles data-open on the nav (the CSS animates the icon and
 * the links panel with the variant spring). Tapping the logo itself navigates.
 * A link tap, Escape, or a tap outside closes it. Desktop/Tablet: no behaviour.
 */
export function mount(nav) {
  const bar = nav.querySelector('.nb-bar');
  const btn = nav.querySelector('.nb-toggle');
  const ac = new AbortController();
  const { signal } = ac;
  const set = (open) => {
    nav.dataset.open = String(open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Închide meniul' : 'Deschide meniul');
  };
  const isOpen = () => nav.dataset.open === 'true';
  bar.addEventListener('click', (e) => {
    if (e.target.closest('a')) return;
    set(!isOpen());
  }, { signal });
  nav.querySelectorAll('.nb-link').forEach((a) => a.addEventListener('click', () => set(false), { signal }));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && isOpen()) { set(false); btn.focus(); } }, { signal });
  document.addEventListener('pointerdown', (e) => { if (isOpen() && !nav.contains(e.target)) set(false); }, { signal });
  window.addEventListener('resize', () => { if (isOpen() && window.innerWidth >= 810) set(false); }, { signal });
  return () => ac.abort();
}
