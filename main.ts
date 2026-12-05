// WORD FORGE — Guild Commissions: the hand-in.
//
// Run by the grader with the entry as its working directory. It lays the
// playable game and the screenshots into the output directory (the
// grader's /output, or $MAKEFUN_OUTPUT_DIR when run at a desk) and writes
// dossier.json there with the platform's own dossier builder.
// The output directory itself is never deleted or emptied: the grader
// mounts it, and a hand-in that wipes its own stage loses everything.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const home = fileURLToPath(new URL('.', import.meta.url));
const stage = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The caps the scorer enforces, mirrored so a refusal can be read at the
// desk instead of guessed at after the grade.
const CAPS: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

mkdirSync(stage, { recursive: true });
cpSync(join(home, 'game'), join(stage, 'game'), { recursive: true });
mkdirSync(join(stage, 'screenshots'), { recursive: true });
if (existsSync(join(home, 'screenshots'))) {
  cpSync(join(home, 'screenshots'), join(stage, 'screenshots'), { recursive: true });
}

// Every way the dossier builder would refuse this tree, spelled out one
// per line, so a failed local run says exactly what to fix.
function refusals(dir: string, caps: DossierCaps): string[] {
  const found: string[] = [];
  let gameFiles = 0;
  let gameBytes = 0;
  const walk = (at: string): void => {
    for (const name of readdirSync(at)) {
      const path = join(at, name);
      const rel = relative(dir, path);
      if (rel.length > caps.game_path_max_bytes) {
        found.push(`${rel}: path over ${caps.game_path_max_bytes} bytes`);
      }
      const st = statSync(path);
      if (st.isDirectory()) { walk(path); continue; }
      if (!rel.startsWith('game/')) continue;
      gameFiles += 1;
      gameBytes += st.size;
    }
  };
  walk(dir);
  if (gameFiles > caps.game_max_files) found.push(`game/: ${gameFiles} files over the ${caps.game_max_files} cap`);
  if (gameBytes > caps.game_max_bytes) found.push(`game/: ${gameBytes} bytes over the ${caps.game_max_bytes} cap`);
  const shotsDir = join(dir, 'screenshots');
  if (existsSync(shotsDir)) {
    const shots = readdirSync(shotsDir).filter((n) => !n.startsWith('.'));
    if (shots.length > caps.screenshots.max) found.push(`screenshots/: ${shots.length} over the ${caps.screenshots.max} cap`);
    for (const name of shots) {
      const size = statSync(join(shotsDir, name)).size;
      if (size > caps.screenshots.max_bytes) found.push(`screenshots/${name}: ${size} bytes over ${caps.screenshots.max_bytes}`);
    }
  }
  return found;
}

try {
  writeFileSync(join(stage, 'dossier.json'), buildDossier(stage, CAPS));
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  const lines = refusals(stage, CAPS);
  console.error(`main.ts: no dossier.json written — buildDossier refuses this entry (${lines.length} reason(s)):`);
  for (const line of lines) console.error(`  - ${line}`);
  console.error(`(buildDossier stopped at the first it met: ${err.message})`);
  process.exitCode = 1;
}
