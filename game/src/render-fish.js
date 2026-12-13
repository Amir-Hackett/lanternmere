// Fish drawn in code from each species' look: body outline, tail and fin shapes, colour gradient
// from back to belly, and its own markings (perch bars, pike spots, the trout's rainbow band, the
// mackerel's tiger stripes, the carp's mirror scales...), so every species reads as itself.
import { SPECIES } from './fish-species.js';

function tailPath(ctx, kind, x, h, L) {
  const len = L * 0.2;
  ctx.beginPath();
  if (kind === 'fork') {
    ctx.moveTo(x + 4, -h * 0.25);
    ctx.lineTo(x - len, -h * 1.05);
    ctx.quadraticCurveTo(x - len * 0.55, 0, x - len, h * 1.05);
    ctx.lineTo(x + 4, h * 0.25);
  } else if (kind === 'lunate') {
    ctx.moveTo(x + 4, -h * 0.18);
    ctx.quadraticCurveTo(x - len * 0.5, -h * 0.6, x - len * 1.1, -h * 1.25);
    ctx.quadraticCurveTo(x - len * 0.6, 0, x - len * 1.1, h * 1.25);
    ctx.quadraticCurveTo(x - len * 0.5, h * 0.6, x + 4, h * 0.18);
  } else if (kind === 'square') {
    ctx.moveTo(x + 4, -h * 0.28);
    ctx.lineTo(x - len, -h * 0.85);
    ctx.quadraticCurveTo(x - len * 0.92, 0, x - len, h * 0.85);
    ctx.lineTo(x + 4, h * 0.28);
  } else if (kind === 'round') {
    ctx.moveTo(x + 4, -h * 0.3);
    ctx.bezierCurveTo(x - len * 1.2, -h * 1.0, x - len * 1.2, h * 1.0, x + 4, h * 0.3);
  } else {
    ctx.moveTo(x + 6, -h * 0.6);
    ctx.quadraticCurveTo(x - len * 0.6, 0, x + 6, h * 0.6);
  }
  ctx.closePath();
}

function bodyPath(ctx, look, L, h) {
  const nose = look.snout === 'duck' ? L * 0.56 : L * 0.5;
  const tail = -L * 0.34;
  ctx.beginPath();
  if (look.tail === 'eel') {
    ctx.moveTo(nose, 0);
    ctx.bezierCurveTo(nose * 0.8, -h * 1.1, nose * 0.3, -h, 0, -h * 0.95);
    ctx.bezierCurveTo(-L * 0.25, -h * 0.9, -L * 0.42, -h * 0.5, -L * 0.52, 0);
    ctx.bezierCurveTo(-L * 0.42, h * 0.5, -L * 0.25, h * 0.9, 0, h * 0.95);
    ctx.bezierCurveTo(nose * 0.3, h, nose * 0.8, h * 1.1, nose, 0);
  } else if (look.flat) {
    ctx.moveTo(nose, -h * 0.1);
    ctx.bezierCurveTo(nose * 0.6, -h * 1.15, -L * 0.2, -h * 1.1, tail, -h * 0.22);
    ctx.lineTo(tail, h * 0.22);
    ctx.bezierCurveTo(-L * 0.2, h * 1.1, nose * 0.6, h * 1.15, nose, h * 0.05);
  } else {
    const snoutH = look.snout === 'duck' ? 0.35 : 0.55;
    ctx.moveTo(nose, h * 0.05);
    ctx.bezierCurveTo(nose * 0.92, -h * snoutH, nose * 0.55, -h * 1.02, L * 0.05, -h);
    ctx.bezierCurveTo(-L * 0.15, -h * 0.95, -L * 0.28, -h * 0.5, tail, -h * 0.26);
    ctx.lineTo(tail, h * 0.26);
    ctx.bezierCurveTo(-L * 0.28, h * 0.55, -L * 0.15, h * 0.95, L * 0.05, h * 0.95);
    ctx.bezierCurveTo(nose * 0.55, h * 0.95, nose * 0.92, h * 0.5, nose, h * 0.05);
  }
  ctx.closePath();
}

