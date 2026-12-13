// Splashes, rings and flashes on the water. They live in the session (stepped with it, from their
// own seeded random), so a replayed frame shows exactly the spray the real game showed.

const MAX_EFFECTS = 160;

function push(s, effect) {
  if (s.effects.length >= MAX_EFFECTS) s.effects.shift();
  s.effects.push(effect);
}

/** An expanding ring on the surface; strength 0..1 sets its size. */
export function addRing(s, x, y, strength) {
  push(s, { kind: 'ring', x, y, life: 0, max: 1.2 + strength, size: 30 + 70 * strength });
}

/** Spray drops and two rings; strength scales the count and height. */
export function addSplash(s, x, y, strength) {
  const random = s.fxRandom;
  const drops = Math.round(10 + 22 * strength);
  for (let i = 0; i < drops; i += 1) {
    const angle = -Math.PI / 2 + (random() - 0.5) * 1.6;
    const speed = (120 + random() * 260) * (0.5 + strength * 0.6);
    push(s, { kind: 'drop', x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed, life: 0, max: 0.6 + random() * 0.5, size: 1.5 + random() * 2.5 });
  }
  addRing(s, x, y, Math.min(1, strength));
  addRing(s, x, y, Math.min(1, strength * 0.5));
}

/** The bite: a bright flash and a hard ring where the float went under. */
export function addBiteFlash(s, x, y) {
  push(s, { kind: 'flash', x, y, life: 0, max: 0.7, size: 70 });
  addRing(s, x, y, 1);
  addSplash(s, x, y, 0.35);
}

export function stepEffects(s, dt) {
  const list = s.effects;
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const e = list[i];
    e.life += dt;
    if (e.kind === 'drop') {
      e.vy += 900 * dt;
      e.x += e.vx * dt;
      e.y += e.vy * dt;
    }
    if (e.life >= e.max) list.splice(i, 1);
  }
}
