/** Segments.astro, moved: `show` a choice, and hear one made by hand. */
export const segments = (
  host: HTMLElement,
  name: string,
  onChange: (value: string) => void,
) => {
  const el = host.querySelector<HTMLElement>(`[data-segments="${name}"]`)!;
  const inputs = [...el.querySelectorAll('input')];
  let shown = inputs[0].value;
  for (const input of inputs)
    input.addEventListener('change', () => {
      show(input.value);
      onChange(input.value);
    });
  /** `still`: it is another choice altogether, so the thumb lands, not slides. */
  const show = (value: string, still = false) => {
    if (value === shown) return;
    shown = value;
    const at = inputs.findIndex(input => input.value === value);
    inputs[at].checked = true;
    el.toggleAttribute('data-still', still);
    el.style.setProperty('--at', String(at));
    if (still) requestAnimationFrame(() => el.removeAttribute('data-still'));
  };
  return {
    show,
    name: (label: string) => el.setAttribute('aria-label', label),
  };
};
