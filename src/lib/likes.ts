import type { DeckItem } from './deck-items';
import { PHOTO_POSTS, posterOf } from './photos';
import { photosShown, songsShown } from './release';
import ENCODED from '../data/songs.json';
import {
  channelArt,
  TOP_MOVIES,
  videoThumb,
  WATCH_CHANNELS,
  WATCH_VIDEOS,
} from './watch';

/**
 * MORE OF ME — what Juan loves outside of work, so a visitor knows him
 * a little more: the space photos he loves and his songs. A gallery on a page of
 * its own (pages/more-of-me), reached from the footer, so the landing never loads a picture of it.
 *
 * The pictures are made from Juan's own folders by `npm run likes`
 * (scripts/sync-likes.mjs): WebP, 2000 px on the long side. A new space
 * photo is a file in his folder, then the script.
 */

/** One of the space photos, by its file (public/media/likes/cosmos) and
 *  the name it is known by — a proper name, the same in every language. */
export type SpacePhoto = { id: string; name: string };

/** Every space photo, in the order of the files. */
const SPACE: SpacePhoto[] = [
  { id: 'ngc-1300', name: 'NGC 1300' },
  { id: 'abell-1703', name: 'Abell 1703' },
  { id: 'carina-nebula-jets', name: 'Carina Nebula Jets' },
  { id: 'cassiopeia-a', name: 'Cassiopeia A' },
  { id: 'ceers', name: 'CEERS' },
  { id: 'cosmic-seahorse', name: 'Cosmic Seahorse' },
  { id: 'different-generations', name: 'Different Generations' },
  { id: 'ngc-3603', name: 'NGC 3603' },
  { id: 'galactic-gathering', name: 'Galactic Gathering' },
  { id: 'stephans-quintet', name: "Stephan's Quintet" },
  { id: 'galaxies-galore', name: 'Galaxies Galore' },
  { id: 'pinwheel-galaxy', name: 'Pinwheel Galaxy' },
  {
    id: 'new-stars-shed-light-on-the-past',
    name: 'New Stars Shed Light on the Past',
  },
  { id: 'ngc-1512-and-ngc-1510', name: 'NGC 1512 & NGC 1510' },
  { id: 'ngc-6822', name: 'NGC 6822' },
  { id: 'whirlpool-galaxy', name: 'Whirlpool Galaxy' },
  { id: 'pillars-of-creation', name: 'Pillars of Creation' },
  { id: 'quasar-j0100-2802', name: 'Quasar J0100+2802' },
  { id: 'veil-nebula', name: 'Veil Nebula' },
  { id: 'rho-ophiuchi', name: 'Rho Ophiuchi' },
  { id: 'seeing-triple', name: 'Seeing Triple' },
  { id: 'centaurus-a', name: 'Centaurus A' },
  { id: 'spiral-elliptical-irregular', name: 'Spiral, Elliptical, Irregular' },
  { id: 'star-studded-cluster', name: 'Star-Studded Cluster' },
  {
    id: 'tapestry-of-blazing-starbirth',
    name: 'Tapestry of Blazing Starbirth',
  },
  { id: 'crab-nebula', name: 'Crab Nebula' },
  { id: 'westerlund-1', name: 'Westerlund 1' },
  {
    id: 'pillars-of-creation-full-view',
    name: 'Pillars of Creation, Full View',
  },
  { id: 'westerlund-2', name: 'Westerlund 2' },
  { id: 'young-stars-sculpt-gas', name: 'Young Stars Sculpt Gas' },
  { id: 'zs7', name: 'ZS7' },
];

export const cosmosSrc = (p: SpacePhoto) => `/media/likes/cosmos/${p.id}.webp`;

export const COSMOS = SPACE;

/** Cosmos as a feed (PhotosFeed, the `cosmos` slot): a post per picture,
 *  its square `-grid` cover on the grid, its 1000px thumbnail opened. */
export const cosmosPosts = () =>
  COSMOS.map(p => ({
    id: p.id,
    media: [cosmosSrc(p).replace(/\.webp$/, '-thumb.webp')],
    cover: cosmosSrc(p).replace(/\.webp$/, '-grid.webp'),
    title: p.name,
    caption: { en: p.name, es: p.name, zh: p.name },
  }));

const thumbOf = (src: string) => src.replace(/\.webp$/, '-thumb.webp');

/**
 * JUAN'S SONGS — his whole Sound Shaper library: first his top, ranked
 * by him in /dev/ranker (`likes-order.json` → `songs`), then the rest
 * from A to Z, shown apart as not part of it (Juan, 2026-10-28). Made
 * into the site's music by `npm run songs` (scripts/sync-songs.mjs),
 * which writes `songs.json` in that order. Played on the card with Sound
 * Shaper's own Shape controls (SongsPlayer). A title and an artist are
 * proper names, the same in every language.
 */
