// Vocabulary and deterministic, evenly spaced spawning. P is reserved for pause.
export const WORDS = ['MOON','STAR','ORBIT','COMET','NIGHT','LIGHT','GLOW','DREAM','CLOUD','STORM','RIVER','OCEAN','TIDE','WAVE','CORAL','SHELL','STONE','FLAME','EMBER','FROST','SNOW','RAIN','MIST','FERN','MOSS','BLOOM','LEAF','BIRCH','CEDAR','WILLOW','FINCH','RAVEN','ROBIN','OTTER','WHALE','MOTH','WING','ECHO','CHIME','SONG','DUSK','DAWN','LUNAR','SOLAR','NOVA','GLASS','MIRROR','SILVER','VELVET','RIBBON','THREAD','HONEY','CLOVER','GARDEN','SECRET','WONDER','MAGIC'];
export const PALINDROMES = ['LEVEL','RADAR','CIVIC','ROTOR','KAYAK','TENET','REFER','MADAM'];
export const reverse = word => [...word].reverse().join('');
export function seededRandom(seed = 1) {
  let value = seed >>> 0;
  return () => { value = (Math.imul(value, 1664525) + 1013904223) >>> 0; return value / 4294967296; };
}
export function createWord(text, x, y, kind = 'normal', id = 0) {
  return { id, text, backwards: reverse(text), x, y, kind, progress: 0, shake: 0, vx: kind === 'shard' ? 115 : 0 };
}
export function spawnWord(state) {
  const id = ++state.spawned;
  const kind = id % 9 === 0 ? 'shard' : id % 5 === 0 ? 'palindrome' : 'normal';
  const list = kind === 'palindrome' ? PALINDROMES : WORDS;
  const available = list.filter(word => !state.words.some(w => w.text === word));
  const text = available[Math.floor(state.random() * available.length)] || 'MOON';
  // Four lanes keep neighboring cards from colliding at spawn.
  const lane = (id - 1) % 4;
  state.words.push(createWord(text, kind === 'shard' ? 120 : 165 + lane * 303, 155, kind, id));
}
