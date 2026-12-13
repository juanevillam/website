/**
 * A FEED'S TABS (global.css `.feed-tabs`) — What I Watch, My Tops
 * (WatchFeed) and the Photos card's Photos / Videos (PhotosFeed). The
 * panes (`[data-pane]`) stand one over the other and cross-fade on
 * `.is-hidden`, each keeping its own scroll; arrow keys move between tabs
 * (the WAI tabs pattern). Showing a pane writes its scene
 * (`data-group-scene`) onto the card's `data-scene`, so the page's light
 * follows the tab (Base.astro, the Songs card's mechanism).
 *
 * Nothing switches while the card is locked: `setOpen(false)` makes the
 * pill and every pane inert (the gate stands over them).
 */
export const feedTabs = (root: HTMLElement) => {
  const pill = root.querySelector<HTMLElement>('[data-tabs]');
  if (!pill) return null;
  const tabs = [...pill.querySelectorAll<HTMLButtonElement>('[data-tab]')];
  const panes = [...root.querySelectorAll<HTMLElement>('[data-pane]')];
  const card = root.closest<HTMLElement>('[data-scene]');
  let shown = panes[0]?.dataset.pane;
  let open = false;

  const sync = () => {
    pill.toggleAttribute('inert', !open);
    for (const t of tabs) {
      const on = t.dataset.tab === shown;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
    }
    for (const p of panes) {
      const on = p.dataset.pane === shown;
      p.classList.toggle('is-hidden', !on);
      p.toggleAttribute('inert', !open || !on);
      const value = p.dataset.groupScene;
      if (on && card && value && card.dataset.scene !== value) card.dataset.scene = value;
    }
  };

  const show = (key?: string) => {
    if (!open || !key || key === shown) return;
    shown = key;
    sync();
  };
  for (const t of tabs) t.addEventListener('click', () => show(t.dataset.tab));
  pill.addEventListener('keydown', e => {
    const at = tabs.findIndex(t => t.dataset.tab === shown);
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d || at < 0) return;
    e.preventDefault();
    const next = tabs[(at + d + tabs.length) % tabs.length];
    show(next.dataset.tab);
    next.focus();
  });

  sync();
  return {
    setOpen(next: boolean) {
      open = next;
      sync();
    },
  };
};
