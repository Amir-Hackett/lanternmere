// The fight. A hooked fish cycles through moods, each one readable on screen:
//   tell  a tail-flick before a run: the warning to stop reeling
//   run   it takes line hard: give line, or the tension snaps it
//   rest  it hangs, tired: reel now, or it gets its strength back and the slack frees the hook
//   turn  it swims at you: reel fast to keep the line tight, or it throws the hook
// Its stamina drains on every run fought against the drag; a fish reeled to the bank is landed.
import { SPECIES } from './fish-species.js';
import { REEL_SPEED, targetTension } from './line-tension.js';
import { randomBetween } from './seeded-random.js';

const SNAP_SECONDS = 0.3;
const THROW_SECONDS = 2.0;
const LAND_DISTANCE = 1.5;
const MODE_PULL = { tell: 0.5, run: 1, rest: 0.15, turn: 0.2 };

export function createFight(speciesId, weightKg, distance, depth, random) {
  const fight = { speciesId, weight: weightKg, distance, depth, stamina: 1, mode: 'tell', modeTime: 0.35, tension: 0, overload: 0, slack: 0, outcome: null, elapsed: 0, runs: 0 };
  return fight;
}

function enterMode(fight, mode, random) {
  const f = SPECIES[fight.speciesId].fight;
  fight.mode = mode;
  if (mode === 'tell') fight.modeTime = 0.4;
  else if (mode === 'run') {
    fight.modeTime = randomBetween(random, f.run[0], f.run[1]) * (0.5 + 0.5 * fight.stamina);
    fight.runs += 1;
  } else if (mode === 'turn') fight.modeTime = randomBetween(random, 0.8, 1.3);
  else fight.modeTime = randomBetween(random, f.rest[0], f.rest[1]) * (1.3 - 0.5 * fight.stamina);
}

/** The fish's pull this instant, in kilograms. */
export function fishPull(fight) {
  const f = SPECIES[fight.speciesId].fight;
  return fight.weight * f.pull * (0.3 + 0.7 * fight.stamina) * MODE_PULL[fight.mode];
}

/**
 * Advances the fight by dt. `reeling` is whether the reel is held; `line` and `rod` are the tackle,
 * `spot` the water. Returns an event name when something happens ('run', 'turn', 'landed', 'snapped',
 * 'thrown', 'spooled'), else null.
 */
export function stepFight(fight, reeling, line, rod, spot, dt, random) {
  if (fight.outcome) return null;
  const f = SPECIES[fight.speciesId].fight;
  fight.elapsed += dt;
  let event = null;

  fight.modeTime -= dt;
  if (fight.mode === 'rest' && fight.distance < 3.5 && fight.stamina > 0.35) {
    enterMode(fight, 'tell', random);
  } else if (fight.modeTime <= 0) {
    if (fight.mode === 'rest') enterMode(fight, 'tell', random);
    else if (fight.mode === 'tell') {
      enterMode(fight, 'run', random);
      event = 'run';
    } else if (fight.mode === 'run') {
      if (random() < f.turn) {
        enterMode(fight, 'turn', random);
        event = 'turn';
      } else enterMode(fight, 'rest', random);
    } else enterMode(fight, 'rest', random);
  }

  const vigour = 0.5 + 0.5 * fight.stamina;
  if (fight.mode === 'run') {
    fight.distance += f.speed * vigour * (reeling ? 0.25 : 1) * dt;
    fight.depth = Math.min(spot.depthMax - 0.3, fight.depth + 0.5 * dt);
  } else if (fight.mode === 'turn') {
    fight.distance -= (f.speed * 0.6 + (reeling ? REEL_SPEED : 0)) * dt;
    fight.depth = Math.max(0.6, fight.depth - 0.4 * dt);
  } else if (fight.mode === 'rest' && reeling) {
    fight.distance -= REEL_SPEED * dt;
    fight.depth = Math.max(0.6, fight.depth - 0.35 * dt);
  }
  if (!reeling) fight.distance += spot.current * 0.4 * dt;
  fight.distance = Math.max(0, fight.distance);

  const target = targetTension(fishPull(fight), fight.mode, reeling, fight.weight);
  fight.tension += (target - fight.tension) * Math.min(1, dt * 9);
  const ratio = fight.tension / line.strength;

  if (fight.mode === 'run') fight.stamina -= (dt / f.stamina) * (0.5 + Math.min(1, ratio));
  else if (reeling) fight.stamina -= (dt / f.stamina) * 0.25;
  else if (fight.mode === 'rest') fight.stamina += dt * 0.04;
  fight.stamina = Math.min(1, Math.max(0, fight.stamina));

  if (ratio > 1) fight.overload += dt;
  else fight.overload = Math.max(0, fight.overload - dt * 2);
  if ((fight.mode === 'rest' || fight.mode === 'turn') && ratio < 0.06) fight.slack += dt;
  else fight.slack = Math.max(0, fight.slack - dt * 2);

  if (fight.overload > SNAP_SECONDS) fight.outcome = 'snapped';
  else if (fight.slack > THROW_SECONDS) fight.outcome = 'thrown';
  else if (fight.distance > rod.reach + 30) fight.outcome = 'spooled';
  else if (fight.distance <= LAND_DISTANCE) fight.outcome = 'landed';
  return fight.outcome ?? event;
}

/** A short instruction for the fight's current mood, shown by the tension gauge. */
export function fightAdvice(fight) {
  if (fight.mode === 'tell') return 'Tail flick - ease off!';
  if (fight.mode === 'run') return 'Running - give line';
  if (fight.mode === 'turn') return 'Turning - reel in the slack!';
  return 'Resting - reel!';
}
