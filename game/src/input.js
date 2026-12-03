import { catchWord } from './falling.js';
import { blip } from './audio.js';

export function typeLetter(state, letter) {
  if (state.mode !== 'playing' || !/^[A-Z]$/.test(letter)) return false;
  state.keys++;
  let target = state.words.find(word => word.id === state.target);
  if (!target) {
    target = state.words
      .filter(word => word.text[0] === letter)
      .sort((left, right) => right.y - left.y)[0];
    if (target) state.target = target.id;
  }

  if (target && target.text[target.progress] === letter) {
    target.progress++;
    state.correct++;
    const typed = target.text.slice(0, target.progress);
    const remaining = '·'.repeat(target.text.length - target.progress);
    state.feedback = `${typed}${remaining} · ${target.progress} / ${target.text.length} LETTERS · KEEP GOING`;
    blip('key');
    if (target.progress === target.text.length) {
      catchWord(state, target);
      blip('catch');
    }
    return true;
  }

  state.combo = 0;
  if (target) target.shake = 0.3;
  state.feedback = target ? 'WRONG KEY · COMBO RESET · KEEP TYPING' : 'NO MATCH · COMBO RESET';
  blip('wrong');
  return false;
}

export function connectKeyboard(getState, start, togglePause) {
  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.isComposing) return;
    const state = getState();
    const key = event.key.toUpperCase();
    const letter = /^[A-Z]$/.test(key);
    if (letter || ['ENTER', ' ', 'P', 'ESCAPE'].includes(key)) event.preventDefault();

    if (key === 'ENTER' && (state.mode === 'title' || state.mode === 'over')) {
      start();
      return;
    }
    if (key === 'P' && ['playing', 'paused'].includes(state.mode)) {
      togglePause();
      return;
    }
    if (state.mode !== 'playing') return;
    if (key === 'ESCAPE') {
      const target = state.words.find(word => word.id === state.target);
      if (target) target.progress = 0;
      state.target = null;
      state.feedback = 'TARGET RELEASED · TYPE A NEW FIRST LETTER';
      return;
    }
    if (letter) typeLetter(state, key);
  });
}
