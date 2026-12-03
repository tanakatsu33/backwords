import assert from 'node:assert/strict';
import { newRound, advanceRound, catchWord, FLOOR, WORD_HEIGHT, rankTitle } from '../game/src/falling.js';
import { createWord, spawnWord, PALINDROMES, WORDS, reverse } from '../game/src/words.js';
import { typeLetter } from '../game/src/input.js';
import { stageShot } from '../game/src/shots.js';

function singleWord(text = 'MOON', kind = 'normal') {
  const round = newRound(1);
  round.words = [createWord(text, 300, 250, kind, 1)];
  return round;
}

function checkTyping() {
  const round = singleWord();
  assert.equal(typeLetter(round, 'M'), true);
  assert.equal(round.target, 1);
  assert.equal(round.words[0].progress, 1);
  assert.match(round.feedback, /1 \/ 4/);
  round.combo = 4;
  assert.equal(typeLetter(round, 'Z'), false);
  assert.equal(round.combo, 0);
  assert.equal(round.words[0].progress, 1);
  for (const letter of 'OON') typeLetter(round, letter);
  assert.equal(round.caught, 1);
  assert.equal(round.words.length, 0);
  assert.equal(round.correct, 4);
  assert.equal(round.keys, 5);
  assert.equal(round.score, Math.round(4 * (10 + (FLOOR - 250) / 10)));
}

function checkScoringAndSelection() {
  for (const [kind, multiplier] of [['normal', 1], ['palindrome', 2], ['shard', 3]]) {
    const round = singleWord('LEVEL', kind);
    catchWord(round, round.words[0]);
    assert.equal(round.score, Math.round(5 * (10 + (FLOOR - 250) / 10)) * multiplier);
  }
  const selection = singleWord();
  selection.words.push(createWord('MOTH', 700, 400, 'normal', 2));
  typeLetter(selection, 'M');
  assert.equal(selection.target, 2, 'lowest first-letter match wins');
  const combo = singleWord();
  combo.combo = 4;
  combo.bestCombo = 4;
  for (const letter of 'MOON') typeLetter(combo, letter);
  assert.equal(combo.speed, 1);
  assert.equal(combo.bestCombo, 5);
  assert.match(combo.banner, /SPEED UP/);
}

function checkPauseAndEndings() {
  const paused = singleWord();
  paused.mode = 'paused';
  const before = JSON.stringify(paused);
  advanceRound(paused, 4);
  typeLetter(paused, 'M');
  assert.equal(JSON.stringify(paused), before);

  const landing = singleWord();
  landing.words[0].y = FLOOR - WORD_HEIGHT - 1;
  advanceRound(landing, 0.05);
  assert.equal(landing.lives, 2);
  assert.equal(landing.words.length, 0);

  const idle = newRound(1);
  for (let frame = 0; frame < 4000 && idle.mode === 'playing'; frame++) advanceRound(idle, 0.05);
  assert.equal(idle.mode, 'over');
  assert.equal(idle.lives, 0, 'idle player loses all three lives');

  const perfect = newRound(1);
  for (let frame = 0; frame < 1900 && perfect.mode === 'playing'; frame++) {
    advanceRound(perfect, 0.05);
    if (perfect.mode === 'playing') {
      for (const word of [...perfect.words]) {
        for (const letter of word.text) typeLetter(perfect, letter);
      }
    }
  }
  assert.equal(perfect.mode, 'over');
  assert.equal(perfect.time, 0);
  assert.equal(perfect.lives, 3);
  assert(perfect.caught > 30);
  assert.equal(rankTitle({ score: 10000 }), 'MIRROR MASTER');
}

function checkDeterminism() {
  const first = newRound(99);
  const second = newRound(99);
  for (let index = 0; index < 12; index++) {
    spawnWord(first);
    spawnWord(second);
  }
  assert.deepEqual(first.words, second.words);
  assert(PALINDROMES.every(word => reverse(word) === word));
  assert(WORDS.every(word => !word.includes('P')));
  for (const scene of ['start', 'play', 'bonus', 'end']) {
    assert.deepEqual(stageShot(scene, 1).words, stageShot(scene, 1).words);
  }
}

checkTyping();
checkScoringAndSelection();
checkPauseAndEndings();
checkDeterminism();
console.log('PASS gameplay: typing, accuracy, selection, bonuses, speed, pause, collision, 3-life end, 90-second end, seeds.');
