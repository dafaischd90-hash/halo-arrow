import { TILE, MAP, TILES, PROPS, PROPS_IMAGE } from '../data/maps.js';
import { getMap, distanceTo, hash, noise } from '../systems/world.js';

// Malt jede Inselkarte einmal vollständig vor (1 Bildpunkt = 1 Welteinheit) und zeigt danach nur den Ausschnitt.
const { w: W, h: H } = MAP;
const INK = '#14283a';
const BLOCK = 3;                     // Körnung von Boden und Wasser
const T = Object.fromEntries(Object.entries(TILES).map(([name, t]) => [name, t.id]));

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const palette = (...colors) => colors.map(rgb);
const SEA = palette('#8fdccb', '#4fc3bf', '#2aa3b2', '#1f86a8', '#1b6a94');      // flach bis tief
const FOAM = rgb('#eefaf2'), WET = rgb('#c9a873');
const GRASS = palette('#ab8a4c', '#b99557', '#c4a163', '#9a8246');
const DIRT = palette('#ead5aa', '#e3cb9d', '#f0deb8');
const BEACH = palette('#efdcae', '#e8d29f', '#f4e4bd');
const ASPHALT = palette('#6d737b', '#666c74', '#757b83');
const LINE = rgb('#eceae2');

// Weicher Verlauf zwischen Feldmitten
function sampler(values) {
  return (x, y) => {
    const fx = Math.max(0, Math.min(W - 1.001, x / TILE - 0.5)), fy = Math.max(0, Math.min(H - 1.001, y / TILE - 0.5));
    const x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, i = y0 * W + x0;
    return (values[i] * (1 - tx) + values[i + 1] * tx) * (1 - ty) + (values[i + W] * (1 - tx) + values[i + W + 1] * tx) * ty;
  };
}

function paintGround(map) {
  const { tiles, spec } = map, seed = spec.seed;
  const toLand = distanceTo(tiles, (t) => t !== T.water), toSea = distanceTo(tiles, (t) => t === T.water);
  const depth = sampler(Float32Array.from(tiles, (t, i) => (t === T.water ? toLand[i] : 1 - Math.min(3, toSea[i]))));
  const mask = (id) => sampler(Float32Array.from(tiles, (t) => (t === id ? 1 : 0)));
  const path = mask(T.path), road = mask(T.road), sand = mask(T.sand);
  const cols = W * TILE / BLOCK, rows = H * TILE / BLOCK;
  const image = new ImageData(cols, rows), data = image.data;
  for (let by = 0, o = 0; by < rows; by++) for (let bx = 0; bx < cols; bx++, o += 4) {
    const x = (bx + 0.5) * BLOCK, y = (by + 0.5) * BLOCK;
    const grain = hash(bx, by, seed), soft = noise(bx / 14, by / 14, seed + 1);
    const d = depth(x, y) + (soft - 0.5) * 0.5;
    let color;
    if (d > 0.5) {
      const deep = (d - 0.5) * 1.15 + (noise(bx / 30, by / 9, seed + 2) - 0.5) * 0.9;     // Streifen wie Wellen
      color = d < 0.6 ? FOAM : SEA[Math.max(0, Math.min(4, Math.floor(deep + (grain - 0.5) * 0.12)))];
      if (d > 4.4) color = SEA[4];
    } else if (d > 0.36) color = WET;
    else if (road(x, y) + (soft - 0.5) * 0.1 > 0.5) {
      const r = road(x, y);
      color = r < 0.62 ? LINE : ASPHALT[Math.floor(grain * 3)];
    } else if (path(x, y) + (soft - 0.5) * 0.5 + (grain - 0.5) * 0.12 > 0.45) color = DIRT[Math.floor(soft * 2.2 + grain * 0.8)];
    else if (sand(x, y) + (soft - 0.5) * 0.3 > 0.45) color = BEACH[Math.floor(soft * 2.2 + grain * 0.8)];
    else color = grain > 0.985 ? DIRT[0] : GRASS[Math.floor(noise(bx / 7, by / 5, seed + 4) * 2.4 + grain * 1.4) % 4];
    data[o] = color[0]; data[o + 1] = color[1]; data[o + 2] = color[2]; data[o + 3] = 255;
  }
  const small = document.createElement('canvas');
  small.width = cols; small.height = rows;
  small.getContext('2d').putImageData(image, 0, 0);
  return small;
}

