// plants.js — the living half of the glasshouse, all painted with canvas
// paths: monstera leaves with their slits, fern fronds, orchid sprays,
// hanging pothos, terracotta pots and the big open blooms of the clue
// pots. A seeded generator keeps every leaf in the same place between
// frames, so the room sways but never reshuffles.

// Deterministic pseudo-random stream (mulberry32) for stable foliage.
export function seeded(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const GREENS = ['#1e6b4a', '#27855c', '#2f9e6e', '#3cb37e', '#57c48d'];
const DEEP = '#14503a';

function leafPath(ctx, len, wid) {
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(wid, -len * 0.25, wid * 0.72, -len * 0.78, 0, -len);
  ctx.bezierCurveTo(-wid * 0.72, -len * 0.78, -wid, -len * 0.25, 0, 0);
  ctx.closePath();
}

// One glossy leaf with a pale midrib; angle in radians from vertical.
export function drawLeaf(ctx, x, y, len, wid, angle, colour, sway = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + sway);
  const grad = ctx.createLinearGradient(0, 0, 0, -len);
  grad.addColorStop(0, DEEP);
  grad.addColorStop(0.45, colour);
  grad.addColorStop(1, '#7fd6a4');
  leafPath(ctx, len, wid);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(10,60,40,0.35)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.quadraticCurveTo(wid * 0.08, -len * 0.5, 0, -len + 5);
  ctx.strokeStyle = 'rgba(220,255,225,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();
}

// A monstera leaf: broad blade with the signature slits cut toward the rib.
export function drawMonsteraLeaf(ctx, x, y, size, angle, sway = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle + sway);
  const grad = ctx.createRadialGradient(0, -size * 0.4, size * 0.1, 0, -size * 0.4, size);
  grad.addColorStop(0, '#3fae74');
  grad.addColorStop(1, '#17603f');
  leafPath(ctx, size, size * 0.52);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = 'rgba(8,50,32,0.45)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // slits: background-coloured wedges are faked with deep-green strokes
  ctx.strokeStyle = 'rgba(9,46,32,0.55)';
  ctx.lineCap = 'round';
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const t = 0.28 + i * 0.17;
      ctx.lineWidth = 5 - i * 0.6;
      ctx.beginPath();
      ctx.moveTo(side * size * 0.5 * (1 - t * 0.55), -size * t);
      ctx.lineTo(side * size * 0.1, -size * (t + 0.1));
      ctx.stroke();
    }
  }
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -size + 6);
  ctx.strokeStyle = 'rgba(215,255,220,0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();
}

export function drawMonstera(ctx, x, y, scale, t, seed) {
  const rand = seeded(seed);
  // stems first, then blades fanning out
  for (let i = 0; i < 7; i++) {
    const angle = -1.05 + i * 0.35 + (rand() - 0.5) * 0.12;
    const len = (120 + rand() * 80) * scale;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + Math.sin(angle) * len * 0.4, y - Math.cos(angle) * len * 0.55,
      x + Math.sin(angle) * len * 0.82, y - Math.cos(angle) * len * 0.82);
    ctx.strokeStyle = '#1c6b47';
    ctx.lineWidth = 5 * scale;
    ctx.lineCap = 'round';
    ctx.stroke();
    drawMonsteraLeaf(
      ctx,
      x + Math.sin(angle) * len * 0.82,
      y - Math.cos(angle) * len * 0.82,
      (86 + rand() * 44) * scale,
      angle,
      Math.sin(t * 0.0007 + i * 1.7) * 0.02);
  }
}

