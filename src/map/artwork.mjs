import { COUNTY, HEIGHT, PROVINCES, WIDTH } from '../game/config.mjs';
import { randomFrom } from '../game/state.mjs';
import { withinShapes } from './geometry.mjs';

export function pathFor(group) {
  const shape = new Path2D();
  for (const polygon of group) {
    for (const points of polygon) {
      points.forEach(([x, y], index) => index ? shape.lineTo(x, y) : shape.moveTo(x, y));
      shape.closePath();
    }
  }
  return shape;
}

export const countyPath = pathFor(COUNTY);

function textureLayer() {
  const layer = document.createElement('canvas');
  layer.width = WIDTH * 2;
  layer.height = HEIGHT * 2;
  const ctx = layer.getContext('2d');
  ctx.scale(2, 2);
  return [layer, ctx];
}

function arcNoise(ctx, x, y, radius, scale, phase) {
  ctx.beginPath();
  for (let i = 0; i <= 75; i++) {
    const angle = i / 75 * Math.PI * 2;
    const jitter = 1 + 0.12 * Math.sin(angle * 3 + phase) + 0.10 * Math.cos(angle * 5 - phase);
    const px = x + Math.cos(angle) * radius * jitter;
    const py = y + Math.sin(angle) * radius * jitter * scale;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.stroke();
}

function drawContours(ctx, x, y, width, depth, layers, phase) {
  for (let line = layers; line > 0; line--) {
    ctx.strokeStyle = line % 3 === 0 ? '#d6d1a72b' : '#dee0ad17';
    ctx.lineWidth = line % 3 === 0 ? 0.8 : 0.55;
    arcNoise(ctx, x, y, width * line / layers, depth, phase + line * 0.035);
  }
}

function drawMountain(ctx, x, y, size) {
  ctx.lineWidth = Math.max(0.75, size * 0.044);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#172b24a8';
  ctx.fillStyle = '#26382e54';
  ctx.beginPath();
  ctx.moveTo(x - size * 0.58, y + size * 0.34);
  ctx.lineTo(x - size * 0.09, y - size * 0.58);
  ctx.lineTo(x + size * 0.46, y + size * 0.27);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#e5e0b38c';
  ctx.beginPath();
  ctx.moveTo(x - size * 0.35, y - size * 0.05);
  ctx.lineTo(x - size * 0.09, y - size * 0.58);
  ctx.lineTo(x + size * 0.17, y - size * 0.18);
  ctx.lineTo(x + size * 0.04, y - size * 0.23);
  ctx.lineTo(x - size * 0.03, y - size * 0.08);
  ctx.lineTo(x - size * 0.15, y - size * 0.21);
  ctx.stroke();
}

function drawTree(ctx, x, y, size) {
  ctx.fillStyle = '#142f27a6';
  ctx.strokeStyle = '#cfd2a340';
  ctx.lineWidth = 0.55;
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x + size * 0.52, y + size * 0.3);
  ctx.lineTo(x - size * 0.48, y + size * 0.3);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#1c3025a0';
  ctx.beginPath();
  ctx.moveTo(x, y + size * 0.25);
  ctx.lineTo(x, y + size * 0.61);
  ctx.stroke();
}

export function buildRelief() {
  const [layer, ctx] = textureLayer();
  const random = randomFrom(381922);
  ctx.save();
  ctx.clip(countyPath, 'evenodd');

  for (let i = 0; i < 320; i++) {
    const x = 45 + random() * 920;
    const y = 35 + random() * 545;
    const size = 10 + random() * 37;
    const patch = ctx.createRadialGradient(x, y, 0, x, y, size);
    patch.addColorStop(0, i % 2 === 0 ? '#e6d7942a' : '#182d2438');
    patch.addColorStop(1, '#43574000');
    ctx.fillStyle = patch;
    ctx.fillRect(x - size, y - size, size * 2, size * 2);
  }

  for (const [x, y, width, depth, count, phase] of [
    [347, 126, 102, 0.55, 11, 1], [475, 120, 124, 0.40, 12, 4], [630, 152, 128, 0.58, 12, 2],
    [764, 211, 95, 0.61, 11, 3], [282, 251, 102, 0.80, 10, 5], [602, 311, 101, 0.63, 10, 1.3],
    [210, 445, 99, 0.74, 9, 5], [448, 440, 100, 0.54, 9, 7], [698, 478, 120, 0.62, 11, 3.2],
    [821, 379, 88, 0.70, 10, 2.2], [176, 295, 63, 0.62, 8, 1.5], [510, 234, 80, 0.72, 8, 3]
  ]) drawContours(ctx, x, y, width, depth, count, phase);

  for (let i = 0; i < 9500; i++) {
    const x = random() * WIDTH;
    const y = random() * HEIGHT;
    ctx.fillStyle = i % 3 ? '#f7e6b32d' : '#1d292532';
    const dot = 0.22 + random() * 0.85;
    ctx.fillRect(x, y, dot, dot);
  }

  ctx.save();
  ctx.translate(174, 18);
  ctx.scale(0.95, 0.95);
  ctx.lineCap = 'round';
  const raba = new Path2D('M438 528 C407 520 392 515 377 496 C372 485 385 458 373 439 C359 424 366 415 353 389 C341 361 322 348 308 336 C289 324 288 298 300 274 C311 258 339 253 351 229 C365 200 385 192 403 181 C430 165 450 166 481 153 C522 134 535 146 547 122 C561 103 578 103 591 93 C607 87 618 111 634 103 C648 94 658 106 681 95');
  ctx.strokeStyle = '#183635cb';
  ctx.lineWidth = 5;
  ctx.stroke(raba);
  ctx.strokeStyle = '#9bd1cbcd';
  ctx.lineWidth = 2.8;
  ctx.stroke(raba);

  const lake = new Path2D('M402 181C424 171 436 162 453 161L486 149 489 140 475 130 470 107 458 86 477 110 488 123 495 118 503 132 522 144 536 140 546 125 543 147 528 162 521 195 514 171 506 156 493 165 466 180 437 182 419 178Z');
  ctx.fillStyle = '#396d76';
  ctx.strokeStyle = '#aed5cfad';
  ctx.lineWidth = 1.25;
  ctx.fill(lake);
  ctx.stroke(lake);
  ctx.restore();

  for (const province of PROVINCES) {
    if (province.terrain !== 'forest' && province.terrain !== 'ridge') continue;
    for (let i = 0; i < (province.terrain === 'forest' ? 26 : 9); i++) {
      const x = province.x + (random() - 0.5) * 84;
      const y = province.y + (random() - 0.5) * 64;
      if (!withinShapes(province.shapes, x, y)) continue;
      if (province.terrain === 'forest') drawTree(ctx, x, y, 2.2 + random() * 4);
      else drawMountain(ctx, x, y, 11 + random() * 17);
    }
  }
  ctx.restore();
  return layer;
}