// Trockene Halme, lila Blüten und Kiesel auf freiem Boden
function paintDetails(ctx, { tiles, spec }) {
  for (let i = 0; i < tiles.length; i++) {
    const t = tiles[i];
    if (t !== T.ground && t !== T.path && t !== T.prop) continue;
    const X = (i % W) * TILE, Y = ((i / W) | 0) * TILE;
    for (let n = 0; n < (t === T.path ? 1 : 4); n++) {
      const x = X + Math.floor(hash(i, n, spec.seed + 20) * 42), y = Y + Math.floor(hash(i, n, spec.seed + 21) * 42);
      const roll = hash(i, n, spec.seed + 22);
      if (t === T.path || roll > 0.85) {
        if (t === T.path && roll < 0.55) continue;
        ctx.fillStyle = '#a88f68'; ctx.fillRect(x, y + 1, 5, 3);
        ctx.fillStyle = '#f3e6c8'; ctx.fillRect(x, y, 4, 2);
      } else if (roll > 0.72) {
        ctx.fillStyle = '#7d8f55'; ctx.fillRect(x + 1, y + 2, 2, 5); ctx.fillRect(x + 5, y + 3, 2, 4);
        ctx.fillStyle = '#a65fb0'; ctx.fillRect(x, y, 4, 3); ctx.fillRect(x + 5, y + 1, 3, 3);
      } else {
        ctx.fillStyle = roll > 0.35 ? '#8f6d35' : '#e0bf78';
        ctx.fillRect(x, y + 2, 2, 6); ctx.fillRect(x + 3, y, 2, 8); ctx.fillRect(x + 6, y + 3, 2, 5);
      }
    }
  }
}

const shadow = (ctx, x, y, w, h) => { ctx.fillStyle = 'rgba(20, 40, 58, .26)'; ctx.fillRect(x, y, w, h); };
const box = (ctx, color, x, y, w, h) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };

const WALLS = {
  stone: { top: '#c9b48f', stones: ['#dccaa8', '#b59d77', '#cdb994'], front: '#8f7a5a', frontStones: ['#a48d69', '#7c684b'] },
  white: { top: '#fdfbf4', stones: ['#fdfbf4', '#f3efe3', '#ffffff'], front: '#c9d3dd', frontStones: ['#d5dde5', '#bcc8d4'] },
};

function paintWalls(ctx, { tiles, spec }) {
  const style = WALLS[spec.wallStyle], front = 16;
  const at = (x, y) => tiles[y * W + x];
  const each = (draw) => tiles.forEach((t, i) => { if (t === T.wall) draw(i % W, (i / W) | 0, i); });
  each((x, y) => shadow(ctx, x * TILE + 8, y * TILE + 10, TILE, TILE));
  each((x, y, i) => {
    const X = x * TILE, Y = y * TILE, wall = (dx, dy) => at(x + dx, y + dy) === T.wall;
    const open = !wall(0, 1), height = open ? TILE - front : TILE;
    box(ctx, style.top, X, Y, TILE, height);
    for (let r = 0; r * 12 < height - 2; r++) for (let c = 0; c < 3; c++) {     // Mauersteine im Verband
      const pick = Math.floor(hash(i * 4 + c, r, spec.seed) * 3), sx = X + c * 16 + (r % 2 ? 6 : 0);
      box(ctx, style.stones[pick], sx + 1, Y + r * 12 + 1, Math.min(14, X + TILE - sx - 1), Math.min(10, height - r * 12 - 1));
    }
    if (open) {
      box(ctx, style.front, X, Y + height, TILE, front);
      for (let c = 0; c < 4; c++) box(ctx, style.frontStones[c % 2], X + c * 12 + 1, Y + height + 2 + (c % 2) * 6, 10, 5);
      box(ctx, INK, X, Y + TILE - 2, TILE, 2);
    }
    if (!wall(0, -1)) box(ctx, INK, X, Y, TILE, 2);
    if (!wall(-1, 0)) box(ctx, INK, X, Y, 2, TILE);
    if (!wall(1, 0)) box(ctx, INK, X + TILE - 2, Y, 2, TILE);
  });
}

function paintWindow(ctx, x, y, color) {
  box(ctx, INK, x - 1, y - 1, 16, 14);
  box(ctx, color, x, y, 14, 12);
  box(ctx, '#24425e', x + 4, y + 1, 6, 10);
}