export type Song = {
  id: string;
  title: string;
  artist: string;
  /** Its length, for the list before it has loaded. */
  seconds: number;
  cover: boolean;
  /** One of his ranked top, in its place; the rest are not ranked. */
  top: boolean;
};

export const SONGS = ENCODED as Song[];

export const songSrc = (s: Song) => `/media/likes/songs/${s.id}.mp4`;
export const thumbSrc = (s: Song) =>
  s.cover ? `/media/likes/songs/${s.id}-thumb.webp` : undefined;
export const coverSrc = (s: Song) =>
  s.cover ? `/media/likes/songs/${s.id}.webp` : undefined;

/**
 * THE GALLERY'S CARDS — a panel deck like More Work and Events
 * (PanelDeck), on a page of its own (pages/more-of-me). Cosmos is ONE frame that turns through its pictures, in a new
 * random order every visit — THUMBNAILS (~80 KB, 1000 px), only the one
 * showing and the next loaded — with arrows to go through them by hand;
 * a click opens the full picture (PhotoViewer).
 */
export const LIKES: DeckItem[] = [
  {
    id: 'cosmos',
    slug: 'cosmos',
    name: 'Cosmos',
    meta: [['James Webb'], ['Hubble']],
    // The photos are ESA's and NASA's: the telescopes' names take you to
    // their galleries, where every one of them is.
    body: {
      k: 'likes.cosmos.body',
      links: {
        webb: 'https://esawebb.org/images/',
        hubble: 'https://esahubble.org/images/',
      },
    },
    clip: 'likes.cosmos.body',
    image: { slot: 'cosmos' },
    scene: COSMOS.map(c => thumbOf(cosmosSrc(c))),
    links: [],
  },
  // A screen of its own: the player (SongsPlayer, the `songs` slot in
  // MoreOfMe). Not on the site till Juan records it (lib/release), and
  // never with no songs made.
  ...(songsShown && SONGS.length
    ? [
        {
          id: 'songs',
          slug: 'songs',
          name: { k: 'likes.songs.name' },
          meta: [[{ k: 'likes.songs.meta' }], ['Sound Shaper']],
          // The app's name takes you to it: someone who lands here first
          // can reach Sound Shaper's own section of the landing.
          body: { k: 'likes.songs.body', links: { shaper: '/sound-shaper' } },
          clip: 'likes.songs.body',
          image: { slot: 'songs' },
          scene: SONGS.map(coverSrc).find(Boolean),
          links: [],
        } satisfies DeckItem,
      ]
    : []),
  ...(photosShown
    ? [
        {
          id: 'photos',
          slug: 'photos-and-videos',
          name: { k: 'likes.photos.name' },
          meta: [[{ k: 'likes.photos.meta' }], [{ k: 'likes.photos.meta2' }]],
          body: 'likes.photos.body',
          clip: 'likes.photos.body',
          image: { slot: 'photos' },
          scene: PHOTO_POSTS.flatMap(p => p.media.map(posterOf)),
          links: [],
        } satisfies DeckItem,
      ]
    : []),
  // A screen of its own (WatchFeed, the `watch` slot in MoreOfMe): Juan's
  // YouTube likes and subscriptions. No take is recorded for it on
  // purpose — it has no voice and no video.
  ...(WATCH_VIDEOS.length || WATCH_CHANNELS.length
    ? [
        {
          id: 'watch',
          slug: 'what-i-watch',
          name: { k: 'likes.watch.name' },
          meta: [['YouTube']],
          body: 'likes.watch.body',
          clip: 'likes.watch.body',
          image: { slot: 'watch' },
          // The first group's light (WatchFeed moves it as the list scrolls).
          scene: WATCH_VIDEOS.length
            ? WATCH_VIDEOS.map(videoThumb)
            : WATCH_CHANNELS.map(channelArt).filter((u): u is string => !!u),
          links: [],
        } satisfies DeckItem,
      ]
    : []),
  // His tops (WatchFeed `mode="tops"`, the `tops` slot): his top movies
  // and video games, ORDERED, so a card of their own apart from YouTube's
  // unordered likes (Juan, 2026-12-09).
  {
    id: 'tops',
    slug: 'my-tops',
    name: { k: 'likes.tops.name' },
    meta: [[{ k: 'watch.movies' }], [{ k: 'watch.games' }]],
    body: 'likes.tops.body',
    clip: 'likes.tops.body',
    image: { slot: 'tops' },
    // Top Movies' light first; WatchFeed turns it to the games' as the
    // list reaches them.
    scene: TOP_MOVIES.map(t => t.art),
    links: [],
  } satisfies DeckItem,
];
