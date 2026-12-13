// The angler's day: 05:00 to midnight, four phases that change what bites, and the sky's palette
// for any minute, blended between keyframes so dawn, day, dusk and night each carry their own mood.

export const DAY_START = 5 * 60;
export const DAY_END = 24 * 60;
/** Game minutes that pass per real second on the bank: a whole day is a little under five minutes. */
export const MINUTES_PER_SECOND = 4;

export const PHASES = [
  { id: 'dawn', label: 'Dawn', from: 300, to: 480 },
  { id: 'day', label: 'Day', from: 480, to: 1020 },
  { id: 'dusk', label: 'Dusk', from: 1020, to: 1200 },
  { id: 'night', label: 'Night', from: 1200, to: 1441 },
];

export function phaseAt(minute) {
  for (const phase of PHASES) if (minute >= phase.from && minute < phase.to) return phase;
  return PHASES[3];
}

export function formatClock(minute) {
  const m = Math.floor(minute) % 1440;
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
}

// Sky keyframes: minute -> [zenith, upper sky, horizon glow, far shore, water surface, light level].
const SKY_KEYS = [
  [300, '#0d1030', '#2a2350', '#6b4a6e', '#1a1630', '#2b2d52', 0.25],
  [370, '#27305e', '#8a5a86', '#f2a173', '#3a2a40', '#7a6080', 0.55],
  [450, '#3f78b8', '#8fbfe0', '#ffd9a0', '#3d5a48', '#5d94b0', 0.85],
  [720, '#2f7fd0', '#7fc0ec', '#d8f0ff', '#3f6a4a', '#3f8cb8', 1.0],
  [990, '#3a74c0', '#9cc4e4', '#ffe0a8', '#3c5c40', '#4d88a8', 0.95],
  [1110, '#3b3f80', '#c0607a', '#ffa24c', '#2e2a3a', '#a0607a', 0.7],
  [1200, '#1a1d4a', '#4a3a72', '#c0607a', '#1c1a2c', '#3b3466', 0.42],
  [1290, '#070b22', '#121a40', '#2a3060', '#0a0c1c', '#141c3c', 0.22],
  [1441, '#05081a', '#0c1230', '#1c2248', '#08091a', '#0e1530', 0.18],
];

function hexToRgb(hex) {
  const n = Number.parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mixColor(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  const c = ca.map((v, i) => Math.round(v + (cb[i] - v) * t));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

function mixHex(a, b, t) {
  const ca = hexToRgb(a);
  const cb = hexToRgb(b);
  return `#${ca.map((v, i) => Math.round(v + (cb[i] - v) * t).toString(16).padStart(2, '0')).join('')}`;
}

/** The sky and light at a minute: colours as hex, sun and moon positions as 0..1 arcs (null when below the horizon). */
export function skyPaletteAt(minute) {
  let k = 0;
  while (k < SKY_KEYS.length - 2 && minute >= SKY_KEYS[k + 1][0]) k += 1;
  const a = SKY_KEYS[k];
  const b = SKY_KEYS[k + 1];
  const t = Math.min(1, Math.max(0, (minute - a[0]) / (b[0] - a[0])));
  const sunArc = (minute - 350) / (1180 - 350);
  const moonArc = (minute - 1120) / (1440 + 300 - 1120);
  return {
    zenith: mixHex(a[1], b[1], t),
    upper: mixHex(a[2], b[2], t),
    horizon: mixHex(a[3], b[3], t),
    shore: mixHex(a[4], b[4], t),
    surface: mixHex(a[5], b[5], t),
    light: a[6] + (b[6] - a[6]) * t,
    sun: sunArc > 0 && sunArc < 1 ? sunArc : null,
    moon: moonArc > 0 && moonArc < 1 ? moonArc : null,
    stars: Math.max(0, Math.min(1, (minute - 1180) / 90)) + Math.max(0, Math.min(1, (360 - minute) / 60)),
  };
}
