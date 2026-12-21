// state.js — the whole game state for The Glasshouse of the Dawn Keeper,
// plus the objective line and the three-tier hints for every stage.
//
// The room has three chained locks on one round brass door:
//   1. VINE LOCK  — pruning shears cut the vines, a brass key (hidden in
//      the watering can) opens the padlock they were hiding.
//   2. BLOOM CODE — a brass keypad whose 4-digit code is the number of
//      open blooms in the four coloured pots, crimson to teal.
//   3. SUN VALVE  — fit the loose valve wheel to the irrigation pipe and
//      turn its dial until the sun symbol meets the pointer; water flows
//      and the door mechanism turns.
// Open all three, then click the door to walk into the dawn garden.

export const W = 1280;
export const H = 720;

// The clue pots, left to right. `blooms` is both what the room art draws
// and what the keypad expects, so the picture can never lie about the code.
export const CLUE_POTS = [
  { name: 'CRIMSON', numeral: 'I',   blooms: 3, petal: '#e14b63', petalDark: '#b02a44', centre: '#ffd166', pot: '#b85c38' },
  { name: 'AMBER',   numeral: 'II',  blooms: 5, petal: '#f6a83c', petalDark: '#d67f1e', centre: '#fff3c4', pot: '#c96f3f' },
  { name: 'VIOLET',  numeral: 'III', blooms: 2, petal: '#9b6dd6', petalDark: '#7448b5', centre: '#ffe9a8', pot: '#a8562f' },
  { name: 'TEAL',    numeral: 'IV',  blooms: 4, petal: '#2fbfa8', petalDark: '#1c8f7d', centre: '#fff7d6', pot: '#bf6336' },
];
export const BLOOM_CODE = CLUE_POTS.map((p) => p.blooms).join('');

// Dial symbols around the sun valve, clockwise from the pointer.
// The sun starts three steps away; either arrow can walk it home.
export const DIAL_SYMBOLS = ['sun', 'leaf', 'drop', 'moon', 'star', 'fern', 'bee', 'seed'];

export const ITEMS = {
  note:   { label: 'Seed Note',   blurb: 'The keeper’s handwriting, still warm from the sun.' },
  shears: { label: 'Pruning Shears', blurb: 'Bright blades, made for stubborn vines.' },
  key:    { label: 'Brass Key',   blurb: 'It smells faintly of rainwater and iron.' },
  wheel:  { label: 'Valve Wheel', blurb: 'A heavy brass wheel with a sun stamped in its hub.' },
};

export function createState(now) {
  return {
    startedAt: now,
    finishedAt: 0,
    won: false,
    // inventory, in the order things were picked up
    satchel: [],
    selected: null,
    // lock 1 — vine lock
    vinesCut: false,
    padlockOpen: false,
    // lock 2 — bloom code keypad
    keypadOpen: false,
    keypadEntry: '',
    keypadShakeUntil: 0,
    codeAccepted: false,
    // lock 3 — sun valve
    wheelFitted: false,
    dialOpen: false,
    dialStep: 3, // index into DIAL_SYMBOLS currently under the pointer
    valveOpen: false,
    waterSince: 0,
    // reading the seed note
    noteOpen: false,
    // feedback
    message: '',
    messageUntil: 0,
    hintTier: 0,
    hintStage: '',
    hoverName: '',
    mouse: { x: -100, y: -100 },
    doorOpenAmount: 0, // 0 shut … 1 wide open, eased in the main loop
    petals: [],
  };
}

export function has(state, item) {
  return state.satchel.includes(item);
}

export function locksOpen(state) {
  return [state.padlockOpen, state.codeAccepted, state.valveOpen].filter(Boolean).length;
}

// Which stage the player is on; drives both the objective line and hints.
export function stageOf(state) {
  if (state.won) return 'won';
  if (state.padlockOpen && state.codeAccepted && state.valveOpen) return 'door';
  if (!state.vinesCut) return has(state, 'shears') ? 'cut' : 'shears';
  if (!state.padlockOpen) return has(state, 'key') ? 'unlock' : 'key';
  if (!state.codeAccepted) return 'code';
  if (!state.wheelFitted) return has(state, 'wheel') ? 'fit' : 'wheel';
  if (!state.valveOpen) return 'dial';
  return 'door';
}

const OBJECTIVES = {
  shears: 'Find a way through the vines strangling the round door.',
  cut: 'Use the pruning shears on the vines across the door.',
  key: 'The vines hid a padlock. Where would a keeper hide its key?',
  unlock: 'Unlock the padlock with the brass key.',
  code: 'The keypad wants four digits. The glasshouse is already counting.',
  wheel: 'The irrigation pipe is missing its valve wheel.',
  fit: 'Fit the valve wheel onto the irrigation pipe.',
  dial: 'Turn the valve dial until the sun meets the pointer.',
  door: 'All three locks are open. Click the round door to leave.',
  won: 'You escaped into the dawn garden.',
};

export function objectiveFor(state) {
  return OBJECTIVES[stageOf(state)];
}

// Three hints per stage: a nudge, a pointer, then the plain answer.
const HINTS = {
  shears: [
    'Something sharp lives in this room, and it is not hiding.',
    'Look along the potting bench on the right.',
    'Take the pruning shears from the right-hand bench.',
  ],
  cut: [
    'The vines are the first lock, not decoration.',
    'Select the shears, then click the vines — or just click the vines.',
    'Click the thick vines across the round door to cut them.',
  ],
  key: [
    'Keepers hide keys where the watering gets done.',
    'Check inside the teal watering can by the bench.',
    'Click the watering can to fish out the brass key.',
  ],
  unlock: [
    'That padlock has been waiting for exactly this key.',
    'Select the brass key, then click the padlock.',
    'Click the padlock on the left of the door.',
  ],
  code: [
    'Four pots, four colours, four digits — in that order.',
    'Count only the big open blooms. The seed note explains it.',
    'Crimson, amber, violet, teal — count the blooms in each pot.',
  ],
  wheel: [
    'A round brass thing is leaning where the water runs.',
    'Look beside the irrigation channel on the right.',
    'Take the valve wheel leaning by the pool.',
  ],
  fit: [
    'The pipe’s bare socket is wheel-shaped.',
    'Select the valve wheel, then click the pipe socket.',
    'Click the empty socket on the irrigation pipe.',
  ],
  dial: [
    'The keeper waters at sunrise, and the dial knows it.',
    'Use the arrows (or ← →) to walk the symbols around.',
    'Turn the dial until the sun symbol sits under the pointer.',
  ],
  door: [
    'Nothing is holding the door now but habit.',
    'The round door itself is the way out.',
    'Click the round brass door.',
  ],
  won: ['The garden is yours. Press R to play again.'],
};

export function nextHint(state) {
  const stage = stageOf(state);
  if (state.hintStage !== stage) {
    state.hintStage = stage;
    state.hintTier = 0;
  }
  const tiers = HINTS[stage];
  const text = tiers[Math.min(state.hintTier, tiers.length - 1)];
  state.hintTier = Math.min(state.hintTier + 1, tiers.length - 1);
  return text;
}

export function say(state, text, now, seconds = 4.2) {
  state.message = text;
  state.messageUntil = now + seconds * 1000;
}

export function formatClock(ms) {
  const total = Math.max(0, Math.floor(ms / 1000));
  const m = String(Math.floor(total / 60)).padStart(2, '0');
  const s = String(total % 60).padStart(2, '0');
  return `${m}:${s}`;
}
