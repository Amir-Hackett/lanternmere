// One frame of Lanternmere: sky, far shore, water and its life, the hooked fish on the end of the
// line, the angler and rod, the HUD at the edges, then whichever screen or card is up. The
// 1280x720 stage is scaled to fit the window.
import { skyPaletteAt } from './day-clock.js';
import { spotById } from './fishing-spots.js';
import { currentLine, currentRod } from './gear-shop.js';
import { flightPoint, FLIGHT_SECONDS } from './cast-power.js';
import { floatPoint, hookedFishPoint } from './fishing-day.js';
import { drawSky } from './render-sky.js';
import { drawEffects, drawWater, surfaceWave } from './render-water.js';
import { drawBank, drawFarShore, drawNearScenery } from './render-scenery.js';
import { drawAngler, drawFloat, drawLine, drawRod, rodShape } from './render-angler.js';
import { drawFish } from './render-fish.js';
import { SPECIES } from './fish-species.js';
import { drawHud, drawInstrument, drawMessage } from './hud.js';
import { drawCatchCard, drawDayLog, drawMapScreen, drawSeasonEnd } from './render-panels.js';
import { metresToX, VIEW, WATER_Y } from './scene-layout.js';

function drawHookedFish(ctx, s, spot, point, t) {
  const f = s.fight;
  const running = f.mode === 'run' || f.mode === 'tell';
  const beatSpeed = running ? 22 : f.mode === 'turn' ? 14 : 6;
  const facing = f.mode === 'turn' || f.mode === 'rest' ? -1 : 1;
  const length = 96 + 150 * Math.min(1, Math.sqrt(f.weight / 6));
  const shake = f.mode === 'tell' ? Math.sin(t * 60) * 5 : 0;
  // a pale halo of stirred water so the fish reads against the deep
  const halo = ctx.createRadialGradient(point.x, point.y, 4, point.x, point.y, length * 0.9);
  halo.addColorStop(0, 'rgba(200,235,255,0.32)');
  halo.addColorStop(1, 'rgba(200,235,255,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(point.x - length, point.y - length, length * 2, length * 2);
  // bubbles streaming up from the struggle
  ctx.fillStyle = 'rgba(235,250,255,0.55)';
  for (let i = 0; i < 9; i += 1) {
    const rise = (t * 60 + i * 37) % 120;
    ctx.beginPath();
    ctx.arc(point.x + Math.sin(i * 2.1 + t * 3) * length * 0.3, point.y - 10 - rise, 1.5 + (i % 3), 0, Math.PI * 2);
    ctx.fill();
  }
  drawFish(ctx, f.speciesId, point.x + shake, point.y, length, { facing, beat: Math.sin(t * beatSpeed), tilt: running ? 0.25 : facing === -1 ? -0.15 : 0.05 });
  if (running) {
    ctx.strokeStyle = 'rgba(230,245,255,0.5)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(point.x - length * (0.6 + i * 0.2), point.y - 10 + i * 10);
      ctx.lineTo(point.x - length * (0.9 + i * 0.25), point.y - 14 + i * 12);
      ctx.stroke();
    }
  }
  // the surface V where the line enters the water
  const cutX = point.x - (point.y - WATER_Y) * 0.35;
  ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cutX - 18, WATER_Y + 2 + surfaceWave(spot, cutX, t));
  ctx.lineTo(cutX, WATER_Y - 2);
  ctx.lineTo(cutX + 18, WATER_Y + 2 + surfaceWave(spot, cutX, t));
  ctx.stroke();
  const L = length * SPECIES[f.speciesId].look.length;
  const tilt = running ? 0.25 : facing === -1 ? -0.15 : 0.05;
  return { x: point.x + shake + Math.cos(tilt) * L * 0.48 * facing, y: point.y + Math.sin(tilt) * L * 0.48 };
}

