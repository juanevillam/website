import WATCH from '../data/watch.json';
import TRAVEL from '../data/travel-videos.json';

/**
 * WHAT I WATCH (More of Me → /more-of-me/what-i-watch) and MY TOPS (/more-of-me/my-tops) — the videos Juan
 * liked on YouTube and the channels he subscribes to, on a screen of its
 * own (WatchFeed) built like Photos: a grid behind the same Google
 * sign-in, with no sound and no narration. Every picture is YouTube's
 * own, and every tile opens the video or the channel ON YouTube, in a
 * new tab. Nothing embeds and no YouTube script loads.
 *
 * `src/data/watch.json` is written by `npm run watch`
 * (scripts/sync-watch.mjs) from a Google Takeout export — no API key.
 * Juan curates and purges both lists often, so a fresh export replaces
 * the file whole.
 */
export type WatchVideo = { id: string; title: string; channel: string };
export type WatchChannel = { id: string; title: string; avatar?: string };

const data = WATCH as {
  updated: string | null;
  videos: WatchVideo[];
  channels: WatchChannel[];
};

export const WATCH_VIDEOS = data.videos;

/** HIS TRAVEL VIDEOS (Juan, 2026-12-13) — the Photos card's Videos tab:
 *  unlisted YouTube videos, a place's videos together and the places A to
 *  Z (`npm run travel-videos`, scripts/sync-travel-videos.mjs). Drawn as
 *  What I Watch's video tiles (VideoTiles), the title alone (it names
 *  the place and part). */
export type TravelVideo = { id: string; title: string; place: string; vertical?: boolean };
export const TRAVEL_VIDEOS = (TRAVEL as { videos: TravelVideo[] }).videos;
export const WATCH_CHANNELS = data.channels;

export const videoUrl = (v: { id: string }) =>
  `https://www.youtube.com/watch?v=${v.id}`;
/** YouTube's 480 × 360 thumbnail: the 16:9 picture with black bars above
 *  and below, which WatchFeed crops off. It exists for every video, where
 *  the 1280 × 720 one does not (4 of 31 lacked it on 2026-12-09), and is
 *  sharp at the tile's size where the 320 × 180 `mqdefault` was blown up
 *  twice over on a 2× screen. */
export const videoThumb = (v: { id: string }) =>
  `https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`;
export const channelUrl = (c: WatchChannel) =>
  `https://www.youtube.com/channel/${c.id}`;

/** A channel's picture at a tile's size: YouTube serves any size by the
 *  `=s{px}` in its URL, and the sync keeps the small one (176). */
export const channelArt = (c: WatchChannel) =>
  c.avatar?.replace(/=s\d+/, '=s480');

/**
 * HIS TOPS (Juan, 2026-12-09) — what he watches and plays, in his own
 * order: the Movies and Video Games tops he made in Topper. Written by
 * hand. Each picture is the poster
 * or cover from its Wikipedia article, linked rather than copied; each
 * row opens the movie's official studio page or the game's US
 * PlayStation Store page, never Wikipedia.
 */
export type WatchTop = { title: string; art: string; href: string };

const wikiArt = (file: string) =>
  `https://upload.wikimedia.org/wikipedia/en/${file}`;
const psStore = (path: string) => `https://store.playstation.com/en-us/${path}`;

export const TOP_MOVIES: WatchTop[] = [
  {
    title: 'Speed Racer',
    art: wikiArt('8/82/Speed_racer_ver5_xlg.jpg'),
    href: 'https://www.warnerbros.com/movies/speed-racer',
  },
  {
    title: 'Tron: Legacy',
    art: wikiArt('c/c2/Tron_Legacy_poster.jpg'),
    href: 'https://movies.disney.com/tron-legacy',
  },
  {
    title: 'Tenet',
    art: wikiArt('1/14/Tenet_movie_poster.jpg'),
    href: 'https://www.warnerbros.com/movies/tenet',
  },
  {
    title: 'Oblivion',
    art: wikiArt('2/2e/Oblivion2013Poster.jpg'),
    // Universal keeps its catalogue on Universal Pictures At Home.
    href: 'https://www.universalpicturesathome.com/movies/oblivion',
  },
];

export const TOP_GAMES: WatchTop[] = [
  {
    title: 'Ghost of Yōtei',
    art: wikiArt('1/18/Ghost_of_Y%C5%8Dtei_cover_art.png'),
    href: psStore('concept/10003923'),
  },
  {
    title: "Assassin's Creed Unity",
    art: wikiArt('4/41/Assassin%27s_Creed_Unity_cover.jpg'),
    href: psStore('concept/200088'),
  },
  {
    title: 'Elden Ring',
    art: wikiArt('b/b9/Elden_Ring_Box_art.jpg'),
    href: psStore('product/UP0700-PPSA04610_00-ELDENRING0000000'),
  },
  {
    title: "Assassin's Creed Odyssey",
    art: wikiArt('9/99/ACOdysseyCoverArt.png'),
    href: psStore('product/UP0001-CUSA09311_00-GAME000000000000'),
  },
];

/** Topper's medal tones for ranks 1–3 (`apps/topper/src/styles/podium.ts`),
 *  the same in every appearance; ranks after them take the muted ink. */
export const PODIUM = ['#D4A248', '#B4B4B4', '#A4733E'];
