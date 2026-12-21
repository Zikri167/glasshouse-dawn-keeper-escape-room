// inventory.js — the keeper's satchel along the bottom of the screen and
// the hand-drawn icon for every tool in it. The bar only ever shows what
// you actually carry (no empty slots): each item is a wide leather chip
// with a detailed icon and a big readable label. Click to select, click
// again to put away; number keys 1–4 select too.

import { ITEMS } from './state.js';
import { LAYOUT } from './layout.js';

const CHIP_W = 252;
const CHIP_H = 64;
const CHIP_GAP = 16;
const CHIP_Y = LAYOUT.satchel.y + 12;

// Where each carried item's chip sits; input.js hit-tests the same rects.
export function satchelChips(state) {
  const total = state.satchel.length * CHIP_W + Math.max(0, state.satchel.length - 1) * CHIP_GAP;
  const startX = 640 - total / 2 + 60; // nudged right of the SATCHEL label
  return state.satchel.map((item, i) => ({
    item,
    x: startX + i * (CHIP_W + CHIP_GAP),
    y: CHIP_Y,
    w: CHIP_W,
    h: CHIP_H,
  }));
}

export function drawSatchel(ctx, state, t) {
  const bar = LAYOUT.satchel;
  const wood = ctx.createLinearGradient(0, bar.y, 0, bar.y + bar.h);
  wood.addColorStop(0, '#6e4a26');
  wood.addColorStop(0.18, '#7d562c');
  wood.addColorStop(1, '#4c3013');
  ctx.fillStyle = wood;
  ctx.fillRect(bar.x, bar.y, bar.w, bar.h);
  ctx.fillStyle = 'rgba(255,226,170,0.5)';
  ctx.fillRect(0, bar.y, bar.w, 3);
  ctx.strokeStyle = 'rgba(30,18,6,0.35)';
  ctx.lineWidth = 1.4;
  for (let i = 1; i < 9; i++) {
    ctx.beginPath();
    ctx.moveTo((bar.w / 9) * i, bar.y + 6);
    ctx.lineTo((bar.w / 9) * i, bar.y + bar.h - 6);
    ctx.stroke();
  }
  // stitched leather label
  ctx.save();
  ctx.translate(86, bar.y + bar.h / 2);
  ctx.beginPath();
  ctx.roundRect(-68, -26, 136, 52, 10);
  ctx.fillStyle = '#8a5a2e';
  ctx.fill();
  ctx.setLineDash([5, 4]);
  ctx.strokeStyle = 'rgba(255,238,200,0.8)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.font = "700 19px Georgia, serif";
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fdf0d0';
  ctx.fillText('SATCHEL', 0, 1);
  ctx.restore();

  if (state.satchel.length === 0) {
    ctx.font = "italic 600 21px Georgia, serif";
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = 'rgba(253,240,208,0.85)';
    ctx.fillText('Your satchel is empty — explore the glasshouse and take what a keeper would need.',
      700, bar.y + bar.h / 2 + 1);
    return;
  }

  for (const chip of satchelChips(state)) {
    const selected = state.selected === chip.item;
    const lift = selected ? Math.sin(t * 0.006) * 1.6 - 2 : 0;
    ctx.save();
    ctx.translate(0, lift);
    ctx.shadowColor = 'rgba(0,0,0,0.4)';
    ctx.shadowBlur = 10;
    ctx.shadowOffsetY = 4;
    const leather = ctx.createLinearGradient(0, chip.y, 0, chip.y + chip.h);
    leather.addColorStop(0, selected ? '#a97c3f' : '#8a5f31');
    leather.addColorStop(1, selected ? '#7d5626' : '#65431f');
    ctx.beginPath();
    ctx.roundRect(chip.x, chip.y, chip.w, chip.h, 14);
    ctx.fillStyle = leather;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.strokeStyle = selected ? '#ffd166' : 'rgba(40,24,8,0.7)';
    ctx.lineWidth = selected ? 3.4 : 2;
    ctx.stroke();
    ctx.setLineDash([5, 4]);
    ctx.strokeStyle = 'rgba(255,238,200,0.55)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(chip.x + 5, chip.y + 5, chip.w - 10, chip.h - 10, 10);
    ctx.stroke();
    ctx.setLineDash([]);
    drawItemIcon(ctx, chip.item, chip.x + 40, chip.y + chip.h / 2, 0.82);
    ctx.font = "700 21px Georgia, serif";
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = '#fff6dd';
    ctx.fillText(ITEMS[chip.item].label, chip.x + 78, chip.y + chip.h / 2 - 9);
    ctx.font = "600 13.5px Verdana, sans-serif";
    ctx.fillStyle = selected ? '#ffd166' : 'rgba(255,240,208,0.75)';
    ctx.fillText(selected ? 'IN HAND — click a target' : 'click to take in hand',
      chip.x + 78, chip.y + chip.h / 2 + 15);
    ctx.restore();
  }
}

