// The full screens and cards: the map of the three waters, the catch card when a fish lands (the
// fish held up large, its size matching its weight, the weight counting up), the end-of-day almanac
// with the tackle shop, and the season's end.
import { SPOTS } from './fishing-spots.js';
import { SPECIES } from './fish-species.js';
import { shopShelf } from './gear-shop.js';
import { almanacTip, summarizeDay } from './catch-log.js';
import { drawFish } from './render-fish.js';
import { FONT, label, panel } from './hud.js';
import { CONTINUE_BUTTON, CUP_TARGET, SEASON_DAYS, shelfRowRect, spotCardRect } from './scene-layout.js';

function wrap(ctx, text, x, y, width, lineHeight, size, color) {
  ctx.font = `${size}px ${FONT}`;
  const words = text.split(' ');
  let line = '';
  let yy = y;
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (ctx.measureText(next).width > width && line) {
      label(ctx, line, x, yy, size, color);
      line = word;
      yy += lineHeight;
    } else line = next;
  }
  if (line) label(ctx, line, x, yy, size, color);
}

function dim(ctx, alpha) {
  ctx.fillStyle = `rgba(6,10,20,${alpha})`;
  ctx.fillRect(0, 0, 1280, 720);
}

export function drawMapScreen(ctx, s) {
  dim(ctx, 0.55);
  label(ctx, 'LANTERNMERE', 640, 120, 64, '#ffe0a0', 'center', 'bold');
  label(ctx, `An angler's season · Day ${s.day} of ${SEASON_DAYS} · Win the Lanternmere Cup: earn ${CUP_TARGET} coins`, 640, 162, 20, '#e8eef4', 'center');
  label(ctx, 'Choose your water  (1 2 3 or click)', 640, 220, 18, '#ffd890', 'center', 'bold');
  SPOTS.forEach((spot, i) => {
    const r = spotCardRect(i);
    const open = s.tackle.permits.includes(spot.id);
    panel(ctx, r.x, r.y, r.w, r.h, 0.8);
    const g = ctx.createLinearGradient(0, r.y + 14, 0, r.y + 124);
    g.addColorStop(0, spot.water.shallow);
    g.addColorStop(1, spot.water.deep);
    ctx.fillStyle = g;
    ctx.fillRect(r.x + 14, r.y + 14, r.w - 28, 110);
    const ids = spot.table.map((row) => row.id);
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.x + 14, r.y + 14, r.w - 28, 110);
    ctx.clip();
    drawFish(ctx, ids[ids.length - 1], r.x + r.w / 2 + 40, r.y + 80, 120 / SPECIES[ids[ids.length - 1]].look.length, { facing: -1, beat: 0.3 });
    drawFish(ctx, ids[0], r.x + 90, r.y + 52, 70, { facing: 1, beat: -0.2 });
    ctx.restore();
    label(ctx, `${i + 1}  ${spot.name}`, r.x + 18, r.y + 154, 22, '#ffffff', 'left', 'bold');
    wrap(ctx, spot.blurb, r.x + 18, r.y + 182, r.w - 36, 20, 15, '#c8d4e0');
    wrap(ctx, ids.map((id) => SPECIES[id].name).join(' · '), r.x + 18, r.y + 242, r.w - 36, 18, 13, '#9fd4ff');
    label(ctx, open ? 'Open' : `Locked - permit ${spot.permit}c at the shop`, r.x + 18, r.y + r.h - 14, 15, open ? '#8af0a0' : '#ff9a7a', 'left', 'bold');
  });
}

/** The catch card: the landed fish held up large, its size matching its weight, numbers counting up. */
export function drawCatchCard(ctx, s) {
  const c = s.landed;
  if (!c) return;
  const species = SPECIES[c.speciesId];
  const k = Math.min(1, s.phaseTime / 1.2);
  const ease = 1 - Math.pow(1 - k, 3);
  const maxW = species.weight[1];
  const length = (170 + 250 * Math.min(1, Math.sqrt(c.weight / maxW))) / Math.max(1, species.look.length * 0.85);
  panel(ctx, 250, 112, 780, 300, 0.78);
  // a soft spotlight behind the catch
  const glow = ctx.createRadialGradient(640, 226, 10, 640, 226, 300);
  glow.addColorStop(0, 'rgba(255,230,160,0.28)');
  glow.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(252, 114, 776, 296);
  const swing = Math.sin(s.phaseTime * 3) * 0.06 * (1 - k * 0.6);
  drawFish(ctx, c.speciesId, 640, 222, length, { facing: 1, tilt: swing - 0.05, beat: Math.sin(s.phaseTime * 9) * (1 - k) });
  label(ctx, species.name, 640, 352, 40, '#ffffff', 'center', 'bold');
  label(ctx, `${(c.weight * ease).toFixed(2)} kg`, 450, 392, 30, '#ffe070', 'center', 'bold');
  label(ctx, `+${Math.round(c.value * ease)} coins`, 640, 392, 30, '#8af0a0', 'center', 'bold');
  label(ctx, `Catch #${s.log.day.length} today`, 830, 392, 26, '#9fd4ff', 'center', 'bold');
  const first = s.log.season[c.speciesId] && Object.keys(s.log.season).length > 0 && s.log.day.filter((e) => e.speciesId === c.speciesId).length === 1;
  if (first) label(ctx, 'NEW in your almanac', 1010, 140, 16, '#ffd36a', 'right', 'bold');
  if (s.phaseTime > 1) label(ctx, 'Click or SPACE to fish on', 640, 438, 16, '#e8eef4', 'center');
}

