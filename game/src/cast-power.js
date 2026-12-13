// Casting: hold to charge (the meter swings up and back, so a cast is timed, not just held), let go
// to cast. The rod sets the reach; the lure's weight sets how long it flies and where it settles.

/** Meter sweeps per second: 0 -> 1 -> 0 takes 2 / CHARGE_SPEED seconds. */
export const CHARGE_SPEED = 0.85;
export const FLIGHT_SECONDS = 0.8;
export const MIN_CAST = 4;

/** The power after `seconds` of holding: a ping-pong between 0 and 1. */
export function chargeLevel(seconds) {
  const phase = (seconds * CHARGE_SPEED) % 2;
  return phase <= 1 ? phase : 2 - phase;
}

/** Metres a cast of `power` (0..1) lands out with this rod; a little scatter from the wind. */
export function castDistance(power, rod, random) {
  const scatter = (random() - 0.5) * 1.2;
  return Math.max(MIN_CAST, MIN_CAST + power * (rod.reach - MIN_CAST) + scatter);
}

/** Where the lure is during flight: 0..1 along a parabola from rod tip to the landing point. */
export function flightPoint(progress, from, to) {
  const x = from.x + (to.x - from.x) * progress;
  const arc = Math.sin(progress * Math.PI) * (60 + (to.x - from.x) * 0.18);
  const y = from.y + (to.y - from.y) * progress - arc;
  return { x, y };
}
