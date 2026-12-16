// THE WEBSITE'S OWN: the Songs card's player, in the shape Sound Shaper's web
// player has (sound-shaper/web/src/player.ts), because its Shape, its DJ Juan
// and its ear are the ones that drive it. No clips, no account, nothing saved.
import { audioEngine } from '@app/lib/audioEngine';

import { addSound } from '../../lib/listening';
import { autoDjState } from './djDesk';
import type { Sound } from './library';
import { restingShape, shapeControls, type ShapeState } from './shape';
import { asHandle, type AudioTagHandle } from './shims/audio-api';

export type PlayerState = ShapeState & {
  /** The songs in the card's order, what next and previous walk. */
  queue: Sound[];
  current: Sound | null;
  /** True once `current` has been loaded into an element. */
  loaded: boolean;
  playing: boolean;
  position: number;
  duration: number;
  /** Bumps on every load: how DJ Juan tells his cuts from a visitor's. */
  loadNonce: number;
  /** Bumps on every move of the playhead that is not playing. */
  seekNonce: number;
};

let state: PlayerState = {
  ...restingShape(),
  queue: [],
  current: null,
  loaded: false,
  playing: false,
  position: 0,
  duration: 0,
  loadNonce: 0,
  seekNonce: 0,
};
const listeners = new Set<() => void>();
let element: AudioTagHandle | null = null;
let frame = 0;
/** Told before a song starts, while whatever else is talking still can stop. */
let willPlay = () => {};

const set = (patch: Partial<PlayerState>) => {
  state = { ...state, ...patch };
  listeners.forEach(listener => listener());
};

export const playerState = () => state;
export const subscribePlayer = (listener: () => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};
/** Where the element is this instant, in seconds, or null with none. */
export const playheadS = (): number | null => element?.currentTime ?? null;

/** The songs, the first of them waiting; nothing loads until it is played. */
export const setUpPlayer = (queue: Sound[], onWillPlay: () => void) => {
  willPlay = onWillPlay;
  const [first] = queue;
  set({ queue, current: first ?? null, duration: first?.seconds ?? 0 });
  // The maps DJ Juan's last version kept, under a name nothing reads now.
  try {
    Object.keys(localStorage)
      .filter(key => key.startsWith('songs.songmap.'))
      .forEach(key => localStorage.removeItem(key));
  } catch {
    // Nothing stored.
  }
};

// The playhead follows the element every frame while it plays; behind another
// tab there are no frames, and `timeupdate` keeps DJ Juan's cuts coming.
const tick = () => {
  if (element) set({ position: element.currentTime });
};
const follow = () => {
  cancelAnimationFrame(frame);
  frame = 0;
  if (!state.playing || document.hidden) return;
  frame = requestAnimationFrame(() => {
    tick();
    follow();
  });
};
document.addEventListener('visibilitychange', follow);

// The waves along the foot of the screen draw the song as it is heard
// (lib/listening), read the way the voice's analyser is.
let waves: AnalyserNode | null = null;
const feedWaves = () => {
  const tap = audioEngine.getAudioTap();
  if (!tap) return;
  if (!waves) {
    waves = tap.context.createAnalyser();
    waves.fftSize = 2048;
    waves.minDecibels = -85;
    waves.maxDecibels = -25;
    waves.smoothingTimeConstant = 0.72;
    addSound({ analyser: waves, playing: () => !!element && !element.paused });
  }
  tap.analyser.connect(waves);
};

const release = () => {
  if (!element) return;
  element.pause();
  element.removeAttribute('src');
  element.load();
  element = null;
  audioEngine.registerHandle(null);
  audioEngine.teardownGraph();
};

