// Package the offline entry using only Node's standard library.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const packageTitle = 'BACKWORDS';
const includedFiles = ['game', 'screenshots'];

const sourceDirectory = fileURLToPath(new URL('.', import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const limits: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function assembleEntry(directory: string): void {
  if (directory === resolve(sourceDirectory)) {
    throw new Error('Output must not be the repository itself.');
  }
  mkdirSync(directory, { recursive: true });
  for (const name of includedFiles) {
    cpSync(join(sourceDirectory, name), join(directory, name), { recursive: true });
  }
  // Describe the copies, rather than the repository, so the dossier matches the entry.
  writeFileSync(join(directory, 'dossier.json'), buildDossier(directory, limits));
}

assembleEntry(destination);
console.log(`${packageTitle}: ${includedFiles.join(', ')}, and dossier ready.`);
