// Fixed scenes share the ordinary round state and drawing path.
import { newRound } from './falling.js';
import { createWord } from './words.js';

export function stageShot(name, seed = 1) {
  const scene = newRound(seed);
  if (name === 'start') {
    scene.mode = 'title';
    return scene;
  }
  Object.assign(scene, {
    score: 3840, lives: 3, combo: 8, bestCombo: 8, caught: 16, keys: 85,
    correct: 81, time: 56, elapsed: 34, speed: 1, bannerTime: 10,
  });
  if (name === 'end') {
    Object.assign(scene, {
      mode: 'over', score: 12680, caught: 38, combo: 4, bestCombo: 15,
      keys: 198, correct: 190, time: 0, elapsed: 90,
    });
    return scene;
  }

  scene.words = [
    createWord('COMET', 210, 185, 'normal', 1),
    createWord('MOON', 520, 324, 'normal', 2),
    createWord('RIVER', 1035, 463, 'normal', 3),
    createWord('GLOW', 820, 228, 'normal', 4),
  ];
  scene.words[1].progress = 2;
  scene.target = 2;
  scene.banner = 'REVERSE THE WORD. CATCH THE MEANING.';
  scene.feedback = 'MOON · 2 / 4 LETTERS · KEEP GOING';
  if (name === 'bonus') {
    Object.assign(scene, {
      score: 5240, combo: 10, bestCombo: 10, speed: 2,
      banner: 'PALINDROME ×2 / SAME BOTH WAYS · 10 COMBO / SPEED UP 2',
    });
    scene.words = [
      createWord('LEVEL', 535, 299, 'palindrome', 5),
      createWord('NOVA', 970, 206, 'shard', 6),
      createWord('FROST', 230, 440, 'normal', 7),
    ];
    scene.target = 5;
    scene.words[0].progress = 3;
    scene.feedback = 'LEVEL · GOLD WORDS SCORE DOUBLE · SHARDS SCORE TRIPLE';
  }
  return scene;
}
