// Boot and the game loop: the rules advance in fixed 1/60 s steps from keyboard and mouse, the
// renderer paints each frame and the synth voices what happened.
//
// ?seed=N fixes the season. ?play=<script> first replays a recorded input script through the same
// rules (see replay-script.js); with &freeze=1 the game then holds that frame (window.__shotReady
// is set once it is painted), which is how the screenshots are taken from real play.
import { createSession, stepSession } from './fishing-day.js';
import { createRenderer } from './render-scene.js';
import { createInput } from './input.js';
import { parseReplay, runReplay } from './replay-script.js';
import { createSound } from './sound-synth.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;
const params = new URLSearchParams(window.location.search);
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 1e9);
const canvas = document.getElementById('game');
const renderer = createRenderer(canvas);
const sound = createSound();
const session = createSession(seed);

if (params.has('play')) {
  runReplay(parseReplay(params.get('play')), (input) => stepSession(session, input, STEP));
  session.events.length = 0;
}

if (params.get('freeze') === '1') {
  let painted = 0;
  const paint = () => {
    renderer.draw(session);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  };
  requestAnimationFrame(paint);
} else {
  const input = createInput(canvas, () => session.screen, renderer.toStage);
  window.addEventListener('keydown', sound.unlock, { once: true });
  canvas.addEventListener('pointerdown', sound.unlock, { once: true });
  let last = performance.now();
  let accumulator = 0;
  const frame = (now) => {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    while (accumulator >= STEP) {
      stepSession(session, input.take(), STEP);
      sound.reel(session.phase === 'fight' && session.held, STEP);
      accumulator -= STEP;
    }
    for (const name of session.events) sound.play(name);
    session.events.length = 0;
    renderer.draw(session);
  };
  requestAnimationFrame(frame);
}
