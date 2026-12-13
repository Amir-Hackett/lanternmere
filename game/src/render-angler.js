// The angler on the bank, the rod and the line. The rod swings back as a cast charges and bends
// toward the fish as tension builds; the line sags when slack and pulls straight when taut, and
// its colour runs from pale through amber to red as it nears breaking. The float bobs, dips on a
// nibble and is dragged under on the bite.
import { mixColor } from './day-clock.js';
import { lineSag, tensionColor } from './line-tension.js';
import { ROD_BUTT, ROD_LENGTH, WATER_Y } from './scene-layout.js';

const REST_ANGLE = -0.95;

/** The rod's tip and the control point of its curve, for the current phase and pull. */
export function rodShape(phase, charge, target, ratio, flex) {
  let angle = REST_ANGLE;
  if (phase === 'charging') angle = REST_ANGLE - charge * 1.15;
  const base = { x: ROD_BUTT.x + Math.cos(angle) * ROD_LENGTH, y: ROD_BUTT.y + Math.sin(angle) * ROD_LENGTH };
  const control = { x: ROD_BUTT.x + Math.cos(angle) * ROD_LENGTH * 0.55, y: ROD_BUTT.y + Math.sin(angle) * ROD_LENGTH * 0.55 };
  if (!target) return { tip: base, control };
  const dx = target.x - base.x;
  const dy = target.y - base.y;
  const d = Math.hypot(dx, dy) || 1;
  const bend = Math.min(1.1, ratio) * 85 * flex;
  return { tip: { x: base.x + (dx / d) * bend, y: base.y + (dy / d) * bend * 1.2 }, control };
}

export function drawAngler(ctx, spot, sky, holding) {
  const feet = spot.scenery === 'pier' ? WATER_Y - 48 : WATER_Y - 56;
  const shade = (1 - sky.light) * 0.65;
  const coat = mixColor(spot.scenery === 'pier' ? '#d0a030' : '#556b3a', '#06080c', shade);
  const trousers = mixColor('#3a3a48', '#06080c', shade);
  const skin = mixColor('#d8a880', '#20140c', shade);
  const hat = mixColor('#6a4a2a', '#06080c', shade);
  const x = 108;
  ctx.fillStyle = trousers;
  ctx.fillRect(x - 12, feet - 50, 10, 50);
  ctx.fillRect(x + 2, feet - 50, 10, 50);
  ctx.fillStyle = '#1a1410';
  ctx.fillRect(x - 15, feet - 6, 14, 6);
  ctx.fillRect(x + 2, feet - 6, 16, 6);
  ctx.fillStyle = coat;
  ctx.beginPath();
  ctx.moveTo(x - 18, feet - 46);
  ctx.lineTo(x - 14, feet - 108);
  ctx.quadraticCurveTo(x, feet - 116, x + 16, feet - 106);
  ctx.lineTo(x + 20, feet - 46);
  ctx.closePath();
  ctx.fill();
  // arms reaching to the rod butt
  ctx.strokeStyle = coat;
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x + 8, feet - 100);
  ctx.quadraticCurveTo(x + 30, feet - 80, ROD_BUTT.x - 4, ROD_BUTT.y + (holding ? 4 : 0));
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x - 6, feet - 98);
  ctx.quadraticCurveTo(x + 18, feet - 64, ROD_BUTT.x - 18, ROD_BUTT.y + 18);
  ctx.stroke();
  ctx.lineCap = 'butt';
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(x + 2, feet - 124, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = hat;
  ctx.beginPath();
  ctx.ellipse(x + 2, feet - 132, 24, 6, -0.05, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 10, feet - 148, 24, 16);
}

export function drawRod(ctx, shape) {
  ctx.strokeStyle = '#3a2410';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(ROD_BUTT.x - 22, ROD_BUTT.y + 22);
  ctx.lineTo(ROD_BUTT.x, ROD_BUTT.y);
  ctx.stroke();
  ctx.strokeStyle = '#8a5a2a';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(ROD_BUTT.x, ROD_BUTT.y);
  ctx.quadraticCurveTo(shape.control.x, shape.control.y, shape.tip.x, shape.tip.y);
  ctx.stroke();
  ctx.fillStyle = '#c0c4c8';
  ctx.beginPath();
  ctx.arc(ROD_BUTT.x - 8, ROD_BUTT.y + 8, 7, 0, Math.PI * 2);
  ctx.fill();
}

/** The line from the rod tip to `end`, sagging by the tension ratio, coloured by it. */
export function drawLine(ctx, tip, end, ratio, baseColor) {
  const sag = lineSag(ratio);
  const mid = { x: (tip.x + end.x) / 2, y: (tip.y + end.y) / 2 + sag * Math.min(160, Math.hypot(end.x - tip.x, end.y - tip.y) * 0.3) };
  ctx.strokeStyle = ratio > 0.5 ? tensionColor(ratio) : baseColor;
  ctx.lineWidth = ratio > 0.8 ? 3.4 : ratio > 0.5 ? 2.8 : 2.2;
  if (ratio > 0.8) {
    ctx.shadowColor = tensionColor(ratio);
    ctx.shadowBlur = 8;
  }
  ctx.beginPath();
  ctx.moveTo(tip.x, tip.y);
  ctx.quadraticCurveTo(mid.x, mid.y, end.x, end.y);
  ctx.stroke();
  ctx.shadowBlur = 0;
}

export function drawFloat(ctx, x, y, dip) {
  const sink = dip * 18;
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 12, y - 40, 24, 40 + 2);
  ctx.clip();
  ctx.fillStyle = '#f4f0e8';
  ctx.beginPath();
  ctx.ellipse(x, y + sink + 2, 6, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8402a';
  ctx.beginPath();
  ctx.ellipse(x, y + sink - 6, 5, 7, 0, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x - 1.5, y + sink - 22, 3, 12);
  ctx.restore();
}
