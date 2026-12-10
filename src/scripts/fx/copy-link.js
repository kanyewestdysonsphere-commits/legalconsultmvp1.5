/**
 * Port of ref/framer-code/CopyLink.tsx (withCopyLink / withCopyLabel / withCopiedLabel).
 *   <div data-fx="copy-link" role="button" tabindex="0"> <p data-copy-label> <p data-copied-label> </div>
 * Click / Enter / Space copies location.href (Clipboard API in a secure context, else the
 * hidden-textarea execCommand fallback). A module-level "copied" flag is shared by every
 * instance; it resets 1800ms after the last copy. Labels cross-fade over 0.2s with Motion's
 * default tween ease (easeInOut); the "Copied" label is visibility:hidden and inert whenever
 * the flag is off, exactly like the override.
 */
let copied = false;
const listeners = new Set();
let resetTimer;

function setCopied(value) {
  if (copied === value) return;
  copied = value;
  listeners.forEach((l) => l());
}

function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  return new Promise((resolve, reject) => {
    try {
      const field = document.createElement('textarea');
      field.value = text;
      field.setAttribute('readonly', '');
      field.style.position = 'fixed';
      field.style.opacity = '0';
      document.body.appendChild(field);
      field.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(field);
      ok ? resolve() : reject(new Error('copy failed'));
    } catch (error) {
      reject(error);
    }
  });
}

export function mount(el, { reduced }) {
  const label = el.querySelector('[data-copy-label]');
  const done = el.querySelector('[data-copied-label]');
  const fade = reduced ? 'none' : 'opacity 0.2s cubic-bezier(0.42, 0, 0.58, 1)';

  function render() {
    el.dataset.copied = String(copied);
    if (label) { label.style.transition = fade; label.style.opacity = copied ? '0' : '1'; }
    if (done) {
      done.style.transition = fade;
      done.style.opacity = copied ? '1' : '0';
      done.style.visibility = copied ? 'visible' : 'hidden';
      done.style.pointerEvents = 'none';
    }
  }

  function handleClick() {
    copyText(window.location.href)
      .then(() => {
        setCopied(true);
        if (resetTimer) clearTimeout(resetTimer);
        resetTimer = setTimeout(() => setCopied(false), 1800);
      })
      .catch(() => {});
  }
  function onKey(event) {
    if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); handleClick(); }
  }

  listeners.add(render);
  el.style.cursor = 'pointer';
  el.addEventListener('click', handleClick);
  el.addEventListener('keydown', onKey);
  render();
  return () => {
    listeners.delete(render);
    el.removeEventListener('click', handleClick);
    el.removeEventListener('keydown', onKey);
  };
}
