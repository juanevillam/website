/**
 * EASTER EGGS — Juan's own work passing through the page, once a visit:
 * Space Explorer's ship flies across the hero (ShipEgg, lib/ship), and
 * Tridi's robot walks across the foot (RobotEgg, lib/robot). Each is a
 * link to its card. They are rare and quiet on purpose: only on a panel
 * that holds the screen, never starting while the voice reads or anything
 * is open over the page, and with reduced motion they stand still. One
 * already passing plays on when the voice starts or stops (Juan,
 * 2026-10-28): it goes only when something covers it.
 *
 * This file is what every visit loads (a few hundred bytes): the clock
 * that decides when. The drawing is fetched the first time one shows.
 */
const root = document.documentElement;

export const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

/** Something is over the page: a modal, a demo, the game, a picture in
 *  the viewer — or the tab is not on screen. An egg passing stops. */
export const covered = () =>
  document.hidden ||
  root.classList.contains('is-focus') ||
  root.classList.contains('is-demo') ||
  !!root.dataset.arcade ||
  !!document.querySelector('dialog[open]');

/** Something else has the page — covered, or the voice reading: no egg
 *  starts. */
export const busy = () =>
  covered() || !!document.querySelector('[data-narrator].is-playing');

/** Calls `show` at most ONCE EVERY 24 HOURS per egg (`localStorage` cooldown,
 *  bypassed in dev with `?eggs=1`; Juan, 2026-11-10): `first` ms (a range)
 *  after `panel` comes to hold the screen while the page is free (and
 *  `ready`, when given, says yes). First-time visitors discover them, while
 *  reloading or navigating back and forth never replays them until the next
 *  day.
 *
 *  The wait counts from when the page STOPS SCROLLING (Juan, 2026-12-09):
 *  every scroll while the panel holds the screen starts it again, so a
 *  panel passed on the way somewhere — down to the foot and straight back
 *  up — never plays its egg, and never spends its day's turn. When the
 *  wait ends, the panel must still hold the screen. */
const EGG_COOLDOWN_MS = 24 * 60 * 60 * 1000;
const forceEggs =
  typeof location !== 'undefined' &&
  new URLSearchParams(location.search).get('eggs') === '1';

const recentlyShown = (id: string): boolean => {
  if (forceEggs) return false;
  try {
    const prev = Number(localStorage.getItem(`egg:${id}`));
    return (
      Number.isFinite(prev) && prev > 0 && Date.now() - prev < EGG_COOLDOWN_MS
    );
  } catch {
    return false;
  }
};

const markShown = (id: string) => {
  if (forceEggs) return;
  try {
    localStorage.setItem(`egg:${id}`, String(Date.now()));
  } catch {}
};

export const nowAndThen = (
  id: string,
  panel: HTMLElement,
  first: [number, number],
  show: () => Promise<boolean | void>,
  ready: () => boolean = () => true,
) => {
  if (recentlyShown(id)) return;
  const wait = ([a, b]: [number, number]) => a + Math.random() * (b - a);
  let held = false;
  let showing = false;
  let shown = false;
  let timer = 0;
  const arm = (ms: number) => {
    clearTimeout(timer);
    timer = window.setTimeout(tick, ms);
  };
  const holds = () => {
    const r = panel.getBoundingClientRect();
    const seen = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    return r.height > 0 && seen / r.height >= 0.6;
  };
  const tick = async () => {
    if (!held || showing || shown || recentlyShown(id)) return;
    if (!holds()) return;
    if (busy() || !ready()) return arm(1000);
    showing = true;
    shown = true;
    markShown(id);
    observer.disconnect();
    removeEventListener('scroll', onScroll);
    try {
      await show();
    } finally {
      showing = false;
    }
  };
  // Still scrolling: the wait starts over.
  const onScroll = () => {
    if (held && !showing && !shown) arm(wait(first));
  };
  addEventListener('scroll', onScroll, { passive: true });
  const observer = new IntersectionObserver(
    ([entry]) => {
      held = entry.intersectionRatio >= 0.6;
      if (held && !showing && !shown) arm(wait(first));
      else clearTimeout(timer);
    },
    { threshold: [0, 0.6] },
  );
  observer.observe(panel);
};

/** A frame loop: `frame(dt)` until it returns false or something covers
 *  the page. Resolves true when it ran to its end (or `frame` ended it). */
export const run = (frame: (dt: number) => boolean) =>
  new Promise<boolean>(done => {
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (covered()) return done(false);
      if (!frame(dt)) return done(true);
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  });

/** A canvas sized to its box at the screen's density (two at most). */
export const fit = (canvas: HTMLCanvasElement) => {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const { width, height } = canvas.getBoundingClientRect();
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d')!;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
};

/** Back to nothing: no pixels kept while it is not showing. */
export const release = (canvas: HTMLCanvasElement) => {
  canvas.width = 0;
  canvas.height = 0;
};

/** An egg's link, on the landing: turn the deck to its card and go there
 *  — the page, not the card's own address (which is where the link goes
 *  with no script, or opened in a new tab). */
export const toCard = (link: HTMLAnchorElement, deck: string, card: string) =>
  link.addEventListener('click', e => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
    const section = document.getElementById(deck);
    if (!section) return;
    e.preventDefault();
    document.dispatchEvent(
      new CustomEvent('deck:show', { detail: { deck, card } }),
    );
    section.scrollIntoView({
      behavior: reduceMotion.matches ? 'auto' : 'smooth',
    });
    section
      .querySelector<HTMLElement>('[data-panel-deck]')
      ?.focus({ preventScroll: true });
  });

/** Hovered or focused, the egg holds still so it can be clicked: the
 *  rate its clock runs at, easing to 0 and back. */
export const holdable = (link: HTMLElement) => {
  let held = false;
  let rate = 1;
  const on = () => (held = true);
  const off = () => (held = false);
  link.addEventListener('pointerenter', on);
  link.addEventListener('pointerleave', off);
  link.addEventListener('focus', on);
  link.addEventListener('blur', off);
  return (dt: number) => {
    rate += ((held ? 0 : 1) - rate) * Math.min(1, dt * 8);
    return rate;
  };
};
