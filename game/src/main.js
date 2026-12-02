// Boot and finite-state loop: title → playing ↔ paused → over.
import { newRound, advanceRound, rankTitle } from './falling.js';
import { connectKeyboard } from './input.js';
import { enableAudio } from './audio.js';
import { background, field, titleScreen, endScreen } from './render.js';
import { drawHud, drawPause } from './hud.js';
import { stageShot } from './shots.js';
const canvas=document.querySelector('#game');
const ctx=canvas.getContext('2d');
const params=new URLSearchParams(location.search);
const scene=params.get('shot');
const isShot=['start','play','bonus','end'].includes(scene);
let frozen=isShot;
let state=isShot?stageShot(scene,Number(params.get('seed'))||1):{...newRound(),mode:'title'};
function start() { enableAudio(); frozen=false; state=newRound(); canvas.focus(); }
function pause() { if(state.mode==='playing') state.mode='paused'; else if(state.mode==='paused') state.mode='playing'; }
connectKeyboard(()=>state,start,pause);
document.querySelector('#start').addEventListener('click',start);
canvas.addEventListener('click',event=>{
  const rect=canvas.getBoundingClientRect();
  const x=(event.clientX-rect.left)*1280/rect.width;
  const y=(event.clientY-rect.top)*720/rect.height;
  if(state.mode==='title' && x>=64 && x<=584 && y>=532 && y<=590) start();
  else if(state.mode==='over' && x>=420 && x<=860 && y>=601 && y<=659) start();
});
window.addEventListener('blur',()=>{ if(state.mode==='playing' && !frozen) state.mode='paused'; });
document.addEventListener('visibilitychange',()=>{ if(document.hidden && state.mode==='playing' && !frozen) state.mode='paused'; });
let previous=performance.now();
function frame(now) {
  const dt=Math.min(0.05,Math.max(0,(now-previous)/1000)); previous=now;
  if(state.mode==='playing' && !frozen) advanceRound(state,dt);
  background(ctx);
  if(state.mode==='title') titleScreen(ctx);
  else if(state.mode==='over') endScreen(ctx,state,rankTitle(state));
  else { field(ctx,state); drawHud(ctx,state); if(state.mode==='paused') drawPause(ctx); }
  canvas.dataset.mode=state.mode;
  canvas.dataset.ready='true';
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
