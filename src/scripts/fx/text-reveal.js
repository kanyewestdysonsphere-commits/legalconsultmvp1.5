/**
 * Framer text effect on the Home headline (ref/tree/home.txt `textEffect`): tokenized by word,
 * each word from opacity 0, y 40px, blur 6px; tween ease [0.23, 1, 0.32, 1], 0.9s,
 * first word after 0.1s, then 0.06s between words. Trigger onMount, no replay.
 * Delay/stagger/duration can be overridden with data-tr-delay / data-tr-stagger / data-tr-dur (seconds).
 */
export function mount(el, { reduced }) {
  el.classList.add('is-ready');
  if (reduced) return;
  const delay = +(el.dataset.trDelay ?? 0.1), stagger = +(el.dataset.trStagger ?? 0.06), dur = +(el.dataset.trDur ?? 0.9);
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const texts = []; while (walker.nextNode()) texts.push(walker.currentNode);
  const words = [];
  for (const t of texts) {
    const frag = document.createDocumentFragment();
    for (const part of t.textContent.split(/(\s+)/)) {
      if (!part) continue;
      if (/^\s+$/.test(part)) { frag.append(part); continue; }
      const s = document.createElement('span'); s.className = 'tr-word'; s.textContent = part; frag.append(s); words.push(s);
    }
    t.replaceWith(frag);
  }
  words.forEach((w, i) => {
    w.animate(
      [{ opacity: 0, transform: 'translateY(40px)', filter: 'blur(6px)' }, { opacity: 1, transform: 'none', filter: 'blur(0px)' }],
      { duration: dur * 1000, delay: (delay + i * stagger) * 1000, easing: 'cubic-bezier(0.23, 1, 0.32, 1)', fill: 'backwards' },
    );
  });
}
