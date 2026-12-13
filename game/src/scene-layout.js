// Where things are on the 1280x720 stage, shared by the rules and the drawing: the waterline, the
// angler on the bank, how metres out and metres down map to pixels, and the clickable buttons of
// each screen (so a mouse click and a key press reach the game as the same action).

export const VIEW = { width: 1280, height: 720 };
export const WATER_Y = 404;
export const BANK_EDGE = 214;
export const ROD_BUTT = { x: 150, y: 352 };
export const ROD_LENGTH = 190;
export const SEASON_DAYS = 5;
export const CUP_TARGET = 1200;

const NEAR_X = 250;
const PX_PER_METRE = 24;

export function metresToX(metres) {
  return NEAR_X + metres * PX_PER_METRE;
}

/** The y of a depth in this water: the bottom of the deepest water sits near the bottom of the stage. */
export function depthToY(depth, spot) {
  const d = Math.max(0, Math.min(depth, spot.depthMax - 0.2));
  return WATER_Y + 22 + (d / spot.depthMax) * 270;
}

/** The map's three spot cards. */
export function spotCardRect(index) {
  return { x: 110 + index * 360, y: 250, w: 340, h: 300 };
}

/** The tackle shop's shelf rows on the end-of-day screen. */
export function shelfRowRect(index) {
  return { x: 712, y: 214 + index * 50, w: 476, h: 44 };
}

export const CONTINUE_BUTTON = { x: 880, y: 640, w: 308, h: 50 };

export function insideRect(rect, x, y) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
