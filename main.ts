// BACKWORDS hand-in runs offline without a build or external dependencies.
import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

// Submission paths and limits.
const repositoryDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = resolve(process.env.MAKEFUN_OUTPUT_DIR ?? '/output');
const dossierCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

// Prepare the destination before copying or writing any submission files.
function prepareOutputDirectory(destinationDir: string): void {
  if (destinationDir === resolve(repositoryDir)) {
    throw new Error('Output must not be the repository itself.');
  }
  mkdirSync(destinationDir, { recursive: true });
}

// Copy the playable game and its screenshots without changing their contents.
function copySubmissionFiles(sourceDir: string, destinationDir: string): void {
  for (const folder of ['game', 'screenshots']) {
    cpSync(join(sourceDir, folder), join(destinationDir, folder), { recursive: true });
  }
}

// Build the dossier from the copied files using the original submission caps.
function writeSubmissionDossier(destinationDir: string): void {
  const dossier = buildDossier(destinationDir, dossierCaps);
  writeFileSync(join(destinationDir, 'dossier.json'), dossier);
}

// Assemble the submission in order: prepare, copy, then describe.
prepareOutputDirectory(outputDir);
copySubmissionFiles(repositoryDir, outputDir);
writeSubmissionDossier(outputDir);
console.log('BACKWORDS: game, screenshots, and dossier ready.');
