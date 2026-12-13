// Seeded randomness (mulberry32). One seed replays the same season exactly, which is what keeps
// replays, play-tests and screenshots repeatable.

export function createRandom(seed) {
  let state = seed >>> 0;
  return function nextRandom() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randomBetween(random, low, high) {
  return low + random() * (high - low);
}

/** Picks one entry with probability proportional to weightOf(entry); null when every weight is 0. */
export function pickWeighted(random, entries, weightOf) {
  let total = 0;
  for (const entry of entries) total += Math.max(0, weightOf(entry));
  if (total <= 0) return null;
  let roll = random() * total;
  for (const entry of entries) {
    roll -= Math.max(0, weightOf(entry));
    if (roll <= 0) return entry;
  }
  return entries[entries.length - 1];
}
