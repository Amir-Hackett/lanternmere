// Who bites, and when. A cast fishes one depth (from the lure) at one distance (from the cast) at
// one time of day, and only the species of this water that feed then, there, take it. Before the
// bite come nibbles: striking at a nibble spooks the fish; the real bite gives a short window.
import { FAR_WATER } from './fishing-spots.js';
import { DEPTH_METRES } from './gear-shop.js';
import { SPECIES, rollWeight } from './fish-species.js';
import { pickWeighted, randomBetween } from './seeded-random.js';

/** Every row of the spot's table that could take this cast, with its chance weight. */
export function biteCandidates(spot, phaseId, lure, distance) {
  const rows = [];
  for (const row of spot.table) {
    if (!row.phases.includes(phaseId)) continue;
    if (row.far && distance < FAR_WATER) continue;
    let weight = row.rarity;
    if (!row.depths.includes(lure.depth)) weight *= 0.08;
    if (lure.likes.includes(row.id)) weight *= 3;
    rows.push({ id: row.id, weight });
  }
  return rows;
}

/**
 * Plans the next bite for a cast: the fish (or null when nothing here feeds now), its weight, the
 * seconds of quiet before the first nibble, the nibbles and how long the strike window stays open.
 */
export function planBite(spot, phaseId, lure, distance, random) {
  const rows = biteCandidates(spot, phaseId, lure, distance);
  const total = rows.reduce((sum, row) => sum + row.weight, 0);
  const chosen = pickWeighted(random, rows, (row) => row.weight);
  if (!chosen || total < 0.6) return { speciesId: null, weight: 0, wait: randomBetween(random, 14, 20), nibbles: [], window: 0, depth: DEPTH_METRES[lure.depth] };
  const sizeBoost = distance >= FAR_WATER ? 0.5 : distance / FAR_WATER * 0.25;
  const weight = rollWeight(chosen.id, random, sizeBoost);
  const busy = Math.min(1, total / 12);
  const wait = randomBetween(random, 2.5, 7.5) * (1.4 - busy * 0.6);
  const nibbles = [];
  const count = Math.floor(random() * 3);
  let at = wait;
  for (let n = 0; n < count; n += 1) {
    nibbles.push(at);
    at += randomBetween(random, 0.7, 1.4);
  }
  const wary = SPECIES[chosen.id].fight.speed > 2 ? 0.15 : 0;
  return { speciesId: chosen.id, weight, wait, nibbles, biteAt: at, window: 0.95 - wary, depth: DEPTH_METRES[lure.depth] };
}
