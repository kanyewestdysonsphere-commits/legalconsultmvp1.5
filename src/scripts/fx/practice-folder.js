/**
 * Framer "Practice Folder" tabs (ref/comp/Practice Folder.txt): tapping the inactive tab sets the
 * other variant. The variant swaps the copy at once; the body corner radius tweens 0.5s
 * ease [0.23, 1, 0.32, 1] in CSS (ui/PracticeFolder.astro).
 */
export function mount(el) {
  const tabs = [...el.querySelectorAll('[data-pf-tab]')];
  const panels = [...el.querySelectorAll('[data-pf-panel]')];
  const set = (i) => {
    el.dataset.active = String(i);
    tabs.forEach((t, n) => t.setAttribute('aria-selected', n === i ? 'true' : 'false'));
    panels.forEach((p, n) => { p.hidden = n !== i; });
  };
  const onClick = (e) => {
    const t = e.target.closest('[data-pf-tab]');
    if (t && el.contains(t)) set(+t.dataset.pfTab);
  };
  el.addEventListener('click', onClick);
  return () => el.removeEventListener('click', onClick);
}
