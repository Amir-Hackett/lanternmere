// The rules of a Lanternmere season, with no drawing and no browser in it, so the same code runs
// the game, the replays and the play-tests. stepSession advances one fixed step from the input
// (the reel button held or not, and named one-shot actions) through the screens and the phases
// of a cast: map -> bank (idle, charging, flying, waiting, bite, fight, landed, reelin) -> log -> ...
import { DAY_END, DAY_START, MINUTES_PER_SECOND, phaseAt } from './day-clock.js';
import { spotById, SPOTS } from './fishing-spots.js';
import { catchValue } from './fish-species.js';
import { buyShelfItem, createTackleBox, currentLine, currentLure, currentRod, cycleLure } from './gear-shop.js';
import { castDistance, chargeLevel, FLIGHT_SECONDS } from './cast-power.js';
import { planBite } from './bite-timing.js';
import { createFight, stepFight } from './reel-fight.js';
import { createCatchLog, dayValue, recordCatch, recordLoss, startNewDay } from './catch-log.js';
import { createRandom } from './seeded-random.js';
import { CUP_TARGET, depthToY, metresToX, SEASON_DAYS, WATER_Y } from './scene-layout.js';
import { addBiteFlash, addRing, addSplash, stepEffects } from './water-effects.js';

const LOSS_TEXT = {
  snapped: 'SNAP! The line broke - too much tension',
  thrown: 'Slack line - it threw the hook',
  spooled: 'It stripped the reel and was gone',
  spooked: 'Struck too soon - spooked it',
  missed: 'Too slow - it stole the bait',
  empty: 'Nothing feeds here at this hour',
};

export function createSession(seed) {
  return {
    seed, random: createRandom(seed), fxRandom: createRandom(seed ^ 0x5bd1e995), t: 0,
    day: 1, minute: DAY_START, purse: 20, tackle: createTackleBox(), spotId: 'reedmere',
    screen: 'map', phase: 'idle', phaseTime: 0, held: false, charge: 0, castMetres: 0,
    plan: null, nibblesDone: 0, floatDip: 0, fight: null, landed: null, message: null,
    log: createCatchLog(), catches: 0, effects: [], events: [], result: null,
  };
}

function say(s, text, seconds = 2.4) {
  s.message = { text, until: s.t + seconds };
}

function setPhase(s, phase) {
  s.phase = phase;
  s.phaseTime = 0;
}

function loseFish(s, reason) {
  recordLoss(s.log, reason);
  say(s, LOSS_TEXT[reason]);
  s.events.push(reason === 'snapped' ? 'snap' : 'lost');
  s.fight = null;
  setPhase(s, 'reelin');
}

function endDay(s) {
  s.screen = 'log';
  setPhase(s, 'idle');
  s.events.push('dayEnd');
}

function nextDay(s) {
  if (s.day >= SEASON_DAYS) {
    s.screen = 'season';
    s.result = s.log.seasonCoins >= CUP_TARGET ? 'won' : 'missed';
    return;
  }
  s.day += 1;
  s.minute = DAY_START;
  startNewDay(s.log);
  s.screen = 'map';
}

function pickSpot(s, index) {
  const spot = SPOTS[index];
  if (!spot) return;
  if (!s.tackle.permits.includes(spot.id)) {
    say(s, `${spot.name} needs a permit (${spot.permit} coins at the tackle shop)`);
    return;
  }
  if (s.spotId !== spot.id || s.minute > DAY_START) s.minute = Math.min(DAY_END - 1, s.minute + 20);
  s.spotId = spot.id;
  s.screen = 'bank';
  setPhase(s, 'idle');
}

/** Where the float sits on the water. */
export function floatPoint(s) {
  return { x: metresToX(s.castMetres), y: WATER_Y };
}

