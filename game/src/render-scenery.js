// Each water's own scenery: the far shore's silhouette in the hour's colour, then the pond's reeds
// and lilies, the river's stone bridge and rocks, or the sea's lighthouse and the pier's planks;
// and the near bank the angler stands on, with the lantern that gives Lanternmere its name.
import { mixColor } from './day-clock.js';
import { BANK_EDGE, VIEW, WATER_Y } from './scene-layout.js';

export function drawFarShore(ctx, spot, sky, t) {
  const y = WATER_Y;
  const far = mixColor(sky.shore, sky.horizon, 0.35);
  ctx.fillStyle = far;
  ctx.beginPath();
  ctx.moveTo(0, y);
  for (let x = 0; x <= VIEW.width; x += 32) ctx.lineTo(x, y - 46 - Math.sin(x * 0.006 + spot.depthMax) * 26 - Math.sin(x * 0.019) * 8);
  ctx.lineTo(VIEW.width, y);
  ctx.fill();
  ctx.fillStyle = sky.shore;
  if (spot.scenery !== 'pier') {
    // tree line
    for (let x = 0; x < VIEW.width; x += 22) {
      const h = 22 + ((x * 13) % 30);
      ctx.beginPath();
      ctx.moveTo(x - 12, y - 8);
      ctx.lineTo(x, y - 8 - h);
      ctx.lineTo(x + 12, y - 8);
      ctx.fill();
    }
    ctx.fillRect(0, y - 10, VIEW.width, 10);
  } else {
    // sea horizon with a headland and lighthouse
    ctx.beginPath();
    ctx.moveTo(860, y);
    ctx.quadraticCurveTo(1000, y - 70, 1280, y - 80);
    ctx.lineTo(1280, y);
    ctx.fill();
    const lx = 1130;
    ctx.fillStyle = mixColor(sky.shore, '#e8e0d0', sky.light * 0.6);
    ctx.fillRect(lx - 9, y - 150, 18, 74);
    ctx.fillStyle = '#b03a2e';
    ctx.fillRect(lx - 9, y - 130, 18, 12);
    ctx.fillRect(lx - 9, y - 102, 18, 12);
    ctx.fillStyle = '#ffe9a0';
    ctx.fillRect(lx - 7, y - 160, 14, 10);
    if (sky.light < 0.6) {
      const a = Math.sin(t * 0.9);
      ctx.save();
      ctx.globalAlpha = (0.6 - sky.light) * 0.8;
      const beam = ctx.createLinearGradient(lx, 0, lx - 600 * Math.sign(a || 1), 0);
      beam.addColorStop(0, 'rgba(255,240,180,0.8)');
      beam.addColorStop(1, 'rgba(255,240,180,0)');
      ctx.fillStyle = beam;
      ctx.beginPath();
      ctx.moveTo(lx, y - 155);
      ctx.lineTo(lx - 600 * a, y - 185);
      ctx.lineTo(lx - 600 * a, y - 125);
      ctx.fill();
      ctx.restore();
    }
  }
  if (spot.scenery === 'river') drawBridge(ctx, sky);
}

function drawBridge(ctx, sky) {
  const y = WATER_Y;
  const stone = mixColor('#8a8270', sky.shore, 0.55);
  ctx.fillStyle = stone;
  ctx.fillRect(640, y - 120, 560, 26);
  for (const [cx, w] of [[760, 110], [960, 130], [1150, 90]]) {
    ctx.beginPath();
    ctx.moveTo(cx - w / 2 - 22, y - 94);
    ctx.lineTo(cx + w / 2 + 22, y - 94);
    ctx.lineTo(cx + w / 2 + 22, y);
    ctx.lineTo(cx + w / 2, y);
    ctx.arc(cx, y, w / 2, 0, Math.PI, true);
    ctx.lineTo(cx - w / 2 - 22, y);
    ctx.fill();
  }
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  for (let x = 650; x < 1200; x += 26) ctx.fillRect(x, y - 120, 2, 26);
  ctx.fillStyle = stone;
  for (let x = 640; x < 1200; x += 30) ctx.fillRect(x, y - 132, 18, 12);
}

