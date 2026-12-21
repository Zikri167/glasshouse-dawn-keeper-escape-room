// room-art.js — paints the glasshouse itself: dawn sky through the glass
// dome, sun rays, tiled floor running to the round brass door, the vine
// lock, keypad pedestal, irrigation pipe and pool, potting bench with
// its tools, and layers of plants in front of and behind everything.
// One room, one frame: every lock and clue is visible at once.

import { has } from './state.js';
import { LAYOUT } from './layout.js';
import { drawClueBench, drawBench, drawPlaque } from './clue-pots.js';
import { drawItemIcon } from './inventory.js';
import {
  drawFern, drawHangingVine, drawLeaf, drawMonstera, drawOrchids, seeded,
} from './plants.js';

export function drawRoom(ctx, state, t) {
  drawSkyAndGarden(ctx, t);
  drawBackWall(ctx);
  drawFloor(ctx, t);
  drawDoorway(ctx, state, t);
  drawClueBench(ctx, t);
  drawPottingSide(ctx, state, t);
  drawDoorLocks(ctx, state, t);
  drawForegroundPlants(ctx, t);
  drawDomeGlass(ctx, t);
  drawSunRays(ctx, t);
  drawPollen(ctx, t);
  if (state.won) drawFallingPetals(ctx, state, t);
}

