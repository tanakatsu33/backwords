import { C, box, text } from './render.js';

export function drawHud(ctx, state) {
  text(ctx, 'BACKWORDS', 32, 35, 25, C.white, 'left', 900);
  text(ctx, 'READ BACKWARDS · TYPE FORWARDS', 32, 65, 12, C.muted, 'left', 700);
  const counters = [
    ['SCORE', state.score.toLocaleString('en-US'), 410],
    ['LIVES', '♥ '.repeat(Math.max(0, state.lives)).trim(), 665],
    ['COMBO', `${state.combo} / BEST ${state.bestCombo}`, 855],
    ['TIME', `${Math.ceil(state.time)}s`, 1150],
  ];
  for (const [label, value, x] of counters) {
    text(ctx, label, x, 27, 12, C.muted, 'center', 700);
    text(ctx, value, x, 60, 26, label === 'LIVES' ? C.red : C.white, 'center', 700, true);
  }
  box(ctx, 28, 94, 1224, 49, '#142b3c', '#305464', 8);
  const banner = state.bannerTime > 0 ? state.banner
    : `SPEED ${state.speed}  /  ${state.caught} WORDS CAUGHT  /  KEEP THEM ABOVE THE LINE`;
  text(ctx, banner, 640, 119, 17, state.banner.includes('PALINDROME') ? C.gold : C.mint, 'center', 700);
  const hint = state.feedback || 'Type a first letter to lock a word. Closest to the floor wins ties.';
  text(ctx, hint, 32, 680, 16, C.white);
  text(ctx, 'P PAUSE  /  ESC RELEASE', 1248, 680, 13, C.muted, 'right', 700);
}

export function drawPause(ctx) {
  ctx.fillStyle = '#080f20db';
  ctx.fillRect(0, 0, 1280, 720);
  box(ctx, 340, 224, 600, 270, '#14283c', '#7cf5d0', 20);
  text(ctx, 'TAKE A BREATH.', 640, 290, 42, C.white, 'center', 800);
  text(ctx, 'Your words and timer are frozen.', 640, 349, 22, C.muted, 'center');
  text(ctx, 'P  /  RESUME', 640, 421, 23, C.mint, 'center', 800);
}