function paintBougainvillea(ctx, x, y, seed) {
  for (let n = 0; n < 26; n++) {
    const s = 5 + Math.floor(hash(n, 1, seed) * 4);
    ctx.fillStyle = ['#d8438f', '#ef6fae', '#b52f77', '#5c8f4a'][Math.floor(hash(n, 2, seed) * 4)];
    ctx.fillRect(x + Math.floor(hash(n, 3, seed) * 26), y + Math.floor(hash(n, 4, seed) * 34), s, s);
  }
}

// Weißer Würfel: flaches Dach mit Brüstung, darunter die Vorderseite
function paintCube(ctx, x, y, w, h, front, colors) {
  box(ctx, INK, x, y, w, h);
  box(ctx, colors.edge, x + 2, y + 2, w - 4, h - front - 2);
  box(ctx, colors.roof, x + 8, y + 8, w - 16, h - front - 14);
  box(ctx, colors.dark, x + 8, y + 8, w - 16, 4);
  box(ctx, colors.front, x + 2, y + h - front, w - 4, front - 2);
  box(ctx, colors.dark, x + 2, y + h - front, w - 4, 3);
}
const PLASTER = { edge: '#ffffff', roof: '#ece8dc', front: '#dfe7ee', dark: '#bccad6' };
const CONCRETE = { edge: '#c9c0b0', roof: '#aea596', front: '#978e80', dark: '#7d7568' };      // Rohbauten wie am Hang
const BLUES = ['#2f7fc4', '#2a69ad', '#3a9bc9', '#4f8f7a'];

function paintHouse(ctx, { x, y, w, h, variant }) {
  const X = x * TILE + 2, Y = y * TILE + 2, w2 = w * TILE - 4, h2 = h * TILE - 4, front = 38;
  const seed = Math.floor(variant * 9999), blue = BLUES[seed % 4], colors = seed % 9 === 0 ? CONCRETE : PLASTER;
  shadow(ctx, X + 12, Y + 14, w2, h2);
  paintCube(ctx, X, Y, w2, h2, front, colors);
  if (h > 2) {                                 // zweites Stockwerk
    const uw = Math.floor(w2 * 0.55), left = seed % 2 ? 12 : w2 - uw - 12;
    shadow(ctx, X + left + 6, Y + 22, uw, h2 - front - 26);
    paintCube(ctx, X + left, Y + 10, uw, h2 - front - 22, 26, colors);
    paintWindow(ctx, X + left + uw / 2 - 7, Y + h2 - front - 33, blue);
  } else {
    box(ctx, INK, X + 16, Y + 12, 16, 16); box(ctx, '#ffffff', X + 18, Y + 14, 12, 8); box(ctx, '#bccad6', X + 18, Y + 22, 12, 4);
  }
  const door = X + 14 + (seed % 3) * 20, base = Y + h2 - 2;
  box(ctx, INK, door - 2, base - 28, 20, 28); box(ctx, blue, door, base - 26, 16, 26); box(ctx, '#ffffff', door + 11, base - 13, 3, 3);
  for (let wx = X + 12; wx < X + w2 - 22; wx += 30) if (Math.abs(wx - door) > 20) paintWindow(ctx, wx, base - 26, blue);
  if (seed % 3 === 0) paintBougainvillea(ctx, X + w2 - 30, Y + h2 - 42, seed);
}

function paintDisc(ctx, color, x, y, r) { ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); }

function paintChurch(ctx, { x, y, w, h }) {
  const X = x * TILE + 2, Y = y * TILE + 2, w2 = w * TILE - 4, h2 = h * TILE - 4, cx = X + w2 / 2, cy = Y + 66;
  shadow(ctx, X + 14, Y + 16, w2, h2);
  paintCube(ctx, X, Y, w2, h2, 48, PLASTER);
  paintDisc(ctx, INK, cx, cy + 6, 54); paintDisc(ctx, '#dfe7ee', cx, cy + 6, 52);
  paintDisc(ctx, INK, cx, cy, 49); paintDisc(ctx, '#1f5fa8', cx, cy, 47); paintDisc(ctx, '#2f7fc4', cx - 4, cy - 5, 40);
  paintDisc(ctx, '#5aa6dd', cx - 12, cy - 14, 20); paintDisc(ctx, '#a9d5f0', cx - 17, cy - 19, 7);
  box(ctx, INK, cx - 4, cy - 26, 8, 30); box(ctx, INK, cx - 12, cy - 18, 24, 8); box(ctx, '#ffffff', cx - 2, cy - 24, 4, 26); box(ctx, '#ffffff', cx - 10, cy - 16, 20, 4);
  const base = Y + h2 - 2;
  box(ctx, INK, cx - 14, base - 36, 28, 36); box(ctx, '#2f7fc4', cx - 12, base - 34, 24, 34); box(ctx, INK, cx - 1, base - 34, 2, 34);
  paintWindow(ctx, X + 22, base - 32, '#2f7fc4'); paintWindow(ctx, X + w2 - 38, base - 32, '#2f7fc4');
}

