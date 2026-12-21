// main.js — The Glasshouse of the Dawn Keeper, a one-room escape game.
//
// You wake at dawn in a glass dome of monstera, orchids and terracotta.
// The round brass door is held by three locks: vines and a padlock, a
// keypad whose code is counted in open blooms, and a sun valve on the
// irrigation pipe. Everything is clickable, everything can be examined,
// and the keeper left a seed note for whoever came next.
//
// This file wires the room together: state (state.js), the painted room
// (room-art.js, plants.js, clue-pots.js), the close-up locks (locks.js),
// the satchel (inventory.js), the beam and signs (hud.js), synthesised
// sound (audio.js) and input (input.js).

import {
  BLOOM_CODE, DIAL_SYMBOLS, ITEMS, createState, has, locksOpen,
  nextHint, objectiveFor, say,
} from './state.js';
import { LAYOUT } from './layout.js';
import { drawRoom } from './room-art.js';
import { drawSatchel, satchelChips } from './inventory.js';
import { dialButtons, drawDialPanel, drawKeypadPanel, drawNotePanel, keypadButtons } from './locks.js';
import { drawHud } from './hud.js';
import { attachInput, hotspotAt, insideRect } from './input.js';
import { sfx, startWater, stopWater } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

const game = {
  state: createState(performance.now()),
  click,
  key,
};
// A handle for automated playtests; harmless in the browser.
window.glasshouseGame = game;

function reset() {
  stopWater();
  game.state = createState(performance.now());
  say(game.state, 'Dawn. The glasshouse door is locked — three ways.', performance.now(), 5);
  announce();
}

function announce() {
  statusLine.textContent = game.state.message || objectiveFor(game.state);
}

function tell(text, seconds) {
  say(game.state, text, performance.now(), seconds);
  announce();
}

function pickUp(item, text) {
  const s = game.state;
  if (!has(s, item)) s.satchel.push(item);
  sfx.pickup();
  tell(text || `Taken: ${ITEMS[item].label}. ${ITEMS[item].blurb}`);
}

// ------------------------------------------------------------- clicks
function click(x, y) {
  const s = game.state;
  if (s.noteOpen) {
    s.noteOpen = false;
    sfx.click();
    return;
  }
  if (s.keypadOpen) return clickKeypad(x, y);
  if (s.dialOpen) return clickDial(x, y);

  // satchel chips first: they sit below every hotspot
  for (const chip of satchelChips(s)) {
    if (insideRect(x, y, chip)) {
      s.selected = s.selected === chip.item ? null : chip.item;
      sfx.click();
      if (s.selected === 'note') {
        s.noteOpen = true;
        s.selected = null;
      } else if (s.selected) {
        tell(`${ITEMS[chip.item].label} in hand. ${ITEMS[chip.item].blurb}`, 3);
      }
      return;
    }
  }

  const spot = hotspotAt(x, y);
  if (!spot) return;
  const action = ACTIONS[spot.id];
  if (action) action();
}

// If the player is holding the wrong tool for a target, say so kindly
// instead of silently doing the right thing for them.
function holdingWrongTool(relevant) {
  const s = game.state;
  if (s.selected && !relevant.includes(s.selected)) {
    tell(`The ${ITEMS[s.selected].label.toLowerCase()} won’t help here.`, 3);
    sfx.denied();
    return true;
  }
  return false;
}

