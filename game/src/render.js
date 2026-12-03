import { FLOOR, WORD_HEIGHT } from './falling.js';

export const C = {
  ink: '#080f20', panel: '#111e34', line: '#2b3e58', white: '#edf5fc',
  muted: '#9aafc9', mint: '#7cf5d0', gold: '#ffcf70', red: '#ff8e9b',
};

export function text(ctx, value, x, y, size = 20, color = C.white, align = 'left', weight = 500, mono = false) {
  ctx.font = `${weight} ${size}px ${mono ? 'monospace' : 'Arial, sans-serif'}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

export function box(ctx, x, y, width, height, fill = C.panel, stroke = C.line, radius = 16) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fillStyle = fill;
  ctx.fill();
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1;
    ctx.stroke();
  }
}

export function background(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 1280, 720);
  sky.addColorStop(0, '#132940');
  sky.addColorStop(0.55, C.ink);
  sky.addColorStop(1, '#17203b');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 720);
  ctx.strokeStyle = '#ffffff06';
  ctx.lineWidth = 1;
  for (let x = 32; x < 1280; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 720);
    ctx.stroke();
  }
  for (let star = 0; star < 56; star++) {
    ctx.fillStyle = star % 3 === 0 ? '#7cf5d044' : '#edf5fc22';
    ctx.fillRect((star * 193 + 41) % 1280, (star * 97 + 23) % 720, 2, 2);
  }
}

export function drawWord(ctx, word, selected = false) {
  const accent = word.kind === 'normal' ? C.mint : C.gold;
  const width = Math.max(164, word.text.length * 25 + 38);
  const jitter = word.shake > 0 ? Math.sin(word.shake * 90) * 7 : 0;
  const leftEdge = word.x - width / 2 + jitter;
  if (selected) {
    ctx.shadowColor = accent;
    ctx.shadowBlur = 19;
  }
  box(ctx, leftEdge, word.y, width, WORD_HEIGHT,
    selected ? '#183b46' : '#11243a', selected ? accent : C.line, 12);
  ctx.shadowBlur = 0;
  text(ctx, word.backwards, word.x, word.y + 28, 30, accent, 'center', 700, true);

  const firstLetterX = word.x - (word.text.length - 1) * 19 / 2;
  for (let index = 0; index < word.text.length; index++) {
    const complete = index < word.progress;
    const x = firstLetterX + index * 19;
    if (complete) box(ctx, x - 8, word.y + 49, 16, 25, C.mint, null, 3);
    text(ctx, complete ? word.text[index] : '·', x, word.y + 62, 21,
      complete ? C.ink : C.muted, 'center', 700, true);
  }
  if (word.kind !== 'normal') {
    const label = word.kind === 'palindrome' ? 'PALINDROME ×2' : 'MIRROR SHARD ×3';
    text(ctx, label, word.x, word.y - 13, 13, accent, 'center', 700);
  }
  if (selected) text(ctx, 'TYPING', word.x, word.y + 100, 12, C.mint, 'center', 700);
}

export function field(ctx, state) {
  for (let lane = 1; lane < 4; lane++) {
    ctx.strokeStyle = '#9aafc912';
    ctx.setLineDash([3, 10]);
    ctx.beginPath();
    ctx.moveTo(20 + lane * 310, 174);
    ctx.lineTo(20 + lane * 310, FLOOR);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  for (const word of state.words) drawWord(ctx, word, word.id === state.target);
  for (const effect of state.effects) {
    ctx.globalAlpha = Math.min(1, effect.life * 2);
    const color = effect.danger ? C.red : effect.gold ? C.gold : C.mint;
    text(ctx, effect.text, effect.x, effect.y, 21, color, 'center', 700);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#ff8e9b0c';
  ctx.fillRect(28, FLOOR, 1224, 44);
  ctx.fillStyle = C.red;
  ctx.fillRect(28, FLOOR, 1224, 2);
  text(ctx, 'THE FLOOR  /  LET ONE LAND, LOSE A LIFE', 640, FLOOR + 26, 13, C.red, 'center', 700);
}

export function button(ctx, label, x, y, width = 360) {
  box(ctx, x, y, width, 58, C.mint, null, 10);
  text(ctx, label, x + width / 2, y + 29, 18, C.ink, 'center', 800);
}

export function titleScreen(ctx) {
  text(ctx, 'A LITTLE REVERSE THINKING', 64, 62, 15, C.mint, 'left', 700);
  text(ctx, 'BACKWORDS', 60, 132, 82, C.white, 'left', 900);
  text(ctx, 'Catch the Word Before It Lands', 65, 195, 25, C.muted);
  text(ctx, 'The words fall backwards.', 65, 258, 28, C.white, 'left', 700);
  text(ctx, 'Your fingers know the way forward.', 65, 296, 25, C.mint);
  box(ctx, 64, 342, 520, 155, '#102a3a', '#395867');
  text(ctx, 'YOU SEE', 96, 372, 13, C.muted, 'left', 700);
  text(ctx, 'NOOM', 96, 420, 46, C.mint, 'left', 700, true);
  text(ctx, '→', 289, 420, 38, C.muted, 'center');
  text(ctx, 'YOU TYPE', 356, 372, 13, C.muted, 'left', 700);
  text(ctx, 'MOON', 356, 420, 46, C.white, 'left', 700, true);
  text(ctx, 'Read right to left. Type left to right.', 96, 470, 17, C.muted);
  button(ctx, 'ENTER  /  START CATCHING', 64, 532, 520);
  text(ctx, '90 SECONDS     /     3 LIVES     /     NO MOUSE NEEDED', 65, 617, 14, C.muted, 'left', 700);
  text(ctx, 'First letter locks a word. Esc releases it.', 65, 649, 16, C.muted);
  box(ctx, 632, 62, 584, 566, '#101e32', '#31465f', 22);
  text(ctx, 'HOW TO PLAY', 670, 106, 24, C.white, 'left', 800);
  const instructions = [
    ['01', 'REVERSE THE FALL', 'Type each backwards word FORWARDS.'],
    ['02', 'FOLLOW YOUR LETTERS', 'Correct keys light up. Wrong keys reset combo.'],
    ['03', 'CATCH IT HIGH', 'Longer words + more height = more points.'],
    ['04', 'FIND THE EXCEPTIONS', 'Gold palindromes ×2. Fast mirror shards ×3.'],
    ['05', 'KEEP YOUR RHYTHM', 'Every 5 catches in a combo raises the speed.'],
  ];
  instructions.forEach(([number, heading, detail], index) => {
    const y = 165 + index * 72;
    text(ctx, number, 670, y, 17, C.mint, 'left', 700, true);
    text(ctx, heading, 710, y, 17, C.white, 'left', 700);
    text(ctx, detail, 710, y + 27, 16, C.muted);
  });
  text(ctx, 'Just type — your keyboard is the controller.', 670, 552, 17, C.mint, 'left', 700);
  text(ctx, 'P pauses. No mouse needed during play.', 670, 582, 16, C.muted);
  text(ctx, 'WRONG KEY = COMBO RESET    •    3 LANDED WORDS = GAME OVER', 640, 673, 14, C.muted, 'center', 700);
}

export function endScreen(ctx, state, rank) {
  text(ctx, 'BACKWORDS  /  ROUND COMPLETE', 640, 72, 17, C.mint, 'center', 700);
  const ending = state.lives <= 0 ? 'THE FLOOR CAUGHT UP.' : 'TIME’S UP. NICELY CAUGHT.';
  text(ctx, ending, 640, 131, 27, C.white, 'center', 800);
  text(ctx, rank, 640, 209, 53, C.gold, 'center', 900);
  text(ctx, state.score.toLocaleString('en-US'), 640, 295, 83, C.white, 'center', 800, true);
  text(ctx, 'TOTAL POINTS', 640, 357, 15, C.muted, 'center', 700);
  const results = [
    ['WORDS CAUGHT', state.caught],
    ['BEST COMBO', state.bestCombo],
    ['ACCURACY', `${state.keys ? Math.round(100 * state.correct / state.keys) : 0}%`],
  ];
  results.forEach(([label, value], index) => {
    const x = 360 + index * 280;
    box(ctx, x - 120, 403, 240, 116);
    text(ctx, value, x, 445, 38, C.mint, 'center', 700, true);
    text(ctx, label, x, 491, 14, C.muted, 'center', 700);
  });
  text(ctx, 'Catch higher. Think backwards. Come back sharper.', 640, 558, 20, C.muted, 'center');
  button(ctx, 'ENTER  /  PLAY AGAIN', 420, 601, 440);
  text(ctx, '90 seconds • 3 lives • a fresh constellation of words', 640, 689, 14, C.muted, 'center');
}
