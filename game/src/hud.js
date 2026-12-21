// hud.js — the furniture of information: the wooden beam across the top
// with the game's name carved into a plaque, three lock chips that fill
// green as each lock opens, the clock, Hint/Restart buttons, the
// objective sign under the beam, hover name-plaques, keeper's messages,
// and the small escape banner that never covers the room.

import { formatClock, locksOpen, objectiveFor } from './state.js';
import { LAYOUT } from './layout.js';
import { drawPlaque } from './clue-pots.js';

const LOCK_CHIPS = [
  { label: '1 · VINE LOCK', done: (s) => s.padlockOpen },
  { label: '2 · BLOOM CODE', done: (s) => s.codeAccepted },
  { label: '3 · SUN VALVE', done: (s) => s.valveOpen },
];

export function drawHud(ctx, state, now) {
  drawBeam(ctx, state, now);
  drawObjectiveSign(ctx, state);
  if (state.message && now < state.messageUntil) drawMessage(ctx, state);
  if (state.hoverName && !state.keypadOpen && !state.dialOpen && !state.noteOpen) {
    drawHoverPlaque(ctx, state);
  }
  if (state.won) drawEscapeBanner(ctx, state);
}

function drawBeam(ctx, state, now) {
  const beam = LAYOUT.beam;
  const wood = ctx.createLinearGradient(0, 0, 0, beam.h);
  wood.addColorStop(0, '#7d562c');
  wood.addColorStop(0.55, '#65431f');
  wood.addColorStop(1, '#4c3013');
  ctx.fillStyle = wood;
  ctx.fillRect(beam.x, beam.y, beam.w, beam.h);
  ctx.fillStyle = 'rgba(255,226,170,0.45)';
  ctx.fillRect(0, beam.h - 3, beam.w, 3);
  // grain
  ctx.strokeStyle = 'rgba(30,18,6,0.3)';
  ctx.lineWidth = 1.4;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(0, 10 + i * 12);
    for (let x = 0; x <= 1280; x += 80) {
      ctx.lineTo(x, 10 + i * 12 + Math.sin(x * 0.01 + i * 2) * 2);
    }
    ctx.stroke();
  }
  drawPlaque(ctx, 252, 32, 484, 46, '☀ THE GLASSHOUSE OF THE DAWN KEEPER', '#fdf3d8', 19);

  // lock chips
  LOCK_CHIPS.forEach((chip, i) => {
    const x = 512 + i * 172;
    const done = chip.done(state);
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x, 12, 160, 40, 11);
    const g = ctx.createLinearGradient(0, 12, 0, 52);
    if (done) {
      g.addColorStop(0, '#57c48d');
      g.addColorStop(1, '#1e7a4e');
    } else {
      g.addColorStop(0, '#fdf3d8');
      g.addColorStop(1, '#e3cd96');
    }
    ctx.fillStyle = g;
    ctx.fill();
    ctx.strokeStyle = done ? '#0f4d2e' : '#77571f';
    ctx.lineWidth = 2.4;
    ctx.stroke();
    ctx.font = '700 14.5px Verdana, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = done ? '#eaffea' : '#5d4517';
    ctx.fillText(`${done ? '✓' : '🔒'} ${chip.label}`, x + 80, 33);
    ctx.restore();
  });

  drawBeamButton(ctx, LAYOUT.restartButton, '↻ Restart');
  drawBeamButton(ctx, LAYOUT.hintButton, '💡 Hint');
  // clock tucked between chips and buttons is too tight; it rides the
  // objective sign instead (see below), so the beam stays uncluttered.
  void now;
}

function drawBeamButton(ctx, rect, label) {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(rect.x, rect.y, rect.w, rect.h, 11);
  const g = ctx.createLinearGradient(0, rect.y, 0, rect.y + rect.h);
  g.addColorStop(0, '#1b9a86');
  g.addColorStop(1, '#0f6a5c');
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = '#083f36';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  ctx.font = '700 17px Verdana, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#eafff8';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
  ctx.restore();
}

function drawObjectiveSign(ctx, state) {
  const bar = LAYOUT.objective;
  const g = ctx.createLinearGradient(0, bar.y, 0, bar.y + bar.h);
  g.addColorStop(0, 'rgba(253,243,214,0.96)');
  g.addColorStop(1, 'rgba(243,227,184,0.96)');
  ctx.fillStyle = g;
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.fillStyle = 'rgba(119,87,31,0.65)';
  ctx.fillRect(0, bar.y + bar.h - 2, bar.w, 2);
  ctx.textBaseline = 'middle';
  ctx.font = '700 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#8a6a2f';
  ctx.fillText('OBJECTIVE', 22, bar.y + bar.h / 2 + 1);
  ctx.font = '600 20.5px Georgia, serif';
  ctx.fillStyle = '#2c4a3a';
  ctx.fillText(objectiveFor(state), 168, bar.y + bar.h / 2 + 1);
  // clock + lock tally on the right of the sign
  const elapsed = (state.won ? state.finishedAt : performance.now()) - state.startedAt;
  ctx.font = '700 19px Verdana, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = '#5d4517';
  ctx.fillText(`⏱ ${formatClock(elapsed)}   ·   🔓 ${locksOpen(state)}/3 locks`, 1258, bar.y + bar.h / 2 + 1);
  ctx.textBaseline = 'alphabetic';
}

function drawMessage(ctx, state) {
  ctx.save();
  ctx.font = "600 20px Georgia, serif";
  const w = Math.min(920, ctx.measureText(state.message).width + 64);
  const x = 640 - w / 2;
  const y = 584;
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 14;
  ctx.shadowOffsetY = 5;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 42, 21);
  ctx.fillStyle = 'rgba(11,56,47,0.94)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#c9a24d';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fdf3d8';
  ctx.fillText(state.message, 640, y + 22);
  ctx.restore();
}

function drawHoverPlaque(ctx, state) {
  const { x, y } = state.mouse;
  ctx.save();
  ctx.font = '700 16px Verdana, sans-serif';
  const w = ctx.measureText(state.hoverName).width + 30;
  const px = Math.max(8, Math.min(1280 - w - 8, x - w / 2));
  const py = Math.max(104, y - 48);
  ctx.beginPath();
  ctx.roundRect(px, py, w, 30, 9);
  ctx.fillStyle = 'rgba(253,243,214,0.96)';
  ctx.fill();
  ctx.strokeStyle = '#a67f35';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#4c3013';
  ctx.fillText(state.hoverName, px + w / 2, py + 16);
  ctx.restore();
}

function drawEscapeBanner(ctx, state) {
  const elapsed = formatClock(state.finishedAt - state.startedAt);
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 20;
  ctx.shadowOffsetY = 8;
  const w = 620;
  const x = 640 - w / 2;
  const y = 118;
  const g = ctx.createLinearGradient(0, y, 0, y + 86);
  g.addColorStop(0, '#175c4e');
  g.addColorStop(1, '#0b382f');
  ctx.beginPath();
  ctx.roundRect(x, y, w, 86, 18);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 3.4;
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd166';
  ctx.font = "700 34px Georgia, serif";
  ctx.fillText('☀ YOU ESCAPED AT DAWN ☀', 640, y + 42);
  ctx.font = "600 19px Georgia, serif";
  ctx.fillStyle = '#e9f5e4';
  ctx.fillText(`All three locks open in ${elapsed} — press R to play again.`, 640, y + 70);
  ctx.restore();
}
