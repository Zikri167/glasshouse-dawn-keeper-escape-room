// input.js — mouse and keyboard for the glasshouse. Pointer positions
// are converted into the canvas's 1280x720 room coordinates, hover names
// come from the hotspot map in layout.js, and every key a keeper might
// reach for is wired: digits for the keypad, arrows for the dial,
// H for a hint, R to restart, Esc to step back, 1–4 for the satchel.

import { HOTSPOTS, insideHotspot } from './layout.js';
import { ensureAudio } from './audio.js';

export function attachInput(canvas, game) {
  const toRoom = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toRoom(event);
    game.state.mouse = { x, y };
    const spot = HOTSPOTS.find((s) => insideHotspot(s, x, y));
    game.state.hoverName = spot ? spot.name : '';
    canvas.style.cursor = spot ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    ensureAudio();
    const { x, y } = toRoom(event);
    game.state.mouse = { x, y };
    game.click(x, y);
  });

  window.addEventListener('keydown', (event) => {
    ensureAudio();
    const key = event.key;
    if (['ArrowLeft', 'ArrowRight', ' '].includes(key)) event.preventDefault();
    game.key(key);
  });
}

// Which hotspot (if any) owns this point, honouring the same priority
// order the hover plaque uses.
export function hotspotAt(x, y) {
  return HOTSPOTS.find((s) => insideHotspot(s, x, y)) || null;
}

export function insideRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