// ---------------------------------------------------------------- sky
function drawSkyAndGarden(ctx, t) {
  const sky = ctx.createLinearGradient(0, 90, 0, 560);
  sky.addColorStop(0, '#8fd8d2');
  sky.addColorStop(0.35, '#cdeec9');
  sky.addColorStop(0.62, '#ffe9b8');
  sky.addColorStop(1, '#ffd9a0');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 90, 1280, 470);

  // the rising sun, low on the right, with a warm halo
  const sunX = 1006;
  const sunY = 208;
  const halo = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 300);
  halo.addColorStop(0, 'rgba(255,246,200,0.95)');
  halo.addColorStop(0.25, 'rgba(255,220,150,0.55)');
  halo.addColorStop(1, 'rgba(255,210,130,0)');
  ctx.fillStyle = halo;
  ctx.fillRect(sunX - 320, sunY - 320, 640, 640);
  ctx.beginPath();
  ctx.arc(sunX, sunY, 44, 0, Math.PI * 2);
  const sunGrad = ctx.createRadialGradient(sunX - 12, sunY - 12, 6, sunX, sunY, 46);
  sunGrad.addColorStop(0, '#fffbe8');
  sunGrad.addColorStop(1, '#ffc65c');
  ctx.fillStyle = sunGrad;
  ctx.fill();

  // soft dawn clouds
  ctx.fillStyle = 'rgba(255,250,235,0.75)';
  const rand = seeded(77);
  for (let i = 0; i < 7; i++) {
    const cx = 90 + rand() * 1100;
    const cy = 128 + rand() * 130;
    const w = 90 + rand() * 130;
    for (let puff = 0; puff < 4; puff++) {
      ctx.beginPath();
      ctx.ellipse(cx + (puff - 1.5) * w * 0.24, cy + Math.sin(puff * 2.1) * 6,
        w * 0.3, 15 + rand() * 8, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // rolling garden hills and tree silhouettes beyond the glass
  hill(ctx, 452, 26, '#7fc98f', 0.9);
  hill(ctx, 486, 34, '#57ab72', 1.7);
  const trees = seeded(1234);
  for (let i = 0; i < 26; i++) {
    const x = 20 + trees() * 1240;
    const y = 470 + trees() * 36;
    const s = 16 + trees() * 30;
    ctx.fillStyle = 'rgba(38,110,70,0.85)';
    ctx.beginPath();
    ctx.arc(x, y - s, s * 0.62, 0, Math.PI * 2);
    ctx.arc(x - s * 0.45, y - s * 0.7, s * 0.45, 0, Math.PI * 2);
    ctx.arc(x + s * 0.45, y - s * 0.7, s * 0.45, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(90,60,34,0.9)';
    ctx.fillRect(x - 3, y - s * 0.6, 6, s * 0.6);
  }
  // two distant birds
  ctx.strokeStyle = 'rgba(40,80,80,0.65)';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  for (const [bx, by, s] of [[300, 176, 13], [356, 152, 10], [880, 138, 11]]) {
    const flap = Math.sin(t * 0.006 + bx) * 4;
    ctx.beginPath();
    ctx.moveTo(bx - s, by + flap);
    ctx.quadraticCurveTo(bx - s * 0.4, by - 5, bx, by);
    ctx.quadraticCurveTo(bx + s * 0.4, by - 5, bx + s, by + flap);
    ctx.stroke();
  }
}

function hill(ctx, baseY, amp, colour, phase) {
  ctx.beginPath();
  ctx.moveTo(0, 560);
  for (let x = 0; x <= 1280; x += 40) {
    ctx.lineTo(x, baseY + Math.sin(x * 0.004 + phase) * amp + Math.sin(x * 0.011 + phase * 2) * amp * 0.35);
  }
  ctx.lineTo(1280, 560);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
}

// ------------------------------------------------------------- walls
function drawBackWall(ctx) {
  // cream plaster with teal wainscot, mostly hidden behind plants/door
  const wall = ctx.createLinearGradient(0, 120, 0, 540);
  wall.addColorStop(0, 'rgba(253,243,214,0.30)');
  wall.addColorStop(1, 'rgba(240,220,180,0.55)');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 300, 1280, 240);
  ctx.fillStyle = 'rgba(20,94,82,0.85)';
  ctx.fillRect(0, 500, 1280, 14);
  ctx.fillStyle = 'rgba(255,240,200,0.5)';
  ctx.fillRect(0, 500, 1280, 3);
}

// ------------------------------------------------------------- floor
function drawFloor(ctx, t) {
  const horizon = 512;
  const floor = ctx.createLinearGradient(0, horizon, 0, 632);
  floor.addColorStop(0, '#d9c49a');
  floor.addColorStop(1, '#b8935e');
  ctx.fillStyle = floor;
  ctx.fillRect(0, horizon, 1280, 632 - horizon);
  // perspective tile rows
  const rows = [512, 528, 548, 574, 606, 632];
  for (let r = 0; r < rows.length - 1; r++) {
    for (let c = 0; c < 16; c++) {
      if ((r + c) % 2 === 0) continue;
      const spread = (y) => 640 + (c * 80 - 640) * (1 + (y - horizon) * 0.0016);
      const spreadR = (y) => 640 + ((c + 1) * 80 - 640) * (1 + (y - horizon) * 0.0016);
      ctx.beginPath();
      ctx.moveTo(spread(rows[r]), rows[r]);
      ctx.lineTo(spreadR(rows[r]), rows[r]);
      ctx.lineTo(spreadR(rows[r + 1]), rows[r + 1]);
      ctx.lineTo(spread(rows[r + 1]), rows[r + 1]);
      ctx.closePath();
      ctx.fillStyle = 'rgba(32,120,104,0.5)';
      ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(90,64,32,0.4)';
  ctx.lineWidth = 1.6;
  for (const y of rows) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(1280, y);
    ctx.stroke();
  }
  // terracotta path to the door
  ctx.beginPath();
  ctx.moveTo(566, 632);
  ctx.lineTo(714, 632);
  ctx.lineTo(676, 514);
  ctx.lineTo(604, 514);
  ctx.closePath();
  const path = ctx.createLinearGradient(0, 514, 0, 632);
  path.addColorStop(0, '#c97a4e');
  path.addColorStop(1, '#a85a34');
  ctx.fillStyle = path;
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,44,18,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,230,190,0.4)';
  for (const y of [540, 566, 598]) {
    ctx.beginPath();
    ctx.moveTo(640 - (y - 500) * 0.42, y);
    ctx.lineTo(640 + (y - 500) * 0.42, y);
    ctx.stroke();
  }
  // warm light pooling on the tiles
  const pool = ctx.createRadialGradient(760, 580, 20, 760, 580, 420);
  pool.addColorStop(0, `rgba(255,224,150,${0.24 + Math.sin(t * 0.001) * 0.03})`);
  pool.addColorStop(1, 'rgba(255,224,150,0)');
  ctx.fillStyle = pool;
  ctx.fillRect(300, 480, 980, 152);
}

// -------------------------------------------------------------- door
function drawDoorway(ctx, state, t) {
  const { cx, cy, r } = LAYOUT.door;
  // stone arch ring the door sits in
  ctx.beginPath();
  ctx.arc(cx, cy, r + 26, 0, Math.PI * 2);
  const stone = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  stone.addColorStop(0, '#e8dcc0');
  stone.addColorStop(0.5, '#cdbb96');
  stone.addColorStop(1, '#a68f66');
  ctx.fillStyle = stone;
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,40,0.6)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // voussoir joints
  ctx.strokeStyle = 'rgba(90,70,40,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * (r + 4), cy + Math.sin(a) * (r + 4));
    ctx.lineTo(cx + Math.cos(a) * (r + 24), cy + Math.sin(a) * (r + 24));
    ctx.stroke();
  }
  // carved sun keystone
  drawPlaque(ctx, cx, cy - r - 24, 300, 34, '☀  DAWN KEEPER’S DOOR  ☀', '#fdf3d8', 17);

  const open = state.doorOpenAmount;
  if (open > 0.02) {
    // the dawn garden beyond: bright sky, hills, path, flowers
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.clip();
    const g = ctx.createLinearGradient(0, cy - r, 0, cy + r);
    g.addColorStop(0, '#7fd8cf');
    g.addColorStop(0.42, '#ffe9a8');
    g.addColorStop(0.72, '#8fd07e');
    g.addColorStop(1, '#4da85e');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
    ctx.beginPath();
    ctx.arc(cx + 52, cy - 74, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#fff6cf';
    ctx.fill();
    hillInDoor(ctx, cx, cy, r, 52, '#8fd07e');
    hillInDoor(ctx, cx, cy, r, 88, '#5da964');
    ctx.beginPath();
    ctx.moveTo(cx - 16, cy + r);
    ctx.lineTo(cx + 20, cy + r);
    ctx.lineTo(cx + 4, cy + 58);
    ctx.lineTo(cx - 6, cy + 58);
    ctx.closePath();
    ctx.fillStyle = '#e8d3a0';
    ctx.fill();
    const rand = seeded(5150);
    const cols = ['#e14b63', '#f6a83c', '#9b6dd6', '#ffffff', '#2fbfa8'];
    for (let i = 0; i < 46; i++) {
      const x = cx - r + rand() * r * 2;
      const y = cy + 46 + rand() * (r - 40);
      ctx.beginPath();
      ctx.arc(x, y, 3.4 + rand() * 2.6, 0, Math.PI * 2);
      ctx.fillStyle = cols[i % cols.length];
      ctx.fill();
    }
    ctx.restore();
    // light spilling out across the path
    ctx.save();
    ctx.globalAlpha = open * 0.5;
    ctx.beginPath();
    ctx.moveTo(cx - 70, cy + r - 16);
    ctx.lineTo(cx + 80, cy + r - 16);
    ctx.lineTo(cx + 150, 632);
    ctx.lineTo(cx - 150, 632);
    ctx.closePath();
    const spill = ctx.createLinearGradient(0, cy + r, 0, 632);
    spill.addColorStop(0, 'rgba(255,240,180,0.85)');
    spill.addColorStop(1, 'rgba(255,240,180,0)');
    ctx.fillStyle = spill;
    ctx.fill();
    ctx.restore();
  }

  // the door disc itself, sliding aside as it opens
  const slide = open * 172;
  drawDoorDisc(ctx, cx - slide, cy + open * 6, r, 1 - open * 0.46, state, t);

  // step stones
  ctx.fillStyle = '#c9b48c';
  for (const [sx, sy, sw] of [[cx - 92, 520, 184], [cx - 116, 538, 232]]) {
    ctx.beginPath();
    ctx.roundRect(sx, sy, sw, 15, 7);
    ctx.fill();
    ctx.strokeStyle = 'rgba(90,70,40,0.45)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
}

function hillInDoor(ctx, cx, cy, r, drop, colour) {
  ctx.beginPath();
  ctx.moveTo(cx - r, cy + r);
  for (let x = -r; x <= r; x += 24) {
    ctx.lineTo(cx + x, cy + drop + Math.sin(x * 0.03 + drop) * 12);
  }
  ctx.lineTo(cx + r, cy + r);
  ctx.closePath();
  ctx.fillStyle = colour;
  ctx.fill();
}

function drawDoorDisc(ctx, cx, cy, r, squash, state, t) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(squash, 1);
  // brass face with a radial sheen
  const face = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r);
  face.addColorStop(0, '#f0d488');
  face.addColorStop(0.45, '#c9a24d');
  face.addColorStop(0.8, '#9a742f');
  face.addColorStop(1, '#7a5a20');
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fillStyle = face;
  ctx.fill();
  ctx.strokeStyle = '#5d4517';
  ctx.lineWidth = 5;
  ctx.stroke();
  // concentric turned rings
  for (const rr of [r * 0.86, r * 0.68, r * 0.5]) {
    ctx.beginPath();
    ctx.arc(0, 0, rr, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(93,69,23,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, rr - 4, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,242,190,0.4)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  // rivets around the rim
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2;
    const x = Math.cos(a) * r * 0.94;
    const y = Math.sin(a) * r * 0.94;
    ctx.beginPath();
    ctx.arc(x, y, 5, 0, Math.PI * 2);
    const rivet = ctx.createRadialGradient(x - 2, y - 2, 1, x, y, 5);
    rivet.addColorStop(0, '#ffeeb8');
    rivet.addColorStop(1, '#8a6a2f');
    ctx.fillStyle = rivet;
    ctx.fill();
  }
  // sun medallion at the centre, turning slowly once the valve opens
  const spin = state.valveOpen ? (t * 0.00012) % (Math.PI * 2) : 0;
  ctx.save();
  ctx.rotate(spin);
  ctx.fillStyle = '#e8c96a';
  ctx.strokeStyle = '#77571f';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const long = i % 2 === 0;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - 0.09) * r * 0.2, Math.sin(a - 0.09) * r * 0.2);
    ctx.lineTo(Math.cos(a) * r * (long ? 0.4 : 0.31), Math.sin(a) * r * (long ? 0.4 : 0.31));
    ctx.lineTo(Math.cos(a + 0.09) * r * 0.2, Math.sin(a + 0.09) * r * 0.2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.21, 0, Math.PI * 2);
  const med = ctx.createRadialGradient(-8, -8, 4, 0, 0, r * 0.21);
  med.addColorStop(0, '#fff3c4');
  med.addColorStop(1, '#c9a24d');
  ctx.fillStyle = med;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
  // ring handle on the right
  ctx.beginPath();
  ctx.arc(r * 0.72, 0, 21, 0, Math.PI * 2);
  ctx.strokeStyle = '#6e521d';
  ctx.lineWidth = 8;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(r * 0.72, -24, 9, 0, Math.PI * 2);
  ctx.fillStyle = '#8a6a2f';
  ctx.fill();
  ctx.strokeStyle = '#5d4517';
  ctx.lineWidth = 2;
  ctx.stroke();
  // engraved rays in the upper half
  ctx.strokeStyle = 'rgba(93,69,23,0.4)';
  ctx.lineWidth = 2.4;
  for (let i = 0; i < 9; i++) {
    const a = Math.PI * (1.08 + i * 0.105);
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r * 0.55, Math.sin(a) * r * 0.55);
    ctx.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8);
    ctx.stroke();
  }
  ctx.restore();
}