const ACTIONS = {
  hint() {
    sfx.click();
    tell(`💡 ${nextHint(game.state)}`, 6);
  },
  restart() {
    reset();
  },
  shears() {
    const s = game.state;
    if (has(s, 'shears')) return tell('The bench smells of sap and rain.', 3);
    pickUp('shears', 'Taken: pruning shears. Those vines should worry.');
  },
  can() {
    const s = game.state;
    if (has(s, 'key') || s.padlockOpen) {
      return tell('The watering can is empty now, but for a smell of rain.', 3.5);
    }
    pickUp('key', 'Something clinks in the can — a brass key, hidden in plain sight!');
    sfx.jingle();
  },
  note() {
    const s = game.state;
    if (!has(s, 'note')) pickUp('note', 'Taken: the keeper’s seed note.');
    s.noteOpen = true;
    sfx.click();
  },
  wheel() {
    const s = game.state;
    if (has(s, 'wheel') || s.wheelFitted) return;
    pickUp('wheel', 'Taken: the valve wheel, heavy and sun-stamped.');
  },
  padlock() {
    const s = game.state;
    if (holdingWrongTool(['shears', 'key'])) return;
    if (!s.vinesCut) {
      if (!has(s, 'shears')) {
        sfx.denied();
        return tell('Thick vines strangle the door. You need something sharp.', 4);
      }
      s.vinesCut = true;
      s.selected = null;
      sfx.snip();
      return tell('Snip, snip — the vines fall away and reveal a brass padlock.', 4.5);
    }
    if (!s.padlockOpen) {
      if (!has(s, 'key')) {
        sfx.denied();
        return tell('A sturdy padlock. Its key must be hidden somewhere wet.', 4);
      }
      s.padlockOpen = true;
      s.selected = null;
      sfx.unlock();
      return tell('✓ Lock 1 open — the padlock clicks and swings free.', 4.5);
    }
    tell('The padlock hangs open, smelling of rainwater.', 3);
  },
  door() {
    const s = game.state;
    if (s.won) return;
    if (locksOpen(s) === 3) return escape();
    if (!s.vinesCut || !s.padlockOpen) return ACTIONS.padlock();
    sfx.clunk();
    const left = 3 - locksOpen(s);
    tell(`The round door shudders but holds — ${left} lock${left > 1 ? 's' : ''} still shut.`, 4);
  },
  keypad() {
    const s = game.state;
    if (holdingWrongTool(['note'])) return;
    if (s.codeAccepted) return tell('The keypad glows green: OPEN.', 3);
    s.keypadOpen = true;
    s.keypadEntry = '';
    sfx.click();
  },
  pipe() {
    const s = game.state;
    if (holdingWrongTool(['wheel'])) return;
    if (!s.wheelFitted) {
      if (!has(s, 'wheel')) {
        sfx.denied();
        return tell('A bare socket on the irrigation pipe — it wants its wheel.', 4);
      }
      s.wheelFitted = true;
      s.selected = null;
      sfx.clunk();
      tell('The valve wheel seats with a satisfying clunk.', 4);
    }
    s.dialOpen = true;
    sfx.click();
  },
  pots() {
    const s = game.state;
    sfx.click();
    if (s.codeAccepted) return tell('Crimson, amber, violet, teal — the blooms already gave up their number.', 4);
    tell('Four pots, four colours. Count the big open blooms in each, left to right.', 5);
  },
  pool() {
    sfx.click();
    tell(game.state.valveOpen
      ? 'Water chuckles through the channel, feeding every root in the room.'
      : 'A still pool with lily pads. The pipe above it is dry — for now.', 4.5);
  },
  monstera() {
    sfx.click();
    tell('A monstera the size of a wardrobe, older than the keeper’s grandfather.', 4.5);
  },
  orchids() {
    sfx.click();
    tell('Dawn orchids, opening one by one as the light reaches them.', 4.5);
  },
  dome() {
    sfx.click();
    tell('Curved glass, warm already. Outside, the garden is waking up without you.', 4.5);
  },
};

function clickKeypad(x, y) {
  const s = game.state;
  for (const btn of keypadButtons()) {
    if (insideRect(x, y, btn)) return pressKeypad(btn.label);
  }
  if (!insideRect(x, y, LAYOUT.keypadPanel)) {
    s.keypadOpen = false;
    sfx.click();
  }
}

function pressKeypad(label) {
  const s = game.state;
  if (label === '⌫') {
    s.keypadEntry = s.keypadEntry.slice(0, -1);
    sfx.click();
    return;
  }
  if (label === '✓') return submitCode();
  if (s.keypadEntry.length >= 4) return;
  s.keypadEntry += label;
  sfx.beep(label);
  if (s.keypadEntry.length === 4) submitCode();
}

function submitCode() {
  const s = game.state;
  if (s.keypadEntry.length < 4) {
    tell('Four digits — one for each pot.', 3);
    return;
  }
  if (s.keypadEntry === BLOOM_CODE) {
    s.codeAccepted = true;
    s.keypadOpen = false;
    s.keypadEntry = '';
    sfx.unlock();
    tell('✓ Lock 2 open — the blooms counted true. The keypad glows green.', 5);
  } else {
    s.keypadShakeUntil = performance.now() + 450;
    sfx.denied();
    tell('A flat buzz. Recount the open blooms, crimson to teal.', 4);
    setTimeout(() => { s.keypadEntry = ''; }, 460);
  }
}