// A fern: arcing fronds, each a stem with paired leaflets shrinking to the tip.
export function drawFern(ctx, x, y, scale, t, seed) {
  const rand = seeded(seed);
  for (let f = 0; f < 9; f++) {
    const angle = -1.25 + f * 0.31 + (rand() - 0.5) * 0.1;
    const len = (105 + rand() * 55) * scale;
    const sway = Math.sin(t * 0.0009 + f * 2.1) * 0.025;
    const tipX = x + Math.sin(angle + sway) * len;
    const tipY = y - Math.cos(angle + sway) * len * 0.72 + len * 0.16;
    const midX = x + Math.sin(angle + sway) * len * 0.5;
    const midY = y - Math.cos(angle + sway) * len * 0.62;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(midX, midY, tipX, tipY);
    ctx.strokeStyle = '#1f7a4e';
    ctx.lineWidth = 2.6 * scale;
    ctx.stroke();
    for (let i = 2; i < 11; i++) {
      const u = i / 11;
      const px = (1 - u) * (1 - u) * x + 2 * (1 - u) * u * midX + u * u * tipX;
      const py = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * midY + u * u * tipY;
      const leafLen = (30 * (1 - u * 0.75)) * scale;
      drawLeaf(ctx, px, py, leafLen, leafLen * 0.3, angle - 0.85, GREENS[f % GREENS.length]);
      drawLeaf(ctx, px, py, leafLen, leafLen * 0.3, angle + 0.85, GREENS[(f + 2) % GREENS.length]);
    }
  }
}

// Hanging pothos: a wavy stem with heart leaves, draped from the dome ribs.
export function drawHangingVine(ctx, x, y, length, t, seed) {
  const rand = seeded(seed);
  const phase = rand() * Math.PI * 2;
  ctx.beginPath();
  ctx.moveTo(x, y);
  const steps = 16;
  const points = [];
  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    const px = x + Math.sin(u * 5 + phase + t * 0.0006) * 14 * u;
    const py = y + length * u;
    points.push([px, py]);
    ctx.lineTo(px, py);
  }
  ctx.strokeStyle = '#22714c';
  ctx.lineWidth = 3;
  ctx.stroke();
  points.forEach(([px, py], i) => {
    if (i % 2 === 1) return;
    const side = i % 4 === 0 ? 1 : -1;
    drawLeaf(ctx, px, py, 34 - i * 0.7, 15, side * 0.95, GREENS[i % GREENS.length],
      Math.sin(t * 0.001 + i) * 0.05);
  });
}

