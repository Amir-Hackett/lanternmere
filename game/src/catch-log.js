// The angler's almanac: every catch and every lost fish of the day, and the season's best of each
// species. summarizeDay turns the day into the rows the end-of-day log shows.
import { SPECIES } from './fish-species.js';

export function createCatchLog() {
  return { day: [], lost: { snapped: 0, thrown: 0, spooled: 0, spooked: 0, missed: 0 }, season: {}, seasonCoins: 0 };
}

export function recordCatch(log, entry) {
  log.day.push(entry);
  log.seasonCoins += entry.value;
  const best = log.season[entry.speciesId];
  if (!best || entry.weight > best.weight) log.season[entry.speciesId] = { weight: entry.weight, spotId: entry.spotId };
}

export function recordLoss(log, reason) {
  if (reason in log.lost) log.lost[reason] += 1;
}

export function startNewDay(log) {
  log.day = [];
  for (const key of Object.keys(log.lost)) log.lost[key] = 0;
}

export function dayValue(log) {
  return log.day.reduce((sum, entry) => sum + entry.value, 0);
}

/** One row per species caught today (count, best weight, coins), most valuable first, and the totals. */
export function summarizeDay(log) {
  const rows = new Map();
  for (const entry of log.day) {
    const row = rows.get(entry.speciesId) ?? { speciesId: entry.speciesId, name: SPECIES[entry.speciesId].name, count: 0, best: 0, coins: 0 };
    row.count += 1;
    row.best = Math.max(row.best, entry.weight);
    row.coins += entry.value;
    rows.set(entry.speciesId, row);
  }
  const list = [...rows.values()].sort((a, b) => b.coins - a.coins);
  const lost = Object.values(log.lost).reduce((sum, n) => sum + n, 0);
  return { rows: list, count: log.day.length, coins: dayValue(log), lost };
}

export function speciesDiscovered(log) {
  return Object.keys(log.season).length;
}
