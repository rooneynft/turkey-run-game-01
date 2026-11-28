// GOBBLE DASH — the hand-in program (Node 22, standard library only).
//
// What it does, in plain terms: it takes the game folder and the screenshots
// that sit next to this file and copies them into the output directory the
// grader hands it, then it writes the dossier.json summary the judge reads,
// built with the vendored make.fun library. Run it twice and the bytes are
// identical, because nothing here reads the clock, the network or the
// environment beyond the output directory override.
//
// Local check: mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
cpSync(join(root, 'game'), join(outDir, 'game'), { recursive: true });

const shotsDir = join(outDir, 'screenshots');
mkdirSync(shotsDir, { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), shotsDir, { recursive: true });
}

// The caps mirror the scorer's own gates, so a local run refuses exactly
// what the grader would refuse: at most 4 screenshots of 256 KiB each, at
// most 993 game files totalling 48 MiB, and no game path over 1000 bytes.
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  }),
);