// ------------------------------------------- locks drawn on the door
function drawDoorLocks(ctx, state, t) {
  const { cx, cy, r } = LAYOUT.door;
  if (state.doorOpenAmount > 0.5) return;
  if (!state.vinesCut) {
    drawDoorVines(ctx, cx, cy, r, t);
  } else {
    // cut ends dangling, and a little pile of snipped leaves on the step
    drawHangingVine(ctx, cx - r + 26, cy - 66, 118, t, 902);
    drawHangingVine(ctx, cx + r - 20, cy - 96, 92, t, 907);
    const rand = seeded(31);
    for (let i = 0; i < 12; i++) {
      drawLeaf(ctx, cx - 90 + rand() * 180, 522 + rand() * 14,
        22 + rand() * 14, 9, rand() * 6.28, '#2f9e6e');
    }
  }
  drawPadlock(ctx, state, t);
  drawKeypadPedestal(ctx, state, t);
}

function drawDoorVines(ctx, cx, cy, r, t) {
  const rand = seeded(2024);
  ctx.lineCap = 'round';
  // three thick stems strangling the door diagonally
  const stems = [
    [cx - r - 14, cy + 96, cx - 30, cy - 20, cx + r - 18, cy - 118],
    [cx - r + 6, cy - 118, cx + 44, cy + 6, cx + r + 10, cy + 104],
    [cx - 96, cy + r - 6, cx + 6, cy + 30, cx + 118, cy - r + 22],
  ];
  for (const [x1, y1, mx, my, x2, y2] of stems) {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.strokeStyle = '#175c3a';
    ctx.lineWidth = 13;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x1, y1 - 3);
    ctx.quadraticCurveTo(mx, my - 3, x2, y2 - 3);
    ctx.strokeStyle = '#2c8a58';
    ctx.lineWidth = 5;
    ctx.stroke();
    // leaves along the stem
    for (let i = 1; i < 8; i++) {
      const u = i / 8;
      const px = (1 - u) * (1 - u) * x1 + 2 * (1 - u) * u * mx + u * u * x2;
      const py = (1 - u) * (1 - u) * y1 + 2 * (1 - u) * u * my + u * u * y2;
      drawLeaf(ctx, px, py, 40 + rand() * 18, 17,
        rand() * 6.28, ['#27855c', '#3cb37e', '#2f9e6e'][i % 3],
        Math.sin(t * 0.001 + i * 2) * 0.04);
    }
  }
  // small white jasmine stars in the vines (not clue blooms)
  for (let i = 0; i < 14; i++) {
    const x = cx - r + rand() * r * 2;
    const y = cy - r + rand() * r * 2;
    if (Math.hypot(x - cx, y - cy) > r - 16) continue;
    ctx.fillStyle = '#fffdf2';
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.ellipse(x + Math.cos(a) * 5, y + Math.sin(a) * 5, 5, 2.6, a, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.beginPath();
    ctx.arc(x, y, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166';
    ctx.fill();
  }
}

function drawPadlock(ctx, state, t) {
  const { cx, cy } = LAYOUT.padlock;
  // chain from the door rim to the lock
  ctx.strokeStyle = '#5d6a6e';
  ctx.lineWidth = 6;
  ctx.setLineDash([9, 6]);
  ctx.beginPath();
  ctx.moveTo(cx - 58, cy - 66);
  ctx.quadraticCurveTo(cx - 30, cy - 26, cx - 8, cy - 24);
  ctx.moveTo(cx + 62, cy - 58);
  ctx.quadraticCurveTo(cx + 34, cy - 24, cx + 10, cy - 24);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.save();
  ctx.translate(cx, cy);
  if (state.padlockOpen) ctx.rotate(0.16);
  // shackle
  ctx.beginPath();
  if (state.padlockOpen) {
    ctx.arc(14, -26, 19, Math.PI * 0.95, Math.PI * 2.15);
  } else {
    ctx.arc(0, -24, 19, Math.PI, 0);
  }
  ctx.strokeStyle = '#8fa3ab';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // body
  const body = ctx.createLinearGradient(-30, -14, 30, 34);
  body.addColorStop(0, state.padlockOpen ? '#a8d8a0' : '#e8c96a');
  body.addColorStop(0.5, state.padlockOpen ? '#6fae63' : '#c9a24d');
  body.addColorStop(1, state.padlockOpen ? '#4c7f43' : '#96742f');
  ctx.beginPath();
  ctx.roundRect(-31, -14, 62, 50, 9);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = '#5d4517';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  // keyhole
  ctx.beginPath();
  ctx.arc(0, 6, 7, 0, Math.PI * 2);
  ctx.fillStyle = '#3a2a08';
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-4, 10);
  ctx.lineTo(4, 10);
  ctx.lineTo(6, 24);
  ctx.lineTo(-6, 24);
  ctx.closePath();
  ctx.fill();
  // status tick / glint
  if (state.padlockOpen) {
    ctx.strokeStyle = '#eaffea';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-13, -2);
    ctx.lineTo(-4, 8);
    ctx.lineTo(14, -8);
    ctx.stroke();
  } else if (!state.vinesCut) {
    const glint = 0.5 + Math.sin(t * 0.004) * 0.5;
    ctx.fillStyle = `rgba(255,250,210,${0.35 + glint * 0.5})`;
    ctx.beginPath();
    ctx.arc(-18, -6, 4 + glint * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  drawPlaque(ctx, cx, cy + 58, 168, 28,
    state.padlockOpen ? '✓ VINE LOCK OPEN' : '1 · VINE LOCK', '#fdf3d8', 15.5);
}

function drawKeypadPedestal(ctx, state, t) {
  const p = LAYOUT.keypadPedestal;
  // stone post
  const post = ctx.createLinearGradient(p.x, 0, p.x + p.w, 0);
  post.addColorStop(0, '#b8a67e');
  post.addColorStop(0.5, '#e2d3ac');
  post.addColorStop(1, '#a68f66');
  ctx.fillStyle = post;
  ctx.beginPath();
  ctx.roundRect(p.x + 12, p.y + 52, p.w - 24, p.h - 40, 6);
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,40,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // brass keypad head, tilted toward the player
  ctx.save();
  ctx.translate(p.x + p.w / 2, p.y + 34);
  ctx.rotate(-0.06);
  const head = ctx.createLinearGradient(-40, -48, 40, 48);
  head.addColorStop(0, '#e8c96a');
  head.addColorStop(0.55, '#b58c3a');
  head.addColorStop(1, '#7a5a20');
  ctx.beginPath();
  ctx.roundRect(-42, -50, 84, 100, 12);
  ctx.fillStyle = head;
  ctx.fill();
  ctx.strokeStyle = '#5d4517';
  ctx.lineWidth = 3;
  ctx.stroke();
  // display window with four slots
  ctx.beginPath();
  ctx.roundRect(-32, -40, 64, 24, 5);
  ctx.fillStyle = state.codeAccepted ? '#1d5c3a' : '#143d33';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,190,0.6)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.font = '700 17px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = state.codeAccepted ? '#b8ffc9' : '#8fe8c9';
  const shown = state.codeAccepted ? 'OPEN'
    : (state.keypadEntry + '····').slice(0, 4).split('').join(' ');
  ctx.fillText(shown, 0, -27);
  // mini buttons
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 3; col++) {
      const bx = -24 + col * 24;
      const by = 0 + row * 13.5;
      ctx.beginPath();
      ctx.roundRect(bx - 9, by - 5.5, 18, 11, 3);
      ctx.fillStyle = state.codeAccepted ? '#7fae63' : '#fdf3d8';
      ctx.fill();
      ctx.strokeStyle = 'rgba(93,69,23,0.7)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
    }
  }
  ctx.restore();
  drawPlaque(ctx, p.x + p.w / 2, p.y + p.h + 16, 164, 28,
    state.codeAccepted ? '✓ BLOOM CODE OPEN' : '2 · BLOOM CODE', '#fdf3d8', 14.5);
}

