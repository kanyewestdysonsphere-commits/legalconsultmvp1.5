/**
 * Framer "FAQ Item" (ref/comp/FAQ Item.txt): tapping the question row switches Open / Closed.
 * Variant transition tween 0.45s, ease [0.23, 1, 0.32, 1]. Sampled on live: the item's own
 * height switches at once; on open the answer grows from 0 to its height and fades in over
 * 0.45s; on close it collapses at once. Items are independent (several can be open).
 */
const EASE = 'cubic-bezier(0.23, 1, 0.32, 1)';

export function mount(el, { reduced }) {
  const row = el.querySelector('.fq-row');
  const answer = el.querySelector('.fq-answer');
  let anim = null;
  const onClick = () => {
    const open = !el.classList.contains('is-open');
    el.classList.toggle('is-open', open);
    row.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (anim) { anim.cancel(); anim = null; }
    if (open && !reduced) {
      anim = answer.animate(
        [{ clipPath: 'inset(0 0 100% 0)', opacity: 0 }, { clipPath: 'inset(0 0 0% 0)', opacity: 1 }],
        { duration: 450, easing: EASE },
      );
    }
  };
  row.addEventListener('click', onClick);
  return () => { row.removeEventListener('click', onClick); if (anim) anim.cancel(); };
}
