import { audioEngine } from '@app/lib/audioEngine';
import { djSet } from '@app/lib/autoDj/setLibrary';
import { rateLabel } from '@app/lib/player';
import type { EffectLevel } from '@app/lib/shapeDsp';
import { formatSignedDb } from '@app/lib/shapeScopes';
import { isStyleId, type StyleIntensity } from '@app/lib/styles';

import { prefersReducedMotion } from '../../sound-shaper/web/analyser';
import { scheme } from '../../sound-shaper/web/appearance';
import {
  autoDjState,
  byHand,
  ownedByStyle,
  subscribeAutoDj,
} from '../../sound-shaper/web/djDesk';
import { locale, t } from '../../sound-shaper/web/i18n';
import {
  applyStyle,
  clearEffects,
  playerState,
  setBand,
  setEffect,
  setKeepPitch,
  setPreset,
  setRate,
  setStyleIntensity,
  subscribePlayer,
} from '../../sound-shaper/web/player';
import { presetOf } from '../../sound-shaper/web/shape';
import { knownBpm } from '../../sound-shaper/web/style';
import { scopeBox, type ScopeBox } from '../../sound-shaper/web/ui/scopeBox';
import {
  inspected,
  levelIn,
  TAB_FILL,
  type InspectorKey,
  type Shape,
} from '../../sound-shaper/web/ui/shapeWords';
import {
  tabKey,
  tabRail,
  type TabRail,
} from '../../sound-shaper/web/ui/tabRail';

import { segments } from './segments';

/**
 * THE SHAPE FORM, MOVED (ShapeForm.astro). What it says and what it does are
 * Sound Shaper's; this only puts them on the page.
 *
 * THE VISITOR'S OWN SHAPE, EVEN WHILE DJ JUAN HOLDS THE CONTROLS: it shows what
 * he will give back, and touching any of it takes it back now (`byHand`).
 */
