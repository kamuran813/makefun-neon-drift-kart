// Neon Drift Kart GP — submission entry point.
//
// The judges run this file under Node inside a sandbox with no
// network. It does exactly two things: copy the playable game and
// the screenshots into the output directory, then hand that folder
// to the vendored dossier builder so the entry can be graded.
//
// Locally, set MAKEFUN_OUTPUT_DIR to a scratch directory; in the
// sandbox the default /output is where the grader looks.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Bounty limits, spelled out so a violation fails here with a clear
// message instead of producing an entry the judges must reject.
const LIMITS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
  index_max_bytes: 1048576,
};

function copyInto(name: string): void {
  const src = join(here, name);
  if (!existsSync(src)) return;
  cpSync(src, join(outDir, name), { recursive: true });
}

function checkScreenshots(): number {
  const shots = join(here, 'screenshots');
  if (!existsSync(shots)) throw new Error('screenshots/ is missing');
  const files = readdirSync(shots).filter((f) => /\.(png|jpe?g)$/i.test(f));
  if (files.length < 3 || files.length > LIMITS.screenshots.max) {
    throw new Error(`expected 3-4 screenshots, found ${files.length}`);
  }
  for (const file of files) {
    const bytes = statSync(join(shots, file)).size;
    if (bytes > LIMITS.screenshots.max_bytes) {
      throw new Error(`screenshot ${file} is ${bytes} bytes, over the 256 KiB cap`);
    }
  }
  return files.length;
}

function run(): void {
  const page = join(here, 'game', 'index.html');
  if (!existsSync(page)) {
    throw new Error('game/index.html is missing from the submission');
  }
  const pageBytes = statSync(page).size;
  if (pageBytes > LIMITS.index_max_bytes) {
    throw new Error(`game/index.html is ${pageBytes} bytes, over the 1 MiB cap`);
  }
  const shotCount = checkScreenshots();
  const gameFiles = readdirSync(join(here, 'game'));
  if (gameFiles.length > LIMITS.game_max_files) {
    throw new Error(`game/ holds ${gameFiles.length} entries, over the cap`);
  }
  mkdirSync(outDir, { recursive: true });
  copyInto('game');
  copyInto('screenshots');
  const dossier = buildDossier(outDir, LIMITS);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  const kib = Math.round(Buffer.byteLength(dossier) / 1024);
  console.log(`game/index.html ${pageBytes} bytes, ${shotCount} screenshots`);
  console.log(`dossier.json (${kib} KiB) -> ${outDir}`);
}

try {
  run();
} catch (err) {
  if (err instanceof DossierError) {
    console.error('dossier refused:', err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
