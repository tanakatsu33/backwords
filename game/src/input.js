import { catchWord } from './falling.js';
import { blip } from './audio.js';
export function typeLetter(state, letter) {
  if (state.mode !== 'playing' || !/^[A-Z]$/.test(letter)) return false;
  state.keys++;
  let word = state.words.find(w => w.id === state.target);
  if (!word) {
    word = state.words.filter(w => w.text[0] === letter).sort((a,b) => b.y - a.y)[0];
    if (word) state.target = word.id;
  }
  if (word && word.text[word.progress] === letter) {
    word.progress++;
    state.correct++;
    state.feedback = `${word.text.slice(0, word.progress)}${'·'.repeat(word.text.length - word.progress)} · ${word.progress} / ${word.text.length} LETTERS · KEEP GOING`;
    blip('key');
    if (word.progress === word.text.length) { catchWord(state, word); blip('catch'); }
    return true;
  }
  state.combo = 0;
  if (word) word.shake = 0.3;
  state.feedback = word ? 'WRONG KEY · COMBO RESET · KEEP TYPING' : 'NO MATCH · COMBO RESET';
  blip('wrong');
  return false;
}
export function connectKeyboard(getState, start, togglePause) {
  window.addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.isComposing) return;
    const state = getState();
    const key = event.key.toUpperCase();
    if (['ENTER',' ','P','ESCAPE'].includes(key) || /^[A-Z]$/.test(key)) event.preventDefault();
    if (key === 'ENTER' && (state.mode === 'title' || state.mode === 'over')) { start(); return; }
    if (key === 'P' && ['playing','paused'].includes(state.mode)) { togglePause(); return; }
    if (state.mode !== 'playing') return;
    if (key === 'ESCAPE') {
      const word = state.words.find(w => w.id === state.target);
      if (word) word.progress = 0;
      state.target = null;
      state.feedback = 'TARGET RELEASED · TYPE A NEW FIRST LETTER';
      return;
    }
    if (/^[A-Z]$/.test(key)) typeLetter(state, key);
  });
}