// ------------------------------------------------------ potting side
function drawPottingSide(ctx, state, t) {
  drawIrrigationPipe(ctx, state, t);
  drawSeedNoteBoard(ctx, state);
  const bench = LAYOUT.pottingBench;
  drawBench(ctx, bench.x, bench.y, bench.w);
  // small pots and tools dressing the bench
  drawMiniPot(ctx, 1136, bench.y, '#e14b63', t, 3);
  drawMiniPot(ctx, 1206, bench.y, '#f6a83c', t, 8);
  if (!has(state, 'shears')) {
    drawItemIcon(ctx, 'shears', LAYOUT.shearsOnBench.cx, LAYOUT.shearsOnBench.cy, 1.45);
    drawPlaque(ctx, LAYOUT.shearsOnBench.cx, bench.y + 52, 190, 28, 'PRUNING SHEARS', '#fdf3d8', 15);
  }
  drawWateringCan(ctx, state, t);
  drawPool(ctx, state, t);
  if (!has(state, 'wheel') && !state.wheelFitted) {
    const w = LAYOUT.valveWheelLeaning;
    ctx.save();
    ctx.translate(w.cx, w.cy);
    ctx.rotate(0.16);
    ctx.translate(-w.cx, -w.cy);
    drawItemIcon(ctx, 'wheel', w.cx, w.cy, 1.85);
    ctx.restore();
    drawPlaque(ctx, w.cx - 6, w.cy + 58, 170, 28, 'VALVE WHEEL', '#fdf3d8', 15);
  }
  drawOrchids(ctx, 1196, 470, 0.92, t, 640);
}