/** Things standing in or on the near water, drawn over the water. */
export function drawNearScenery(ctx, spot, sky, t) {
  const dark = mixColor('#1a2a14', sky.shore, 0.4);
  if (spot.scenery === 'pond') {
    // lily pads and reeds at the far right
    for (let i = 0; i < 7; i += 1) {
      const x = 520 + ((i * 181) % 700);
      const y = WATER_Y + 6 + (i % 3) * 9;
      ctx.fillStyle = mixColor('#3a7a3a', sky.shore, 0.35);
      ctx.beginPath();
      ctx.ellipse(x, y, 22, 5, 0, 0.3, Math.PI * 2);
      ctx.lineTo(x, y);
      ctx.fill();
      if (i % 3 === 0) {
        ctx.fillStyle = '#f4c8d8';
        ctx.beginPath();
        ctx.arc(x + 4, y - 3, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.strokeStyle = dark;
    ctx.lineWidth = 3;
    for (let i = 0; i < 26; i += 1) {
      const x = 1150 + (i * 23) % 140;
      const h = 70 + (i * 37) % 70;
      const sway = Math.sin(t * 1.3 + i) * 5;
      ctx.beginPath();
      ctx.moveTo(x, WATER_Y + 12);
      ctx.quadraticCurveTo(x + sway, WATER_Y - h * 0.5, x + sway * 2, WATER_Y - h);
      ctx.stroke();
      if (i % 4 === 0) {
        ctx.fillStyle = mixColor('#5a3a20', sky.shore, 0.4);
        ctx.fillRect(x + sway * 2 - 3, WATER_Y - h - 4, 6, 20);
      }
    }
  } else if (spot.scenery === 'river') {
    ctx.fillStyle = mixColor('#4a4a44', sky.shore, 0.4);
    for (const [x, w] of [[620, 40], [880, 28], [1060, 50]]) {
      ctx.beginPath();
      ctx.ellipse(x, WATER_Y + 4, w, 14, 0, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.5)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(x + w, WATER_Y + 3);
      ctx.quadraticCurveTo(x + w + 18, WATER_Y + 1 + Math.sin(t * 6 + x) * 2, x + w + 34, WATER_Y + 5);
      ctx.stroke();
    }
  }
}

/** The near bank (or pier deck) under the angler, and the lantern on its post. */
export function drawBank(ctx, spot, sky, t) {
  const light = sky.light;
  if (spot.scenery === 'pier') {
    const wood = mixColor('#6a4a2a', '#0a0a10', (1 - light) * 0.6);
    ctx.fillStyle = mixColor('#3a2a1a', '#000000', (1 - light) * 0.6);
    for (const x of [30, 110, 190]) ctx.fillRect(x, WATER_Y - 20, 16, VIEW.height - WATER_Y + 20);
    ctx.fillStyle = wood;
    ctx.fillRect(0, WATER_Y - 48, BANK_EDGE + 20, 22);
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    for (let x = 0; x < BANK_EDGE + 20; x += 24) ctx.fillRect(x, WATER_Y - 48, 2, 22);
    ctx.fillStyle = wood;
    ctx.fillRect(BANK_EDGE + 8, WATER_Y - 90, 8, 44);
    ctx.fillRect(0, WATER_Y - 80, BANK_EDGE + 16, 6);
  } else {
    const grass = mixColor(spot.scenery === 'river' ? '#5a6a3a' : '#3f6a2e', '#05080a', (1 - light) * 0.7);
    const soil = mixColor('#4a3a28', '#05080a', (1 - light) * 0.7);
    ctx.fillStyle = soil;
    ctx.beginPath();
    ctx.moveTo(0, WATER_Y - 52);
    ctx.lineTo(BANK_EDGE - 30, WATER_Y - 46);
    ctx.quadraticCurveTo(BANK_EDGE + 10, WATER_Y - 30, BANK_EDGE + 24, WATER_Y + 30);
    ctx.lineTo(BANK_EDGE - 10, VIEW.height);
    ctx.lineTo(0, VIEW.height);
    ctx.fill();
    ctx.fillStyle = grass;
    ctx.beginPath();
    ctx.moveTo(0, WATER_Y - 60);
    ctx.lineTo(BANK_EDGE - 30, WATER_Y - 54);
    ctx.quadraticCurveTo(BANK_EDGE + 6, WATER_Y - 44, BANK_EDGE + 14, WATER_Y - 20);
    ctx.lineTo(BANK_EDGE - 20, WATER_Y - 30);
    ctx.lineTo(0, WATER_Y - 36);
    ctx.fill();
    ctx.strokeStyle = grass;
    ctx.lineWidth = 2;
    for (let x = 4; x < BANK_EDGE; x += 7) {
      ctx.beginPath();
      ctx.moveTo(x, WATER_Y - 56);
      ctx.lineTo(x + Math.sin(t + x) * 3 + 2, WATER_Y - 66 - (x * 7) % 10);
      ctx.stroke();
    }
  }
  drawLantern(ctx, 40, WATER_Y - 54, sky, t);
}

function drawLantern(ctx, x, groundY, sky, t) {
  ctx.fillStyle = '#1c1812';
  ctx.fillRect(x - 3, groundY - 96, 6, 96);
  ctx.fillRect(x - 3, groundY - 96, 26, 5);
  const lx = x + 20;
  const ly = groundY - 76;
  const on = 1 - sky.light;
  if (on > 0.2) {
    const flicker = 0.85 + 0.15 * Math.sin(t * 11) * Math.sin(t * 7.3);
    const glow = ctx.createRadialGradient(lx, ly, 2, lx, ly, 150);
    glow.addColorStop(0, `rgba(255,200,110,${0.55 * on * flicker})`);
    glow.addColorStop(1, 'rgba(255,170,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 150, ly - 150, 300, 300);
  }
  ctx.fillStyle = '#2a2218';
  ctx.fillRect(lx - 9, ly - 14, 18, 26);
  ctx.fillStyle = on > 0.2 ? '#ffd27a' : '#8a7a58';
  ctx.fillRect(lx - 6, ly - 10, 12, 18);
}
