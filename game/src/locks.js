// locks.js — the two close-up locks: the bloom-code keypad and the sun
// valve dial, plus the seed note you can read. Both panels park on the
// right side of the room so the four clue pots stay visible while you
// work — the clue and the lock share the frame, as a keeper would want.

import { CLUE_POTS, DIAL_SYMBOLS } from './state.js';
import { LAYOUT } from './layout.js';
import { drawBloom } from './plants.js';
import { drawPlaque } from './clue-pots.js';

// ------------------------------------------------------------ keypad
export function keypadButtons() {
  const p = LAYOUT.keypadPanel;
  const labels = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'];
  const bw = 104;
  const bh = 54;
  const gap = 10;
  const startX = p.x + (p.w - (bw * 3 + gap * 2)) / 2;
  const startY = p.y + 240;
  return labels.map((label, i) => ({
    label,
    x: startX + (i % 3) * (bw + gap),
    y: startY + Math.floor(i / 3) * (bh + gap),
    w: bw,
    h: bh,
  }));
}

export function drawKeypadPanel(ctx, state, t, now) {
  const p = LAYOUT.keypadPanel;
  dimRoom(ctx);
  const shake = now < state.keypadShakeUntil
    ? Math.sin(now * 0.09) * 7 * ((state.keypadShakeUntil - now) / 450)
    : 0;
  ctx.save();
  ctx.translate(shake, 0);
  drawPanel(ctx, p, '2 · BLOOM-CODE KEYPAD');
  ctx.font = "600 17px Georgia, serif";
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e9f5e4';
  ctx.fillText('Count the open blooms — crimson, amber, violet, teal.', p.x + p.w / 2, p.y + 84);
  // the four pot colours as a reminder strip, in order
  CLUE_POTS.forEach((pot, i) => {
    const x = p.x + 78 + i * 88;
    drawBloom(ctx, x, p.y + 126, 21, pot.petal, pot.petalDark, pot.centre, t, i * 1.4);
    ctx.font = '700 14px Verdana, sans-serif';
    ctx.fillStyle = '#fdf3d8';
    ctx.fillText(pot.name, x, p.y + 162);
  });
  // digit display
  const dx = p.x + 60;
  const dy = p.y + 182;
  const dw = p.w - 120;
  ctx.beginPath();
  ctx.roundRect(dx, dy, dw, 44, 10);
  ctx.fillStyle = now < state.keypadShakeUntil ? '#5c1d24' : '#0e332a';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,240,190,0.7)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  for (let i = 0; i < 4; i++) {
    const cx = dx + dw * (0.2 + i * 0.2);
    const digit = state.keypadEntry[i];
    ctx.font = '700 34px Verdana, sans-serif';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = digit ? '#b8ffc9' : 'rgba(184,255,201,0.35)';
    ctx.fillText(digit || '·', cx, dy + 24);
  }
  ctx.textBaseline = 'alphabetic';
  for (const btn of keypadButtons()) {
    drawBrassButton(ctx, btn, btn.label, btn.label === '✓' ? '#2f9e6e' : null);
  }
  ctx.restore();
}

// -------------------------------------------------------------- dial
export function dialButtons() {
  const p = LAYOUT.dialPanel;
  return [
    { label: '◀ TURN', action: -1, x: p.x + 36, y: p.y + p.h - 96, w: 158, h: 60 },
    { label: 'TURN ▶', action: 1, x: p.x + p.w - 194, y: p.y + p.h - 96, w: 158, h: 60 },
  ];
}

