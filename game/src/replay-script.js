// Replays a recorded input script (from the URL's ?play=) through the real rules, step by step.
// Tokens, joined by '.': h<n> = n steps with the button held, r<n> = n steps released,
// a<action> = an action delivered with the next step. The same seed and script always reach the
// same moment of the same season.

export function parseReplay(text) {
  const tokens = [];
  for (const raw of (text ?? '').split('.')) {
    if (!raw) continue;
    const kind = raw[0];
    const rest = raw.slice(1);
    if ((kind === 'h' || kind === 'r') && /^\d+$/.test(rest)) tokens.push({ kind, steps: Number(rest) });
    else if (kind === 'a' && /^[a-z0-9]+$/.test(rest)) tokens.push({ kind, action: rest });
  }
  return tokens;
}

/** Feeds `tokens` into `step(input)` one fixed step at a time; returns the steps run. */
export function runReplay(tokens, step) {
  let pending = [];
  let steps = 0;
  for (const token of tokens) {
    if (token.kind === 'a') {
      pending.push(token.action);
      continue;
    }
    for (let i = 0; i < token.steps; i += 1) {
      step({ held: token.kind === 'h', actions: pending });
      pending = [];
      steps += 1;
    }
  }
  if (pending.length > 0) step({ held: false, actions: pending });
  return steps;
}
