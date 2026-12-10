/**
 * Framer forms (Contact "Contact form"): data-fx="form" on the <form>.
 * - Submit: the browser validates first (required, type=email, the consent checkbox).
 *   With no endpoint (data-action empty, the default from site.json) nothing is sent
 *   anywhere: the Submit Button goes straight to Framer's Success variant and the form
 *   resets. With an endpoint it POSTs the fields: Loading variant while sending, then
 *   Success or Error.
 * - Without JavaScript a never-valid guard field blocks the submit, so the form cannot
 *   post to the page itself; mount removes it.
 * - The button (ui/SubmitButton.astro, .sbtn) shows the variant in data-state
 *   (default | loading | success | error); it goes back to Default as soon as a field
 *   changes again.
 */
const setState = (btn, state) => {
  if (btn) btn.dataset.state = state;
};

export function mount(form) {
  form.querySelector('[name="form-noscript"]')?.remove();
  const btn = form.querySelector('.sbtn');
  const onInput = () => {
    if (btn && btn.dataset.state !== 'loading' && btn.dataset.state !== 'default') setState(btn, 'default');
  };
  const onSubmit = async (e) => {
    e.preventDefault();
    if (btn?.dataset.state === 'loading') return;
    const action = (form.dataset.action || '').trim();
    if (!action) {
      form.reset();
      setState(btn, 'success');
      return;
    }
    setState(btn, 'loading');
    try {
      const res = await fetch(action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      setState(btn, 'success');
    } catch {
      setState(btn, 'error');
    }
  };
  form.addEventListener('input', onInput);
  form.addEventListener('change', onInput);
  form.addEventListener('submit', onSubmit);
  return () => {
    form.removeEventListener('input', onInput);
    form.removeEventListener('change', onInput);
    form.removeEventListener('submit', onSubmit);
  };
}
