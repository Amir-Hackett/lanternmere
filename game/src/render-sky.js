// The sky over the water: a gradient from the hour's palette, the sun on its arc with a glow, the
// moon and stars after dusk, and slow clouds lit by the hour's light.
import { VIEW, WATER_Y } from './scene-layout.js';

const STARS = Array.from({ length: 90 }, (_, i) => ({ x: (i * 7919) % 1280, y: (i * 4243) % 300, r: (i % 5 === 0 ? 1.6 : 0.9) }));

export function sunPosition(arc) {
  return { x: 140 + arc * 1000, y: WATER_Y - Math.sin(arc * Math.PI) * 330 };
}

export function drawSky(ctx, sky, t) {
  const grad = ctx.createLinearGradient(0, 0, 0, WATER_Y);
  grad.addColorStop(0, sky.zenith);
  grad.addColorStop(0.6, sky.upper);
  grad.addColorStop(1, sky.horizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, WATER_Y + 2);

  if (sky.stars > 0) {
    for (const star of STARS) {
      ctx.globalAlpha = Math.min(1, sky.stars) * (0.55 + 0.45 * Math.sin(t * 1.7 + star.x));
      ctx.fillStyle = '#fffbe8';
      ctx.fillRect(star.x, star.y, star.r * 1.6, star.r * 1.6);
    }
    ctx.globalAlpha = 1;
  }

  if (sky.sun !== null) {
    const p = sunPosition(sky.sun);
    const low = 1 - Math.sin(sky.sun * Math.PI);
    const glow = ctx.createRadialGradient(p.x, p.y, 10, p.x, p.y, 220);
    glow.addColorStop(0, `rgba(255,${Math.round(230 - low * 90)},${Math.round(170 - low * 100)},0.75)`);
    glow.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(p.x - 220, p.y - 220, 440, 440);
    ctx.fillStyle = `rgb(255,${Math.round(244 - low * 70)},${Math.round(210 - low * 120)})`;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 30, 0, Math.PI * 2);
    ctx.fill();
  }
  if (sky.moon !== null) {
    const p = { x: 1180 - sky.moon * 900, y: WATER_Y - 60 - Math.sin(sky.moon * Math.PI) * 260 };
    const glow = ctx.createRadialGradient(p.x, p.y, 8, p.x, p.y, 130);
    glow.addColorStop(0, 'rgba(220,230,255,0.45)');
    glow.addColorStop(1, 'rgba(200,210,255,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(p.x - 130, p.y - 130, 260, 260);
    ctx.fillStyle = '#eef0f8';
    ctx.beginPath();
    ctx.arc(p.x, p.y, 24, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(150,160,190,0.45)';
    for (const [dx, dy, r] of [[-7, -5, 6], [8, 6, 4], [3, -11, 3], [-4, 10, 3]]) {
      ctx.beginPath();
      ctx.arc(p.x + dx, p.y + dy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawClouds(ctx, sky, t);
}

function drawClouds(ctx, sky, t) {
  const lit = sky.light;
  const shade = Math.round(120 + lit * 135);
  for (let i = 0; i < 6; i += 1) {
    const span = VIEW.width + 400;
    const x = ((i * 311 + t * (6 + i * 1.5)) % span) - 200;
    const y = 60 + ((i * 97) % 170);
    const w = 120 + ((i * 53) % 110);
    ctx.fillStyle = `rgba(${shade},${Math.round(shade * 0.95)},${Math.round(shade * (0.9 + lit * 0.1))},${0.22 + lit * 0.3})`;
    ctx.beginPath();
    ctx.ellipse(x, y, w, 16, 0, 0, Math.PI * 2);
    ctx.ellipse(x - w * 0.35, y - 10, w * 0.45, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(x + w * 0.3, y - 14, w * 0.5, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}
