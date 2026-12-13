// Lanternmere hand-in (Node 22, standard library only). Copies the playable game/ folder and the
// screenshots/ folder next to this file into the output directory, then writes dossier.json with the
// kit's vendored buildDossier. The grader's output directory is /output; MAKEFUN_OUTPUT_DIR overrides it
// for a local run:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps: only text_max_bytes shapes the dossier, the rest refuse what the scorer refuses.
const gateCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyFolder(name: string): void {
  const target = join(outputDir, name);
  rmSync(target, { recursive: true, force: true });
  cpSync(join(repoRoot, name), target, { recursive: true });
}

function handIn(): void {
  mkdirSync(outputDir, { recursive: true });
  copyFolder('game');
  copyFolder('screenshots');
  try {
    const dossier = buildDossier(outputDir, gateCaps);
    writeFileSync(join(outputDir, 'dossier.json'), dossier);
    console.log(`main.ts: handed in game/ and screenshots/, dossier.json ${dossier.length} bytes`);
  } catch (error) {
    if (!(error instanceof DossierError)) throw error;
    console.error(`main.ts: dossier refused: ${error.message}`);
    process.exitCode = 1;
  }
}

handIn();
