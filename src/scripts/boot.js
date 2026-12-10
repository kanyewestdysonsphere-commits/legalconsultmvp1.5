/** Shared by the Astro and Next builds: find data-fx elements and mount their modules. */
export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function boot(loaders, root = document) {
  const byName = new Map();
  for (const el of root.querySelectorAll('[data-fx]')) {
    for (const name of el.dataset.fx.split(/\s+/)) {
      if (!name) continue;
      if (!byName.has(name)) byName.set(name, []);
      byName.get(name).push(el);
    }
  }
  const cleanups = [];
  const opts = { reduced: reduced() };
  for (const [name, els] of byName) {
    const load = loaders[name];
    if (!load) { console.warn('[fx] no module for', name); continue; }
    load().then((m) => els.forEach((el) => {
      try { const c = m.mount(el, opts); if (typeof c === 'function') cleanups.push(c); } catch (e) { console.error('[fx]', name, e); }
    }));
  }
  return () => cleanups.forEach((c) => c());
}