function drawMiniPot(ctx, cx, benchY, bloomColour, t, seed) {
  ctx.save();
  ctx.translate(cx, benchY);
  ctx.beginPath();
  ctx.moveTo(-21, -26);
  ctx.lineTo(21, -26);
  ctx.lineTo(15, 0);
  ctx.lineTo(-15, 0);
  ctx.closePath();
  ctx.fillStyle = '#b85c38';
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,32,14,0.5)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillRect(-23, -33, 46, 9);
  for (let i = 0; i < 5; i++) {
    drawLeaf(ctx, 0, -30, 42, 14, -0.9 + i * 0.45, '#2f9e6e',
      Math.sin(t * 0.001 + i + seed) * 0.03);
  }
  ctx.beginPath();
  ctx.arc(0, -66, 9, 0, Math.PI * 2);
  ctx.fillStyle = bloomColour;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -66, 3.6, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  ctx.restore();
}

function drawWateringCan(ctx, state, t) {
  const { cx, cy } = LAYOUT.wateringCan;
  ctx.save();
  ctx.translate(cx, cy);
  // shadow
  ctx.fillStyle = 'rgba(20,60,45,0.3)';
  ctx.beginPath();
  ctx.ellipse(0, 42, 58, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  // spout with rose head
  ctx.strokeStyle = '#147d6e';
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-30, 14);
  ctx.quadraticCurveTo(-66, 2, -82, -26);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(-86, -30, 15, 10, -0.7, 0, Math.PI * 2);
  ctx.fillStyle = '#1b9a86';
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,60,50,0.6)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // body
  const body = ctx.createLinearGradient(-42, 0, 42, 0);
  body.addColorStop(0, '#0f6a5c');
  body.addColorStop(0.4, '#1b9a86');
  body.addColorStop(0.75, '#35c4ab');
  body.addColorStop(1, '#0f6a5c');
  ctx.beginPath();
  ctx.roundRect(-42, -28, 84, 68, 12);
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,60,50,0.65)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // painted sun band
  ctx.fillStyle = 'rgba(255,209,102,0.9)';
  ctx.fillRect(-42, 8, 84, 9);
  ctx.font = '700 15px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3c4';
  ctx.fillText('☀', 0, -8);
  // handle + open mouth
  ctx.beginPath();
  ctx.arc(34, -6, 26, -Math.PI * 0.55, Math.PI * 0.55);
  ctx.strokeStyle = '#147d6e';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(0, -28, 30, 8, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#083f36';
  ctx.fill();
  ctx.strokeStyle = '#35c4ab';
  ctx.lineWidth = 3;
  ctx.stroke();
  // a brass glint inside until the key is fished out
  if (!has(state, 'key') && !state.padlockOpen) {
    const glint = 0.5 + Math.sin(t * 0.005) * 0.5;
    ctx.fillStyle = `rgba(255,232,150,${0.45 + glint * 0.55})`;
    ctx.beginPath();
    ctx.arc(-8, -29, 3.5 + glint * 3.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = `rgba(255,232,150,${glint * 0.8})`;
    ctx.lineWidth = 2;
    for (const a of [0.4, 2.2, 4.2]) {
      ctx.beginPath();
      ctx.moveTo(-8 + Math.cos(a) * 7, -29 + Math.sin(a) * 4);
      ctx.lineTo(-8 + Math.cos(a) * 14, -29 + Math.sin(a) * 8);
      ctx.stroke();
    }
  }
  ctx.restore();
  drawPlaque(ctx, cx + 16, cy + 66, 196, 28, 'WATERING CAN', '#fdf3d8', 15);
}

function drawSeedNoteBoard(ctx, state) {
  const b = LAYOUT.seedNoteBoard;
  ctx.save();
  ctx.shadowColor = 'rgba(20,50,40,0.35)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 4;
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 8);
  ctx.fillStyle = '#a97c4c';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#6e4a26';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = 'rgba(120,82,44,0.5)';
  const rand = seeded(88);
  for (let i = 0; i < 40; i++) {
    ctx.fillRect(b.x + 6 + rand() * (b.w - 12), b.y + 6 + rand() * (b.h - 12), 3, 3);
  }
  if (!has(state, 'note')) {
    // the note itself, pinned and slightly askew
    ctx.translate(b.x + b.w / 2, b.y + b.h / 2 + 2);
    ctx.rotate(-0.045);
    const paper = ctx.createLinearGradient(0, -40, 0, 40);
    paper.addColorStop(0, '#fff8e2');
    paper.addColorStop(1, '#f3e3b8');
    ctx.beginPath();
    ctx.roundRect(-44, -40, 88, 80, 4);
    ctx.fillStyle = paper;
    ctx.fill();
    ctx.strokeStyle = 'rgba(146,110,50,0.7)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ['#e14b63', '#f6a83c', '#9b6dd6', '#2fbfa8'].forEach((c, i) => {
      ctx.beginPath();
      ctx.arc(-27 + i * 18, -26, 6, 0, Math.PI * 2);
      ctx.fillStyle = c;
      ctx.fill();
    });
    ctx.strokeStyle = 'rgba(90,70,40,0.8)';
    ctx.lineWidth = 2.6;
    ctx.lineCap = 'round';
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(-32, -8 + i * 13);
      ctx.lineTo(32 - (i % 2) * 14, -8 + i * 13);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, -42, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#b02a44';
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.beginPath();
    ctx.arc(-2, -44, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.beginPath();
    ctx.arc(b.x + b.w / 2, b.y + 16, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#b02a44';
    ctx.fill();
  }
  ctx.restore();
  drawPlaque(ctx, b.x + b.w / 2, b.y + b.h + 20, 168, 28, 'SEED NOTE', '#fdf3d8', 15);
}

