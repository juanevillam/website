import type { DjStage } from '@app/lib/autoDj/director';
import { padFill } from '@app/lib/autoDj/pads';
import type { ActiveAutoDjMode } from '@app/lib/autoDj/plan';
import {
  DJ_COLUMNS,
  DJ_ROWS,
  DJ_SETS,
  djSet,
  setNumber,
} from '@app/lib/autoDj/setLibrary';
import { originOf, PICKED } from '@app/lib/autoDj/show';

import { prefersReducedMotion } from '../../sound-shaper/web/analyser';
import {
  autoDjState,
  playDjSet,
  setAutoDjMode,
  shuffleDjSet,
  stopAutoDj,
  subscribeAutoDj,
} from '../../sound-shaper/web/djDesk';
import { t } from '../../sound-shaper/web/i18n';
import { playerState, subscribePlayer } from '../../sound-shaper/web/player';
import {
  djReadout,
  endSweep,
  LONG_WAIT_MS,
  padName,
  runSweep,
} from '../../sound-shaper/web/ui/djWords';
import { handPads } from '../../sound-shaper/web/ui/padHand';
import { lightPads } from '../../sound-shaper/web/ui/padLights';
import { padStage, type PadStage } from '../../sound-shaper/web/ui/padStage';

import { segments } from './segments';

/** The 70 pads: the app's `DjPadGrid`, as the elements `padStage` moves. */
const makeGrid = () => {
  const grid = document.createElement('div');
  grid.className = 'dj-grid';
  grid.setAttribute('role', 'grid');
  for (let row = 0; row < DJ_ROWS; row += 1) {
    const line = document.createElement('div');
    line.setAttribute('role', 'row');
    for (const set of DJ_SETS.slice(row * DJ_COLUMNS, (row + 1) * DJ_COLUMNS)) {
      const cell = document.createElement('div');
      cell.setAttribute('role', 'gridcell');
      const pad = document.createElement('button');
      pad.type = 'button';
      pad.className = 'dj-pad';
      pad.dataset.id = String(set.id);
      pad.style.left = `${((set.id - 1) % DJ_COLUMNS) * (100 / DJ_COLUMNS)}%`;
      pad.style.top = `${row * (100 / DJ_ROWS)}%`;
      pad.style.setProperty('--fill', String(padFill(set.heat)));
      const number = setNumber(set.id);
      pad.innerHTML = `<span class="dj-plate"><span class="dj-light"></span></span><span class="dj-digits">${number}</span><span class="dj-digits is-large" aria-hidden="true">${number}</span>`;
      cell.append(pad);
      line.append(cell);
    }
    grid.append(line);
  }
  return grid;
};

/**
 * DJ JUAN'S SHEET, MOVED (DjSheet.astro): Sound Shaper's `DjForm` and
 * `DjPadGrid`, whose pads, touch and lights these are. The pads live only while
 * it is open.
 */
