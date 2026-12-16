# juanevillam.com

My personal site: the products I build, the highlights I've lived, and the
things I love, narrated in my own voice and `9:16` video in both Spanish and
English with synchronized read-along across English, Spanish, and Chinese. It
also hosts the playable Space Explorer arcade cabinet, More of Me (the space
photos I love, a miniature Sound Shaper player with DJ Juan, my photos and
travel videos, what I watch on YouTube, and my top movies and games), 3D
canvas easter eggs, and the support and legal pages for my apps.

Built with [Astro](https://astro.build) as a static site and deployed on
Cloudflare Pages. Plain CSS and TypeScript, no UI framework.

- **Web:** [juanevillam.com](https://juanevillam.com)

## Layout

| path               | what it is                                                                                                                                                           |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/pages`        | Astro routes — the landing page, shareable modal routes (`/sound-shaper`, `/events/*`), `/more-of-me/*`, app legal pages, `/dev/teleprompter`                        |
| `src/components`   | page sections, `PanelDeck`, `NarrationPlayer`, `SongsPlayer`, `PhotosFeed`, `WatchFeed`, `VideoTiles`, `ArcadeCabinet`, and media viewers                            |
| `src/lib`          | narration alignment, the Songs player's Shape and DJ Juan (`songs/`), 3D Space Explorer scenes (`ship/`), Tridi G1 motion (`robot/`)                                 |
| `src/sound-shaper` | Sound Shaper's own engine, Shape and DJ Juan, copied from its repository by `npm run shaper`                                                                         |
| `src/scripts`      | client-side scroll and narration director (`director.ts`)                                                                                                            |
| `src/i18n`         | transcripts and translations (`en`, `es`, `zh`) aligned with the narration takes                                                                                     |
| `src/data`         | `whisper.cpp` word-level timing maps (`narration/*.words.json`, `*.en.words.json`), YouTube likes (`watch.json`) and travel videos (`travel-videos.json`)            |
| `src/styles`       | design tokens, motion grammar, and global styles (`global.css`)                                                                                                      |
| `public/`          | static media, narration audio and `9:16` video (`media/narration/{es,en}/`), embedded Space Explorer (`arcade/`), Cloudflare Pages `_headers`                        |
| `scripts/`         | teleprompter recorder, narration status, and sync scripts for Space Explorer (`arcade`), Sound Shaper (`songs`), Tridi (`tridi`), YouTube (`watch`, `travel-videos`) |
| `docs/`            | the six `web-*` audit gates ([`docs/audit-playbook.md`](docs/audit-playbook.md))                                                                                     |

`juanevillam.com` began life as `apps/web` inside the portfolio monorepo and
moved here, history included, when it became its own repository.

## Develop

```sh
npm install
npm run dev
npm run typecheck
npm run build
```

`npm run build` writes the static site to `dist/`. When upstream sibling repos
change, `npm run arcade` refreshes the embedded Space Explorer cabinet from
`../space-explorer/` and `npm run tridi` refreshes the
Unitree G1 motion data from `../../tridi/`. `npm run watch` rewrites What I
Watch from a YouTube Takeout export, and `npm run travel-videos -- "Place"

<link or playlist>` adds travel videos to Photos and Videos.

## Narration and synced surfaces

Every narrated paragraph is a real voice and `9:16` camera take recorded in
Spanish and English, transcribed locally with `whisper.cpp` into
`src/data/narration/{key}.words.json` (ES) and `{key}.en.words.json` (EN). At
build time, Spanish and English each align word by word on their own clock, and
Chinese aligns sentence by sentence on the English clock, so the paragraph
itself lights up as it is spoken without separate subtitles.

The **Songs** card (`SongsPlayer.astro`) runs Sound Shaper's own engine, Shape and
DJ Juan (`src/sound-shaper/`), and the background 3D scenes (`src/lib/ship/`)
run Space Explorer's own perspective projection and ship simulation.

## Standards

[`AGENTS.md`](AGENTS.md) is the product and engineering record: how the snapped
desktop layout and `<48rem` phone composition work, how narration and 3D easter
eggs behave, and the copy and UI rules they follow. The six web audits and the
order they run in live in [`docs/audit-playbook.md`](docs/audit-playbook.md).

## License

All rights reserved — see [`LICENSE`](LICENSE). The source is public to read;
it is not licensed for reuse or redistribution. Vendored third-party code keeps
its own license.
