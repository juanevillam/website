import fs from 'node:fs';
import { defineConfig } from 'astro/config';
import { narrationRecorder } from './scripts/narration-recorder.mjs';
import { likesRanker } from './scripts/likes-ranker.mjs';
import { mediaOrder } from './scripts/media-order.mjs';
import { photosApi } from './scripts/photos-api.mjs';

// juanevillam.com — static output, near-zero JS. Deployed on Cloudflare Pages
// from this repository's root: build command `npm run build`, output `dist`,
// Node from `.node-version`.
// Language is a client-side preference (html[data-lang]), not a URL — the
// page re-renders in place, the way the apps do from Settings.

// NOT YET RELEASED (src/data/unreleased.json, lib/release): the pages leave
// it out of a production build, and this drops its media from the deploy,
// so not even its files can be reached by address.
const unreleased = JSON.parse(
  fs.readFileSync(
    new URL('./src/data/unreleased.json', import.meta.url),
    'utf8',
  ),
);
const dropUnreleased = {
  name: 'drop-unreleased',
  hooks: {
    'astro:build:done': ({ dir }) => {
      for (const rel of unreleased.media)
        fs.rmSync(new URL(rel, dir), { recursive: true, force: true });

      // Remove unreferenced dev-only asset chunks emitted from src/pages/dev/*
      // (whose getStaticPaths() returns [] in production).
      const astroDir = new URL('./_astro/', dir);
      if (fs.existsSync(astroDir)) {
        const htmlFiles = [];
        const walk = u => {
          for (const entry of fs.readdirSync(u, { withFileTypes: true })) {
            const next = new URL(
              entry.isDirectory() ? `${entry.name}/` : entry.name,
              u,
            );
            if (entry.isDirectory()) walk(next);
            else if (entry.name.endsWith('.html')) htmlFiles.push(next);
          }
        };
        walk(dir);
        const htmlJoined = htmlFiles
          .map(f => fs.readFileSync(f, 'utf8'))
          .join('\n');
        for (const name of fs.readdirSync(astroDir)) {
          if (
            /^(?:devI18n|DevLangPicker|_tool_|_\.\.\.(?:all|set)_)\./.test(
              name,
            ) &&
            !htmlJoined.includes(name)
          ) {
            fs.rmSync(new URL(name, astroDir), { force: true });
          }
        }
      }
    },
  },
};

export default defineConfig({
  integrations: [dropUnreleased],
  site: 'https://juanevillam.com',
  // Every address is written WITHOUT a trailing slash — the canonical links,
  // the shareable addresses and the legal URLs Sound Shaper opens — so each
  // page is built as `{path}.html`, which Cloudflare Pages serves at exactly
  // that address. The default `{path}/index.html` would cost every one of
  // them a redirect to a slashed twin that names a different URL.
  build: { format: 'file' },
  // Photos became Photos and Videos (2026-12-13). public/_redirects 301s
  // the old address on Cloudflare (query kept); this covers the dev server
  // and any page still open from before the rename.
  redirects: { '/more-of-me/photos': '/more-of-me/photos-and-videos' },
  // Astro 7 changed the default to 'jsx', which drops the whitespace between
  // inline elements (`a <em>b</em>` → `a<em>b</em>`) and so changes copy on
  // the page. `true` is the minification the site was written against.
  compressHTML: true,
  // Off in the CONFIG, not in `astro preferences` — that one lives in
  // .astro/settings.json, which any cache clear wipes, and the toolbar
  // came back twice that way.
  devToolbar: { enabled: false },
  // Dev only: the teleprompter's, the ranker's and the to-do list's saves
  // (pages/dev).
  // `apply: 'serve'` keeps them out of the build.
  vite: {
    plugins: [
      narrationRecorder(),
      likesRanker(),
      mediaOrder(),
      photosApi(),
    ],
    // Vite 8 minifies CSS with Lightning CSS, which folds
    // `backdrop-filter` + `-webkit-backdrop-filter` into the prefixed one
    // alone — Chrome then draws no frost behind a modal. esbuild is the
    // minifier the site was built and measured with.
    build: { cssMinify: 'esbuild' },
  },
  // Dev only: let a launcher hand the server a free port (PORT env);
  // Astro itself doesn't read PORT. Production is static output.
  server: ({ command }) =>
    command === 'dev' && process.env.PORT
      ? { port: Number(process.env.PORT) }
      : {},
});