function drawIrrigationPipe(ctx, state, t) {
  const socket = LAYOUT.pipeSocket;
  const copper = ctx.createLinearGradient(socket.cx - 16, 0, socket.cx + 16, 0);
  copper.addColorStop(0, '#8a4f2a');
  copper.addColorStop(0.45, '#d98a4e');
  copper.addColorStop(0.75, '#f0b070');
  copper.addColorStop(1, '#7e4622');
  // vertical riser from the pool to the dome, with flange joints
  ctx.fillStyle = copper;
  ctx.fillRect(socket.cx - 13, 138, 26, 438);
  ctx.strokeStyle = 'rgba(80,42,16,0.6)';
  ctx.lineWidth = 2;
  ctx.strokeRect(socket.cx - 13, 138, 26, 438);
  for (const fy of [196, 420, 520]) {
    ctx.fillStyle = '#a86434';
    ctx.beginPath();
    ctx.roundRect(socket.cx - 21, fy, 42, 16, 4);
    ctx.fill();
    ctx.stroke();
  }
  // elbow + spout over the pool
  ctx.strokeStyle = '#c97a3e';
  ctx.lineWidth = 24;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(socket.cx, 150);
  ctx.quadraticCurveTo(socket.cx, 118, socket.cx - 92, 118);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(socket.cx - 92, 118);
  ctx.lineTo(socket.cx - 92, 146);
  ctx.stroke();
  ctx.fillStyle = '#8a4f2a';
  ctx.beginPath();
  ctx.ellipse(socket.cx - 92, 150, 17, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // pressure gauge
  ctx.beginPath();
  ctx.arc(socket.cx - 44, 250, 24, 0, Math.PI * 2);
  ctx.fillStyle = '#fdf3d8';
  ctx.fill();
  ctx.strokeStyle = '#77571f';
  ctx.lineWidth = 4;
  ctx.stroke();
  const needle = state.valveOpen ? -0.7 : 2.2;
  ctx.beginPath();
  ctx.moveTo(socket.cx - 44, 250);
  ctx.lineTo(socket.cx - 44 + Math.cos(needle) * 17, 250 + Math.sin(needle) * 17);
  ctx.strokeStyle = '#b02a44';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.font = '700 10px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#77571f';
  ctx.fillText('FLOW', socket.cx - 44, 266);

  // the valve socket: bare, or wearing its wheel
  ctx.beginPath();
  ctx.arc(socket.cx, socket.cy, socket.r + 12, 0, Math.PI * 2);
  const housing = ctx.createRadialGradient(socket.cx - 14, socket.cy - 14, 8, socket.cx, socket.cy, socket.r + 12);
  housing.addColorStop(0, '#2a9d8c');
  housing.addColorStop(0.6, '#14705f');
  housing.addColorStop(1, '#0b4a3e');
  ctx.fillStyle = housing;
  ctx.fill();
  ctx.strokeStyle = '#5d4517';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  if (state.wheelFitted) {
    ctx.save();
    ctx.translate(socket.cx, socket.cy);
    if (state.valveOpen) ctx.rotate((t * 0.00025) % (Math.PI * 2));
    ctx.translate(-socket.cx, -socket.cy);
    drawItemIcon(ctx, 'wheel', socket.cx, socket.cy, 2.05);
    ctx.restore();
  } else {
    ctx.beginPath();
    ctx.arc(socket.cx, socket.cy, 17, 0, Math.PI * 2);
    ctx.fillStyle = '#4c3013';
    ctx.fill();
    ctx.strokeStyle = '#e8c96a';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(socket.cx, socket.cy, 6, 0, Math.PI * 2);
    ctx.fillStyle = '#c9a24d';
    ctx.fill();
  }
  drawPlaque(ctx, socket.cx - 36, socket.cy + socket.r + 32, 208, 28,
    state.valveOpen ? '✓ SUN VALVE OPEN' : '3 · SUN VALVE', '#fdf3d8', 15);

  // water: a falling stream from the spout once the sun valve opens,
  // and a mere trickle while the dial rests on the drop symbol
  const trickling = state.wheelFitted && !state.valveOpen && state.dialStep === 2;
  if (state.valveOpen || trickling) {
    const sx = socket.cx - 92;
    ctx.save();
    for (let i = 0; i < (trickling ? 17 : 26); i++) {
      const fall = ((t * 0.55 + i * 47) % 400);
      const x = sx + Math.sin(i * 7.3) * 10;
      const y = 156 + fall;
      ctx.strokeStyle = `rgba(170,235,250,${0.95 - fall / 560})`;
      ctx.lineWidth = trickling ? 4.2 : 3.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x, y + 17);
      ctx.stroke();
    }
    ctx.restore();
  }
}

