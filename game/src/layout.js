// layout.js — one map of the room: every bench, pot, pipe and plaque
// lives at these coordinates, so the art, the hotspots and the overlays
// can never drift apart. Canvas is 1280x720; the scene sits between the
// top beam (0–96) and the satchel bar (632–720).

export const LAYOUT = {
  beam: { x: 0, y: 0, w: 1280, h: 64 },
  objective: { x: 0, y: 64, w: 1280, h: 34 },
  scene: { x: 0, y: 98, w: 1280, h: 534 },
  satchel: { x: 0, y: 632, w: 1280, h: 88 },

  // The round brass door, dead centre, and its three locks.
  door: { cx: 640, cy: 368, r: 148 },
  padlock: { cx: 512, cy: 402, r: 34 },
  keypadPedestal: { x: 806, y: 392, w: 74, h: 118 },
  pipeSocket: { cx: 1112, cy: 318, r: 46 },

  // Clue bench (left): four pots whose open blooms spell the code.
  clueBench: { x: 34, y: 486, w: 452, h: 20 },
  potCentresX: [104, 214, 324, 434],
  potTopY: 486,
  potW: 88,
  potH: 66,

  // Potting bench (right) and the things a keeper leaves on it.
  pottingBench: { x: 824, y: 486, w: 422, h: 20 },
  shearsOnBench: { cx: 902, cy: 462 },
  wateringCan: { cx: 1006, cy: 446 },
  seedNoteBoard: { x: 884, y: 196, w: 128, h: 104 },
  valveWheelLeaning: { cx: 1186, cy: 560, r: 42 },
  pool: { x: 852, y: 566, w: 394, h: 58 },

  // The keypad parks on the right so the clue pots stay in view while
  // you count; the dial parks on the left so the pipe, the falling
  // water and the pool stay in view while you turn it.
  keypadPanel: { x: 828, y: 118, w: 420, h: 492 },
  dialPanel: { x: 32, y: 118, w: 420, h: 492 },
  notePanel: { x: 356, y: 150, w: 568, h: 400 },

  hintButton: { x: 1152, y: 12, w: 112, h: 40 },
  restartButton: { x: 1032, y: 12, w: 108, h: 40 },
};

// Hotspot rectangles/circles the input layer tests, in priority order.
// `name` is the hover plaque; `id` is what main.js acts on.
export const HOTSPOTS = [
  { id: 'hint', name: 'Hint (H)', rect: LAYOUT.hintButton },
  { id: 'restart', name: 'Restart (R)', rect: LAYOUT.restartButton },
  { id: 'padlock', name: 'Vine padlock', circle: LAYOUT.padlock },
  { id: 'keypad', name: 'Bloom-code keypad', rect: LAYOUT.keypadPedestal },
  { id: 'pipe', name: 'Irrigation valve', circle: LAYOUT.pipeSocket },
  { id: 'door', name: 'Round brass door', circle: LAYOUT.door },
  { id: 'shears', name: 'Pruning shears', rect: { x: 852, y: 420, w: 104, h: 70 } },
  { id: 'can', name: 'Watering can', rect: { x: 950, y: 398, w: 116, h: 92 } },
  { id: 'note', name: 'Seed note', rect: LAYOUT.seedNoteBoard },
  { id: 'wheel', name: 'Valve wheel', circle: LAYOUT.valveWheelLeaning },
  { id: 'pots', name: 'The four clue pots', rect: { x: 40, y: 292, w: 446, h: 262 } },
  { id: 'pool', name: 'Irrigation pool', rect: LAYOUT.pool },
  { id: 'monstera', name: 'Monstera', rect: { x: 8, y: 150, w: 150, h: 180 } },
  { id: 'orchids', name: 'Dawn orchids', rect: { x: 1120, y: 330, w: 150, h: 140 } },
  { id: 'dome', name: 'Glass dome', rect: { x: 300, y: 98, w: 680, h: 110 } },
];

export function insideHotspot(spot, x, y) {
  if (spot.circle) {
    const dx = x - spot.circle.cx;
    const dy = y - spot.circle.cy;
    return dx * dx + dy * dy <= spot.circle.r * spot.circle.r;
  }
  const r = spot.rect;
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
