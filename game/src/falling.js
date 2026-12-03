import { seededRandom, spawnWord } from './words.js';

export const FLOOR = 614;
export const WORD_HEIGHT = 83;
const ROUND_SECONDS = 90;

export function newRound(seed = Date.now()) {
  return {
    mode: 'playing', score: 0, lives: 3, combo: 0, bestCombo: 0, caught: 0,
    keys: 0, correct: 0, time: ROUND_SECONDS, elapsed: 0, words: [], target: null,
    spawned: 0, spawnIn: 0.3, random: seededRandom(seed), speed: 0,
    banner: 'READ BACKWARDS. TYPE FORWARDS.', bannerTime: 3, feedback: '', effects: [],
  };
}

export function catchWord(state, word) {
  const bonus = word.kind === 'palindrome' ? 2 : word.kind === 'shard' ? 3 : 1;
  const height = Math.max(0, FLOOR - word.y);
  const points = Math.round(word.text.length * (10 + height / 10)) * bonus;
  state.score += points;
  state.caught++;
  state.combo++;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  state.effects.push({
    x: word.x, y: word.y, text: `+${points}  ${word.text}`, life: 1.4, gold: bonus > 1,
  });
  state.words = state.words.filter(candidate => candidate !== word);
  state.target = null;
  state.feedback = `${word.text} CAUGHT${bonus > 1 ? ` ×${bonus}` : ''} · +${points}`;

  if (state.combo % 5 === 0) {
    state.speed++;
    state.banner = `${state.combo} CATCH COMBO / SPEED UP ${state.speed}`;
    state.bannerTime = 2.7;
  } else if (bonus > 1) {
    state.banner = word.kind === 'palindrome'
      ? 'PALINDROME ×2 / SAME BOTH WAYS' : 'MIRROR SHARD ×3 / CAUGHT';
    state.bannerTime = 2.2;
  }
}

function landWord(state, word) {
  state.words = state.words.filter(candidate => candidate !== word);
  if (state.target === word.id) state.target = null;
  state.lives--;
  state.combo = 0;
  state.feedback = `${word.text} LANDED · −1 LIFE`;
  state.effects.push({
    x: word.x, y: FLOOR - 20, text: `${word.text} · MISSED`, life: 1.4, danger: true,
  });
  if (state.lives <= 0) state.mode = 'over';
}

export function advanceRound(state, dt) {
  if (state.mode !== 'playing') return;
  state.elapsed += dt;
  state.time = Math.max(0, ROUND_SECONDS - state.elapsed);
  state.bannerTime = Math.max(0, state.bannerTime - dt);
  state.spawnIn -= dt;
  if (state.spawnIn <= 0 && state.words.length < 7) {
    spawnWord(state);
    state.spawnIn = Math.max(1.2, 2.8 - state.elapsed / 100);
  }

  // Iterate a snapshot: landing removes entries from the live collection.
  for (const word of [...state.words]) {
    const velocity = 29 + state.speed * 4 + state.elapsed * 0.13;
    word.y += dt * velocity * (word.kind === 'shard' ? 1.45 : 1);
    word.x += dt * word.vx;
    if (word.x > 1140) {
      word.x = 1140;
      word.vx = -Math.abs(word.vx);
    }
    if (word.x < 120) {
      word.x = 120;
      word.vx = Math.abs(word.vx);
    }
    word.shake = Math.max(0, word.shake - dt);
    if (word.y + WORD_HEIGHT >= FLOOR) {
      landWord(state, word);
      if (state.mode === 'over') break;
    }
  }
  for (const effect of state.effects) {
    effect.life -= dt;
    effect.y -= dt * 28;
  }
  state.effects = state.effects.filter(effect => effect.life > 0);
  if (state.time <= 0) state.mode = 'over';
}

export function rankTitle(state) {
  if (state.score >= 10000) return 'MIRROR MASTER';
  if (state.score >= 5000) return 'REFLECTION RANGER';
  if (state.score >= 2000) return 'WORD WEAVER';
  return 'SHARD SEEKER';
}
