import assert from 'node:assert/strict';
import { newRound, advanceRound, catchWord, FLOOR, WORD_HEIGHT, rankTitle } from '../game/src/falling.js';
import { createWord, spawnWord, PALINDROMES, WORDS, reverse } from '../game/src/words.js';
import { typeLetter } from '../game/src/input.js';
import { stageShot } from '../game/src/shots.js';
const wordRound=(text='MOON',kind='normal')=>{
  const s=newRound(1); s.words=[createWord(text,300,250,kind,1)]; return s;
};
let s=wordRound();
assert.equal(typeLetter(s,'M'),true);
assert.equal(s.target,1); assert.equal(s.words[0].progress,1);
assert.match(s.feedback,/1 \/ 4/);
s.combo=4; assert.equal(typeLetter(s,'Z'),false);
assert.equal(s.combo,0); assert.equal(s.words[0].progress,1);
for(const key of 'OON') typeLetter(s,key);
assert.equal(s.caught,1); assert.equal(s.words.length,0); assert.equal(s.correct,4); assert.equal(s.keys,5);
assert.equal(s.score,Math.round(4*(10+(FLOOR-250)/10)));
for(const [kind,multiplier] of [['normal',1],['palindrome',2],['shard',3]]) {
  const b=wordRound('LEVEL',kind); catchWord(b,b.words[0]);
  assert.equal(b.score,Math.round(5*(10+(FLOOR-250)/10))*multiplier);
}
s=wordRound(); s.words.push(createWord('MOTH',700,400,'normal',2));
typeLetter(s,'M'); assert.equal(s.target,2,'lowest first-letter match wins');
s=wordRound(); s.combo=4; s.bestCombo=4; for(const key of 'MOON') typeLetter(s,key);
assert.equal(s.speed,1); assert.equal(s.bestCombo,5); assert.match(s.banner,/SPEED UP/);
s=wordRound(); s.mode='paused'; const snapshot=JSON.stringify(s);
advanceRound(s,4); typeLetter(s,'M'); assert.equal(JSON.stringify(s),snapshot);
s=wordRound(); s.words[0].y=FLOOR-WORD_HEIGHT-1; advanceRound(s,0.05);
assert.equal(s.lives,2); assert.equal(s.words.length,0);
s=newRound(1); for(let i=0;i<4000 && s.mode==='playing';i++) advanceRound(s,0.05);
assert.equal(s.mode,'over'); assert.equal(s.lives,0,'idle player loses all three lives');
s=newRound(1); for(let i=0;i<1900 && s.mode==='playing';i++) {
  advanceRound(s,0.05);
  if(s.mode==='playing') for(const w of [...s.words]) for(const letter of w.text) typeLetter(s,letter);
}
assert.equal(s.mode,'over'); assert.equal(s.time,0); assert.equal(s.lives,3); assert(s.caught>30);
assert.equal(rankTitle({score:10000}),'MIRROR MASTER');
const a=newRound(99),b=newRound(99);
for(let i=0;i<12;i++) { spawnWord(a); spawnWord(b); }
assert.deepEqual(a.words,b.words);
assert(PALINDROMES.every(w=>reverse(w)===w)); assert(WORDS.every(w=>!w.includes('P')));
for(const name of ['start','play','bonus','end']) assert.deepEqual(stageShot(name,1).words,stageShot(name,1).words);
console.log('PASS gameplay: typing, accuracy, selection, bonuses, speed, pause, collision, 3-life end, 90-second end, seeds.');