export function drawDialPanel(ctx, state, t) {
  const p = LAYOUT.dialPanel;
  dimRoom(ctx);
  drawPanel(ctx, p, '3 · SUN VALVE DIAL');
  ctx.font = "600 19px Georgia, serif";
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e9f5e4';
  ctx.fillText('Turn the dial until the ☀ sun meets the pointer.', p.x + p.w / 2, p.y + 84);

  const cx = p.x + p.w / 2;
  const cy = p.y + 262;
  const R = 128;
  // pointer at the top
  ctx.beginPath();
  ctx.moveTo(cx - 17, cy - R - 34);
  ctx.lineTo(cx + 17, cy - R - 34);
  ctx.lineTo(cx, cy - R - 6);
  ctx.closePath();
  ctx.fillStyle = state.valveOpen ? '#7be495' : '#ffd166';
  ctx.fill();
  ctx.strokeStyle = '#77571f';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  // brass dial face
  const face = ctx.createRadialGradient(cx - 40, cy - 46, 16, cx, cy, R + 18);
  face.addColorStop(0, '#f0d488');
  face.addColorStop(0.6, '#c9a24d');
  face.addColorStop(1, '#8a6a2f');
  ctx.beginPath();
  ctx.arc(cx, cy, R + 16, 0, Math.PI * 2);
  ctx.fillStyle = face;
  ctx.fill();
  ctx.strokeStyle = '#5d4517';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, R - 38, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(93,69,23,0.5)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // symbols around the rim; dialStep is the one under the pointer
  DIAL_SYMBOLS.forEach((symbol, i) => {
    const offset = ((i - state.dialStep) % DIAL_SYMBOLS.length + DIAL_SYMBOLS.length) % DIAL_SYMBOLS.length;
    const angle = -Math.PI / 2 + offset * (Math.PI * 2 / DIAL_SYMBOLS.length);
    const x = cx + Math.cos(angle) * (R - 18);
    const y = cy + Math.sin(angle) * (R - 18);
    const underPointer = offset === 0;
    if (underPointer) {
      ctx.beginPath();
      ctx.arc(x, y, 27, 0, Math.PI * 2);
      ctx.fillStyle = state.valveOpen ? 'rgba(123,228,149,0.85)' : 'rgba(255,243,196,0.9)';
      ctx.fill();
      ctx.strokeStyle = '#77571f';
      ctx.lineWidth = 2.6;
      ctx.stroke();
    }
    drawDialSymbol(ctx, symbol, x, y, underPointer ? 21 : 17);
    ctx.font = '700 11.5px Verdana, sans-serif';
    ctx.fillStyle = underPointer ? '#4c3013' : 'rgba(76,48,19,0.75)';
    ctx.fillText(symbol.toUpperCase(), x, y + 40);
  });
  // hub
  ctx.beginPath();
  ctx.arc(cx, cy, 30, 0, Math.PI * 2);
  const hub = ctx.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, 30);
  hub.addColorStop(0, '#fff3c4');
  hub.addColorStop(1, '#a67f35');
  ctx.fillStyle = hub;
  ctx.fill();
  ctx.strokeStyle = '#5d4517';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.font = '700 22px Georgia, serif';
  ctx.fillStyle = '#77571f';
  ctx.fillText('☀', cx, cy + 8);

  for (const btn of dialButtons()) drawBrassButton(ctx, btn, btn.label, null);
  ctx.font = "600 16px Georgia, serif";
  ctx.fillStyle = 'rgba(233,245,228,0.85)';
  ctx.fillText('← → arrow keys turn too · Esc steps back', cx, p.y + p.h - 16);
  if (state.valveOpen) {
    drawPlaque(ctx, cx, cy + R + 44, 300, 34, '✓ WATER IS FLOWING', '#eaffea', 18);
  }
}

