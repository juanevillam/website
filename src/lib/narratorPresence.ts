/**
 * THE NARRATOR'S ENTRANCE AND ITS TWO VARIANTS (2026-12-09).
 *
 * On the page's first paint (`is-booting`) the play circle fades and
 * scales in on `--dur-quick` with `--ease`, the site's show/hide rule.
 * The narrator's resting transition is the video hand-back's (60ms after
 * 170ms), so `is-appearing` stands in for it until the entrance has
 * played. Its hand-over with the 9:16 video is a choreographed morph and
 * keeps its own timings.
 *
 * On a card with no recording it does NOT come or go (Juan): the same
 * circle stays, keeps its glide between cards, and turns DISABLED — its
 * play glyph eases out and the same glyph struck through eases in
 * (`is-voiceless`, CSS in NarrationPlayer). Hovered on a desk or tapped
 * on a phone it shows its tooltip (`.nar-tip`, director.ts).
 */
const APPEAR_MS = 220 + 60;
const timers = new WeakMap<HTMLElement, number>();

export const setNarratorHidden = (
  narrator: HTMLElement | null | undefined,
  cls: 'is-booting',
  hidden: boolean,
) => {
  if (!narrator || narrator.classList.contains(cls) === hidden) return;
  if (!hidden) {
    narrator.classList.add('is-appearing');
    clearTimeout(timers.get(narrator));
    timers.set(
      narrator,
      window.setTimeout(
        () => narrator.classList.remove('is-appearing'),
        APPEAR_MS,
      ),
    );
  }
  narrator.classList.toggle(cls, hidden);
};

/** The circle's disabled variant, for a card with no recording. */
export const setNarratorVoiceless = (
  narrator: HTMLElement | null | undefined,
  voiceless: boolean,
) => {
  if (!narrator || narrator.classList.contains('is-voiceless') === voiceless)
    return;
  narrator.classList.toggle('is-voiceless', voiceless);
  // aria-disabled, not disabled: a disabled button hears no hover or
  // tap, and the circle must still answer both with its toast.
  if (voiceless) {
    narrator.setAttribute('aria-disabled', 'true');
    narrator.setAttribute('aria-describedby', 'nar-tip');
  } else {
    narrator.removeAttribute('aria-disabled');
    narrator.removeAttribute('aria-describedby');
    const tip = document.querySelector<HTMLElement>('[data-nar-tip]');
    tip?.classList.remove('is-open');
    if (tip) tip.hidden = true;
  }
};