/** One element for every load, as the app has: the engine builds it a graph. */
const load = (sound: Sound) => {
  release();
  const el = asHandle(new Audio());
  const mine = () => el === element;
  el.preload = 'auto';
  el.src = sound.audioUrl;
  el.playbackRate = state.rate;
  el.preservesPitch = state.keepPitch;
  el.addEventListener('play', () => {
    if (!mine()) return;
    set({ playing: true });
    follow();
  });
  el.addEventListener('pause', () => mine() && set({ playing: false }));
  el.addEventListener('timeupdate', () => {
    if (mine() && document.hidden) tick();
  });
  el.addEventListener('loadedmetadata', () => {
    if (mine() && Number.isFinite(el.duration)) set({ duration: el.duration });
  });
  el.addEventListener('ended', () => {
    if (!mine()) return;
    const { mode, on } = autoDjState();
    if (on && mode === 'sound') void cueSound(sound, 0);
    // The last song ends the list, as in the app: it parks at its start.
    else if (!on && state.queue.at(-1)?.id === sound.id) load(sound);
    else step(1);
  });

  element = el;
  audioEngine.registerHandle(el);
  audioEngine.buildGraph(el);
  audioEngine.apply(
    state.gains,
    state.nextRoom,
    state.echo,
    state.reverb,
    state.bass,
  );
  audioEngine.setEightD(state.eightD);
  feedWaves();
  set({
    current: sound,
    loaded: true,
    position: 0,
    duration: sound.seconds,
    loadNonce: state.loadNonce + 1,
  });
};

const start = async () => {
  willPlay();
  // A browser starts its audio context only from a gesture: the tap that got
  // here.
  void audioEngine.getContext().resume();
  await element?.play().catch(() => set({ playing: false }));
  session();
};

/** Load a song and start it at `startS`: how DJ Juan cuts to the next one. */
export const cueSound = async (sound: Sound, startS: number) => {
  load(sound);
  if (element) element.currentTime = startS;
  set({ position: startS, seekNonce: state.seekNonce + 1 });
  await start();
};

export const pause = () => element?.pause();

export const toggle = async (): Promise<void> => {
  if (!state.current) return;
  if (state.playing) {
    pause();
    return;
  }
  if (!state.loaded) load(state.current);
  await start();
};

/** A song from the list: played, or, if it is the one playing, paused. */
export const playSound = async (sound: Sound): Promise<void> => {
  if (state.loaded && state.current?.id === sound.id) return toggle();
  load(sound);
  await start();
};

const step = (by: 1 | -1, play = true) => {
  const { current, queue } = state;
  const at = queue.findIndex(s => s.id === current?.id);
  const sound = queue[(at + by + queue.length) % queue.length];
  if (play) {
    load(sound);
    void start();
    return;
  }
  // Paused, it is only shown: a song loads when it is played.
  release();
  set({
    current: sound,
    loaded: false,
    playing: false,
    position: 0,
    duration: sound.seconds,
  });
};
export const next = () => step(1, state.playing);
/** Back restarts a song past its first seconds, the way players do. */
export const previous = () => {
  if (element && element.currentTime > 3) seek(0);
  else step(-1, state.playing);
};

export const seek = (seconds: number) => {
  // A song not loaded yet is loaded there, still paused.
  if (!element && state.current) load(state.current);
  if (!element) return;
  element.currentTime = seconds;
  set({ position: seconds, seekNonce: state.seekNonce + 1 });
};

/** The Lock Screen, the island and the media keys. Taken at every start: the
 *  voice (scripts/director.ts) takes them too. */
const session = () => {
  const { current } = state;
  if (!('mediaSession' in navigator) || !current) return;
  const { mediaSession } = navigator;
  mediaSession.metadata = new MediaMetadata({
    title: current.name,
    artist: current.artist,
    album: 'Sound Shaper',
    artwork: current.cover
      ? [{ src: current.cover, sizes: '720x720', type: 'image/webp' }]
      : [],
  });
  mediaSession.setActionHandler('play', () => !state.playing && void toggle());
  mediaSession.setActionHandler('pause', () => pause());
  mediaSession.setActionHandler('previoustrack', () => previous());
  mediaSession.setActionHandler('nexttrack', () => step(1));
};

export const {
  applyGains,
  applyStyle,
  clearEffects,
  leaveStyle,
  refitStyle,
  restoreStyle,
  setBand,
  setBass,
  setEcho,
  setEffect,
  setEightD,
  setKeepPitch,
  setNextRoom,
  setPreset,
  setRate,
  setReverb,
  setStyleIntensity,
} = shapeControls({ element: () => element, get: () => state, set });