export function drawDayLog(ctx, s) {
  dim(ctx, 0.7);
  const sum = summarizeDay(s.log);
  panel(ctx, 60, 60, 620, 600, 0.85);
  label(ctx, `Almanac · Day ${s.day} of ${SEASON_DAYS}`, 84, 104, 30, '#ffe0a0', 'left', 'bold');
  label(ctx, 'Species', 150, 146, 15, '#c8d4e0', 'left', 'bold');
  label(ctx, 'Count', 330, 146, 15, '#c8d4e0', 'right', 'bold');
  label(ctx, 'Best', 430, 146, 15, '#c8d4e0', 'right', 'bold');
  label(ctx, 'Best at', 448, 146, 15, '#c8d4e0', 'left', 'bold');
  label(ctx, 'Coins', 650, 146, 15, '#c8d4e0', 'right', 'bold');
  sum.rows.slice(0, 8).forEach((row, i) => {
    const y = 186 + i * 50;
    ctx.fillStyle = i % 2 ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.08)';
    ctx.fillRect(76, y - 30, 588, 46);
    drawFish(ctx, row.speciesId, 110, y - 7, 44 / SPECIES[row.speciesId].look.length, { facing: 1 });
    label(ctx, row.name, 150, y, 20, '#ffffff', 'left', 'bold');
    label(ctx, `${row.count}`, 330, y, 20, '#ffffff', 'right');
    label(ctx, `${row.best.toFixed(2)} kg`, 430, y, 20, '#ffe070', 'right');
    label(ctx, row.where, 448, y, 14, '#9fd4ff');
    label(ctx, `${row.coins}c`, 650, y, 20, '#8af0a0', 'right', 'bold');
  });
  if (sum.rows.length === 0) label(ctx, 'No fish today. Tomorrow is another day.', 370, 220, 18, '#c8d4e0', 'center');
  ctx.fillStyle = 'rgba(255,230,170,0.4)';
  ctx.fillRect(84, 590, 572, 2);
  label(ctx, `Day total: ${sum.coins} coins · ${sum.count} fish · ${sum.lost} lost`, 84, 620, 22, '#ffffff', 'left', 'bold');
  const progress = Math.min(1, s.log.seasonCoins / CUP_TARGET);
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.fillRect(84, 634, 572, 12);
  ctx.fillStyle = '#ffd36a';
  ctx.fillRect(84, 634, 572 * progress, 12);
  label(ctx, `Cup ${s.log.seasonCoins}/${CUP_TARGET}`, 656, 620, 15, '#ffd36a', 'right');

  panel(ctx, 700, 60, 510, 600, 0.85);
  label(ctx, 'Tackle Shop', 724, 104, 30, '#ffe0a0', 'left', 'bold');
  label(ctx, `Purse ${s.purse} coins`, 1188, 104, 20, '#ffd36a', 'right', 'bold');
  label(ctx, 'Press 1-8 or click to buy · rods reach far water, lines hold big fish', 724, 136, 13, '#c8d4e0');
  wrap(ctx, almanacTip(s.log, s.day), 724, 166, 462, 18, 14, '#ffd890');
  shopShelf(s.tackle).forEach((item, i) => {
    const r = shelfRowRect(i);
    const afford = !item.owned && item.price <= s.purse;
    ctx.fillStyle = item.owned ? 'rgba(120,200,140,0.14)' : afford ? 'rgba(255,220,120,0.14)' : 'rgba(255,255,255,0.05)';
    ctx.beginPath();
    ctx.roundRect(r.x, r.y, r.w, r.h, 8);
    ctx.fill();
    label(ctx, `${i + 1}`, r.x + 16, r.y + 29, 18, '#ffd890', 'left', 'bold');
    label(ctx, item.name, r.x + 42, r.y + 22, 18, '#ffffff', 'left', 'bold');
    label(ctx, item.detail, r.x + 42, r.y + 39, 13, '#c8d4e0');
    label(ctx, item.owned ? 'Owned' : `${item.price}c`, r.x + r.w - 14, r.y + 29, 18, item.owned ? '#8af0a0' : afford ? '#ffd36a' : '#8a8a8a', 'right', 'bold');
  });
  const b = CONTINUE_BUTTON;
  ctx.fillStyle = '#e8a83a';
  ctx.beginPath();
  ctx.roundRect(b.x, b.y - 30, b.w, b.h, 10);
  ctx.fill();
  label(ctx, s.day >= SEASON_DAYS ? 'End the season  (Enter)' : 'Sleep, fish tomorrow  (Enter)', b.x + b.w / 2, b.y + 2, 18, '#1a1006', 'center', 'bold');
}

export function drawSeasonEnd(ctx, s) {
  dim(ctx, 0.75);
  const won = s.result === 'won';
  panel(ctx, 240, 120, 800, 470, 0.88);
  label(ctx, won ? 'The Lanternmere Cup is yours!' : 'The Cup goes to another angler', 640, 200, 40, won ? '#ffd36a' : '#ff9a7a', 'center', 'bold');
  label(ctx, `Season coins ${s.log.seasonCoins} of ${CUP_TARGET}`, 640, 250, 24, '#ffffff', 'center');
  label(ctx, `Species in your almanac: ${Object.keys(s.log.season).length} of ${Object.keys(SPECIES).length}`, 640, 286, 20, '#9fd4ff', 'center');
  const best = Object.entries(s.log.season).sort((a, b) => b[1].weight - a[1].weight).slice(0, 4);
  best.forEach(([id, rec], i) => {
    const x = 340 + i * 200;
    drawFish(ctx, id, x, 370, 110, { facing: 1 });
    label(ctx, SPECIES[id].name, x, 430, 16, '#ffffff', 'center', 'bold');
    label(ctx, `${rec.weight.toFixed(2)} kg`, x, 452, 15, '#ffe070', 'center');
  });
  label(ctx, 'Press Enter or click for a new season', 640, 540, 18, '#e8eef4', 'center');
}
