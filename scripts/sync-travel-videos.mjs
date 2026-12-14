#!/usr/bin/env node
/**
 * `npm run travel-videos` — adds Juan's travel videos to
 * src/data/travel-videos.json (More of Me → Photos → Videos).
 *
 *   npm run travel-videos -- "Berlin" <link> <link> …
 *
 * The first word is the place; every link after it is one of its videos,
 * in Juan's order (any YouTube link form, or a bare id) — or a whole
 * PLAYLIST link, which brings in all its videos in the playlist's order
 * (read from the playlist's public page: the first 100, which is enough
 * for a place). Run it once per
 * place and per part, as Juan sends them: a video already in the file is
 * skipped, so sending a part twice changes nothing. The file stays sorted
 * by place, A to Z (accents ignored, so Cádiz sits between Berlin and
 * Madrid), each place's videos in the order they were added.
 *
 *   npm run travel-videos -- --playlist <link>   the file BECOMES that
 *     playlist (Juan's "Website" playlist, 2026-12-13: the videos he
 *     picked from several unlisted ones). Every video in it, past the
 *     page's first 100, each place read from its title ("Berlin - part
 *     1" → Berlin); videos already in the file keep their shape.
 *   npm run travel-videos -- --remove <link> …   takes videos out
 *   npm run travel-videos -- --refresh           re-reads every title
 *
 * VERTICAL VIDEOS (phone clips) are marked `vertical: true`: YouTube's
 * preview puts a vertical frame in the middle of a 4:3 picture with
 * darkened copies either side, so VideoTiles shows only the frame. The
 * shape comes from the video's public watch page (the sizes of its
 * streams), which oEmbed does not give.
 *
 * The videos are UNLISTED on YouTube: nothing here needs an account or a
 * key. Each title comes from YouTube's public oEmbed endpoint, which
 * answers for unlisted videos (only the video's id is sent); one it
 * refuses (private, deleted) is reported and left out.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const file = resolve(here, '../src/data/travel-videos.json');
const UA = { 'User-Agent': 'Mozilla/5.0 (playlist sync)' };

const idOf = link => {
  const s = link.trim();
  if (/^[\w-]{11}$/.test(s)) return s;
  try {
    const u = new URL(s);
    if (u.hostname === 'youtu.be') return u.pathname.slice(1, 12);
    const v = u.searchParams.get('v');
    if (v) return v.slice(0, 11);
    const m = u.pathname.match(/\/(?:shorts|embed|live)\/([\w-]{11})/);
    if (m) return m[1];
  } catch {}
  return null;
};

const titleOf = async id => {
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`;
  const res = await fetch(url, { headers: UA }).catch(() => null);
  if (!res?.ok) return null;
  const data = await res.json().catch(() => null);
  return typeof data?.title === 'string' ? data.title.trim() : null;
};

/** A playlist link's videos, in its order, from its public page (an
 *  unlisted playlist answers by link). Null when the link is not one. */
const playlistOf = async link => {
  let list;
  try {
    const u = new URL(link.trim());
    if (u.searchParams.get('v')) return null;
    list = u.searchParams.get('list');
  } catch {
    return null;
  }
  if (!list) return null;
  const res = await fetch(`https://www.youtube.com/playlist?list=${encodeURIComponent(list)}`, {
    headers: { ...UA, 'Accept-Language': 'en' },
  }).catch(() => null);
  const html = res?.ok ? await res.text() : '';
  const ids = [...html.matchAll(/"videoId":"([\w-]{11})"/g)].map(m => m[1]);
  // The page holds the first 100; the rest come 100 at a time from the
  // same endpoint the page's own scrolling calls, by continuation token.
  const version = html.match(/"INNERTUBE_CLIENT_VERSION":"([^"]+)"/)?.[1];
  let token = html.match(/"continuationCommand":\{"token":"([^"]+)"/)?.[1];
  while (token && version) {
    const more = await fetch('https://www.youtube.com/youtubei/v1/browse?prettyPrint=false', {
      method: 'POST',
      headers: { ...UA, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        context: { client: { clientName: 'WEB', clientVersion: version, hl: 'en' } },
        continuation: token,
      }),
    }).catch(() => null);
    const text = more?.ok ? await more.text() : '';
    ids.push(...[...text.matchAll(/"videoId":"([\w-]{11})"/g)].map(m => m[1]));
    token = text.match(/"continuationCommand":\{"token":"([^"]+)"/)?.[1];
  }
  return [...new Set(ids)];
};

