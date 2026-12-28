import { BLOOD } from '../data/blood.js';
import { COLORS } from './sprites.js';

const LOOKS = 8, CELLS = 18, PIXEL = 4;

// Lache als grobe Pixelgrafik: unregelmäßiger Rand, dunkler Rand, heller Glanz und einzelne Spritzer
function bakeStain(seed) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = CELLS * PIXEL;
  const ctx = canvas.getContext('2d'), mid = CELLS / 2;
  const edge = (a) => mid * (0.58 + 0.13 * Math.sin(a * 3 + seed * 2.1) + 0.11 * Math.sin(a * 5 + seed * 4.7) + 0.06 * Math.sin(a * 8 + seed));
  const dot = (x, y, color) => { ctx.fillStyle = color; ctx.fillRect(x * PIXEL, y * PIXEL, PIXEL, PIXEL); };
  const [base, bright, dark] = BLOOD.colors;
  for (let y = 0; y < CELLS; y++) for (let x = 0; x < CELLS; x++) {
    const dx = x + 0.5 - mid, dy = y + 0.5 - mid, d = Math.hypot(dx, dy), r = edge(Math.atan2(dy, dx));
    if (d > r) continue;
    dot(x, y, d > r - 1.2 ? dark : Math.hypot(dx + 2, dy + 2) < 2 ? bright : base);
  }
  for (let i = 0; i < 5; i++) {
    const a = seed * 1.7 + i * 1.31, d = mid * (0.82 + 0.1 * Math.sin(seed + i * 3));
    dot(Math.floor(mid + Math.cos(a) * d), Math.floor(mid + Math.sin(a) * d), base);
  }
  return canvas;
}

export function createBloodView() {
  const looks = Array.from({ length: LOOKS }, (_, i) => bakeStain(i + 1));

  // Flecken am Boden, unter allen Figuren
  function drawStains(ctx, stains, inView) {
    ctx.imageSmoothingEnabled = false;
    for (const s of stains) {
      if (!inView(s)) continue;
      const w = s.size * 2 * Math.min(1, 0.4 + s.age * 3);          // Lache breitet sich aus
      ctx.globalAlpha = 0.85 * Math.min(1, (BLOOD.life - s.age) / BLOOD.fade);
      ctx.drawImage(looks[Math.floor(s.look * LOOKS)], s.x - w / 2, s.y - w * 0.35, w, w * 0.7);
    }
    ctx.globalAlpha = 1;
    ctx.imageSmoothingEnabled = true;
  }

  // Fliegende Spritzer, über den Figuren. Ohne Blut sind es dunkle Splitter, damit Treffer sichtbar bleiben
  function drawDrops(ctx, drops, ahead, blood) {
    for (const d of drops) {
      ctx.fillStyle = blood ? BLOOD.colors[d.color] : COLORS.ink;
      ctx.fillRect(d.x + d.vx * ahead - d.size / 2, d.y + d.vy * ahead - d.z - d.vz * ahead - d.size / 2, d.size, d.size);
    }
  }
  return { drawStains, drawDrops };
}
