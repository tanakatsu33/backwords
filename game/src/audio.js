// Tiny original oscillator tones, enabled only after a player gesture.
let context;
export function enableAudio() {
  try { context ??= new (window.AudioContext || window.webkitAudioContext)(); context.resume().catch(() => {}); } catch { /* Sound is optional. */ }
}
export function blip(kind) {
  if (!context || context.state !== 'running') return;
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.value = kind === 'wrong' ? 130 : kind === 'catch' ? 740 : 420;
  gain.gain.setValueAtTime(0.035, context.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.09);
  oscillator.connect(gain).connect(context.destination);
  oscillator.start(); oscillator.stop(context.currentTime + 0.1);
}
