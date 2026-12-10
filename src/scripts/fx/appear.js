/**
 * Appear effect: fade in from an offset pose. Only elements with data-appear="mount" animate,
 * once, on load; every other element is shown at rest. The pose, duration and delay come from
 * CSS custom properties (styles/global.css).
 */
export function mount(el, { reduced }) {
  if (reduced || el.dataset.appear !== 'mount') { el.classList.add('is-in'); return; }
  requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add('is-in')));
}