function stepBank(s, pressed, released, actions, dt) {
  const spot = spotById(s.spotId);
  const rod = currentRod(s.tackle);
  const line = currentLine(s.tackle);
  const lure = currentLure(s.tackle);
  if (s.phase !== 'landed') s.minute = Math.min(DAY_END, s.minute + MINUTES_PER_SECOND * dt);
  s.floatDip = Math.max(0, s.floatDip - dt * 2.2);
  s.phaseTime += dt;

  switch (s.phase) {
    case 'idle':
      if (s.minute >= DAY_END) return endDay(s);
      if (actions.includes('lure')) cycleLure(s.tackle);
      if (actions.includes('wait')) s.minute = Math.min(DAY_END, s.minute + 60);
      if (actions.includes('map')) {
        s.screen = 'map';
        return;
      }
      if (pressed) setPhase(s, 'charging');
      break;
    case 'charging':
      s.charge = chargeLevel(s.phaseTime);
      if (released) {
        s.castMetres = castDistance(s.charge, rod, s.random);
        s.plan = planBite(spot, phaseAt(s.minute).id, lure, s.castMetres, s.random);
        s.nibblesDone = 0;
        s.events.push('cast');
        setPhase(s, 'flying');
      }
      break;
    case 'flying':
      if (s.phaseTime >= FLIGHT_SECONDS) {
        const p = floatPoint(s);
        addSplash(s, p.x, p.y, 0.6);
        s.events.push('plop');
        setPhase(s, 'waiting');
      }
      break;
    case 'waiting': {
      const plan = s.plan;
      if (actions.includes('cancel')) return setPhase(s, 'reelin');
      if (pressed) return loseFish(s, 'spooked');
      if (!plan.speciesId) {
        if (s.phaseTime >= plan.wait) {
          say(s, LOSS_TEXT.empty);
          setPhase(s, 'reelin');
        }
        break;
      }
      if (s.nibblesDone < plan.nibbles.length && s.phaseTime >= plan.nibbles[s.nibblesDone]) {
        s.nibblesDone += 1;
        s.floatDip = 0.55;
        const p = floatPoint(s);
        addRing(s, p.x, p.y, 0.6);
        s.events.push('nibble');
      }
      if (s.phaseTime >= plan.biteAt) {
        const p = floatPoint(s);
        addBiteFlash(s, p.x, p.y);
        s.events.push('bite');
        setPhase(s, 'bite');
      }
      if (s.minute >= DAY_END) endDay(s);
      break;
    }
    case 'bite':
      if (pressed) {
        s.fight = createFight(s.plan.speciesId, s.plan.weight, s.castMetres, s.plan.depth, s.random);
        const p = floatPoint(s);
        addSplash(s, p.x, p.y, 1);
        s.events.push('hook');
        setPhase(s, 'fight');
      } else if (s.phaseTime > s.plan.window) loseFish(s, 'missed');
      break;
    case 'fight': {
      const event = stepFight(s.fight, s.held, line, rod, spot, dt, s.random);
      const fx = metresToX(s.fight.distance);
      if (event === 'run' || event === 'turn') {
        addRing(s, fx, WATER_Y, 0.8);
        s.events.push(event);
      }
      if (event === 'landed') {
        const f = s.fight;
        const value = catchValue(f.speciesId, f.weight);
        s.catches += 1;
        s.purse += value;
        recordCatch(s.log, { speciesId: f.speciesId, weight: f.weight, value, spotId: spot.id, minute: s.minute });
        s.landed = { speciesId: f.speciesId, weight: f.weight, value, number: s.catches };
        addSplash(s, metresToX(1.5), WATER_Y, 1.6);
        s.events.push('landed');
        s.fight = null;
        setPhase(s, 'landed');
      } else if (event === 'snapped' || event === 'thrown' || event === 'spooled') loseFish(s, event);
      else if (s.fight && s.fight.mode === 'run' && s.fxRandom() < dt * 6) addRing(s, fx, WATER_Y, 0.35);
      break;
    }
    case 'landed':
      if (s.phaseTime > 1.0 && (pressed || actions.includes('confirm'))) {
        s.landed = null;
        setPhase(s, 'idle');
      }
      break;
    case 'reelin':
      if (s.phaseTime >= 0.9) setPhase(s, 'idle');
      break;
    default:
      setPhase(s, 'idle');
  }
}

/**
 * One fixed step of dt seconds. `input.held` is whether the cast/reel button is down;
 * `input.actions` the one-shot actions since the last step ('spot1'..'spot3', 'buy1'..'buy8',
 * 'lure', 'wait', 'map', 'cancel', 'confirm').
 */
export function stepSession(s, input, dt) {
  const pressed = input.held && !s.held;
  const released = !input.held && s.held;
  s.held = input.held;
  s.t += dt;
  const actions = input.actions;
  if (s.message && s.t > s.message.until) s.message = null;

  if (s.screen === 'map') {
    for (let i = 0; i < SPOTS.length; i += 1) if (actions.includes(`spot${i + 1}`)) pickSpot(s, i);
  } else if (s.screen === 'bank') {
    stepBank(s, pressed, released, actions, dt);
  } else if (s.screen === 'log') {
    for (let i = 0; i < 8; i += 1) {
      if (!actions.includes(`buy${i + 1}`)) continue;
      const spent = buyShelfItem(s.tackle, s.purse, i);
      if (spent > 0) {
        s.purse -= spent;
        s.events.push('buy');
      }
    }
    if (actions.includes('confirm')) nextDay(s);
  } else if (s.screen === 'season') {
    if (actions.includes('confirm')) Object.assign(s, createSession(s.seed + 1));
  }
  stepEffects(s, dt);
}

/** Coins earned today, for the HUD. */
export function todaysValue(s) {
  return dayValue(s.log);
}

/** Where the hooked fish is on the stage, or null. */
export function hookedFishPoint(s) {
  if (!s.fight) return null;
  return { x: metresToX(s.fight.distance), y: depthToY(s.fight.depth, spotById(s.spotId)) };
}
