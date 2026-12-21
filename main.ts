// The Glasshouse of the Dawn Keeper — entrypoint for make.fun's
// "Make the best escape room game" bounty.
//
// The game itself is the game/ folder beside this file: plain static
// files (index.html plus ES modules under src/) that a desktop browser
// plays offline, with no library, no network request and no build step.
// This program hands the entry in: it copies game/ and screenshots/ to
// the output directory and writes dossier.json — the summary the judge
// reads — with the vendored make.fun library in vendor/makefun-game.ts.
//
// Run it the way the grader does (MAKEFUN_OUTPUT_DIR stands in for
// /output outside the grader's container):
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// Play it locally with any static server over game/, for example:
//   python3 -m http.server 8080 --directory game

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: at most four screenshots of at most 256 KiB,
// a bounded game tree, and a text budget for the dossier outline.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
console.log('dossier.json written to', out);
