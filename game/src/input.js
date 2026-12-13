// Keyboard and mouse into the game's input: whether the cast/reel button (Space or the mouse
// button) is held, and the one-shot actions since the last step. A click on a screen's card,
// shelf row or button becomes the same action its key gives.
import { SPOTS } from './fishing-spots.js';
import { CONTINUE_BUTTON, insideRect, shelfRowRect, spotCardRect } from './scene-layout.js';

const KEY_ACTIONS = { KeyL: 'lure', KeyH: 'wait', KeyM: 'map', Escape: 'cancel', Enter: 'confirm' };

function digitAction(screen, digit) {
  if (screen === 'map' && digit <= SPOTS.length) return `spot${digit}`;
  if (screen === 'log') return `buy${digit}`;
  return null;
}

function clickAction(screen, x, y) {
  if (screen === 'map') {
    for (let i = 0; i < SPOTS.length; i += 1) if (insideRect(spotCardRect(i), x, y)) return `spot${i + 1}`;
  } else if (screen === 'log') {
    for (let i = 0; i < 8; i += 1) if (insideRect(shelfRowRect(i), x, y)) return `buy${i + 1}`;
    if (insideRect({ ...CONTINUE_BUTTON, y: CONTINUE_BUTTON.y - 30 }, x, y)) return 'confirm';
  } else if (screen === 'season') return 'confirm';
  return null;
}

/** `screenOf()` names the screen showing; `toStage` maps a window point to the 1280x720 stage. */
export function createInput(canvas, screenOf, toStage) {
  let keyHeld = false;
  let mouseHeld = false;
  let actions = [];

  window.addEventListener('keydown', (event) => {
    if (event.code === 'Space') {
      keyHeld = true;
      event.preventDefault();
      return;
    }
    if (event.repeat) return;
    const digit = /^Digit([1-8])$/.exec(event.code);
    const action = digit ? digitAction(screenOf(), Number(digit[1])) : KEY_ACTIONS[event.code];
    if (action) {
      actions.push(action);
      event.preventDefault();
    }
  });
  window.addEventListener('keyup', (event) => {
    if (event.code === 'Space') keyHeld = false;
  });
  window.addEventListener('blur', () => {
    keyHeld = false;
    mouseHeld = false;
  });
  canvas.addEventListener('pointerdown', (event) => {
    const p = toStage(event.clientX, event.clientY);
    const action = clickAction(screenOf(), p.x, p.y);
    if (action) actions.push(action);
    else mouseHeld = true;
  });
  window.addEventListener('pointerup', () => {
    mouseHeld = false;
  });
  canvas.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    /** This step's input, taking the queued actions. */
    take() {
      const taken = actions;
      actions = [];
      return { held: keyHeld || mouseHeld, actions: taken };
    },
  };
}