/** The "!" that jumps up over the float when the fish takes it. */
function drawBiteCallout(ctx, x, y, time) {
  const pop = Math.min(1, time * 6);
  const by = y - 70 - Math.sin(Math.min(1, time * 4) * Math.PI) * 12;
  ctx.fillStyle = `rgba(255,236,96,${pop})`;
  ctx.strokeStyle = 'rgba(40,20,0,0.8)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, by, 22 * pop, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2a1400';
  ctx.font = `bold ${Math.round(32 * pop)}px "Trebuchet MS", system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('!', x, by + 1);
  ctx.textBaseline = 'alphabetic';
}

export function drawFrame(ctx, s) {
  const t = s.t;
  const spot = spotById(s.spotId);
  const sky = skyPaletteAt(s.minute);
  drawSky(ctx, sky, t);
  drawFarShore(ctx, spot, sky, t);
  drawWater(ctx, spot, sky, t);
  drawNearScenery(ctx, spot, sky, t);

  const line = currentLine(s.tackle);
  const rod = currentRod(s.tackle);
  let end = null;
  let ratio = 0.3;
  const fishPoint = hookedFishPoint(s);
  if (s.phase === 'fight' && fishPoint) {
    end = drawHookedFish(ctx, s, spot, fishPoint, t);
    ratio = s.fight.tension / line.strength;
  } else if (s.phase === 'waiting' || s.phase === 'bite') {
    const p = floatPoint(s);
    end = { x: p.x, y: p.y + surfaceWave(spot, p.x, t) };
  }
  drawEffects(ctx, s.effects);
  drawBank(ctx, spot, sky, t);
  drawAngler(ctx, spot, sky, s.held);
  const shape = rodShape(s.phase, s.charge, end, s.phase === 'fight' ? ratio : 0.1, rod.flex);
  drawRod(ctx, shape);
  if (s.screen === 'bank') {
    if (s.phase === 'flying') {
      const target = { x: metresToX(s.castMetres), y: WATER_Y };
      const p = flightPoint(Math.min(1, s.phaseTime / FLIGHT_SECONDS), shape.tip, target);
      drawLine(ctx, shape.tip, p, 0.2, line.color);
      ctx.fillStyle = '#e8402a';
      ctx.beginPath();
      ctx.arc(p.x, p.y, 5, 0, Math.PI * 2);
      ctx.fill();
    } else if (end) {
      drawLine(ctx, shape.tip, end, s.phase === 'fight' ? ratio : 0.15, line.color);
      if (s.phase !== 'fight') {
        const dip = s.phase === 'bite' ? Math.min(1.4, 0.6 + s.phaseTime * 3) : s.floatDip;
        drawFloat(ctx, end.x, end.y, dip);
        if (s.phase === 'bite') drawBiteCallout(ctx, end.x, end.y, s.phaseTime);
      }
    } else {
      // the float hanging from the tip, ready to cast
      drawLine(ctx, shape.tip, { x: shape.tip.x + 4, y: shape.tip.y + 40 }, 0.6, line.color);
      drawFloat(ctx, shape.tip.x + 4, shape.tip.y + 58, 0);
    }
  }

  if (s.screen === 'bank') {
    drawHud(ctx, s);
    drawInstrument(ctx, s);
    if (s.phase === 'landed') drawCatchCard(ctx, s);
  } else if (s.screen === 'map') drawMapScreen(ctx, s);
  else if (s.screen === 'log') drawDayLog(ctx, s);
  else if (s.screen === 'season') drawSeasonEnd(ctx, s);
  drawMessage(ctx, s);
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const view = { scale: 1, x: 0, y: 0 };
  function resize() {
    const ratio = window.devicePixelRatio || 1;
    canvas.width = Math.round(window.innerWidth * ratio);
    canvas.height = Math.round(window.innerHeight * ratio);
    view.scale = Math.min(canvas.width / VIEW.width, canvas.height / VIEW.height);
    view.x = (canvas.width - VIEW.width * view.scale) / 2;
    view.y = (canvas.height - VIEW.height * view.scale) / 2;
  }
  resize();
  window.addEventListener('resize', resize);
  return {
    draw(s) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = '#05080f';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(view.scale, 0, 0, view.scale, view.x, view.y);
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, VIEW.width, VIEW.height);
      ctx.clip();
      drawFrame(ctx, s);
      ctx.restore();
    },
    /** A window point in stage coordinates. */
    toStage(clientX, clientY) {
      const ratio = window.devicePixelRatio || 1;
      return { x: (clientX * ratio - view.x) / view.scale, y: (clientY * ratio - view.y) / view.scale };
    },
  };
}
