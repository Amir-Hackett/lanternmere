// Every species of the Lanternmere waters: how big it grows, what it is worth, how it fights and
// how it looks. The look block drives render-fish.js, so each species keeps its own silhouette,
// markings and colours; the fight block drives reel-fight.js, so each one fights in its own way.
//
// fight: pull   kilograms of pull per kilogram of fish on a full run
//        speed  metres a second it takes line on a run
//        stamina seconds of hard running before it is spent
//        rest   [min, max] seconds it rests between runs; run: [min, max] seconds a run lasts
//        turn   chance a run ends in a turn toward the angler (slack line, hook can be thrown)

export const SPECIES = {
  perch: {
    name: 'Perch', weight: [0.15, 1.3], pricePerKg: 22, base: 4,
    fight: { pull: 1.5, speed: 1.6, stamina: 5, rest: [0.9, 1.6], run: [0.7, 1.3], turn: 0.25 },
    look: { length: 1.0, height: 0.36, tail: 'fork', dorsal: 'spiny', back: '#3d5a2a', side: '#a8b04a', belly: '#e8e0b0', fin: '#e0502a', pattern: 'bars', mark: '#26331a' },
  },
  rudd: {
    name: 'Rudd', weight: [0.1, 0.9], pricePerKg: 18, base: 3,
    fight: { pull: 1.2, speed: 1.4, stamina: 4, rest: [1, 1.8], run: [0.6, 1.1], turn: 0.2 },
    look: { length: 0.95, height: 0.38, tail: 'fork', dorsal: 'small', back: '#5a6a3a', side: '#d8b860', belly: '#f4ecd0', fin: '#e8382a', pattern: 'scales', mark: '#b09040' },
  },
  carp: {
    name: 'Mirror Carp', weight: [1.5, 9], pricePerKg: 9, base: 8,
    fight: { pull: 1.1, speed: 1.3, stamina: 14, rest: [1.2, 2.4], run: [1.6, 3.2], turn: 0.1 },
    look: { length: 1.15, height: 0.42, tail: 'fork', dorsal: 'long', back: '#5a4a20', side: '#c09440', belly: '#ecd8a0', fin: '#8a5a28', pattern: 'mirror', mark: '#e8c470', barbels: true },
  },
  pike: {
    name: 'Pike', weight: [1.2, 8], pricePerKg: 11, base: 10,
    fight: { pull: 1.5, speed: 2.6, stamina: 8, rest: [0.8, 1.6], run: [1.0, 2.0], turn: 0.35 },
    look: { length: 1.6, height: 0.2, tail: 'fork', dorsal: 'rear', back: '#2c4a28', side: '#6a8a40', belly: '#e0e4c0', fin: '#a07a40', pattern: 'spots', mark: '#d8dc9a', snout: 'duck' },
  },
  tench: {
    name: 'Tench', weight: [0.8, 3.5], pricePerKg: 14, base: 6,
    fight: { pull: 1.2, speed: 1.2, stamina: 10, rest: [1.0, 2.0], run: [1.2, 2.2], turn: 0.15 },
    look: { length: 1.05, height: 0.36, tail: 'square', dorsal: 'round', back: '#1e3418', side: '#4a6a28', belly: '#b8a848', fin: '#24361c', pattern: 'none', mark: '#000000', eye: '#e04020' },
  },
  trout: {
    name: 'Rainbow Trout', weight: [0.4, 3.5], pricePerKg: 20, base: 6,
    fight: { pull: 1.6, speed: 2.2, stamina: 7, rest: [0.7, 1.4], run: [0.8, 1.6], turn: 0.4 },
    look: { length: 1.2, height: 0.3, tail: 'square', dorsal: 'small', back: '#4a6a5a', side: '#c8d4c8', belly: '#f4f0e8', fin: '#9aa890', pattern: 'rainbow', mark: '#2a3a30' },
  },
  grayling: {
    name: 'Grayling', weight: [0.3, 1.8], pricePerKg: 26, base: 6,
    fight: { pull: 1.4, speed: 1.8, stamina: 5, rest: [0.8, 1.5], run: [0.7, 1.3], turn: 0.45 },
    look: { length: 1.1, height: 0.28, tail: 'fork', dorsal: 'sail', back: '#4a5060', side: '#a8b0b8', belly: '#e8e8ec', fin: '#8a4a7a', pattern: 'flecks', mark: '#2a2e38' },
  },
  chub: {
    name: 'Chub', weight: [0.5, 4], pricePerKg: 12, base: 5,
    fight: { pull: 1.3, speed: 1.7, stamina: 8, rest: [1.0, 1.8], run: [1.0, 1.8], turn: 0.2 },
    look: { length: 1.1, height: 0.3, tail: 'fork', dorsal: 'small', back: '#3a4038', side: '#b0a888', belly: '#ece6d4', fin: '#c86a40', pattern: 'scales', mark: '#5a5848' },
  },
  eel: {
    name: 'Silver Eel', weight: [0.4, 2.5], pricePerKg: 30, base: 8,
    fight: { pull: 1.4, speed: 1.4, stamina: 12, rest: [0.6, 1.2], run: [1.0, 2.0], turn: 0.5 },
    look: { length: 1.7, height: 0.1, tail: 'eel', dorsal: 'eel', back: '#2a2a22', side: '#6a6a58', belly: '#d8d8c8', fin: '#3a3a30', pattern: 'none', mark: '#000000' },
  },
  mackerel: {
    name: 'Mackerel', weight: [0.3, 1.4], pricePerKg: 16, base: 4,
    fight: { pull: 1.8, speed: 2.4, stamina: 5, rest: [0.6, 1.2], run: [0.8, 1.4], turn: 0.4 },
    look: { length: 1.15, height: 0.24, tail: 'lunate', dorsal: 'spiny', back: '#1e6a6a', side: '#b8d4d8', belly: '#f4f8f8', fin: '#4a6a70', pattern: 'tiger', mark: '#102a3a' },
  },
  bass: {
    name: 'Sea Bass', weight: [0.8, 6], pricePerKg: 18, base: 10,
    fight: { pull: 1.5, speed: 2.2, stamina: 10, rest: [0.8, 1.6], run: [1.2, 2.2], turn: 0.3 },
    look: { length: 1.2, height: 0.32, tail: 'fork', dorsal: 'spiny', back: '#4a5868', side: '#c4ccd4', belly: '#f0f2f4', fin: '#7a8898', pattern: 'lateral', mark: '#3a4450' },
  },
  cod: {
    name: 'Cod', weight: [2, 12], pricePerKg: 10, base: 12,
    fight: { pull: 1.0, speed: 1.4, stamina: 16, rest: [1.2, 2.2], run: [1.5, 2.8], turn: 0.1 },
    look: { length: 1.25, height: 0.32, tail: 'square', dorsal: 'triple', back: '#6a5a3a', side: '#b8a878', belly: '#ece4cc', fin: '#7a6a48', pattern: 'mottle', mark: '#5a4a2a', barbels: true },
  },
  plaice: {
    name: 'Plaice', weight: [0.4, 2.5], pricePerKg: 20, base: 5,
    fight: { pull: 1.0, speed: 1.0, stamina: 6, rest: [1.2, 2.2], run: [0.8, 1.4], turn: 0.1 },
    look: { length: 0.95, height: 0.5, tail: 'round', dorsal: 'frill', back: '#7a6040', side: '#9a7c52', belly: '#d8c8a8', fin: '#8a6a44', pattern: 'orange-spots', mark: '#e8702a', flat: true },
  },
  conger: {
    name: 'Conger', weight: [3, 15], pricePerKg: 8, base: 14,
    fight: { pull: 1.1, speed: 1.2, stamina: 18, rest: [0.8, 1.6], run: [1.6, 3.0], turn: 0.3 },
    look: { length: 1.9, height: 0.12, tail: 'eel', dorsal: 'eel', back: '#303438', side: '#5a6068', belly: '#b8bcc0', fin: '#24282c', pattern: 'none', mark: '#000000' },
  },
};

export function speciesById(id) {
  return SPECIES[id];
}

/** What a catch of this species and weight sells for at the Lanternmere market. */
export function catchValue(speciesId, weightKg) {
  const s = SPECIES[speciesId];
  return Math.round(s.base + s.pricePerKg * weightKg);
}

/** A weight for a fresh catch: most fish are small, the odd one is a specimen; far casts find bigger fish. */
export function rollWeight(speciesId, random, sizeBoost) {
  const [low, high] = SPECIES[speciesId].weight;
  const skew = Math.pow(random(), 1.8 - Math.min(0.8, sizeBoost));
  return Math.round((low + (high - low) * skew) * 100) / 100;
}
