// Independent local checks of the produced hand-in, including exact dossier bytes.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { createHash } from 'node:crypto';
import { buildDossier, sourceImports, resolveGamePath } from '../vendor/makefun-game.ts';
const output=process.env.MAKEFUN_OUTPUT_DIR ?? '/tmp/backwords-output';
const caps={text_max_bytes:163840,screenshots:{max:4,max_bytes:262144},game_max_files:993,game_max_bytes:50331648,game_path_max_bytes:1000};
const dossier=readFileSync(join(output,'dossier.json'));
assert.deepEqual(dossier,Buffer.from(buildDossier(output,caps)));
assert(dossier.length<=1572864);
const parsed=JSON.parse(dossier.toString());
assert.equal(parsed.images.length,4);
assert(parsed.text.includes('game/src/input.js'));
assert(parsed.text.includes('game/src/falling.js'));
for(const image of parsed.images) {
  const bytes=readFileSync(join(output,'screenshots',image.name));
  assert.deepEqual(bytes,Buffer.from(image.base64,'base64'));
  assert.equal(image.sha256,createHash('sha256').update(bytes).digest('hex'));
  assert(bytes.length<=262144);
  // Walk JPEG segments to the encoded frame dimensions.
  assert.equal(bytes.readUInt16BE(0),0xffd8);
  assert.equal(bytes.readUInt16BE(bytes.length-2),0xffd9);
  let offset=2,dimensions;
  while(offset<bytes.length) {
    assert.equal(bytes[offset],255);
    const marker=bytes[offset+1],length=bytes.readUInt16BE(offset+2);
    if([0xc0,0xc1,0xc2].includes(marker)) { dimensions=[bytes.readUInt16BE(offset+7),bytes.readUInt16BE(offset+5)]; break; }
    offset+=length+2;
  }
  assert.deepEqual(dimensions,[1280,720]);
  console.log(`${image.name}: ${bytes.length} bytes, ${dimensions.join(' × ')}`);
}
const game=join(output,'game');
let total=0;
function walk(folder,relative='') {
  for(const entry of readdirSync(folder,{withFileTypes:true})) {
    assert(!entry.isSymbolicLink());
    const path=join(folder,entry.name),rel=relative+entry.name;
    assert(Buffer.byteLength(rel)<=1000);
    if(entry.isDirectory()) walk(path,rel+'/');
    else {
      assert(entry.isFile()); total+=statSync(path).size;
      if(/\.js$/.test(entry.name)) {
        const source=readFileSync(path,'utf8');
        assert(!/https?:|\beval\s*\(|new\s+Function\b/.test(source));
        for(const specifier of sourceImports(source)) {
          const target=resolveGamePath(specifier,rel);
          assert(target,`${rel}: unresolved ${specifier}`);
          assert(statSync(join(game,target!)).isFile());
        }
      }
    }
  }
}
walk(game);
const index=readFileSync(join(game,'index.html'),'utf8');
for(const match of index.matchAll(/(?:src|href)="([^"]+)"/g)) {
  if(match[1].startsWith('data:')) continue;
  const target=resolveGamePath(match[1],'index.html');
  assert(target && statSync(join(game,target)).isFile());
}
assert.equal(JSON.parse(readFileSync('.makefun/owner.json','utf8')).wallet,'9WcGoXawxZGYMXsM11csrNwkRbMfxCDux32AmPegg3hy');
console.log(`PASS package: ${total} game bytes; ${dossier.length} dossier bytes; exact rebuild; four image hashes/dimensions; local references; owner claim.`);
