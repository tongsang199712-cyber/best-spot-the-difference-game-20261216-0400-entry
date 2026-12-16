// Lantern Market hand-in program: copies game/ and screenshots/ to the
// output directory and writes the dossier the judge reads.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const from = join(repoDir, name);
  if (!existsSync(from)) {
    console.error('missing ' + name + '/ next to main.ts');
    process.exit(1);
  }
  cpSync(from, join(out, name), { recursive: true });
}

mkdirSync(out, { recursive: true });
copyTree('game');
copyTree('screenshots');

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log('dossier.json written (' + dossier.length + ' bytes)');
} catch (err) {
  const e = err as { refusals?: unknown; message?: string };
  if (e && e.refusals) {
    console.error('dossier refused:');
    console.error(JSON.stringify(e.refusals, null, 2));
  } else {
    console.error('dossier failed: ' + (e && e.message ? e.message : String(err)));
  }
  process.exit(1);
}
