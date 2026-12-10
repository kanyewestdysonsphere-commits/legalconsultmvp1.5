/**
 * Insights page "Category" variable (Framer page variable VHd8qUgXs, initial "").
 * Each filter pill sets it on tap; its dark "Active" layer shows while the value equals
 * the pill's (no transition, like Framer's visible binding). The Articles grid keeps items
 * whose category contains the value ("" keeps all), then the load-more module re-paginates.
 *   <div data-fx="insights-filter" data-target="#id"> <button data-filter="Venture" aria-pressed> … </div>
 *   grid items: [data-lm-item][data-category]
 */
export function mount(el) {
  const grid = document.querySelector(el.dataset.target);
  const pills = [...el.querySelectorAll('[data-filter]')];
  let value = '';

  function apply() {
    for (const p of pills) p.setAttribute('aria-pressed', String(p.dataset.filter === value));
    if (!grid) return;
    for (const item of grid.querySelectorAll('[data-lm-item]')) {
      if ((item.dataset.category || '').includes(value)) delete item.dataset.filtered;
      else item.dataset.filtered = '';
    }
    grid.dispatchEvent(new CustomEvent('lm:refresh'));
  }

  const handlers = pills.map((p) => {
    const h = () => { if (value === p.dataset.filter) return; value = p.dataset.filter; apply(); };
    p.addEventListener('click', h);
    return [p, h];
  });
  return () => handlers.forEach(([p, h]) => p.removeEventListener('click', h));
}
