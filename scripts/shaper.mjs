#!/usr/bin/env node
/**
 * Sound Shaper's own files, which the Songs player runs (AGENTS.md, Songs):
 * copied, or with `--check` compared. The script is the portfolio's, which holds
 * both repositories; a clone of this one alone has the copies and no need of it.
 */
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const script = new URL(
  '../../scripts/sync-shaper-website.mjs',
  import.meta.url,
);

if (existsSync(fileURLToPath(script))) await import(script.href);
else console.log('[SKIP] no portfolio checkout around this one.');
