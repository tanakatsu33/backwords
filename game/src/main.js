// State transitions and frame scheduling live here; rules and drawing stay separate.
import { newRound, advanceRound, rankTitle } from './falling.js';
import { connectKeyboard } from './input.js';
import { enableAudio } from './audio.js';
import { background, field, titleScreen, endScreen } from './render.js';
import { drawHud, drawPause } from './hud.js';
import { stageShot } from './shots.js';

const canvas = document.querySelector('#game');
const context = canvas.getContext('2d');
const query = new URLSearchParams(location.search);
const shot = query.get('shot');
let frozen = ['start', 'play', 'bonus', 'end'].includes(shot);
let state = frozen ? stageShot(shot, Number(query.get('seed')) || 1)
  : { ...newRound(), mode: 'title' };

function start() {
  enableAudio();
  frozen = false;
  state = newRound();
  canvas.focus();
}

function togglePause() {
  if (state.mode === 'playing') state.mode = 'paused';
  else if (state.mode === 'paused') state.mode = 'playing';
}

function pauseOnFocusLoss() {
  if (state.mode === 'playing' && !frozen) state.mode = 'paused';
}

connectKeyboard(() => state, start, togglePause);
document.querySelector('#start').addEventListener('click', start);
canvas.addEventListener('click', event => {
  const bounds = canvas.getBoundingClientRect();
  const x = (event.clientX - bounds.left) * 1280 / bounds.width;
  const y = (event.clientY - bounds.top) * 720 / bounds.height;
  if (state.mode === 'title' && x >= 64 && x <= 584 && y >= 532 && y <= 590) start();
  else if (state.mode === 'over' && x >= 420 && x <= 860 && y >= 601 && y <= 659) start();
});
window.addEventListener('blur', pauseOnFocusLoss);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) pauseOnFocusLoss();
});

function drawScene() {
  background(context);
  if (state.mode === 'title') titleScreen(context);
  else if (state.mode === 'over') endScreen(context, state, rankTitle(state));
  else {
    field(context, state);
    drawHud(context, state);
    if (state.mode === 'paused') drawPause(context);
  }
  canvas.dataset.mode = state.mode;
  canvas.dataset.ready = 'true';
}

let previousTime = performance.now();
function frame(now) {
  const delta = Math.min(0.05, Math.max(0, (now - previousTime) / 1000));
  previousTime = now;
  if (state.mode === 'playing' && !frozen) advanceRound(state, delta);
  drawScene();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
