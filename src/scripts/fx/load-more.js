/**
 * Framer collection-list pagination ("Load More", paginationPageSize) on a grid.
 *   <div data-fx="load-more" data-page-size="6"> … [data-lm-item] … [data-lm-empty] … <button data-lm-button> </div>
 * The first page is server-rendered; items past it carry `hidden`. A click switches the
 * button to its Loading variant, reveals the next page, then shows Default again or the
 * Hidden variant when nothing is left. Items flagged data-filtered (by a filter module)
 * do not count; a filter change dispatches "lm:refresh" on the grid, which resets to page 1.
 */
const LOADING_MS = 300; // the spinner's own appear tween (0.3s); local data needs no fetch

export function mount(el, { reduced }) {
  const size = Number(el.dataset.pageSize) || 6;
  const button = el.querySelector('[data-lm-button]');
  const empty = el.querySelector('[data-lm-empty]');
  let pages = 1;
  let timer = 0;

  const eligible = () => [...el.querySelectorAll('[data-lm-item]')].filter((i) => !('filtered' in i.dataset));

  function setState(state) {
    if (!button) return;
    button.dataset.state = state;
    button.hidden = state === 'hidden';
    button.setAttribute('aria-busy', String(state === 'loading'));
  }

  function render() {
    const all = [...el.querySelectorAll('[data-lm-item]')];
    const list = eligible();
    const shown = new Set(list.slice(0, pages * size));
    for (const item of all) item.hidden = !shown.has(item);
    if (empty) empty.hidden = list.length !== 0;
    setState(list.length > pages * size ? 'default' : 'hidden');
  }

  function onClick() {
    if (!button || button.dataset.state !== 'default') return;
    setState('loading');
    clearTimeout(timer);
    timer = setTimeout(() => { pages += 1; render(); }, reduced ? 0 : LOADING_MS);
  }

  function onRefresh() { clearTimeout(timer); pages = 1; render(); }

  button?.addEventListener('click', onClick);
  el.addEventListener('lm:refresh', onRefresh);
  render();
  return () => {
    clearTimeout(timer);
    button?.removeEventListener('click', onClick);
    el.removeEventListener('lm:refresh', onRefresh);
  };
}