function clickDial(x, y) {
  const s = game.state;
  for (const btn of dialButtons()) {
    if (insideRect(x, y, btn)) return turnDial(btn.action);
  }
  if (!insideRect(x, y, LAYOUT.dialPanel)) {
    s.dialOpen = false;
    sfx.click();
  }
}

function turnDial(direction) {
  const s = game.state;
  if (s.valveOpen) return tell('The valve is open and the water is singing.', 3.5);
  const n = DIAL_SYMBOLS.length;
  s.dialStep = ((s.dialStep + direction) % n + n) % n;
  sfx.ratchet();
  const symbol = DIAL_SYMBOLS[s.dialStep];
  if (symbol === 'sun') {
    s.valveOpen = true;
    s.waterSince = performance.now();
    startWater();
    sfx.clunk();
    setTimeout(() => sfx.unlock(), 250);
    tell('✓ Lock 3 open — the sun meets the pointer and water rushes through!', 5.5);
  } else if (symbol === 'drop') {
    tell('A trickle… the drop gives a sip, but the keeper waters by the sun.', 4);
  } else {
    tell(`The ${symbol} sits under the pointer. Not sunrise yet.`, 3);
  }
}

function escape() {
  const s = game.state;
  s.won = true;
  s.finishedAt = performance.now();
  sfx.doorSwing();
  setTimeout(() => sfx.win(), 450);
  // a slow rain of petals to walk out under
  s.petals = Array.from({ length: 90 }, (_, i) => ({
    x: 120 + ((i * 137) % 1040),
    y: -30 - ((i * 89) % 420),
    size: 7 + (i % 5) * 2.4,
    phase: i * 1.7,
    rot: i * 0.9,
    spin: i % 2 ? 1 : -1,
    fall: 0.55 + (i % 7) * 0.11,
  }));
  tell('The round door rolls aside. Dawn, birdsong, and the whole garden.', 7);
  announce();
}

// ----------------------------------------------------------- keyboard
function key(k) {
  const s = game.state;
  if (k === 'Escape') {
    if (s.noteOpen || s.keypadOpen || s.dialOpen) {
      s.noteOpen = s.keypadOpen = s.dialOpen = false;
      sfx.click();
    } else if (s.selected) {
      s.selected = null;
    }
    return;
  }
  if (k === 'h' || k === 'H') return ACTIONS.hint();
  if (k === 'r' || k === 'R') return reset();
  if (s.noteOpen) return;
  if (s.keypadOpen) {
    if (/^[0-9]$/.test(k)) pressKeypad(k);
    else if (k === 'Backspace') pressKeypad('⌫');
    else if (k === 'Enter') submitCode();
    return;
  }
  if (s.dialOpen) {
    if (k === 'ArrowLeft') turnDial(-1);
    else if (k === 'ArrowRight') turnDial(1);
    return;
  }
  if (/^[1-4]$/.test(k)) {
    const item = s.satchel[Number(k) - 1];
    if (item) {
      s.selected = s.selected === item ? null : item;
      sfx.click();
    }
  }
}

// --------------------------------------------------------------- loop
let lastFrame = performance.now();
function frame(now) {
  const s = game.state;
  const dt = Math.min(50, now - lastFrame);
  lastFrame = now;
  // the door eases open once you escape
  const target = s.won ? 1 : 0;
  s.doorOpenAmount += (target - s.doorOpenAmount) * Math.min(1, dt * 0.0022);
  if (s.won) {
    for (const petal of s.petals) {
      petal.y += petal.fall * dt * 0.06;
      if (petal.y > 650) petal.y = -24;
    }
  }
  drawRoom(ctx, s, now);
  drawSatchel(ctx, s, now);
  if (s.keypadOpen) drawKeypadPanel(ctx, s, now, now);
  if (s.dialOpen) drawDialPanel(ctx, s, now);
  if (s.noteOpen) drawNotePanel(ctx, s, now);
  drawHud(ctx, s, now);
  requestAnimationFrame(frame);
}

attachInput(canvas, game);
say(game.state, 'Dawn. The glasshouse door is locked — three ways. Click to explore; H for a hint.', performance.now(), 6);
announce();
requestAnimationFrame(frame);