/** A title's place: what comes before its " - part N" ("Berlin - part 1"
 *  → "Berlin"), or the whole title when it has no dash. */
const placeOf = title => title.split(/\s+[-–—]\s+/)[0].trim();

/** Whether a video is taller than wide: its watch page's
 *  `streamingData` lists its own streams' sizes (the rest of the page
 *  holds other videos' thumbnails, so only that part is read). Tried
 *  twice, since a page that comes back without it says nothing. */
const verticalOf = async id => {
  for (let attempt = 0; attempt < 2; attempt++) {
    const res = await fetch(`https://www.youtube.com/watch?v=${id}`, {
      headers: { ...UA, 'Accept-Language': 'en' },
    }).catch(() => null);
    const html = res?.ok ? await res.text() : '';
    const at = html.indexOf('"streamingData"');
    if (at < 0) continue;
    const end = html.indexOf('"playbackTracking"', at);
    const part = html.slice(at, end > at ? end : at + 200_000);
    const sizes = [...part.matchAll(/"width":(\d+),"height":(\d+)/g)].map(m => [Number(m[1]), Number(m[2])]);
    if (sizes.length) return sizes.filter(([w, h]) => h > w).length > sizes.length / 2;
  }
  console.warn(`! ${id}: couldn't read its shape — drawn as a wide video`);
  return false;
};

const data = JSON.parse(readFileSync(file, 'utf8'));
const videos = data.videos;
const args = process.argv.slice(2);

if (args[0] === '--refresh') {
  for (const v of videos) {
    const t = await titleOf(v.id);
    if (t) v.title = t;
    else console.warn(`! ${v.id} (${v.place}): YouTube refused it — kept as it was`);
    if (await verticalOf(v.id)) v.vertical = true;
    else delete v.vertical;
  }
} else if (args[0] === '--playlist') {
  const ids = args[1] ? await playlistOf(args[1]) : null;
  if (!ids?.length) {
    console.error('Usage: npm run travel-videos -- --playlist <playlist link>');
    process.exit(1);
  }
  console.log(`playlist: ${ids.length} videos`);
  const known = new Map(videos.map(v => [v.id, v]));
  data.videos = [];
  for (const id of ids) {
    const title = await titleOf(id);
    if (!title) {
      console.warn(`! ${id}: YouTube refused it (private or deleted?) — left out`);
      continue;
    }
    const vertical = known.has(id) ? !!known.get(id).vertical : await verticalOf(id);
    data.videos.push({ id, title, place: placeOf(title), ...(vertical && { vertical }) });
  }
  const gone = [...known.keys()].filter(id => !data.videos.some(v => v.id === id));
  console.log(`${gone.length} no longer in the playlist, taken out`);
} else if (args[0] === '--remove') {
  const out = new Set(args.slice(1).map(idOf));
  data.videos = videos.filter(v => !out.has(v.id));
  console.log(`− ${videos.length - data.videos.length} removed`);
} else {
  const [place, ...links] = args;
  if (!place || !links.length) {
    console.error('Usage: npm run travel-videos -- "Place" <link> <link> …');
    process.exit(1);
  }
  const have = new Set(videos.map(v => v.id));
  const expanded = [];
  for (const link of links) {
    const ids = await playlistOf(link);
    if (ids === null) expanded.push(link);
    else if (ids.length) {
      console.log(`playlist: ${ids.length} videos`);
      expanded.push(...ids);
    } else console.warn(`! couldn't read the playlist: ${link}`);
  }
  for (const link of expanded) {
    const id = idOf(link);
    if (!id) {
      console.warn(`! not a YouTube link: ${link}`);
      continue;
    }
    if (have.has(id)) {
      console.log(`= ${id} already there`);
      continue;
    }
    const title = await titleOf(id);
    if (!title) {
      console.warn(`! ${id}: YouTube refused it (private or deleted?) — left out`);
      continue;
    }
    const vertical = await verticalOf(id);
    videos.push({ id, title, place: place.trim(), ...(vertical && { vertical }) });
    have.add(id);
    console.log(`+ ${place.trim()} · ${title}${vertical ? ' (vertical)' : ''}`);
  }
}

// A to Z by place, accents and case ignored; Array.sort is stable, so a
// place keeps its own order.
const key = s => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
data.videos.sort((a, b) => key(a.place).localeCompare(key(b.place)));
writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`);
console.log(`${data.videos.length} videos in ${new Set(data.videos.map(v => v.place)).size} places`);
