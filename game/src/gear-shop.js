// Tackle and the Lanternmere tackle shop. Rods set how far a cast can reach (far water holds the
// bigger fish), lines set how much tension holds before the line snaps, and lures set the depth a
// cast fishes and which species take it. Permits open the river and the pier.

export const RODS = [
  { id: 'willow', name: 'Willow Switch', reach: 18, price: 0, flex: 1.0 },
  { id: 'greenheart', name: 'Greenheart Rod', reach: 28, price: 70, flex: 0.85 },
  { id: 'surfcaster', name: 'Surfcaster', reach: 40, price: 190, flex: 0.7 },
];

export const LINES = [
  { id: 'twine', name: 'Cotton Twine', strength: 4, price: 0, color: '#f2ead8' },
  { id: 'silk', name: 'Braided Silk', strength: 7, price: 60, color: '#e8f0ff' },
  { id: 'steelweave', name: 'Steelweave', strength: 12, price: 170, color: '#d8e4ec' },
];

// depth: shallow, mid or deep; likes: species that take it gladly (x3), others x1.
export const LURES = [
  { id: 'worm', name: 'Float & Worm', depth: 'shallow', price: 0, likes: ['perch', 'rudd', 'tench', 'carp', 'chub', 'grayling', 'plaice'] },
  { id: 'spinner', name: 'Silver Spinner', depth: 'mid', price: 40, likes: ['pike', 'perch', 'trout', 'mackerel', 'bass'] },
  { id: 'jig', name: 'Lead Jig', depth: 'deep', price: 80, likes: ['cod', 'conger', 'eel', 'pike', 'carp', 'plaice'] },
];

export const PERMITS = [
  { id: 'stonebridge', name: 'River Permit', price: 60 },
  { id: 'saltgate', name: 'Pier Permit', price: 150 },
];

export const DEPTH_METRES = { shallow: 1.0, mid: 2.4, deep: 4.2 };

export function createTackleBox() {
  return { rod: 'willow', line: 'twine', lure: 'worm', owned: ['willow', 'twine', 'worm'], permits: ['reedmere'] };
}

export function currentRod(tackle) {
  return RODS.find((rod) => rod.id === tackle.rod);
}

export function currentLine(tackle) {
  return LINES.find((line) => line.id === tackle.line);
}

export function currentLure(tackle) {
  return LURES.find((lure) => lure.id === tackle.lure);
}

/** Everything the shop sells, in shelf order, each with whether it is already owned. */
export function shopShelf(tackle) {
  const items = [];
  for (const rod of RODS.slice(1)) items.push({ kind: 'rod', id: rod.id, name: rod.name, price: rod.price, detail: `casts ${rod.reach} m` });
  for (const line of LINES.slice(1)) items.push({ kind: 'line', id: line.id, name: line.name, price: line.price, detail: `holds ${line.strength} kg` });
  for (const lure of LURES.slice(1)) items.push({ kind: 'lure', id: lure.id, name: lure.name, price: lure.price, detail: `fishes ${lure.depth}` });
  for (const permit of PERMITS) items.push({ kind: 'permit', id: permit.id, name: permit.name, price: permit.price, detail: 'opens a water' });
  for (const item of items) item.owned = item.kind === 'permit' ? tackle.permits.includes(item.id) : tackle.owned.includes(item.id);
  return items;
}

/** Buys shelf item `index` if affordable: a rod or line is fitted at once. Returns the coins spent (0 when nothing was bought). */
export function buyShelfItem(tackle, purse, index) {
  const item = shopShelf(tackle)[index];
  if (!item || item.owned || item.price > purse) return 0;
  if (item.kind === 'permit') tackle.permits.push(item.id);
  else {
    tackle.owned.push(item.id);
    if (item.kind === 'rod') tackle.rod = item.id;
    if (item.kind === 'line') tackle.line = item.id;
    if (item.kind === 'lure') tackle.lure = item.id;
  }
  return item.price;
}

/** Switches to the next lure in the box. */
export function cycleLure(tackle) {
  const owned = LURES.filter((lure) => tackle.owned.includes(lure.id));
  const at = owned.findIndex((lure) => lure.id === tackle.lure);
  tackle.lure = owned[(at + 1) % owned.length].id;
}
