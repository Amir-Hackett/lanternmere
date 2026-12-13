// The water: a surface coloured by the hour and the water's own tint, the sun's or moon's shimmering
// reflection, wave lines that move with the river's current or the sea's swell, depth bands that
// darken toward the bottom, light shafts by day, weed and rocks on the bed, fish glimpsed in the
// deep, and the rings and spray of water-effects.js.
import { mixColor } from './day-clock.js';
import { drawFish } from './render-fish.js';
import { sunPosition } from './render-sky.js';
import { VIEW, WATER_Y } from './scene-layout.js';

/** The surface height offset at x, time t: swell for the sea, ripples elsewhere. */
export function surfaceWave(spot, x, t) {
  return Math.sin(x * 0.018 + t * 1.6) * (1.2 + spot.swell * 4) + Math.sin(x * 0.047 - t * 2.3) * 0.8;
}

export function drawWater(ctx, spot, sky, t) {
  const top = WATER_Y;
  const surface = mixColor(sky.surface, spot.water.shallow, 0.45);
  const mid = mixColor(spot.water.shallow, spot.water.deep, 0.35 + (1 - sky.light) * 0.4);
  const deep = mixColor(spot.water.deep, '#000000', (1 - sky.light) * 0.5);
  const grad = ctx.createLinearGradient(0, top, 0, VIEW.height);
  grad.addColorStop(0, surface);
  grad.addColorStop(0.18, mid);
  grad.addColorStop(1, deep);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  for (let x = 0; x <= VIEW.width; x += 16) ctx.lineTo(x, top + surfaceWave(spot, x, t));
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.closePath();
  ctx.fill();

  // depth bands: three steps darker toward the bed
  for (let band = 1; band <= 3; band += 1) {
    const y = top + 40 + band * 70;
    ctx.fillStyle = `rgba(0,10,20,${0.07 * band})`;
    ctx.fillRect(0, y, VIEW.width, VIEW.height - y);
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    ctx.fillRect(0, y, VIEW.width, 2);
  }

  // light shafts by day
  if (sky.light > 0.6) {
    ctx.save();
    ctx.globalAlpha = (sky.light - 0.6) * 0.35;
    for (let i = 0; i < 7; i += 1) {
      const x = ((i * 213 + t * 9) % (VIEW.width + 200)) - 100;
      const shaft = ctx.createLinearGradient(0, top, 0, top + 260);
      shaft.addColorStop(0, 'rgba(255,255,230,0.9)');
      shaft.addColorStop(1, 'rgba(255,255,230,0)');
      ctx.fillStyle = shaft;
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x + 40, top);
      ctx.lineTo(x + 110, top + 280);
      ctx.lineTo(x + 50, top + 280);
      ctx.fill();
    }
    ctx.restore();
  }

  drawBed(ctx, spot, sky, t);
  drawReflection(ctx, spot, sky, t);

  // surface wave lines, drifting with the current
  ctx.strokeStyle = `rgba(255,255,255,${0.12 + sky.light * 0.12})`;
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 40; i += 1) {
    const row = i % 5;
    const y = top + 8 + row * row * 5;
    const len = 20 + (i * 13) % 40 - row * 2;
    const drift = t * (14 + spot.current * 50) * (1 + row * 0.2);
    const x = ((i * 157 + drift) % (VIEW.width + 100)) - 50;
    ctx.beginPath();
    ctx.moveTo(x, y + surfaceWave(spot, x, t));
    ctx.lineTo(x + len, y + surfaceWave(spot, x + len, t));
    ctx.stroke();
  }
}

function drawReflection(ctx, spot, sky, t) {
  let x = null;
  let color = null;
  if (sky.sun !== null) {
    x = sunPosition(sky.sun).x;
    color = '255,230,170';
  } else if (sky.moon !== null) {
    x = 1180 - sky.moon * 900;
    color = '225,232,255';
  }
  if (x === null) return;
  for (let i = 0; i < 18; i += 1) {
    const y = WATER_Y + 4 + i * 6;
    const w = (60 - i * 2.2) * (0.6 + 0.4 * Math.sin(t * 3 + i * 1.7));
    ctx.fillStyle = `rgba(${color},${0.55 - i * 0.028})`;
    ctx.fillRect(x - w / 2 + Math.sin(t * 2 + i) * 6, y, w, 2.5);
  }
}