// Detailed icons, shared by the satchel chips and the room itself so an
// object looks the same on the bench as it does in your hand.
export function drawItemIcon(ctx, item, cx, cy, scale = 1) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  if (item === 'shears') drawShears(ctx);
  else if (item === 'key') drawKey(ctx);
  else if (item === 'note') drawNote(ctx);
  else if (item === 'wheel') drawWheelIcon(ctx);
  ctx.restore();
}

function drawShears(ctx) {
  ctx.rotate(-0.5);
  // blades
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(side * 0.24);
    const steel = ctx.createLinearGradient(0, 0, 0, -34);
    steel.addColorStop(0, '#9fb4bc');
    steel.addColorStop(0.5, '#e8f2f4');
    steel.addColorStop(1, '#c3d4da');
    ctx.beginPath();
    ctx.moveTo(-4.5, 2);
    ctx.quadraticCurveTo(-5, -22, 0, -36);
    ctx.quadraticCurveTo(5, -22, 4.5, 2);
    ctx.closePath();
    ctx.fillStyle = steel;
    ctx.fill();
    ctx.strokeStyle = 'rgba(50,70,80,0.6)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.restore();
  }
  // handles with teal grips
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.rotate(side * 0.42);
    ctx.beginPath();
    ctx.ellipse(0, 22, 8.5, 13, 0, 0, Math.PI * 2);
    ctx.strokeStyle = '#147d6e';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(0, 22, 8.5, 13, 0, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 4.6, 0, Math.PI * 2);
  ctx.fillStyle = '#c9a24d';
  ctx.fill();
  ctx.strokeStyle = '#77571f';
  ctx.lineWidth = 1.6;
  ctx.stroke();
}

function drawKey(ctx) {
  ctx.rotate(-0.65);
  const brass = ctx.createLinearGradient(-26, 0, 30, 0);
  brass.addColorStop(0, '#a67f35');
  brass.addColorStop(0.45, '#e8c96a');
  brass.addColorStop(1, '#b58c3a');
  ctx.strokeStyle = brass;
  ctx.lineCap = 'round';
  // bow (the ring you hold), with a sun stamped in it
  ctx.lineWidth = 6.5;
  ctx.beginPath();
  ctx.arc(-17, 0, 11, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#c9a24d';
  ctx.beginPath();
  ctx.arc(-17, 0, 3.4, 0, Math.PI * 2);
  ctx.fill();
  // shaft + collar + teeth
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-7, 0);
  ctx.lineTo(28, 0);
  ctx.stroke();
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(8, -1);
  ctx.lineTo(8, 1);
  ctx.stroke();
  ctx.fillStyle = brass;
  ctx.fillRect(19, 0, 6, 12);
  ctx.fillRect(27, 0, 6, 16);
  ctx.strokeStyle = 'rgba(90,62,14,0.7)';
  ctx.lineWidth = 1.4;
  ctx.strokeRect(19, 0, 6, 12);
  ctx.strokeRect(27, 0, 6, 16);
}

function drawNote(ctx) {
  ctx.rotate(-0.08);
  const paper = ctx.createLinearGradient(0, -24, 0, 24);
  paper.addColorStop(0, '#fff8e2');
  paper.addColorStop(1, '#f3e3b8');
  ctx.beginPath();
  ctx.roundRect(-19, -25, 38, 50, 3);
  ctx.fillStyle = paper;
  ctx.fill();
  ctx.strokeStyle = 'rgba(146,110,50,0.7)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // four coloured dots: the pots, in order
  ['#e14b63', '#f6a83c', '#9b6dd6', '#2fbfa8'].forEach((c, i) => {
    ctx.beginPath();
    ctx.arc(-12 + i * 8, -15, 3.2, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });
  ctx.strokeStyle = 'rgba(90,70,40,0.75)';
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(-13, -4 + i * 8);
    ctx.lineTo(13 - (i % 2) * 6, -4 + i * 8);
    ctx.stroke();
  }
  // wax seal
  ctx.beginPath();
  ctx.arc(11, 17, 6, 0, Math.PI * 2);
  ctx.fillStyle = '#b02a44';
  ctx.fill();
  ctx.fillStyle = '#ffd9de';
  ctx.font = '700 8px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('☀', 11, 17.5);
}

function drawWheelIcon(ctx) {
  const brass = ctx.createLinearGradient(-24, -24, 24, 24);
  brass.addColorStop(0, '#8a6a2f');
  brass.addColorStop(0.5, '#e0bd60');
  brass.addColorStop(1, '#96742f');
  ctx.strokeStyle = brass;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.arc(0, 0, 21, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 5.5;
  ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 20, Math.sin(a) * 20);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, 7.5, 0, Math.PI * 2);
  ctx.fillStyle = brass;
  ctx.fill();
  ctx.strokeStyle = 'rgba(90,62,14,0.8)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = '#fff3c4';
  ctx.font = '700 10px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('☀', 0, 0.5);
}
