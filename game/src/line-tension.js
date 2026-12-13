// Line tension: what the line feels given how hard the fish pulls, what it is doing and whether
// the angler is reeling. Reeling against a run piles tension on; giving line on a run lets the
// reel's drag take it; a turning fish puts slack in the line unless the angler takes it up.

export const REEL_SPEED = 2.4;

/** Kilograms of extra load the reel puts on the line while winding, for a fish of this weight. */
export function reelLoad(weightKg) {
  return 0.8 + weightKg * 0.5;
}

/** Tension (kg) the line is pulled toward this instant. */
export function targetTension(pull, mode, reeling, weightKg) {
  const load = reelLoad(weightKg);
  if (mode === 'run') return reeling ? pull * 1.5 + load * 2 : pull * 0.55;
  if (mode === 'tell') return reeling ? pull * 1.2 + load * 1.5 : pull * 0.45;
  if (mode === 'turn') return reeling ? pull * 0.4 + load * 0.5 : 0;
  return reeling ? pull + load * 0.8 : pull * 0.6;
}

/** The line's colour for a tension ratio (tension / line strength): pale when easy, amber, then red near breaking. */
export function tensionColor(ratio) {
  if (ratio < 0.5) return '#f4f0e4';
  if (ratio < 0.8) return '#ffc85a';
  return ratio < 0.95 ? '#ff7a3a' : '#ff3030';
}

/** How far the line sags (0 slack .. 1 drum-tight becomes 0 sag). */
export function lineSag(ratio) {
  return Math.max(0, 1 - Math.min(1, ratio * 1.4));
}
