// The three waters of Lanternmere. Each has its own species table (which fish, when, how deep, how
// far out), its own water colours and scenery, and its own movement: the river runs, the sea swells.
//
// A table row: rarity (relative chance), phases it feeds in, depths it takes a lure at, and far
// (true when it only lives past FAR_WATER metres, so a longer rod finds it).

export const FAR_WATER = 22;

export const SPOTS = [
  {
    id: 'reedmere', name: 'Reedmere Pond', permit: 0, scenery: 'pond', current: 0, swell: 0, depthMax: 4,
    blurb: 'Still water, reeds and lilies. Perch and rudd in the shallows, pike in the deep.',
    water: { shallow: '#3e7a6a', deep: '#0d2a2a', weed: '#2a5a30' },
    table: [
      { id: 'rudd', rarity: 6, phases: ['dawn', 'day', 'dusk'], depths: ['shallow'] },
      { id: 'perch', rarity: 6, phases: ['dawn', 'day', 'dusk'], depths: ['shallow', 'mid'] },
      { id: 'tench', rarity: 4, phases: ['dawn', 'dusk', 'night'], depths: ['mid', 'deep'] },
      { id: 'carp', rarity: 3, phases: ['dawn', 'dusk', 'night'], depths: ['mid', 'deep'], far: true },
      { id: 'pike', rarity: 2, phases: ['dawn', 'day', 'dusk'], depths: ['mid', 'deep'] },
    ],
  },
  {
    id: 'stonebridge', name: 'Stonebridge River', permit: 60, scenery: 'river', current: 0.5, swell: 0, depthMax: 3.5,
    blurb: 'A quick river under the old bridge. Trout and grayling by day, eels at night.',
    water: { shallow: '#5a7a68', deep: '#1a2e2a', weed: '#4a5a2a' },
    table: [
      { id: 'grayling', rarity: 5, phases: ['dawn', 'day'], depths: ['shallow', 'mid'] },
      { id: 'trout', rarity: 5, phases: ['dawn', 'day', 'dusk'], depths: ['shallow', 'mid'] },
      { id: 'chub', rarity: 4, phases: ['day', 'dusk'], depths: ['mid', 'deep'] },
      { id: 'eel', rarity: 6, phases: ['dusk', 'night'], depths: ['deep'] },
      { id: 'perch', rarity: 2, phases: ['dawn', 'day', 'dusk'], depths: ['mid'], far: true },
    ],
  },
  {
    id: 'saltgate', name: 'Saltgate Pier', permit: 150, scenery: 'pier', current: 0.2, swell: 1, depthMax: 7,
    blurb: 'The sea off the old pier. Mackerel shoals by day, cod and conger at night.',
    water: { shallow: '#2a6a8a', deep: '#061a2e', weed: '#2a4a3a' },
    table: [
      { id: 'mackerel', rarity: 7, phases: ['dawn', 'day', 'dusk'], depths: ['shallow', 'mid'] },
      { id: 'bass', rarity: 3, phases: ['dawn', 'dusk', 'night'], depths: ['shallow', 'mid'], far: true },
      { id: 'plaice', rarity: 4, phases: ['day', 'dusk'], depths: ['deep'] },
      { id: 'cod', rarity: 4, phases: ['dusk', 'night'], depths: ['deep'], far: true },
      { id: 'conger', rarity: 3, phases: ['night'], depths: ['deep'] },
    ],
  },
];

export function spotById(id) {
  return SPOTS.find((spot) => spot.id === id) ?? SPOTS[0];
}

export function spotIndex(id) {
  return Math.max(0, SPOTS.findIndex((spot) => spot.id === id));
}
