// P belongs to the pause control, so it never appears in the vocabulary.
export const WORDS = ['MOON','STAR','ORBIT','COMET','NIGHT','LIGHT','GLOW','DREAM','CLOUD','STORM','RIVER','OCEAN','TIDE','WAVE','CORAL','SHELL','STONE','FLAME','EMBER','FROST','SNOW','RAIN','MIST','FERN','MOSS','BLOOM','LEAF','BIRCH','CEDAR','WILLOW','FINCH','RAVEN','ROBIN','OTTER','WHALE','MOTH','WING','ECHO','CHIME','SONG','DUSK','DAWN','LUNAR','SOLAR','NOVA','GLASS','MIRROR','SILVER','VELVET','RIBBON','THREAD','HONEY','CLOVER','GARDEN','SECRET','WONDER','MAGIC'];
export const PALINDROMES = ['LEVEL','RADAR','CIVIC','ROTOR','KAYAK','TENET','REFER','MADAM'];
export const reverse = word => [...word].reverse().join('');

export function seededRandom(seed = 1) {
  let cursor = seed >>> 0;
  return () => {
    cursor = (Math.imul(cursor, 1664525) + 1013904223) >>> 0;
    return cursor / 4294967296;
  };
}

export function createWord(text, x, y, kind = 'normal', id = 0) {
  return {
    id, text, backwards: reverse(text), x, y, kind,
    progress: 0, shake: 0, vx: kind === 'shard' ? 115 : 0,
  };
}

export function spawnWord(state) {
  const id = ++state.spawned;
  // Shards take precedence when both bonus cadences coincide.
  const kind = id % 9 === 0 ? 'shard' : id % 5 === 0 ? 'palindrome' : 'normal';
  const vocabulary = kind === 'palindrome' ? PALINDROMES : WORDS;
  const candidates = vocabulary.filter(text => !state.words.some(word => word.text === text));
  const chosen = candidates[Math.floor(state.random() * candidates.length)] || 'MOON';
  const lane = (id - 1) % 4;
  const x = kind === 'shard' ? 120 : 165 + lane * 303;
  state.words.push(createWord(chosen, x, 155, kind, id));
}