function paintMill(ctx, { x, y }) {
  const cx = (x + 1.5) * TILE, cy = (y + 1.5) * TILE;
  ctx.fillStyle = 'rgba(20, 40, 58, .26)'; ctx.beginPath(); ctx.arc(cx + 14, cy + 16, 68, 0, Math.PI * 2); ctx.fill();
  paintDisc(ctx, INK, cx, cy + 4, 68); paintDisc(ctx, '#dfe7ee', cx, cy + 4, 66); paintDisc(ctx, '#ffffff', cx - 4, cy - 4, 58);
  paintDisc(ctx, INK, cx, cy - 8, 44); paintDisc(ctx, '#a98548', cx, cy - 8, 42); paintDisc(ctx, '#c69d5e', cx - 5, cy - 14, 32); paintDisc(ctx, '#d9b878', cx - 9, cy - 19, 16);
  box(ctx, INK, cx - 11, cy + 40, 22, 28); box(ctx, '#2f7fc4', cx - 9, cy + 42, 18, 24);
  ctx.save(); ctx.translate(cx, cy + 6);
  for (let i = 0; i < 8; i++) {
    ctx.rotate(Math.PI / 4);
    box(ctx, INK, -2, 0, 4, 66);
    ctx.beginPath(); ctx.moveTo(2, 18); ctx.lineTo(2, 64); ctx.lineTo(20, 58); ctx.closePath();
    ctx.fillStyle = '#fbf5e3'; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.stroke();
  }
  ctx.restore(); paintDisc(ctx, INK, cx, cy + 6, 6);
}

function shape(ctx, color, points) {
  ctx.beginPath(); points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y))); ctx.closePath();
  ctx.fillStyle = color; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.lineJoin = 'round'; ctx.stroke();
}
function paintSailboat(ctx, x, y, flip) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip, 1);
  ctx.fillStyle = 'rgba(238, 250, 242, .5)'; ctx.fillRect(-46, 12, 92, 4); ctx.fillRect(-34, 18, 70, 3);
  shape(ctx, '#ffffff', [[-38, -4], [40, -4], [30, 12], [-32, 12]]);
  box(ctx, '#2f7fc4', -34, 5, 66, 3); box(ctx, '#d9b878', -20, -9, 30, 5);
  box(ctx, INK, -1, -78, 3, 72);
  shape(ctx, '#fbf5e3', [[4, -74], [4, -14], [34, -14]]); shape(ctx, '#e3ebf0', [[-4, -66], [-4, -14], [-26, -14]]);
  ctx.restore();
}
function paintFerry(ctx, x, y) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = 'rgba(238, 250, 242, .6)'; ctx.fillRect(-150, 30, 270, 5); ctx.fillRect(-176, 37, 200, 4);
  shape(ctx, '#1f3f7a', [[-118, -2], [122, -2], [104, 30], [-112, 30]]);
  box(ctx, '#ffffff', -116, 14, 226, 3);
  shape(ctx, '#ffffff', [[-108, -22], [96, -22], [106, -2], [-108, -2]]);
  shape(ctx, '#eef3f6', [[-96, -38], [74, -38], [84, -22], [-96, -22]]);
  for (let i = 0; i < 15; i++) box(ctx, '#24425e', -98 + i * 13, -14, 7, 5);
  for (let i = 0; i < 12; i++) box(ctx, '#24425e', -86 + i * 13, -32, 7, 5);
  shape(ctx, '#f0a63a', [[-62, -62], [-36, -62], [-32, -38], [-66, -38]]); box(ctx, '#1f3f7a', -62, -60, 26, 6);
  ctx.restore();
}

function paintProp(ctx, props, name, x, bottom) {
  const [sx, sy, w, h] = PROPS[name];
  ctx.drawImage(props, sx, sy, w, h, Math.round(x - w / 2), Math.round(bottom - h), w, h);
}

