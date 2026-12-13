// Lantern Ledger — entry packer.
// Copies the playable game and its screenshots into the output folder and
// writes dossier.json (the judge-facing bundle) via the vendored builder.
import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? join(repoRoot, 'out');

function copyEntryTree(sourceName: string): void {
  cpSync(join(repoRoot, sourceName), join(outputDir, sourceName), {
    recursive: true,
  });
}

function verifyPackedOutput(dossierByteCount: number): string[] {
  const problems: string[] = [];
  if (!existsSync(join(outputDir, 'game', 'index.html'))) problems.push('game/index.html missing');
  const shots = readdirSync(join(outputDir, 'screenshots')).filter((n) => n.endsWith('.png'));
  if (shots.length < 3 || shots.length > 4) problems.push(`expected 3-4 screenshots, found ${shots.length}`);
  for (const shot of shots) {
    const bytes = statSync(join(outputDir, 'screenshots', shot)).size;
    if (bytes > 262144) problems.push(`screenshots/${shot} is ${bytes} bytes, over 256KiB`);
  }
  if (dossierByteCount <= 0) problems.push('dossier.json is empty');
  return problems;
}

function packLanternLedgerEntry(): void {
  mkdirSync(outputDir, { recursive: true });
  copyEntryTree('game');
  copyEntryTree('screenshots');
  const dossierBytes = buildDossier(repoRoot, {
    text_max_bytes: 262144,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 64,
    game_max_bytes: 1048576,
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
  const problems = verifyPackedOutput(dossierBytes.length);
  if (problems.length > 0) throw new Error('packed output failed verification: ' + problems.join('; '));
  console.log(`packed game + screenshots + dossier.json (${dossierBytes.length} bytes) into ${outputDir}`);
}

packLanternLedgerEntry();