function drawDialSymbol(ctx, symbol, x, y, r) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineCap = 'round';
  if (symbol === 'sun') {
    ctx.strokeStyle = '#d98a1e';
    ctx.lineWidth = 3.4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62);
      ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.52, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166';
    ctx.fill();
    ctx.strokeStyle = '#b5720f';
    ctx.lineWidth = 2.2;
    ctx.stroke();
  } else if (symbol === 'leaf' || symbol === 'fern') {
    ctx.beginPath();
    ctx.moveTo(0, r * 0.85);
    ctx.bezierCurveTo(r * 0.8, r * 0.2, r * 0.55, -r * 0.7, 0, -r);
    ctx.bezierCurveTo(-r * 0.55, -r * 0.7, -r * 0.8, r * 0.2, 0, r * 0.85);
    ctx.fillStyle = symbol === 'leaf' ? '#2f9e6e' : '#57c48d';
    ctx.fill();
    ctx.strokeStyle = '#17603f';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, r * 0.8);
    ctx.lineTo(0, -r * 0.85);
    ctx.strokeStyle = 'rgba(230,255,235,0.8)';
    ctx.stroke();
  } else if (symbol === 'drop') {
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.bezierCurveTo(r * 0.75, -r * 0.1, r * 0.62, r * 0.75, 0, r * 0.85);
    ctx.bezierCurveTo(-r * 0.62, r * 0.75, -r * 0.75, -r * 0.1, 0, -r);
    const g = ctx.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, '#8fe8f2');
    g.addColorStop(1, '#1c8fb5');
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = '#14657f';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (symbol === 'moon') {
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.85, Math.PI * 0.35, Math.PI * 1.65);
    ctx.quadraticCurveTo(r * 0.75, 0, Math.cos(Math.PI * 0.35) * r * 0.85, Math.sin(Math.PI * 0.35) * r * 0.85);
    ctx.fillStyle = '#f2e3a0';
    ctx.fill();
    ctx.strokeStyle = '#b59a3a';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (symbol === 'star') {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * Math.PI * 2;
      const rr = i % 2 === 0 ? r : r * 0.45;
      const px = Math.cos(a) * rr;
      const py = Math.sin(a) * rr;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.fillStyle = '#ffd166';
    ctx.fill();
    ctx.strokeStyle = '#b5720f';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (symbol === 'bee') {
    ctx.beginPath();
    ctx.ellipse(0, r * 0.15, r * 0.62, r * 0.8, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#ffd166';
    ctx.fill();
    ctx.strokeStyle = '#8a6a1f';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = '#4c3a10';
    ctx.fillRect(-r * 0.58, -r * 0.05, r * 1.16, r * 0.24);
    ctx.fillRect(-r * 0.48, r * 0.42, r * 0.96, r * 0.22);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.beginPath();
    ctx.ellipse(-r * 0.55, -r * 0.55, r * 0.5, r * 0.26, -0.6, 0, Math.PI * 2);
    ctx.ellipse(r * 0.55, -r * 0.55, r * 0.5, r * 0.26, 0.6, 0, Math.PI * 2);
    ctx.fill();
  } else { // seed
    ctx.beginPath();
    ctx.ellipse(0, r * 0.25, r * 0.55, r * 0.75, 0.3, 0, Math.PI * 2);
    ctx.fillStyle = '#a9713f';
    ctx.fill();
    ctx.strokeStyle = '#6e421e';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.35);
    ctx.quadraticCurveTo(r * 0.1, -r * 0.8, r * 0.45, -r);
    ctx.strokeStyle = '#2f9e6e';
    ctx.lineWidth = 3.4;
    ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------- seed note
export function drawNotePanel(ctx, state, t) {
  const p = LAYOUT.notePanel;
  dimRoom(ctx);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  const paper = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
  paper.addColorStop(0, '#fff8e2');
  paper.addColorStop(1, '#f0deb2');
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, p.w, p.h, 10);
  ctx.fillStyle = paper;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = 'rgba(146,110,50,0.8)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // ruled lines
  ctx.strokeStyle = 'rgba(120,150,140,0.35)';
  ctx.lineWidth = 1.4;
  for (let y = p.y + 118; y < p.y + p.h - 40; y += 38) {
    ctx.beginPath();
    ctx.moveTo(p.x + 44, y);
    ctx.lineTo(p.x + p.w - 44, y);
    ctx.stroke();
  }
  ctx.textAlign = 'center';
  ctx.fillStyle = '#5d4517';
  ctx.font = "700 30px Georgia, serif";
  ctx.fillText('The Dawn Keeper’s Seed Note', p.x + p.w / 2, p.y + 56);
  CLUE_POTS.forEach((pot, i) => {
    drawBloom(ctx, p.x + p.w / 2 - 132 + i * 88, p.y + 92, 17,
      pot.petal, pot.petalDark, pot.centre, t, i);
  });
  ctx.font = "600 23px Georgia, serif";
  ctx.fillStyle = '#4c3a1c';
  const lines = [
    '“Four pots keep the door’s number,',
    'crimson first and teal the last.',
    'Count only the blooms wide open —',
    'buds and leaves are not to be counted.',
    'The shears live on the bench, the key',
    'sleeps in the watering can, and the',
    'valve only drinks when the sun is up.”',
  ];
  lines.forEach((line, i) => {
    ctx.fillText(line, p.x + p.w / 2, p.y + 152 + i * 38);
  });
  ctx.font = "italic 600 19px Georgia, serif";
  ctx.fillStyle = 'rgba(93,69,23,0.85)';
  ctx.fillText('— E. Marigold, keeper of the dawn  ·  Esc or click to put it back', p.x + p.w / 2, p.y + p.h - 24);
  ctx.restore();
}

// ------------------------------------------------------------- shared
function dimRoom(ctx) {
  ctx.fillStyle = 'rgba(8,42,36,0.42)';
  ctx.fillRect(0, 98, 1280, 534);
}

function drawPanel(ctx, p, title) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.5)';
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 10;
  const panel = ctx.createLinearGradient(0, p.y, 0, p.y + p.h);
  panel.addColorStop(0, '#175c4e');
  panel.addColorStop(0.5, '#11493d');
  panel.addColorStop(1, '#0b382f');
  ctx.beginPath();
  ctx.roundRect(p.x, p.y, p.w, p.h, 20);
  ctx.fillStyle = panel;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255,240,190,0.35)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.roundRect(p.x + 8, p.y + 8, p.w - 16, p.h - 16, 14);
  ctx.stroke();
  ctx.restore();
  drawPlaque(ctx, p.x + p.w / 2, p.y + 38, 330, 40, title, '#fdf3d8', 21);
}

function drawBrassButton(ctx, btn, label, tint) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 8;
  ctx.shadowOffsetY = 4;
  const g = ctx.createLinearGradient(0, btn.y, 0, btn.y + btn.h);
  if (tint) {
    g.addColorStop(0, '#57c48d');
    g.addColorStop(1, '#1e7a4e');
  } else {
    g.addColorStop(0, '#f7e7bd');
    g.addColorStop(0.5, '#e8c96a');
    g.addColorStop(1, '#b58c3a');
  }
  ctx.beginPath();
  ctx.roundRect(btn.x, btn.y, btn.w, btn.h, 13);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#5d4517';
  ctx.lineWidth = 2.6;
  ctx.stroke();
  ctx.font = `700 ${label.length > 2 ? 24 : 32}px Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = tint ? '#eaffea' : '#4c3013';
  ctx.fillText(label, btn.x + btn.w / 2, btn.y + btn.h / 2 + 1);
  ctx.restore();
}
