// clue-pots.js — the second lock's clue, hidden in plain sight: four
// terracotta pots on a stepped bench, each painted with its colour band
// and holding a different number of big open blooms. Count the blooms
// crimson → amber → violet → teal and you have the keypad code.
// The blooms are drawn large (about 44px across) and spaced on a fixed
// rosette per count, so a screenshot never leaves the count in doubt.

import { CLUE_POTS } from './state.js';
import { LAYOUT } from './layout.js';
import { drawBloom, drawLeaf, drawPot, seeded } from './plants.js';

// Bloom rosettes: offsets (in pot-widths) for each possible count, laid
// out so no two blooms overlap and every one reads at a glance.
const ROSETTES = {
  2: [[-0.34, -1.55], [0.34, -1.9]],
  3: [[-0.42, -1.35], [0, -1.95], [0.42, -1.35]],
  4: [[-0.44, -1.3], [-0.16, -1.95], [0.2, -1.95], [0.46, -1.3]],
  5: [[-0.48, -1.25], [-0.26, -1.85], [0.02, -2.25], [0.3, -1.85], [0.5, -1.25]],
};

export function drawClueBench(ctx, t) {
  const bench = LAYOUT.clueBench;
  // stepped wooden bench the pots stand on
  drawBench(ctx, bench.x, bench.y, bench.w);
  CLUE_POTS.forEach((pot, i) => {
    const cx = LAYOUT.potCentresX[i];
    drawCluePot(ctx, pot, cx, LAYOUT.potTopY, t, i);
  });
  // (the bench needs no title plaque: each pot carries its own, and the
  // objective sign above the room tells you to count the open blooms)
}

function drawCluePot(ctx, pot, cx, topY, t, index) {
  const rand = seeded(4100 + index * 131);
  const rosette = ROSETTES[pot.blooms];
  const unit = LAYOUT.potW;
  // leafy mound behind the blooms
  for (let i = 0; i < 7; i++) {
    const angle = -1.15 + i * 0.38 + (rand() - 0.5) * 0.14;
    drawLeaf(ctx, cx, topY + 6, 74 + rand() * 26, 24, angle,
      ['#27855c', '#2f9e6e', '#1e6b4a'][i % 3],
      Math.sin(t * 0.0008 + i + index) * 0.018);
  }
  // stems up to each bloom
  ctx.strokeStyle = '#22714c';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  for (const [ox, oy] of rosette) {
    ctx.beginPath();
    ctx.moveTo(cx, topY + 4);
    ctx.quadraticCurveTo(cx + ox * unit * 0.4, topY + oy * unit * 0.55,
      cx + ox * unit, topY + oy * unit + 12);
    ctx.stroke();
  }
  drawPot(ctx, cx, topY, LAYOUT.potW, LAYOUT.potH, pot.pot, pot.petal);
  // the blooms themselves, front and centre
  rosette.forEach(([ox, oy], i) => {
    drawBloom(ctx, cx + ox * unit, topY + oy * unit, 23,
      pot.petal, pot.petalDark, pot.centre, t, index * 2 + i * 1.1);
  });
  // numeral + colour plaque under the pot, on the bench front
  drawPlaque(ctx, cx, topY + LAYOUT.potH + 24, 96, 26,
    `${pot.numeral} · ${pot.name}`, '#fdf3d8', 15);
}

// Shared bench: warm planks, legs, and a soft shadow on the tiles.
export function drawBench(ctx, x, y, w) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,60,45,0.28)';
  ctx.beginPath();
  ctx.ellipse(x + w / 2, y + 96, w / 2, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  const wood = ctx.createLinearGradient(0, y, 0, y + 20);
  wood.addColorStop(0, '#a9713f');
  wood.addColorStop(0.5, '#8a5527');
  wood.addColorStop(1, '#6e421e');
  ctx.fillStyle = wood;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 20, 4);
  ctx.fill();
  ctx.strokeStyle = 'rgba(50,28,10,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,225,170,0.35)';
  ctx.lineWidth = 1.4;
  for (let i = 1; i < 6; i++) {
    ctx.beginPath();
    ctx.moveTo(x + (w / 6) * i, y + 3);
    ctx.lineTo(x + (w / 6) * i, y + 17);
    ctx.stroke();
  }
  ctx.fillStyle = '#5d3a1c';
  for (const lx of [x + 18, x + w - 34]) {
    ctx.fillRect(lx, y + 20, 16, 74);
  }
  ctx.fillRect(x + 18, y + 66, w - 36, 10);
  ctx.restore();
}

// A brass plaque with engraved-looking text, used for every label in the
// room so labels belong to the furniture instead of floating over it.
export function drawPlaque(ctx, cx, cy, w, h, text, textColour, fontPx) {
  ctx.save();
  const brass = ctx.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
  brass.addColorStop(0, '#8a6a2f');
  brass.addColorStop(0.35, '#c9a24d');
  brass.addColorStop(0.65, '#a67f35');
  brass.addColorStop(1, '#77571f');
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, cy - h / 2, w, h, 6);
  ctx.fillStyle = brass;
  ctx.fill();
  ctx.strokeStyle = 'rgba(60,40,8,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,190,0.55)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(cx - w / 2 + 3, cy - h / 2 + 3, w - 6, h - 6, 4);
  ctx.stroke();
  // screws
  ctx.fillStyle = '#5d4517';
  for (const sx of [cx - w / 2 + 9, cx + w / 2 - 9]) {
    ctx.beginPath();
    ctx.arc(sx, cy, 2.6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.font = `700 ${fontPx}px Georgia, 'Times New Roman', serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(50,32,4,0.85)';
  ctx.fillText(text, cx, cy + 1.5);
  ctx.fillStyle = textColour;
  ctx.fillText(text, cx, cy);
  ctx.restore();
}