function drawPool(ctx, state, t) {
  const p = LAYOUT.pool;
  // stone rim
  ctx.beginPath();
  ctx.roundRect(p.x - 10, p.y - 8, p.w + 20, p.h + 16, 26);
  const stone = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
  stone.addColorStop(0, '#d8c8a4');
  stone.addColorStop(1, '#a68f66');
  ctx.fillStyle = stone;
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,70,40,0.55)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // water
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, p.w, p.h, 20);
  ctx.clip();
  const water = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
  water.addColorStop(0, '#5fd3c9');
  water.addColorStop(0.55, '#2a9db5');
  water.addColorStop(1, '#17708c');
  ctx.fillStyle = water;
  ctx.fillRect(p.x, p.y, p.w, p.h);
  // moving light bands
  for (let i = 0; i < 7; i++) {
    const y = p.y + 8 + i * 8;
    ctx.beginPath();
    for (let x = p.x; x <= p.x + p.w; x += 16) {
      const yy = y + Math.sin(x * 0.03 + t * 0.003 + i * 1.8) * 2.4;
      if (x === p.x) ctx.moveTo(x, yy);
      else ctx.lineTo(x, yy);
    }
    ctx.strokeStyle = `rgba(255,252,220,${0.16 + (i % 3) * 0.07})`;
    ctx.lineWidth = 2.6;
    ctx.stroke();
  }
  // ripples where the spout lands (a trickle ripples too)
  if (state.valveOpen || (state.wheelFitted && state.dialStep === 2)) {
    for (let i = 0; i < 3; i++) {
      const u = ((t * 0.0011 + i / 3) % 1);
      ctx.beginPath();
      ctx.ellipse(LAYOUT.pipeSocket.cx - 92, p.y + 16, 12 + u * 66, 4 + u * 15, 0, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(255,255,255,${0.65 * (1 - u)})`;
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
  }
  ctx.restore();
  // lily pads + one lotus
  for (const [lx, ly, lr] of [[p.x + 62, p.y + 30, 24], [p.x + 150, p.y + 42, 18], [p.x + 300, p.y + 34, 21]]) {
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.arc(lx, ly, lr, 0.5, Math.PI * 2 - 0.5);
    ctx.closePath();
    ctx.fillStyle = '#2f9e6e';
    ctx.fill();
    ctx.strokeStyle = 'rgba(14,80,50,0.6)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.save();
  ctx.translate(p.x + 62, p.y + 24);
  for (let i = -2; i <= 2; i++) {
    ctx.save();
    ctx.rotate(i * 0.42);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(8, -13, 0, -22);
    ctx.quadraticCurveTo(-8, -13, 0, 0);
    ctx.fillStyle = i === 0 ? '#f7c8e0' : '#f2a8cc';
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

// ------------------------------------------------------- foreground
function drawForegroundPlants(ctx, t) {
  drawMonstera(ctx, -26, 646, 0.58, t, 4242);
  drawFern(ctx, 1236, 630, 0.92, t, 777);
  drawFern(ctx, 516, 634, 0.48, t, 778);
  drawMonstera(ctx, 786, 636, 0.44, t, 4243);
  // hanging vines from the dome ribs, framing the top corners
  drawHangingVine(ctx, 128, 104, 190, t, 111);
  drawHangingVine(ctx, 214, 100, 132, t, 112);
  drawHangingVine(ctx, 1152, 104, 168, t, 113);
  drawHangingVine(ctx, 1066, 100, 108, t, 114);
}

// ------------------------------------------------------------ dome
function drawDomeGlass(ctx, t) {
  ctx.save();
  // arched ribs
  ctx.strokeStyle = 'rgba(18,84,74,0.62)';
  ctx.lineCap = 'round';
  for (const [rx, ry, lw] of [[626, 452, 8], [520, 392, 5], [398, 318, 4], [262, 232, 3.4]]) {
    ctx.beginPath();
    ctx.ellipse(640, 556, rx, ry, 0, Math.PI, Math.PI * 2);
    ctx.lineWidth = lw;
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,246,214,0.35)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(640, 552, rx, ry, 0, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(18,84,74,0.62)';
  }
  // radial mullions fanning from the crown
  for (let i = 0; i <= 10; i++) {
    const a = Math.PI + (i / 10) * Math.PI;
    ctx.beginPath();
    ctx.moveTo(640 + Math.cos(a) * 120, 556 + Math.sin(a) * 96);
    ctx.lineTo(640 + Math.cos(a) * 626, 556 + Math.sin(a) * 452);
    ctx.strokeStyle = 'rgba(18,84,74,0.5)';
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  // crown finial
  ctx.beginPath();
  ctx.arc(640, 104, 15, 0, Math.PI * 2);
  const fin = ctx.createRadialGradient(634, 98, 3, 640, 104, 16);
  fin.addColorStop(0, '#ffeeb8');
  fin.addColorStop(1, '#a67f35');
  ctx.fillStyle = fin;
  ctx.fill();
  ctx.strokeStyle = '#77571f';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // glass sheen streaks drifting very slowly
  const drift = Math.sin(t * 0.00022) * 26;
  ctx.fillStyle = 'rgba(255,255,255,0.10)';
  for (const [x, w] of [[300, 90], [470, 46], [880, 120]]) {
    ctx.beginPath();
    ctx.moveTo(x + drift, 98);
    ctx.lineTo(x + w + drift, 98);
    ctx.lineTo(x + w - 190 + drift, 520);
    ctx.lineTo(x - 190 + drift, 520);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

function drawSunRays(ctx, t) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  const pulse = 0.1 + Math.sin(t * 0.0008) * 0.025;
  const rays = [
    [1006, 208, 240, 632, 430, 632],
    [1006, 208, 520, 632, 660, 632],
    [1006, 208, 60, 500, 150, 632],
    [1006, 208, 820, 632, 930, 632],
  ];
  for (const [x1, y1, x2, y2, x3, y3] of rays) {
    const grad = ctx.createLinearGradient(x1, y1, (x2 + x3) / 2, y2);
    grad.addColorStop(0, `rgba(255,226,150,${pulse + 0.1})`);
    grad.addColorStop(1, 'rgba(255,226,150,0)');
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x3, y3);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();
  }
  ctx.restore();
}

function drawPollen(ctx, t) {
  const rand = seeded(60606);
  ctx.save();
  for (let i = 0; i < 52; i++) {
    const baseX = rand() * 1280;
    const baseY = 120 + rand() * 470;
    const speed = 0.008 + rand() * 0.02;
    const x = baseX + Math.sin(t * 0.0004 + i * 2.7) * 26;
    const y = baseY + Math.sin(t * speed * 0.06 + i * 1.9) * 18 - ((t * speed) % 60);
    const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.002 + i * 3.1));
    ctx.beginPath();
    ctx.arc(x, ((y % 540) + 540) % 540 + 96, 1.6 + rand() * 2.2, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255,232,160,${0.5 * twinkle})`;
    ctx.fill();
  }
  ctx.restore();
}

function drawFallingPetals(ctx, state, t) {
  ctx.save();
  const cols = ['#f7c8e0', '#ffd166', '#ffffff', '#f6a83c', '#b8ffc9'];
  state.petals.forEach((petal, i) => {
    const x = petal.x + Math.sin(t * 0.002 + petal.phase) * 30;
    ctx.save();
    ctx.translate(x, petal.y);
    ctx.rotate(petal.rot + t * 0.0012 * petal.spin);
    ctx.beginPath();
    ctx.ellipse(0, 0, petal.size, petal.size * 0.55, 0, 0, Math.PI * 2);
    ctx.fillStyle = cols[i % cols.length];
    ctx.globalAlpha = 0.92;
    ctx.fill();
    ctx.restore();
  });
  ctx.restore();
}
