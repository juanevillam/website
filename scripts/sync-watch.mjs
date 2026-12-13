#!/usr/bin/env node
/**
 * `npm run watch` — writes src/data/watch.json (More of Me → What I Watch) from a
 * Google Takeout export of "YouTube and YouTube Music".
 *
 *   1. takeout.google.com → only "YouTube and YouTube Music", with
 *      "subscriptions" and "playlists" ticked → export, download, unzip.
 *   2. Leave it unzipped at ~/Downloads/Takeout (the default), or pass
 *      its path: `npm run watch -- path/to/Takeout`. Never copy it into
 *      a repo: it is Juan's account data.
 *
 * Takeout does NOT export the Liked videos list. On youtube.com, open
 * Liked videos → ⋮ → Add all to… → a private playlist named "Liked"
 * (delete and redo it before each export, since it does not follow
 * later unlikes); its `Liked…-videos.csv` is what this reads, in the
 * playlist's own order (newest like first).
 *
 * HIDDEN_FROM_LIKES channels are ones Juan likes every upload of (his
 * brother's gaming channel): their videos stay out of the liked grid so
 * a channel that uploads a lot never floods it. The channel itself stays
 * an ordinary subscription.
 *
 * HIDDEN_FROM_SUBSCRIPTIONS is the other way round: channels Juan follows
 * but does not want shown among his subscriptions. A video of theirs he
 * liked still shows in the liked grid.
 *
 * No API key and no Google account here: the export holds only ids, so
 * each video's title and channel come from YouTube's public oEmbed
 * endpoint, and each channel's picture from its public page's preview
 * image. A video oEmbed refuses (private, deleted) is left out. A fresh
 * export REPLACES the file whole, so whatever Juan unliked or
 * unsubscribed from leaves the page too.
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '..');
const source = resolve(
  process.argv[2] ?? join(homedir(), 'Downloads/Takeout'),
);
const OUT = join(root, 'src/data/watch.json');

/** Channels whose videos never go in the liked grid, by handle: oEmbed
 *  names a video's channel only by its handle URL. */
const HIDDEN_FROM_LIKES = ['@prestongarveyMOTC'];

/** Channels left out of the subscriptions, by channel id (Takeout's
 *  `subscriptions.csv` names them by id). */
const HIDDEN_FROM_SUBSCRIPTIONS = [
  'UCI1OQVmaSnl6QJG7C-kzkMg', // El altar de mis musas (Juan, 2026-12-09)
];

/** Every file under `dir`. */
const walk = dir =>
  readdirSync(dir).flatMap(name => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? walk(path) : [path];
  });

/** A small CSV reader: quoted fields, commas and quotes inside them. */
const parseCsv = text => {
  const rows = [];
  let row = [];
  let field = '';
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c === '"' && text[i + 1] === '"') ((field += c), i++);
      else if (c === '"') quoted = false;
      else field += c;
    } else if (c === '"') quoted = true;
    else if (c === ',') (row.push(field), (field = ''));
    else if (c === '\n' || c === '\r') {
      if (c === '\r' && text[i + 1] === '\n') i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = '';
    } else field += c;
  }
  if (field || row.length) (row.push(field), rows.push(row));
  return rows.filter(r => r.some(f => f.trim()));
};

/** The rows under the first header line that names `column` (Takeout's
 *  older playlist CSVs put a summary block above the videos). */
const table = (file, column) => {
  const rows = parseCsv(readFileSync(file, 'utf8').replace(/^﻿/, ''));
  const at = rows.findIndex(r =>
    r.some(f => f.trim().toLowerCase() === column),
  );
  if (at < 0) return [];
  const head = rows[at].map(f => f.trim().toLowerCase());
  return rows
    .slice(at + 1)
    .map(r => Object.fromEntries(head.map((h, i) => [h, (r[i] ?? '').trim()])));
};

let files;
try {
  files = walk(source).filter(f => f.endsWith('.csv'));
} catch {
  console.error(
    `No Takeout folder at ${source}. Unzip the export there or pass its path.`,
  );
  process.exit(1);
}

// Subscriptions: subscriptions/subscriptions.csv (any language's folder).
const subsFile = files.find(f => /subscri|suscrip|订阅/i.test(basename(f)));
// Liked videos: the playlist YouTube names in the account's language.
const likedFile = files.find(f => /liked|me gusta|喜欢|赞/i.test(basename(f)));
if (!subsFile && !likedFile) {
  console.error(`Found no subscriptions or liked-videos CSV under ${source}.`);
  process.exit(1);
}

const subs = subsFile ? table(subsFile, 'channel id') : [];
const liked = likedFile
  ? table(likedFile, 'video id')
      .map(r => ({
        id: r['video id'],
        at: r['playlist video creation timestamp'] ?? r['time added'] ?? '',
      }))
      // The playlist's own order: newest like first. (Its timestamps are
      // when "Add all to…" copied each one, seconds apart, oldest first.)
      .filter(v => /^[\w-]{11}$/.test(v.id))
  : [];

const sleep = ms => new Promise(r => setTimeout(r, ms));
const UA = {
  'User-Agent': 'Mozilla/5.0 (playlist sync)',
  'Accept-Language': 'en',
};

const hidden = HIDDEN_FROM_LIKES.map(h => h.toLowerCase());
let skipped = 0;
const videos = [];
for (const { id } of liked) {
  const url = `https://www.youtube.com/oembed?format=json&url=${encodeURIComponent(`https://www.youtube.com/watch?v=${id}`)}`;
  const res = await fetch(url, { headers: UA }).catch(() => null);
  if (res?.ok) {
    const o = await res.json();
    const handle = String(o.author_url ?? '').split('/').pop()?.toLowerCase();
    if (hidden.includes(handle)) skipped++;
    else videos.push({ id, title: o.title, channel: o.author_name });
  } else console.warn(`skip video ${id} (${res?.status ?? 'network'})`);
  await sleep(120);
}

const unescape = s =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>');

/** A channel's name and picture, from its public page's preview card. */
const channelPage = async id => {
  const res = await fetch(`https://www.youtube.com/channel/${id}`, {
    headers: UA,
  }).catch(() => null);
  await sleep(120);
  if (!res?.ok) return {};
  const html = await res.text();
  const meta = name =>
    html.match(new RegExp(`<meta property="og:${name}" content="([^"]+)"`))?.[1];
  const image = meta('image');
  const title = meta('title');
  return {
    ...(title ? { title: unescape(title) } : {}),
    ...(image && /^https:\/\/yt3\.(googleusercontent|ggpht)\.com\//.test(image)
      ? // The preview image is 900px; ask for the size the page draws at 2×.
        { avatar: unescape(image).replace(/=s\d+[^/]*$/, '=s176-c-k-c0x00ffffff-no-rj') }
      : {}),
  };
};


const channels = [];
for (const r of subs) {
  const id = r['channel id'];
  if (!id || HIDDEN_FROM_SUBSCRIPTIONS.includes(id)) continue;
  const { avatar } = await channelPage(id);
  channels.push({ id, title: r['channel title'] || id, ...(avatar ? { avatar } : {}) });
}
channels.sort((a, b) =>
  a.title.localeCompare(b.title, 'en', { sensitivity: 'base' }),
);

const updated = new Date().toISOString().slice(0, 10);
writeFileSync(
  OUT,
  JSON.stringify({ updated, videos, channels }, null, 2) + '\n',
);
console.log(
  `wrote ${videos.length} videos (${skipped} hidden) and ${channels.length} channels to src/data/watch.json`,
);