export const shapeForm = (form: HTMLElement) => {
  const $ = <E extends HTMLElement = HTMLElement>(s: string) =>
    form.querySelector<E>(s)!;
  const styleCard = $('[data-style-card]');
  const intensityRow = $('[data-intensity]');
  const styleSelect = $<HTMLSelectElement>('[data-style]');
  const presetSelect = $<HTMLSelectElement>('[data-preset]');
  const rate = $<HTMLInputElement>('[data-rate]');
  const pitch = $<HTMLInputElement>('[data-pitch]');
  const bands = [...form.querySelectorAll<HTMLInputElement>('[data-band]')];
  const tabs = [...form.querySelectorAll<HTMLElement>('[data-tab]')];
  const allOff = $('[data-all-off]');

  let selected: InspectorKey = 'eq';
  /** In front of the visitor, with nothing over it: only then does it draw. */
  let showing = false;
  let scope: ScopeBox | null = null;
  let rail: TabRail | null = null;

  const shape = (): Shape => autoDjState().snapshot ?? playerState();
  const fill = (input: HTMLInputElement) => {
    const { max, min, value } = input;
    input.style.setProperty(
      '--p',
      `${((Number(value) - Number(min)) / (Number(max) - Number(min))) * 100}%`,
    );
  };
  const slide = (input: HTMLInputElement, value: number, text: string) => {
    input.value = String(value);
    input.setAttribute('aria-valuetext', text);
    fill(input);
  };

  const intensity = segments(form, 'songs-intensity', value =>
    byHand(setStyleIntensity)(value as StyleIntensity),
  );
  const levels = segments(form, 'songs-level', value => {
    if (selected !== 'eq') byHand(setEffect)(selected, value as EffectLevel);
  });

  const drawScope = () => {
    if (!showing || !scope) return;
    const own = shape();
    scope.show({
      tab: selected,
      level: selected === 'eq' ? 'off' : levelIn(own, selected),
      gains: own.gains,
      playing: playerState().playing,
      scheme,
    });
  };

  const paintTab = (own: Shape, still: boolean) => {
    const { about, full, name, on } = inspected(own, selected);
    $('[data-tab-name]').textContent = name;
    const value = $('[data-tab-value]');
    value.textContent = full;
    value.classList.toggle('is-active', on);
    $('[data-tab-about]').textContent = about;
    $('[data-eq-rows]').hidden = selected !== 'eq';
    $('[data-level-row]').hidden = selected === 'eq';
    if (selected !== 'eq') {
      levels.show(levelIn(own, selected), still);
      levels.name(name);
    }
  };

  const paint = (still = false) => {
    const own = shape();
    const { gains, keepPitch, rate: speed, style } = own;
    const styled = isStyleId(style);
    styleSelect.value = style ?? 'original';
    sizeSelect(styleSelect);
    styleCard.classList.toggle('has-more', styled);
    intensityRow.inert = !styled;
    intensity.show(playerState().styleIntensity);

    const { on, setId } = autoDjState();
    $('[data-dj-set]').textContent =
      on && setId !== null ? djSet(setId).name : '';

    const label = rateLabel(speed, locale);
    slide(rate, speed, label);
    $('[data-rate-label]').textContent = label;
    $('[data-rate-label]').classList.toggle('is-active', speed !== 1);
    pitch.checked = keepPitch;

    presetSelect.value = presetOf(gains);
    sizeSelect(presetSelect);
    bands.forEach((input, i) => {
      const db = formatSignedDb(gains[i], locale, 0);
      slide(input, gains[i], db);
      const value = $(`[data-band-db="${i}"]`);
      value.textContent = db;
      value.classList.toggle('is-active', gains[i] !== 0);
    });

    let lit = 0;
    for (const tab of tabs) {
      const key = tab.dataset.tab as InspectorKey;
      const level = levelIn(own, key);
      if (level !== 'off') lit += 1;
      tab.style.setProperty('--full', String(TAB_FILL[level]));
      const { name, value } = inspected(own, key);
      tab.setAttribute('aria-label', `${name}, ${value}`);
    }
    allOff.hidden = lit < 2;
    paintTab(own, still);
    drawScope();
  };

  // A `<select>` is as wide as its widest option, not the one showing: it holds
  // only the chosen one's words while it rests, and all of them once opened.
  const wordOf = (option: HTMLOptionElement) => t(option.dataset.k!);
  const sizeSelect = (select: HTMLSelectElement) => {
    if (select.matches(':focus')) return;
    for (const option of select.options)
      option.textContent = option.value === select.value ? wordOf(option) : '';
  };
  const fillSelect = (select: HTMLSelectElement) => {
    for (const option of select.options) option.textContent = wordOf(option);
  };
  for (const select of [styleSelect, presetSelect]) {
    select.addEventListener('pointerdown', () => fillSelect(select));
    select.addEventListener('focus', () => fillSelect(select));
    select.addEventListener('blur', () => sizeSelect(select));
  }

  // ── What a hand does ──

  styleSelect.addEventListener('change', () => {
    const { current } = playerState();
    const picked = styleSelect.value;
    byHand(applyStyle)(
      isStyleId(picked) ? picked : null,
      // Its tempo when it is already known, so the Style lands fitted.
      (current && knownBpm(current.id)) ?? null,
    );
  });
  presetSelect.addEventListener('change', () =>
    byHand(setPreset)(presetSelect.value),
  );
  rate.addEventListener('input', () =>
    byHand(ownedByStyle(setRate))(Number(rate.value)),
  );
  pitch.addEventListener('change', () =>
    byHand(ownedByStyle(setKeepPitch))(pitch.checked),
  );
  bands.forEach((input, i) =>
    input.addEventListener('input', () =>
      byHand(setBand)(i, Math.round(Number(input.value))),
    ),
  );
  allOff.querySelector('button')!.addEventListener('click', () => {
    byHand(clearEffects)();
    // This button is about to go, and the focus with it.
    $(`[data-tab="${selected}"]`).focus({ preventScroll: true });
  });

  const select = (key: InspectorKey) => {
    if (key === selected) return;
    selected = key;
    for (const tab of tabs) {
      const is = tab.dataset.tab === key;
      tab.setAttribute('aria-selected', String(is));
      tab.tabIndex = is ? 0 : -1;
    }
    $('[data-panel]').setAttribute('aria-labelledby', `shape-tab-${key}`);
    rail?.place(!prefersReducedMotion());
    paint(true);
  };
  tabs.forEach((tab, at) => {
    tab.addEventListener('click', () => {
      if (!rail?.wasDragged()) select(tab.dataset.tab as InspectorKey);
    });
    tab.addEventListener('keydown', e => {
      const next = tabKey(e.key, at, tabs.length);
      if (next === undefined) return;
      e.preventDefault();
      select(tabs[next].dataset.tab as InspectorKey);
      tabs[next].focus({ preventScroll: true });
    });
  });
  for (const arrow of form.querySelectorAll<HTMLElement>('[data-along]')) {
    const by = Number(arrow.dataset.along) as 1 | -1;
    arrow.addEventListener('pointerenter', () => rail?.goAlong(by));
    arrow.addEventListener('pointerleave', () => rail?.stopGoing());
    arrow.addEventListener('click', () => rail?.jumpAlong(by));
  }

  // ── When it paints: the player's state changes with every frame played ──

  const PAINTED = [
    'gains',
    'rate',
    'keepPitch',
    'style',
    'styleIntensity',
    'echo',
    'reverb',
    'bass',
    'eightD',
    'nextRoom',
  ] as const;
  let was = playerState();
  subscribePlayer(() => {
    const now = playerState();
    const changed = PAINTED.some(key => now[key] !== was[key]);
    const turned = now.playing !== was.playing;
    was = now;
    if (changed) paint();
    else if (turned) drawScope();
  });
  let dj = autoDjState();
  subscribeAutoDj(() => {
    const now = autoDjState();
    if (
      now.snapshot !== dj.snapshot ||
      now.setId !== dj.setId ||
      now.on !== dj.on
    )
      paint();
    dj = now;
  });

  let warming = 0;
  return {
    /** The language, or everything, may have changed. */
    paint: () => {
      paint();
      rail?.place(false);
    },
    /** In front, or covered: it draws only in front. */
    show: (on: boolean) => {
      if (on === showing) return;
      showing = on;
      clearTimeout(warming);
      if (!on) {
        scope?.stop();
        rail?.stop();
        scope = null;
        rail = null;
        return;
      }
      scope = scopeBox($('[data-scope]'));
      rail = tabRail($('.tabs-scroller'), $('.tabs-thumb'), edges => {
        $('.tabs-scroller').classList.toggle('fades-left', edges.left);
        $('.tabs-scroller').classList.toggle('fades-right', edges.right);
        $('[data-along="-1"]').hidden = !edges.left;
        $('[data-along="1"]').hidden = !edges.right;
      });
      rail.place(false);
      drawScope();
      // Reverb's rooms, made once the sheet has landed: building one stops the
      // page long enough to be seen in the middle of its own animation.
      warming = window.setTimeout(() => audioEngine.warmReverb(), 600);
    },
  };
};
