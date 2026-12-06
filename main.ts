// The Last Light of Gull Rock — entry program (Node 22, standard library only).
// Copies game/ and screenshots/ from this repository into the output directory
// and writes /output/dossier.json with buildDossier from vendor/makefun-game.ts.
// Deterministic: the same repository writes the same bytes on every run.

import { buildDossier, DossierError } from './vendor/makefun-game.ts';
import { cpSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const REPO_ROOT = fileURLToPath(new URL('.', import.meta.url));
const OUT = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const CAPS = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function walkTree(dir: string, prefix: string): string[] {
  const out: string[] = [];
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    const rel = prefix ? `${prefix}/${name}` : name;
    const st = lstatSync(path);
    if (st.isDirectory()) out.push(...walkTree(path, rel));
    else out.push(`${rel} (${st.size} bytes)`);
  }
  return out;
}

function main(): void {
  mkdirSync(OUT, { recursive: true });
  for (const dir of ['game', 'screenshots']) {
    const src = join(REPO_ROOT, dir);
    const dst = join(OUT, dir);
    cpSync(src, dst, { recursive: true });
  }
  try {
    const dossier = buildDossier(OUT, CAPS);
    writeFileSync(join(OUT, 'dossier.json'), dossier);
  } catch (err) {
    if (err instanceof DossierError) {
      console.error(`dossier refused: ${err.message}`);
      if (err.limit) console.error(`refused by cap: ${err.limit}`);
      console.error('output tree at refusal:');
      for (const line of walkTree(OUT, '')) console.error(`  ${line}`);
      const gameIndex = join(OUT, 'game', 'index.html');
      try {
        console.error(`game/index.html present: ${readFileSync(gameIndex).length} bytes`);
      } catch {
        console.error('game/index.html missing or unreadable');
      }
      process.exit(1);
    }
    throw err;
  }
}

main();
