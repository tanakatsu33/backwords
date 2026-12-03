// Audio is gesture-gated and optional; gameplay never waits for it.
let audioContext;

export function enableAudio() {
  try {
    audioContext ??= new (window.AudioContext || window.webkitAudioContext)();
    audioContext.resume().catch(() => {});
  } catch {
    // Browsers without a usable audio context still get the complete game.
  }
}

export function blip(kind) {
  if (!audioContext || audioContext.state !== 'running') return;
  const tone = audioContext.createOscillator();
  const envelope = audioContext.createGain();
  tone.type = 'sine';
  tone.frequency.value = kind === 'wrong' ? 130 : kind === 'catch' ? 740 : 420;
  envelope.gain.setValueAtTime(0.035, audioContext.currentTime);
  envelope.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.09);
  tone.connect(envelope).connect(audioContext.destination);
  tone.start();
  tone.stop(audioContext.currentTime + 0.1);
}
