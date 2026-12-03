// Validate the packaged copy, not merely the source checkout.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { buildDossier, sourceImports, resolveGamePath } from '../vendor/makefun-game.ts';

const output = process.env.MAKEFUN_OUTPUT_DIR ?? '/tmp/backwords-output';
const limits = {
  text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993, game_max_bytes: 50331648, game_path_max_bytes: 1000,
};
const dossier = readFileSync(join(output, 'dossier.json'));
assert.deepEqual(dossier, Buffer.from(buildDossier(output, limits)));
assert(dossier.length <= 1572864);
const document = JSON.parse(dossier.toString());
assert.equal(document.images.length, 4);
assert(document.text.includes('game/src/input.js'));
assert(document.text.includes('game/src/falling.js'));

function jpegDimensions(bytes: Buffer): number[] | undefined {
  assert.equal(bytes.readUInt16BE(0), 0xffd8);
  assert.equal(bytes.readUInt16BE(bytes.length - 2), 0xffd9);
  let position = 2;
  while (position < bytes.length) {
    assert.equal(bytes[position], 255);
    const marker = bytes[position + 1];
    const segmentLength = bytes.readUInt16BE(position + 2);
    if ([0xc0, 0xc1, 0xc2].includes(marker)) {
      return [bytes.readUInt16BE(position + 7), bytes.readUInt16BE(position + 5)];
    }
    position += segmentLength + 2;
  }
}

for (const image of document.images) {
  const bytes = readFileSync(join(output, 'screenshots', image.name));
  assert.deepEqual(bytes, Buffer.from(image.base64, 'base64'));
  assert.equal(image.sha256, createHash('sha256').update(bytes).digest('hex'));
  assert(bytes.length <= 262144);
  const dimensions = jpegDimensions(bytes);
  assert.deepEqual(dimensions, [1280, 720]);
  console.log(`${image.name}: ${bytes.length} bytes, ${dimensions!.join(' × ')}`);
}

const gameDirectory = join(output, 'game');
let gameBytes = 0;
function checkTree(directory: string, prefix = ''): void {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    assert(!entry.isSymbolicLink());
    const filename = join(directory, entry.name);
    const relative = prefix + entry.name;
    assert(Buffer.byteLength(relative) <= 1000);
    if (entry.isDirectory()) {
      checkTree(filename, relative + '/');
      continue;
    }
    assert(entry.isFile());
    gameBytes += statSync(filename).size;
    if (!/\.js$/.test(entry.name)) continue;
    const source = readFileSync(filename, 'utf8');
    assert(!/https?:|\beval\s*\(|new\s+Function\b/.test(source));
    for (const specifier of sourceImports(source)) {
      const target = resolveGamePath(specifier, relative);
      assert(target, `${relative}: unresolved ${specifier}`);
      assert(statSync(join(gameDirectory, target!)).isFile());
    }
  }
}
checkTree(gameDirectory);
const html = readFileSync(join(gameDirectory, 'index.html'), 'utf8');
for (const match of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if (match[1].startsWith('data:')) continue;
  const target = resolveGamePath(match[1], 'index.html');
  assert(target && statSync(join(gameDirectory, target)).isFile());
}
assert.equal(JSON.parse(readFileSync('.makefun/owner.json', 'utf8')).wallet, '9WcGoXawxZGYMXsM11csrNwkRbMfxCDux32AmPegg3hy');
console.log(`PASS package: ${gameBytes} game bytes; ${dossier.length} dossier bytes; exact rebuild; four image hashes/dimensions; local references; owner claim.`);