function fin(ctx, color, points) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  ctx.closePath();
  ctx.fill();
}

function drawFins(ctx, look, L, h) {
  const c = look.fin;
  const d = look.dorsal;
  if (d === 'spiny') {
    fin(ctx, c, [L * 0.2, -h * 0.9, L * 0.12, -h * 1.6, L * 0.02, -h * 1.55, -L * 0.06, -h * 1.5, -L * 0.1, -h * 0.9]);
    fin(ctx, c, [-L * 0.1, -h * 0.9, -L * 0.14, -h * 1.35, -L * 0.24, -h * 0.65]);
  } else if (d === 'sail') {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(L * 0.16, -h * 0.92);
    ctx.bezierCurveTo(L * 0.12, -h * 2.6, -L * 0.18, -h * 2.4, -L * 0.2, -h * 0.7);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,220,255,0.35)';
    for (let i = 0; i < 5; i += 1) ctx.fillRect(L * 0.1 - i * L * 0.06, -h * (1.2 + (i % 2) * 0.3), L * 0.025, h * 0.15);
  } else if (d === 'long') {
    fin(ctx, c, [L * 0.16, -h * 0.95, L * 0.1, -h * 1.45, -L * 0.22, -h * 1.05, -L * 0.26, -h * 0.55]);
  } else if (d === 'rear') {
    fin(ctx, c, [-L * 0.16, -h * 0.75, -L * 0.22, -h * 1.5, -L * 0.3, -h * 0.4]);
    fin(ctx, c, [-L * 0.16, h * 0.75, -L * 0.22, h * 1.4, -L * 0.3, h * 0.4]);
  } else if (d === 'round') {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(-L * 0.02, -h * 0.95, L * 0.1, h * 0.5, 0, Math.PI, Math.PI * 2);
    ctx.fill();
  } else if (d === 'triple') {
    fin(ctx, c, [L * 0.18, -h * 0.95, L * 0.1, -h * 1.5, L * 0.02, -h * 0.95]);
    fin(ctx, c, [L * 0.0, -h * 0.95, -L * 0.07, -h * 1.4, -L * 0.14, -h * 0.85]);
    fin(ctx, c, [-L * 0.16, -h * 0.8, -L * 0.22, -h * 1.2, -L * 0.28, -h * 0.5]);
    fin(ctx, c, [-L * 0.02, h * 0.92, -L * 0.1, h * 1.3, -L * 0.2, h * 0.75]);
  } else if (d === 'frill') {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.ellipse(-L * 0.02, 0, L * 0.4, h * 1.22, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (d === 'eel') {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.moveTo(L * 0.1, -h * 0.9);
    ctx.quadraticCurveTo(-L * 0.2, -h * 1.8, -L * 0.54, 0);
    ctx.quadraticCurveTo(-L * 0.2, h * 1.8, L * 0.0, h * 0.9);
    ctx.closePath();
    ctx.fill();
  } else {
    fin(ctx, c, [L * 0.1, -h * 0.95, L * 0.02, -h * 1.55, -L * 0.08, -h * 0.9]);
  }
  if (d !== 'eel' && d !== 'frill') {
    fin(ctx, c, [-L * 0.12, h * 0.85, -L * 0.18, h * 1.35, -L * 0.26, h * 0.6]);
    fin(ctx, c, [L * 0.12, h * 0.9, L * 0.06, h * 1.4, L * 0.0, h * 0.95]);
  }
}

function drawPattern(ctx, look, L, h, id) {
  const m = look.mark;
  ctx.fillStyle = m;
  ctx.strokeStyle = m;
  switch (look.pattern) {
    case 'bars':
      for (let i = 0; i < 6; i += 1) {
        const x = L * 0.26 - i * L * 0.1;
        ctx.globalAlpha = 0.75;
        ctx.beginPath();
        ctx.moveTo(x, -h * 1.1);
        ctx.lineTo(x + L * 0.045, -h * 1.1);
        ctx.lineTo(x + L * 0.015, h * 0.45);
        ctx.lineTo(x - L * 0.02, h * 0.45);
        ctx.fill();
      }
      break;
    case 'spots':
      ctx.globalAlpha = 0.85;
      for (let r = 0; r < 4; r += 1) {
        for (let i = 0; i < 9; i += 1) {
          const x = L * 0.34 - i * L * 0.075 - (r % 2) * L * 0.035;
          const y = -h * 0.65 + r * h * 0.42;
          ctx.beginPath();
          ctx.ellipse(x, y, L * 0.022, h * 0.11, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    case 'rainbow': {
      const band = ctx.createLinearGradient(0, -h * 0.25, 0, h * 0.3);
      band.addColorStop(0, 'rgba(230,90,140,0)');
      band.addColorStop(0.5, 'rgba(235,85,130,0.85)');
      band.addColorStop(1, 'rgba(230,90,140,0)');
      ctx.fillStyle = band;
      ctx.fillRect(-L * 0.4, -h * 0.25, L * 0.85, h * 0.55);
      ctx.fillStyle = m;
      for (let i = 0; i < 28; i += 1) {
        const x = L * 0.35 - ((i * 37) % 70) / 70 * L * 0.75;
        const y = -h * 0.95 + ((i * 53) % 41) / 41 * h * 1.3;
        ctx.beginPath();
        ctx.arc(x, y, L * 0.009 + 1, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }
    case 'tiger':
      ctx.lineWidth = Math.max(1.5, L * 0.016);
      ctx.globalAlpha = 0.9;
      for (let i = 0; i < 11; i += 1) {
        const x = L * 0.3 - i * L * 0.06;
        ctx.beginPath();
        ctx.moveTo(x, -h);
        ctx.quadraticCurveTo(x + L * 0.04, -h * 0.55, x - L * 0.01, -h * 0.1);
        ctx.stroke();
      }
      break;
    case 'scales':
    case 'mirror':
    case 'flecks': {
      ctx.globalAlpha = look.pattern === 'mirror' ? 0.5 : 0.35;
      ctx.lineWidth = 1;
      const s = look.pattern === 'mirror' ? L * 0.07 : L * 0.04;
      for (let y = -h * 0.8; y < h * 0.8; y += s * 0.8) {
        for (let x = L * 0.32; x > -L * 0.34; x -= s) {
          if (look.pattern === 'mirror' && Math.abs(y) > h * 0.35 && (x * 7 + y * 3) % 3 > 1) continue;
          ctx.beginPath();
          if (look.pattern === 'flecks') ctx.fillRect(x, y, 2, 2);
          else ctx.arc(x, y, s * 0.55, Math.PI * 0.6, Math.PI * 1.4);
          ctx.stroke();
        }
      }
      break;
    }
    case 'lateral':
      ctx.globalAlpha = 0.7;
      ctx.lineWidth = Math.max(1, L * 0.008);
      ctx.beginPath();
      ctx.moveTo(L * 0.32, -h * 0.25);
      ctx.quadraticCurveTo(0, -h * 0.4, -L * 0.34, -h * 0.05);
      ctx.stroke();
      ctx.globalAlpha = 0.25;
      for (let i = 0; i < 6; i += 1) ctx.fillRect(-L * 0.3 + i * L * 0.1, -h * 0.75, L * 0.4, 1.5);
      break;
    case 'mottle':
    case 'orange-spots':
      ctx.globalAlpha = look.pattern === 'mottle' ? 0.45 : 0.95;
      for (let i = 0; i < 22; i += 1) {
        const x = L * 0.34 - ((i * 29) % 23) / 23 * L * 0.7;
        const y = -h * 0.8 + ((i * 17) % 19) / 19 * h * 1.5;
        ctx.beginPath();
        ctx.arc(x, y, (look.pattern === 'mottle' ? 0.035 : 0.022) * L, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    default:
      break;
  }
  ctx.globalAlpha = 1;
  // the lateral sheen every fish shares
  const sheen = ctx.createLinearGradient(0, -h, 0, h);
  sheen.addColorStop(0, 'rgba(255,255,255,0)');
  sheen.addColorStop(0.42, 'rgba(255,255,255,0.18)');
  sheen.addColorStop(0.55, 'rgba(255,255,255,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(-L * 0.5, -h * 1.2, L * 1.1, h * 2.4);
  if (id === 'carp') {
    ctx.fillStyle = 'rgba(255,240,190,0.6)';
    for (let i = 0; i < 5; i += 1) {
      ctx.beginPath();
      ctx.ellipse(L * 0.18 - i * L * 0.11, -h * 0.55 + (i % 2) * h * 0.1, L * 0.04, h * 0.17, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/**
 * Draws a fish of `speciesId`, `length` pixels nose to tail, centred at (x, y), facing right when
 * `facing` is 1 and left when -1, tilted by `tilt` radians, its tail beating by `beat` (-1..1).
 * With `silhouette` set it is drawn as one flat colour (fish glimpsed in deep water).
 */
export function drawFish(ctx, speciesId, x, y, length, options = {}) {
  const look = SPECIES[speciesId].look;
  const L = length * look.length;
  const h = (L * look.height) / 2;
  const facing = options.facing ?? 1;
  const beat = options.beat ?? 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(options.tilt ?? 0);
  ctx.scale(facing, 1);
  if (options.silhouette) {
    ctx.fillStyle = options.silhouette;
    ctx.save();
    ctx.translate(-L * 0.34, 0);
    ctx.rotate(beat * 0.35);
    ctx.translate(L * 0.34, 0);
    tailPath(ctx, look.tail, -L * 0.34, h, L);
    ctx.fill();
    ctx.restore();
    bodyPath(ctx, look, L, h);
    ctx.fill();
    ctx.restore();
    return;
  }
  // tail, beating about the tail root
  ctx.save();
  ctx.translate(-L * 0.34, 0);
  ctx.rotate(beat * 0.35);
  ctx.translate(L * 0.34, 0);
  ctx.fillStyle = look.fin;
  if (look.tail !== 'eel') {
    tailPath(ctx, look.tail, -L * 0.34, h, L);
    ctx.fill();
  }
  ctx.restore();
  drawFins(ctx, look, L, h);
  const body = ctx.createLinearGradient(0, -h, 0, h);
  body.addColorStop(0, look.back);
  body.addColorStop(0.45, look.side);
  body.addColorStop(1, look.belly);
  bodyPath(ctx, look, L, h);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.save();
  bodyPath(ctx, look, L, h);
  ctx.clip();
  drawPattern(ctx, look, L, h, speciesId);
  ctx.restore();
  bodyPath(ctx, look, L, h);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = Math.max(1, L * 0.006);
  ctx.stroke();
  // gill, eye, mouth
  const nose = look.snout === 'duck' ? L * 0.56 : L * 0.5;
  const eyeX = look.snout === 'duck' ? L * 0.36 : L * 0.36;
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = Math.max(1, L * 0.008);
  ctx.beginPath();
  ctx.arc(L * 0.3, 0, h * 0.75, -0.9, 0.9);
  ctx.stroke();
  const eyeR = Math.max(2, h * (look.tail === 'eel' ? 0.38 : 0.22));
  ctx.fillStyle = look.eye ?? '#f4e8b0';
  ctx.beginPath();
  ctx.arc(eyeX, -h * 0.28, eyeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#101010';
  ctx.beginPath();
  ctx.arc(eyeX + eyeR * 0.15, -h * 0.28, eyeR * 0.55, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.beginPath();
  ctx.arc(eyeX + eyeR * 0.35, -h * 0.4, eyeR * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,10,10,0.6)';
  ctx.beginPath();
  ctx.moveTo(nose, h * 0.08);
  ctx.lineTo(nose - L * 0.06, h * 0.18);
  ctx.stroke();
  if (look.barbels) {
    ctx.strokeStyle = look.fin;
    ctx.lineWidth = Math.max(1, L * 0.007);
    ctx.beginPath();
    ctx.moveTo(nose - L * 0.02, h * 0.15);
    ctx.quadraticCurveTo(nose, h * 0.6, nose - L * 0.04, h * 0.75);
    ctx.stroke();
  }
  ctx.restore();
}