const AMBIENT = [
  { id: 0, depth: 0.55, speed: 18, size: 54, phase: 0 },
  { id: 1, depth: 0.8, speed: -12, size: 74, phase: 500 },
  { id: 2, depth: 0.35, speed: 24, size: 40, phase: 900 },
];

function drawBed(ctx, spot, sky, t) {
  const bedY = VIEW.height - 28;
  ctx.fillStyle = mixColor(spot.water.deep, '#000000', 0.4);
  ctx.beginPath();
  ctx.moveTo(0, VIEW.height);
  for (let x = 0; x <= VIEW.width; x += 40) ctx.lineTo(x, bedY + Math.sin(x * 0.013) * 10 + Math.sin(x * 0.051) * 4);
  ctx.lineTo(VIEW.width, VIEW.height);
  ctx.fill();
  // weed fronds swaying
  ctx.strokeStyle = spot.water.weed;
  ctx.lineWidth = 4;
  for (let i = 0; i < 26; i += 1) {
    const x = 240 + ((i * 137) % 1040);
    const h = 40 + ((i * 71) % 90);
    const sway = Math.sin(t * 1.2 + i) * 12 + spot.current * 14;
    ctx.beginPath();
    ctx.moveTo(x, bedY + 6);
    ctx.quadraticCurveTo(x + sway * 0.5, bedY - h * 0.5, x + sway, bedY - h);
    ctx.stroke();
  }
  // rocks
  ctx.fillStyle = 'rgba(20,24,28,0.75)';
  for (let i = 0; i < 9; i += 1) {
    const x = 300 + ((i * 263) % 960);
    ctx.beginPath();
    ctx.ellipse(x, bedY + 8, 20 + (i % 3) * 14, 12 + (i % 2) * 6, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  }
  // fish glimpsed in the deep, the water's own species
  const ids = spot.table.map((row) => row.id);
  for (const fish of AMBIENT) {
    const span = VIEW.width + 300;
    const x = (((fish.phase + t * fish.speed) % span) + span) % span - 150;
    const y = WATER_Y + 80 + fish.depth * 200 + Math.sin(t + fish.phase) * 8;
    drawFish(ctx, ids[fish.id % ids.length], x, y, fish.size, { facing: Math.sign(fish.speed), beat: Math.sin(t * 6 + fish.phase), silhouette: `rgba(0,12,20,${0.28 + (1 - sky.light) * 0.2})` });
  }
}

/** Rings, spray and the bite flash, from the session's effect list. */
export function drawEffects(ctx, effects) {
  for (const e of effects) {
    const k = e.life / e.max;
    if (e.kind === 'ring') {
      ctx.strokeStyle = `rgba(240,250,255,${0.75 * (1 - k)})`;
      ctx.lineWidth = 2.5 * (1 - k) + 0.5;
      ctx.beginPath();
      ctx.ellipse(e.x, e.y + 2, e.size * k + 4, (e.size * k + 4) * 0.22, 0, 0, Math.PI * 2);
      ctx.stroke();
    } else if (e.kind === 'drop') {
      ctx.fillStyle = `rgba(235,248,255,${1 - k})`;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (e.kind === 'flash') {
      const r = e.size * (0.4 + k);
      const g = ctx.createRadialGradient(e.x, e.y, 0, e.x, e.y, r);
      g.addColorStop(0, `rgba(255,255,220,${0.9 * (1 - k)})`);
      g.addColorStop(1, 'rgba(255,255,220,0)');
      ctx.fillStyle = g;
      ctx.fillRect(e.x - r, e.y - r, r * 2, r * 2);
      ctx.strokeStyle = `rgba(255,250,200,${1 - k})`;
      ctx.lineWidth = 3;
      for (let i = 0; i < 8; i += 1) {
        const a = (i / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(e.x + Math.cos(a) * r * 0.35, e.y + Math.sin(a) * r * 0.35);
        ctx.lineTo(e.x + Math.cos(a) * r * 0.7, e.y + Math.sin(a) * r * 0.7);
        ctx.stroke();
      }
    }
  }
}