export const djSheet = (sheet: HTMLElement, onClose: () => void) => {
  const $ = <E extends HTMLElement = HTMLElement>(s: string) =>
    sheet.querySelector<E>(s)!;
  const body = $('[data-dj-body]');
  const room = $('[data-dj-room]');
  const heads = [
    ...$('[data-dj-families]').querySelectorAll<HTMLElement>(':scope > span'),
  ];
  const mode = segments(sheet, 'songs-dj-mode', value =>
    setAutoDjMode(value as ActiveAutoDjMode),
  );

  let grid: HTMLElement | null = null;
  let stage: PadStage | null = null;
  let letGo = () => {};
  let darken = () => {};
  /** The pad being chosen, and the one a shuffle's light is over. */
  let hover: number | null = null;
  let cursor: number | null = null;
  let focused: number | null = null;
  let slow = false;
  let slowTimer = 0;
  let picks = 0;

  const active = () => {
    const { on, setId } = autoDjState();
    return on ? setId : null;
  };
  const shown = () =>
    active() !== null && cursor === null && !prefersReducedMotion();
  const origin = () =>
    originOf(active() ?? 1, grid?.clientWidth || 1, grid?.clientHeight || 1);

  // ── What it says ──

  const paintReadout = () => {
    const dj = autoDjState();
    const id = hover ?? cursor ?? active();
    const sweeping = cursor !== null || (hover !== null && hover !== active());
    const { line, tempo } = djReadout(dj, id, sweeping, slow);
    const number = $('[data-dj-number]');
    number.textContent = id === null ? '000' : setNumber(id);
    number.classList.toggle('is-idle', id === null);
    $('[data-dj-name]').textContent =
      id === null ? t('player.dj.choose') : djSet(id).name;
    const bpm = $('[data-dj-tempo]');
    bpm.hidden = tempo === null;
    bpm.firstElementChild!.textContent = String(tempo ?? '');
    $('[data-dj-line]').textContent = line;
    // Spoken: what plays, and not what a pointer is passing over.
    const said = $('[data-dj-said]');
    const on = active();
    const now = on === null ? '' : dj.status === 'failed' ? line : padName(on);
    if (said.textContent !== now) said.textContent = now;
    heads.forEach((head, column) =>
      head.classList.toggle(
        'is-on',
        id === null || (id - 1) % DJ_COLUMNS === column,
      ),
    );
  };

  /** A wait is named once it has lasted long enough to be worth a word. */
  const watchWait = () => {
    const { on, stage: part } = autoDjState();
    const waiting = !!grid && on && part === null;
    if (!waiting) {
      clearTimeout(slowTimer);
      slowTimer = 0;
      slow = false;
    } else if (!slowTimer)
      slowTimer = window.setTimeout(() => {
        slow = true;
        paintReadout();
      }, LONG_WAIT_MS);
  };

  const paintPads = () => {
    if (!grid) return;
    const { mode: plays, stage: part } = autoDjState();
    const on = active();
    const lit = cursor ?? on;
    const next =
      on !== null && cursor === null && plays === 'all' && part?.next
        ? part.next.setId
        : null;
    for (const pad of grid.querySelectorAll<HTMLElement>('.dj-pad')) {
      const id = Number(pad.dataset.id);
      const is = id === lit;
      pad.classList.toggle('is-on', is && hover === null);
      pad.classList.toggle('is-kept', is && hover !== null);
      pad.classList.toggle('is-next', id === next && !is);
      pad.tabIndex = id === (focused ?? on ?? 1) ? 0 : -1;
      pad.setAttribute('aria-pressed', String(is));
      pad.parentElement!.setAttribute('aria-selected', String(is));
    }
  };

  const name = () => {
    if (!grid) return;
    grid.setAttribute('aria-label', t('player.dj.choose'));
    for (const set of DJ_SETS)
      grid
        .querySelector(`[data-id="${set.id}"]`)!
        .setAttribute('aria-label', padName(set.id));
  };

  /** A long name steps down until it fits its column, as the app's does. */
  const fitHeads = () =>
    heads.forEach(head => {
      head.style.fontSize = '';
      const over = head.scrollWidth / head.clientWidth;
      if (over > 1)
        head.style.fontSize = `${parseFloat(getComputedStyle(head).fontSize) / over}px`;
    });

  // ── The lights ──

  /** The part being lit, so the same one is never started twice. */
  let lighting: DjStage | null = null;
  const light = () => {
    const part = autoDjState().stage;
    const want =
      stage && part && shown() && playerState().playing && hover === null
        ? part
        : null;
    if (want === lighting) return;
    darken();
    darken = () => {};
    lighting = want;
    if (want && stage) darken = lightPads(stage, want, origin);
  };

  /** A pad just picked, or that a shuffle or a cut landed on, answers. */
  let answered = '';
  const answer = () => {
    if (!stage) return;
    stage.setActive(active());
    if (!shown()) {
      stage.dark();
      return;
    }
    const pick = `${active()}:${picks}`;
    if (answered === pick) return;
    answered = pick;
    stage.send(PICKED, autoDjState().look, origin(), true);
  };

  const follow = () => {
    const { mode: plays, on } = autoDjState();
    mode.show(plays);
    $<HTMLButtonElement>('[data-dj-stop]').disabled = !on;
    if (!grid) return;
    watchWait();
    paintReadout();
    paintPads();
    answer();
    light();
  };

  // ── What a hand does ──

  const stopSweep = () => {
    endSweep();
    cursor = null;
  };
  const onPick = (id: number) => {
    stopSweep();
    picks += 1;
    playDjSet(id);
    follow();
  };
  $('[data-dj-shuffle]').addEventListener('click', () => {
    stopSweep();
    // The set is chosen and on its way at once; the light only catches up.
    const id = shuffleDjSet();
    if (!prefersReducedMotion())
      runSweep(id, over => {
        cursor = over;
        follow();
      });
    follow();
  });
  $('[data-dj-stop]').addEventListener('click', () => {
    // Stopped, this one switches off, and the focus would fall to nothing.
    $('[data-dj-shuffle]').focus({ preventScroll: true });
    stopAutoDj();
  });
  $('[data-dj-close]').addEventListener('click', onClose);

  let scrolls: boolean | null = null;
  const hand = () => {
    if (!grid || !stage) return;
    // Too short for all of it: it scrolls, so up and down are the scroll's.
    const now = body.scrollHeight > body.clientHeight + 1;
    if (now === scrolls) return;
    scrolls = now;
    letGo();
    grid.classList.toggle('scrolls', now);
    letGo = handPads(grid, {
      onClose,
      onFocus: id => {
        focused = id;
        paintPads();
      },
      onHover: id => {
        if (id === hover) return;
        const was = hover;
        hover = id;
        paintReadout();
        // Only whether one is being chosen concerns the pads, not which.
        if ((was === null) !== (id === null)) {
          paintPads();
          light();
        }
      },
      onPick,
      scrolls: now,
      sheet,
      stage,
      still: prefersReducedMotion(),
    });
  };
  const observer = new ResizeObserver(() => {
    stage?.measure();
    hand();
    fitHeads();
  });

  subscribeAutoDj(follow);
  let playing = false;
  subscribePlayer(() => {
    if (playerState().playing === playing) return;
    playing = !playing;
    light();
  });

  return {
    open: () => {
      if (grid) return;
      grid = makeGrid();
      room.replaceChildren(grid);
      stage = padStage(grid);
      answered = '';
      name();
      hand();
      body.scrollTop = 0;
      observer.observe(room);
      observer.observe(body);
      fitHeads();
      follow();
    },
    close: () => {
      if (!grid) return;
      observer.disconnect();
      stopSweep();
      letGo();
      letGo = () => {};
      darken();
      darken = () => {};
      lighting = null;
      stage?.stop();
      stage = null;
      grid = null;
      hover = null;
      scrolls = null;
      watchWait();
      room.replaceChildren();
    },
    /** The language changed. */
    words: () => {
      name();
      fitHeads();
      paintReadout();
    },
  };
};