function paintMap(map, props) {
  const canvas = document.createElement('canvas');
  canvas.width = W * TILE; canvas.height = H * TILE;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(paintGround(map), 0, 0, canvas.width, canvas.height);
  paintDetails(ctx, map);
  for (const { kind, x, y, variant } of map.boats) {
    const X = (x + 0.5) * TILE, Y = (y + 0.5) * TILE;
    if (kind === 'sail') paintSailboat(ctx, X, Y, variant < 0.5 ? -1 : 1);
    else if (kind === 'ferry') paintFerry(ctx, X, Y);
    else paintProp(ctx, props, `sea${1 + Math.floor(variant * 4)}`, X, Y + 18);
  }
  paintWalls(ctx, map);
  const things = [...map.buildings.map((b) => ({ ...b, bottom: b.y + b.h })), ...map.props.map((p) => ({ ...p, bottom: p.y + 1 }))];
  for (const o of things.sort((a, b) => a.bottom - b.bottom)) {
    if (o.kind === 'house') paintHouse(ctx, o);
    else if (o.kind === 'church') paintChurch(ctx, o);
    else if (o.kind === 'mill') paintMill(ctx, o);
    else if (o.kind !== 'tree') paintProp(ctx, props, `${o.kind}${1 + Math.floor(o.variant * 4)}`, (o.x + 0.5) * TILE, (o.y + 1) * TILE - 2);
  }
  if (map.spec.light) {                       // Tageszeit
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = map.spec.light;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  return canvas;
}

const mix = (color, light) => {
  const l = light ? rgb(light) : [255, 255, 255];
  return `rgb(${color.map((c, i) => Math.round(c * l[i] / 255))})`;
};

export function createWorldView() {
  const props = new Image();
  props.src = PROPS_IMAGE;
  const trees = new WeakMap();
  let painted = { map: null, canvas: null };

  return {
    sea: (state) => mix(SEA[4], getMap(state).spec.light),

    trees(map) {
      if (!trees.has(map)) {
        trees.set(map, map.props.filter((p) => p.kind === 'tree').map((p) => {
          const x = (p.x + 0.5) * TILE, y = (p.y + 0.5) * TILE;
          return { tree: p.variant < 0.6 ? 'tree1' : 'tree2', x, y, px: x, py: y };
        }));
      }
      return trees.get(map);
    },

    drawTree(ctx, { tree, x }, time, still) {
      const [sx, sy, w, h] = PROPS[tree];
      if (!props.complete || !props.naturalWidth) return;
      ctx.translate(0, TILE / 2);
      if (!still) ctx.transform(1, 0, Math.sin(time * 1.3 + x) * 0.025, 1, 0, 0);     // leichter Wind
      ctx.drawImage(props, sx, sy, w, h, -w / 2, -h, w, h);
    },

    draw(ctx, state, { camX, camY, halfW, halfH, time, still }) {
      const map = getMap(state);
      if (painted.map !== map && props.complete) painted = { map, canvas: paintMap(map, props) };
      if (painted.map === map) {
        // Nur den sichtbaren Ausschnitt übertragen
        const x = Math.max(0, Math.floor(camX - halfW) - 1), y = Math.max(0, Math.floor(camY - halfH) - 1);
        const w = Math.min(W * TILE, Math.ceil(camX + halfW) + 1) - x, h = Math.min(H * TILE, Math.ceil(camY + halfH) + 1) - y;
        ctx.imageSmoothingEnabled = false;
        if (w > 0 && h > 0) ctx.drawImage(painted.canvas, x, y, w, h, x, y, w, h);
      }
      if (still) return;
      // Glitzern auf dem Wasser
      ctx.fillStyle = '#eefaf2';
      const x1 = Math.floor((camX + halfW) / TILE), y1 = Math.floor((camY + halfH) / TILE);
      for (let cy = Math.floor((camY - halfH) / TILE); cy <= y1; cy++) for (let cx = Math.floor((camX - halfW) / TILE); cx <= x1; cx++) {
        const land = cx >= 0 && cy >= 0 && cx < W && cy < H && map.tiles[cy * W + cx] !== T.water;
        const offset = hash(cx, cy, 31);
        if (land || offset > 0.6) continue;
        const wave = (time * 0.3 + offset * 5) % 1, glow = Math.sin(wave * Math.PI);
        ctx.globalAlpha = glow * 0.45;
        const length = 8 + glow * 14;
        ctx.fillRect(cx * TILE + 24 - length / 2 + wave * 10, cy * TILE + 8 + hash(cx, cy, 32) * 32, length, 2);
      }
      ctx.globalAlpha = 1;
    },
  };
}
