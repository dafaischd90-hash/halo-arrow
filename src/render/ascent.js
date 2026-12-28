import { ASCENT } from '../data/player.js';
import { COLORS } from './sprites.js';

const TURN = Math.PI * 2;
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => { const t = clamp(v); return t * t * (3 - 2 * t); };
const gold = (alpha) => `rgba(${ASCENT.color}, ${alpha})`;

function bakeGlow(size) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d'), r = size / 2;
  const g = ctx.createRadialGradient(r, r, 0, r, r, r);
  g.addColorStop(0, 'rgba(255, 252, 232, 1)');
  g.addColorStop(0.3, gold(0.85));
  g.addColorStop(0.65, gold(0.3));
  g.addColorStop(1, gold(0));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return canvas;
}

// Stärke der einzelnen Teile zum Zeitpunkt time (Sekunden seit dem Level-up)
export function ascentLevels(time, still) {
  const { peak, menu, end } = ASCENT;
  const out = 1 - smooth((time - menu) / (end - menu));      // Nachschein, sobald das Spiel weiterläuft
  const rise = smooth(time / peak);
  return {
    glow: rise * out,
    dim: smooth(time / 0.2) * (1 - smooth((time - menu) / 0.25)),
    // Aufleuchten: wird heller, blitzt beim Schlussakkord und klingt ab
    flash: still ? 0.3 * rise * out : (time < peak ? 0.45 * rise : 0.25 + 0.65 * Math.exp((peak - time) * 6)) * out,
    lift: still ? 0 : ASCENT.lift * Math.sin(Math.PI * clamp(time / menu)),
    wave: still ? 0 : clamp((time - peak) / 0.5),
    text: smooth((time - 0.12) / 0.2) * out,
  };
}

// Aufstieg der Figur beim Level-up. Reiner Effekt: liest die Zeit, verändert nichts am Spiel.
export function createAscentView() {
  const glow = bakeGlow(256);
  const layer = document.createElement('canvas'), layerCtx = layer.getContext('2d');

  // Hinter der Figur: Lichtsäule, Schein, Strahlen, Ringwelle am Boden
  function drawBehind(ctx, sprites, { time }, levels, still) {
    const { glow: g, wave, lift } = levels;
    if (g <= 0) return;
    const { radius, beam } = ASCENT;
    ctx.save();
    ctx.globalAlpha = g;
    const width = beam.width * (0.4 + 0.6 * g), light = ctx.createLinearGradient(0, 24, 0, -beam.height);
    light.addColorStop(0, gold(0.75));
    light.addColorStop(1, gold(0));
    ctx.fillStyle = light;
    for (const share of [1, 0.55]) ctx.fillRect(-width * share / 2, -beam.height, width * share, beam.height + 24);

    if (wave > 0 && wave < 1) {
      ctx.globalAlpha = 1 - wave;
      ctx.strokeStyle = gold(1);
      ctx.lineWidth = 7 * (1 - wave) + 1;
      ctx.beginPath(); ctx.ellipse(0, 24, 30 + radius * 1.3 * wave, (30 + radius * 1.3 * wave) * 0.45, 0, 0, TURN); ctx.stroke();
    }
    ctx.globalAlpha = g;
    ctx.translate(0, -lift);
    const size = radius * 2 * (0.5 + 0.5 * g) * (1 + 0.25 * levels.flash);
    ctx.drawImage(glow, -size / 2, -size / 2, size, size);
    const rays = sprites.rays[still ? 0 : Math.floor(time * 22) % sprites.rays.length];
    ctx.drawImage(rays, -size * 0.55, -size * 0.55, size * 1.1, size * 1.1);
    ctx.restore();
  }

  // Die Figur selbst wird heller: auf eigener Fläche zeichnen und nur ihre Pixel aufhellen.
  // paint(ctx) malt die Figur um den Nullpunkt, pixels = Bildpunkte je Welteinheit
  function drawLit(ctx, paint, flash, pixels) {
    const half = ASCENT.figure, size = Math.ceil(half * 2 * pixels);
    if (layer.width !== size) layer.width = layer.height = size;
    layerCtx.setTransform(1, 0, 0, 1, 0, 0);
    layerCtx.clearRect(0, 0, size, size);
    layerCtx.setTransform(pixels, 0, 0, pixels, size / 2, size / 2);
    layerCtx.imageSmoothingEnabled = true;
    paint(layerCtx);
    layerCtx.setTransform(1, 0, 0, 1, 0, 0);
    layerCtx.globalCompositeOperation = 'source-atop';
    layerCtx.fillStyle = `rgba(255, 250, 222, ${flash})`;
    layerCtx.fillRect(0, 0, size, size);
    layerCtx.globalCompositeOperation = 'source-over';
    ctx.drawImage(layer, -size / pixels / 2, -size / pixels / 2, size / pixels, size / pixels);
  }

  // Vor der Figur: aufsteigende Funken und die neue Stufe
  function drawFront(ctx, { time, level }, levels, still) {
    if (levels.glow <= 0) return;
    ctx.save();
    if (!still) {
      for (let i = 0; i < ASCENT.sparks; i++) {
        const t = (time * (0.9 + i % 5 * 0.12) + i * 0.618) % 1;
        const x = Math.sin(i * 2.4) * ASCENT.beam.width * 0.55, y = 34 - t * 135, s = (3 + i % 3 * 1.5) * (1 - t * 0.6);
        ctx.globalAlpha = levels.glow * Math.sin(Math.PI * t);
        ctx.fillStyle = i % 3 ? gold(1) : COLORS.string;
        ctx.fillRect(x - s / 2, y - s / 2, s, s);
      }
    }
    ctx.globalAlpha = levels.text;
    ctx.translate(0, -66 - (still ? 0 : 16 * smooth(time / ASCENT.menu)));
    ctx.font = '400 34px "VT323", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 7;
    ctx.strokeStyle = COLORS.ink;
    ctx.fillStyle = COLORS.string;
    ctx.strokeText(`Level ${level}`, 0, 0);
    ctx.fillText(`Level ${level}`, 0, 0);
    ctx.restore();
  }

  return { drawBehind, drawLit, drawFront };
}