// One big open bloom: layered petals around a bright centre. These are
// the clue flowers, so they are deliberately large and unmistakable.
export function drawBloom(ctx, x, y, r, petal, petalDark, centre, t = 0, phase = 0) {
  const breathe = 1 + Math.sin(t * 0.0016 + phase) * 0.025;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(breathe, breathe);
  // soft shadow petals behind
  for (let layer = 0; layer < 2; layer++) {
    const petals = layer === 0 ? 8 : 6;
    const pr = r * (layer === 0 ? 1 : 0.68);
    const offset = layer === 0 ? 0 : Math.PI / 6;
    for (let i = 0; i < petals; i++) {
      const a = offset + (i / petals) * Math.PI * 2;
      ctx.save();
      ctx.rotate(a);
      const grad = ctx.createLinearGradient(0, 0, 0, -pr);
      grad.addColorStop(0, petalDark);
      grad.addColorStop(0.55, petal);
      grad.addColorStop(1, '#ffffff');
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.bezierCurveTo(pr * 0.42, -pr * 0.3, pr * 0.4, -pr * 0.85, 0, -pr);
      ctx.bezierCurveTo(-pr * 0.4, -pr * 0.85, -pr * 0.42, -pr * 0.3, 0, 0);
      ctx.fillStyle = grad;
      ctx.globalAlpha = layer === 0 ? 0.96 : 1;
      ctx.fill();
      ctx.strokeStyle = 'rgba(90,30,40,0.25)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.globalAlpha = 1;
  const cg = ctx.createRadialGradient(-r * 0.1, -r * 0.12, 1, 0, 0, r * 0.34);
  cg.addColorStop(0, '#fffbe8');
  cg.addColorStop(1, centre);
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.32, 0, Math.PI * 2);
  ctx.fillStyle = cg;
  ctx.fill();
  ctx.strokeStyle = 'rgba(146,96,16,0.5)';
  ctx.lineWidth = 1.4;
  ctx.stroke();
  // pollen dots
  ctx.fillStyle = 'rgba(146,96,16,0.75)';
  for (let i = 0; i < 7; i++) {
    const a = i * 2.4;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * r * 0.17, Math.sin(a) * r * 0.17, r * 0.045, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

// A terracotta pot with a rolled rim, soil, and a painted colour band
// that matches its blooms — the band is what the seed note names.
export function drawPot(ctx, cx, topY, w, h, clay, bandColour) {
  const rimH = 16;
  // body
  const body = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  body.addColorStop(0, '#8a4526');
  body.addColorStop(0.35, clay);
  body.addColorStop(0.75, '#d98a5a');
  body.addColorStop(1, '#7e3f22');
  ctx.beginPath();
  ctx.moveTo(cx - w / 2 + 4, topY + rimH);
  ctx.lineTo(cx + w / 2 - 4, topY + rimH);
  ctx.lineTo(cx + w * 0.34, topY + h);
  ctx.lineTo(cx - w * 0.34, topY + h);
  ctx.closePath();
  ctx.fillStyle = body;
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,32,14,0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
  // painted band
  ctx.beginPath();
  const bandY = topY + rimH + 12;
  ctx.moveTo(cx - w / 2 + 8, bandY);
  ctx.lineTo(cx + w / 2 - 8, bandY);
  ctx.lineTo(cx + w / 2 - 12, bandY + 15);
  ctx.lineTo(cx - w / 2 + 12, bandY + 15);
  ctx.closePath();
  ctx.fillStyle = bandColour;
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,246,220,0.65)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  // rim + soil
  const rim = ctx.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0);
  rim.addColorStop(0, '#9c5130');
  rim.addColorStop(0.4, '#e09a68');
  rim.addColorStop(1, '#8a4526');
  ctx.beginPath();
  ctx.roundRect(cx - w / 2, topY, w, rimH, 5);
  ctx.fillStyle = rim;
  ctx.fill();
  ctx.strokeStyle = 'rgba(70,32,14,0.55)';
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(cx, topY + 3, w / 2 - 7, 6, 0, 0, Math.PI * 2);
  ctx.fillStyle = '#4a2f1d';
  ctx.fill();
}

// Orchid spray: an arching stem with small moth-like flowers.
export function drawOrchids(ctx, x, y, scale, t, seed) {
  const rand = seeded(seed);
  for (let s = 0; s < 3; s++) {
    const lean = -0.5 + s * 0.45;
    const len = (130 + rand() * 40) * scale;
    const tipX = x + Math.sin(lean) * len + 34 * scale;
    const tipY = y - Math.cos(lean) * len * 0.8;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + Math.sin(lean) * len * 0.5, y - len * 0.62, tipX, tipY);
    ctx.strokeStyle = '#2c7a50';
    ctx.lineWidth = 3 * scale;
    ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const u = 0.45 + i * 0.14;
      const px = (1 - u) * (1 - u) * x + 2 * (1 - u) * u * (x + Math.sin(lean) * len * 0.5) + u * u * tipX;
      const py = (1 - u) * (1 - u) * y + 2 * (1 - u) * u * (y - len * 0.62) + u * u * tipY;
      drawBloom(ctx, px + (i % 2 ? 13 : -13) * scale, py, (17 - i * 1.6) * scale,
        '#f7c8e0', '#d97fb4', '#ffd166', t, i * 1.3 + s);
    }
  }
  drawLeaf(ctx, x - 16 * scale, y + 4, 74 * scale, 26 * scale, -0.7, GREENS[1]);
  drawLeaf(ctx, x + 16 * scale, y + 4, 80 * scale, 28 * scale, 0.7, GREENS[2]);
}
