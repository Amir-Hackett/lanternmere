// The heads-up display, kept to the sky's edges so the water stays clear: where and when (spot,
// day, clock and phase) top left, the count and the day's worth top right, and at the top centre
// the instrument the moment needs: the cast meter, the bite call, or the tension gauge with the
// fish's strength and what it is doing.
import { formatClock, phaseAt } from './day-clock.js';
import { spotById } from './fishing-spots.js';
import { currentLine, currentLure, currentRod } from './gear-shop.js';
import { fightAdvice } from './reel-fight.js';
import { SPECIES } from './fish-species.js';
import { todaysValue } from './fishing-day.js';
import { CUP_TARGET, SEASON_DAYS } from './scene-layout.js';

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

export function panel(ctx, x, y, w, h, alpha = 0.62) {
  ctx.fillStyle = `rgba(10,16,26,${alpha})`;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,230,170,0.35)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

export function label(ctx, text, x, y, size, color, align = 'left', weight = '') {
  ctx.font = `${weight} ${size}px ${FONT}`;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(text, x, y);
}

function phaseIcon(ctx, phaseId, x, y) {
  if (phaseId === 'night') {
    ctx.fillStyle = '#e8ecff';
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1a2040';
    ctx.beginPath();
    ctx.arc(x + 4, y - 3, 7, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  ctx.fillStyle = phaseId === 'day' ? '#ffe070' : '#ff9a50';
  ctx.beginPath();
  ctx.arc(x, y, 7, 0, Math.PI * 2);
  ctx.fill();
  if (phaseId !== 'day') {
    ctx.fillStyle = 'rgba(10,16,26,0.9)';
    ctx.fillRect(x - 9, y + 2, 18, 8);
  }
}

export function drawHud(ctx, s) {
  const spot = spotById(s.spotId);
  const phase = phaseAt(s.minute);
  panel(ctx, 14, 12, 336, 88);
  label(ctx, spot.name, 28, 40, 22, '#fff4dc', 'left', 'bold');
  phaseIcon(ctx, phase.id, 36, 63);
  label(ctx, `${formatClock(s.minute)}  ${phase.label}  ·  Day ${s.day} of ${SEASON_DAYS}`, 52, 69, 17, '#ffd890');
  const rod = currentRod(s.tackle);
  const line = currentLine(s.tackle);
  const lure = currentLure(s.tackle);
  label(ctx, `${rod.name} ${rod.reach}m · ${line.name} ${line.strength}kg · ${lure.name}`, 28, 91, 13, '#c8d4e0');

  panel(ctx, 1012, 12, 254, 88);
  drawFishIcon(ctx, 1036, 42);
  label(ctx, `Catch ${s.log.day.length}`, 1056, 49, 26, '#ffffff', 'left', 'bold');
  label(ctx, `Today ${todaysValue(s)}c`, 1252, 46, 18, '#ffd36a', 'right', 'bold');
  label(ctx, `Purse ${s.purse}c`, 1028, 88, 15, '#c8d4e0');
  label(ctx, `Cup ${s.log.seasonCoins}/${CUP_TARGET}`, 1252, 88, 15, '#9fe0b0', 'right');
}

function drawFishIcon(ctx, x, y) {
  ctx.fillStyle = '#9fd4ff';
  ctx.beginPath();
  ctx.ellipse(x, y, 13, 7, 0, 0, Math.PI * 2);
  ctx.moveTo(x - 10, y);
  ctx.lineTo(x - 20, y - 8);
  ctx.lineTo(x - 20, y + 8);
  ctx.fill();
}

/** The top-centre instrument for the current phase. */
export function drawInstrument(ctx, s) {
  const x = 380;
  const w = 610;
  if (s.phase === 'idle') {
    panel(ctx, x, 12, w, 52, 0.5);
    label(ctx, 'Hold SPACE or mouse to charge a cast · L lure · H wait an hour · M map', x + w / 2, 44, 15, '#e8eef4', 'center');
    return;
  }
  if (s.phase === 'charging') {
    panel(ctx, x, 12, w, 64);
    label(ctx, 'CAST POWER - release to cast', x + 18, 36, 15, '#ffe9b8', 'left', 'bold');
    const reach = currentRod(s.tackle).reach;
    label(ctx, `${Math.round(4 + s.charge * (reach - 4))} m`, x + w - 18, 36, 15, '#ffe9b8', 'right', 'bold');
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.fillRect(x + 18, 46, w - 36, 16);
    const g = ctx.createLinearGradient(x + 18, 0, x + w - 18, 0);
    g.addColorStop(0, '#6ad0ff');
    g.addColorStop(1, '#ffe070');
    ctx.fillStyle = g;
    ctx.fillRect(x + 18, 46, (w - 36) * s.charge, 16);
    return;
  }
  if (s.phase === 'waiting' || s.phase === 'flying') {
    panel(ctx, x, 12, w, 52, 0.5);
    label(ctx, 'Watch the float... strike when it goes under (not on a nibble)', x + w / 2, 44, 15, '#e8eef4', 'center');
    return;
  }
  if (s.phase === 'bite') {
    panel(ctx, x, 12, w, 60, 0.75);
    label(ctx, 'BITE!  STRIKE NOW!', x + w / 2, 54, 34, '#ffec60', 'center', 'bold');
    return;
  }
  if (s.phase === 'fight' && s.fight) drawTensionGauge(ctx, s, x, w);
}

function drawTensionGauge(ctx, s, x, w) {
  const f = s.fight;
  const strength = currentLine(s.tackle).strength;
  const ratio = Math.min(1.2, f.tension / strength);
  panel(ctx, x, 12, w, 104, 0.72);
  label(ctx, `${SPECIES[f.speciesId].name} on the line`, x + 18, 38, 20, '#ffffff', 'left', 'bold');
  label(ctx, `${f.distance.toFixed(1)} m out`, x + w - 18, 38, 16, '#c8d4e0', 'right');
  label(ctx, 'TENSION', x + 18, 64, 13, '#c8d4e0', 'left', 'bold');
  const bx = x + 96;
  const bw = w - 114;
  const g = ctx.createLinearGradient(bx, 0, bx + bw, 0);
  g.addColorStop(0, '#2fae6a');
  g.addColorStop(0.55, '#e8c040');
  g.addColorStop(0.85, '#f06a2a');
  g.addColorStop(1, '#e02828');
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(bx, 52, bw, 16);
  ctx.fillStyle = g;
  ctx.fillRect(bx, 52, bw * Math.min(1, ratio), 16);
  ctx.fillStyle = 'rgba(255,40,40,0.35)';
  ctx.fillRect(bx + bw * 0.9, 50, bw * 0.1, 20);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(bx + bw * Math.min(1, ratio) - 2, 48, 4, 24);
  label(ctx, 'FISH', x + 18, 92, 13, '#c8d4e0', 'left', 'bold');
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(bx, 82, bw * 0.45, 12);
  ctx.fillStyle = '#7ac8ff';
  ctx.fillRect(bx, 82, bw * 0.45 * f.stamina, 12);
  const moodColor = f.mode === 'rest' ? '#8af0a0' : f.mode === 'turn' ? '#80d8ff' : '#ff9a6a';
  label(ctx, fightAdvice(f), x + w - 18, 95, 18, moodColor, 'right', 'bold');
}

export function drawMessage(ctx, s) {
  if (!s.message) return;
  ctx.font = `bold 22px ${FONT}`;
  const w = ctx.measureText(s.message.text).width + 48;
  panel(ctx, 640 - w / 2, 132, w, 44, 0.75);
  label(ctx, s.message.text, 640, 162, 22, '#ffe2c0', 'center', 'bold');
}
