/**
 * Framer "Article Index" scroll variants (scrollVariantEffect trigger onScrollTarget,
 * threshold 0.5, replay true): the current item is the last section whose top has passed
 * the middle of the viewport (none passed = Section 1, the default variant). Clicking an
 * item smooth-scrolls to its section (link smoothScroll: true); instant with reduced motion.
 */
const THRESHOLD = 0.5;

export function mount(el, { reduced }) {
  const links = [...el.querySelectorAll('a[href*="#"]')];
  const targets = links.map((a) => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  let current = -1;
  let raf = 0;

  function set(i) {
    if (i === current) return;
    current = i;
    links.forEach((a, k) => (k === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current')));
  }

  function update() {
    raf = 0;
    const line = window.innerHeight * THRESHOLD;
    let i = 0;
    targets.forEach((t, k) => { if (t && t.getBoundingClientRect().top <= line) i = k; });
    set(i);
  }
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };

  function onClick(e) {
    const a = e.currentTarget;
    const t = document.getElementById(decodeURIComponent(a.hash.slice(1)));
    if (!t || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    const top = t.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
    history.replaceState(null, '', a.hash);
  }

  links.forEach((a) => a.addEventListener('click', onClick));
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  update();
  return () => {
    cancelAnimationFrame(raf);
    links.forEach((a) => a.removeEventListener('click', onClick));
    window.removeEventListener('scroll', onScroll);
    window.removeEventListener('resize', onScroll);
  };
}