export function buildBackground() {
  const [layer, ctx] = textureLayer();
  const random = randomFrom(231177);
  const wash = ctx.createRadialGradient(550, 360, 100, 550, 340, 625);
  wash.addColorStop(0, '#34423a');
  wash.addColorStop(0.7, '#26352f');
  wash.addColorStop(1, '#1e2927');
  ctx.fillStyle = wash;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);

  ctx.lineWidth = 0.65;
  ctx.strokeStyle = '#a3b0a01d';
  for (let x = 30; x < WIDTH; x += 40) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, HEIGHT);
    ctx.stroke();
  }
  for (let y = 20; y < HEIGHT; y += 40) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y);
    ctx.stroke();
  }
  for (let i = 0; i < 4200; i++) {
    ctx.fillStyle = i % 2 ? '#d4d6a821' : '#0b171450';
    ctx.fillRect(random() * WIDTH, random() * HEIGHT, 0.3 + random(), 0.45);
  }

  ctx.save();
  ctx.globalAlpha = 0.6;
  for (const [x, y, width, depth, count, phase] of [
    [103, 137, 117, 0.83, 8, 4], [976, 100, 122, 0.61, 11, 2],
    [819, 576, 165, 0.79, 14, 5], [290, 633, 103, 0.71, 10, 3], [71, 568, 93, 1.03, 11, 2]
  ]) drawContours(ctx, x, y, width, depth, count, phase);
  ctx.restore();

  ctx.lineJoin = 'round';
  for (const [width, color] of [[19, '#0a19131c'], [12, '#0a1c1448'], [7, '#15251dcc']]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.stroke(countyPath);
  }
  return layer;
}

export function drawCompass(ctx) {
  const x = 894;
  const y = 613;
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = '#c1cbaf85';
  ctx.fillStyle = '#d7d7b3bb';
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.arc(0, 0, 23, 0, Math.PI * 2);
  ctx.moveTo(0, -27);
  ctx.lineTo(0, 27);
  ctx.moveTo(-27, 0);
  ctx.lineTo(27, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(0, -21);
  ctx.lineTo(4, -4);
  ctx.lineTo(18, 0);
  ctx.lineTo(4, 4);
  ctx.lineTo(0, 18);
  ctx.lineTo(-4, 4);
  ctx.lineTo(-18, 0);
  ctx.lineTo(-4, -4);
  ctx.closePath();
  ctx.fill();
  ctx.font = '11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('N', 0, -33);
  ctx.restore();
}

export function marker(ctx, x, y, icon, color, size) {
  const commands = {
    flag: 'M-4 5V-5l4 1.1 4-1.1v6l-4 1.1L-4 1',
    crown: 'M-5 3l-1-6 4 2 2-4 2 4 4-2-1 6Zm1 2h8',
    sun: 'M0-3a3 3 0 1 0 0 6 3 3 0 1 0 0-6m0-3v1m0 10v1m6-6H5m-10 0h-1',
    mountain: 'M-6 4 0-5l6 9ZM-2-1l2 1 2-1',
    banner: 'M-4-4h8v9L0 2l-4 3Zm-2 0H6',
    pine: 'M0-6l4 5H2l3 4H-5l3-4h-2ZM0 3v2',
    wheat: 'M0 6V-5m0 8c-4 0-5-3-5-4 3 0 5 1 5 4Zm0-3c4 0 5-3 5-4-3 0-5 1-5 4Z',
    castle: 'M-5 5V-4h2v2h2v-2h2v2h2v-2h2v9H1V2h-2v3Z'
  };
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size, size);
  ctx.fillStyle = '#1c302def';
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.roundRect(-10, -10, 20, 20, 4);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 1.15;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.stroke(new Path2D(commands[icon]));
  ctx.restore();
}

export function drawGminaLabel(ctx, name, x, y) {
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '700 16px Georgia, serif';
  if ('letterSpacing' in ctx) ctx.letterSpacing = '1.45px';
  ctx.lineWidth = 3.8;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = '#1b2b27e8';
  ctx.fillStyle = '#f4ecd6';
  ctx.strokeText(name.toUpperCase(), x, y);
  ctx.fillText(name.toUpperCase(), x, y);
  ctx.restore();
}
