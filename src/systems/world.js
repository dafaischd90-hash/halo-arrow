import { TILE, MAP, TILES, MAPS } from '../data/maps.js';

const { w: W, h: H } = MAP;
const ID = Object.fromEntries(Object.entries(TILES).map(([name, t]) => [name, t.id]));
const SOLID = [], COVER = [];
for (const t of Object.values(TILES)) { SOLID[t.id] = !!t.solid; COVER[t.id] = !!t.cover; }
const SIDES = [[1, 0], [-1, 0], [0, 1], [0, -1]];
const DIAGONALS = [[1, 1], [1, -1], [-1, 1], [-1, -1]];

export const center = (cell) => (cell + 0.5) * TILE;
const index = (x, y) => y * W + x;
const inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

// --- Zufall mit festem Startwert -------------------------------------------------------------
function createRandom(seed) {
  let a = seed * 7919;
  return () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function hash(x, y, seed) {
  let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed, 974634777);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
// Weiches Rauschen, 0 bis 1
export function noise(x, y, seed) {
  const x0 = Math.floor(x), y0 = Math.floor(y);
  let fx = x - x0, fy = y - y0;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
  const top = hash(x0, y0, seed) * (1 - fx) + hash(x0 + 1, y0, seed) * fx;
  const low = hash(x0, y0 + 1, seed) * (1 - fx) + hash(x0 + 1, y0 + 1, seed) * fx;
  return top * (1 - fy) + low * fy;
}

// Abstand jedes Feldes (in Schritten) zum nächsten Feld, das test erfüllt
export function distanceTo(tiles, test) {
  const dist = new Int16Array(W * H).fill(-1), queue = [];
  tiles.forEach((t, i) => { if (test(t)) { dist[i] = 0; queue.push(i); } });
  for (let q = 0; q < queue.length; q++) {
    const i = queue[q], x = i % W, y = (i / W) | 0;
    for (const [dx, dy] of SIDES) {
      const n = index(x + dx, y + dy);
      if (!inside(x + dx, y + dy) || dist[n] >= 0) continue;
      dist[n] = dist[i] + 1;
      queue.push(n);
    }
  }
  return dist;
}

// --- Aufbau einer Karte ----------------------------------------------------------------------
function shapeLand(tiles, { bays, seed }) {
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const rough = noise(x / 5, y / 5, seed);
    const edge = Math.min(x, y, W - 1 - x, H - 1 - y);
    const inBay = bays.some(([cx, cy, rx, ry]) =>
      Math.hypot((x / W - cx) / rx, (y / H - cy) / ry) < 0.82 + rough * 0.36);
    if (edge < MAP.coast + rough * 4 || inBay) tiles[index(x, y)] = ID.water;
  }
}

function stamp(tiles, cx, cy, radius, id) {
  for (let y = Math.floor(cy - radius); y <= cy + radius; y++) {
    for (let x = Math.floor(cx - radius); x <= cx + radius; x++) {
      if (!inside(x, y) || Math.hypot(x - cx, y - cy) > radius) continue;
      const i = index(x, y);
      if (tiles[i] !== ID.water && tiles[i] !== ID.road) tiles[i] = id;
    }
  }
}

function placePlaces(tiles, random) {
  const toWater = distanceTo(tiles, (t) => t === ID.water);
  const cols = 6, rows = 4, places = [];
  for (let gy = 0; gy < rows; gy++) for (let gx = 0; gx < cols; gx++) {
    const x = Math.round((gx + 0.5 + (random() - 0.5) * 0.5) * W / cols);
    const y = Math.round((gy + 0.5 + (random() - 0.5) * 0.5) * H / rows);
    if (toWater[index(x, y)] >= 3) places.push({ x, y, gx, gy, group: places.length, radius: 2.2 + random() * 1.4 });
  }
  return places;
}

// Verbindet alle Plätze und fügt einige Rundwege hinzu
function layPaths(tiles, places, random, { pathRadius, loops, road }) {
  const links = [];
  for (const a of places) for (const b of places) {
    if (a.group >= b.group) continue;
    const d = Math.hypot(a.x - b.x, a.y - b.y);
    if (d < 22) links.push({ a, b, order: d * (0.7 + random() * 0.6), near: Math.abs(a.gx - b.gx) + Math.abs(a.gy - b.gy) === 1 });
  }
  links.sort((p, q) => p.order - q.order);
  for (const { a, b, near } of links) {
    const joins = a.group !== b.group;
    if (!joins && !(near && random() < loops)) continue;
    if (joins) { const old = b.group; for (const p of places) if (p.group === old) p.group = a.group; }
    const length = Math.hypot(a.x - b.x, a.y - b.y), bend = (random() - 0.5) * length * 0.4;
    const nx = -(b.y - a.y) / length, ny = (b.x - a.x) / length;
    for (let s = 0; s <= length * 2; s++) {
      const t = s / (length * 2), off = Math.sin(t * Math.PI) * bend;
      stamp(tiles, a.x + (b.x - a.x) * t + nx * off, a.y + (b.y - a.y) * t + ny * off, pathRadius, ID.path);
    }
  }
  for (const p of places) stamp(tiles, p.x, p.y, p.radius, ID.path);
  if (!road) return;
  // Straße quer über die Insel
  const y0 = H * (0.42 + random() * 0.16);
  for (let x = 0; x < W; x += 0.5) stamp(tiles, x, y0 + Math.sin(x / 9) * 3.2, 1.6, ID.road);
}

function placeBuildings(tiles, random, spec) {
  const buildings = [], toPath = distanceTo(tiles, (t) => t === ID.path || t === ID.road);
  const place = (kind, count, size) => {
    for (let tries = 0; count > 0 && tries < 900; tries++) {
      const [w, h] = size(), x = Math.floor(random() * (W - w)), y = Math.floor(random() * (H - h));
      let free = true, near = 99;
      for (let j = -1; j <= h && free; j++) for (let i = -1; i <= w && free; i++) {
        const t = tiles[index(x + i, y + j)];
        const own = i >= 0 && j >= 0 && i < w && j < h;
        if (own ? t !== ID.ground : t === ID.water || t === ID.house) free = false;
        if (own) near = Math.min(near, toPath[index(x + i, y + j)]);
      }
      if (!free || near > 2) continue;
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) tiles[index(x + i, y + j)] = ID.house;
      buildings.push({ kind, x, y, w, h, variant: random() });
      count--;
    }
  };
  place('church', spec.churches, () => [4, 4]);
  place('mill', spec.mills, () => [3, 3]);
  place('house', spec.houses, () => [3 + Math.floor(random() * 3), 2 + Math.floor(random() * 3)]);
  return buildings;
}

function buildWalls(tiles, { walls, seed }) {
  const toPath = distanceTo(tiles, (t) => t === ID.path || t === ID.road);
  for (let i = 0; i < tiles.length; i++) {
    if (tiles[i] !== ID.ground || toPath[i] !== 1) continue;
    // Rauschen statt Einzelwürfe: ergibt lange Mauerstücke mit breiten Lücken
    if (noise((i % W) / 4, ((i / W) | 0) / 4, seed + 7) < 0.36 + walls * 0.5) tiles[i] = ID.wall;
  }
  const lonely = [];
  tiles.forEach((t, i) => {
    if (t !== ID.wall) return;
    const x = i % W, y = (i / W) | 0;
    if (![...SIDES].some(([dx, dy]) => COVER[tiles[index(x + dx, y + dy)]])) lonely.push(i);
  });
  for (const i of lonely) tiles[i] = ID.ground;
}

function scatterProps(tiles, random, { props, trees, seed }) {
  const list = [];
  for (let i = 0; i < tiles.length; i++) {
    const x = i % W, y = (i / W) | 0;
    if (tiles[i] !== ID.ground || random() > props * noise(x / 6, y / 6, seed + 3) * 2) continue;
    const roll = random(), kind = roll < trees ? 'tree' : roll < trees + (1 - trees) * 0.55 ? 'bush' : 'rock';
    tiles[i] = ID.prop;
    list.push({ kind, x, y, variant: random() });
  }
  return list;
}

function placeBoats(tiles, random, { boats, ferry }) {
  const toLand = distanceTo(tiles, (t) => t !== ID.water), list = [];
  const clear = (x, y, gap) => list.every((b) => Math.hypot(b.x - x, b.y - y) > gap);
  const put = (kind, count, depth, gap) => {
    for (let tries = 0; count > 0 && tries < 600; tries++) {
      const x = 2 + Math.floor(random() * (W - 4)), y = 2 + Math.floor(random() * (H - 4));
      if (toLand[index(x, y)] < depth || !clear(x, y, gap)) continue;
      list.push({ kind, x, y, variant: random() });
      count--;
    }
  };
  if (ferry) put('ferry', 1, 4, 6);
  put('sail', boats, 2, 5);
  put('reef', 8, 1, 3);
  return list;
}

function createMap(areaIndex) {
  const spec = MAPS[areaIndex], random = createRandom(spec.seed);
  const tiles = new Uint8Array(W * H).fill(ID.ground);
  shapeLand(tiles, spec);
  const places = placePlaces(tiles, random);
  layPaths(tiles, places, random, spec);
  const toWater = distanceTo(tiles, (t) => t === ID.water);
  tiles.forEach((t, i) => {                 // Strand am Meer, an manchen Stellen steile Küste
    const beach = 1 + noise((i % W) / 7, ((i / W) | 0) / 7, spec.seed + 5) * 2.4;
    if (t === ID.ground && toWater[i] <= beach) tiles[i] = ID.sand;
  });
  const buildings = placeBuildings(tiles, random, spec);
  buildWalls(tiles, spec);
  const props = scatterProps(tiles, random, spec);
  const boats = placeBoats(tiles, random, spec);

  const middle = places.reduce((best, p) =>
    (Math.hypot(p.x - W / 2, p.y - H / 2) < Math.hypot(best.x - W / 2, best.y - H / 2) ? p : best));
  const start = { x: center(middle.x), y: center(middle.y) };
  const map = { spec, tiles, buildings, props, boats, start, open: [], flow: null };
  const reach = flood(map, middle.x, middle.y);
  reach.forEach((d, i) => { if (d >= 0) map.open.push(i); });     // nur vom Start aus erreichbare Felder
  return map;
}

const maps = [];
export const getMap = (state) => (maps[state.areaIndex] ??= createMap(state.areaIndex));
export const startPoint = (areaIndex) => (maps[areaIndex] ??= createMap(areaIndex)).start;

// --- Abfragen --------------------------------------------------------------------------------
const tileAt = (map, x, y) => {
  const cx = Math.floor(x / TILE), cy = Math.floor(y / TILE);
  return inside(cx, cy) ? map.tiles[index(cx, cy)] : ID.water;
};
export const isSolid = (map, x, y) => SOLID[tileAt(map, x, y)];
export const isCover = (map, x, y) => COVER[tileAt(map, x, y)];

// Wie weit man in eine Richtung kommt, bis blocked zutrifft
export function rayLength(map, x, y, angle, max, blocked) {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  for (let d = 12; d < max; d += 12) if (blocked(map, x + cos * d, y + sin * d)) return d;
  return max;
}
export const canSee = (map, a, b) => {
  const d = Math.hypot(b.x - a.x, b.y - a.y);
  return rayLength(map, a.x, a.y, Math.atan2(b.y - a.y, b.x - a.x), d, isCover) >= d;
};
// Freier gerader Weg für eine Figur mit halber Breite side
export function canWalk(map, a, b, side) {
  const d = Math.hypot(b.x - a.x, b.y - a.y) || 1, angle = Math.atan2(b.y - a.y, b.x - a.x);
  const nx = -Math.sin(angle) * side, ny = Math.cos(angle) * side;
  return rayLength(map, a.x + nx, a.y + ny, angle, d, isSolid) >= d && rayLength(map, a.x - nx, a.y - ny, angle, d, isSolid) >= d;
}

// Schiebt eine runde Figur aus festen Feldern. Nur das Tempo in die Wand hinein geht verloren,
// so gleitet man weich an Mauern entlang.
export function keepOutOfWalls(map, o, radius) {
  let hit = false;
  const x1 = Math.floor((o.x + radius) / TILE), y1 = Math.floor((o.y + radius) / TILE);
  for (let cy = Math.floor((o.y - radius) / TILE); cy <= y1; cy++) {
    for (let cx = Math.floor((o.x - radius) / TILE); cx <= x1; cx++) {
      if (inside(cx, cy) && !SOLID[map.tiles[index(cx, cy)]]) continue;
      const left = cx * TILE, top = cy * TILE;
      let dx = o.x - Math.max(left, Math.min(left + TILE, o.x)), dy = o.y - Math.max(top, Math.min(top + TILE, o.y));
      let d = Math.hypot(dx, dy), push = radius - d;
      if (push <= 0) continue;
      if (d === 0) {                         // Mitte liegt in der Wand: zur nächsten freien Seite hinaus
        const ways = [[-1, 0, o.x - left], [1, 0, left + TILE - o.x], [0, -1, o.y - top], [0, 1, top + TILE - o.y]]
          .sort((a, b) => a[2] - b[2]);
        const way = ways.find(([wx, wy]) => !isSolid(map, center(cx + wx), center(cy + wy))) ?? ways[0];
        [dx, dy] = way; d = 1; push = way[2] + radius;
      }
      dx /= d; dy /= d;
      o.x += dx * push; o.y += dy * push;
      const into = o.vx * dx + o.vy * dy;
      if (into < 0) { o.vx -= dx * into; o.vy -= dy * into; }
      hit = true;
    }
  }
  return hit;
}

// Schrittzahl jedes Feldes bis zum Feld (cx, cy), -1 = nicht erreichbar
function flood(map, cx, cy) {
  const dist = new Int16Array(W * H).fill(-1), queue = [index(cx, cy)];
  dist[queue[0]] = 0;
  for (let q = 0; q < queue.length; q++) {
    const i = queue[q], x = i % W, y = (i / W) | 0;
    for (const [dx, dy] of SIDES) {
      if (!inside(x + dx, y + dy)) continue;
      const n = index(x + dx, y + dy);
      if (dist[n] >= 0 || SOLID[map.tiles[n]]) continue;
      dist[n] = dist[i] + 1;
      queue.push(n);
    }
  }
  return dist;
}

// Richtung zum Spieler um alle Hindernisse herum. Die Schrittkarte wird nur neu berechnet,
// wenn der Spieler das Feld wechselt.
export function pathAngle(map, from, player) {
  const px = Math.floor(player.x / TILE), py = Math.floor(player.y / TILE);
  if (map.flow?.cell !== index(px, py)) map.flow = { cell: index(px, py), dist: flood(map, px, py) };
  const { dist } = map.flow, x = Math.floor(from.x / TILE), y = Math.floor(from.y / TILE);
  const steps = (cx, cy) => (inside(cx, cy) && dist[index(cx, cy)] >= 0 ? dist[index(cx, cy)] : Infinity);
  let best = steps(x, y), target = null;
  for (const [dx, dy] of SIDES) {
    if (steps(x + dx, y + dy) < best) { best = steps(x + dx, y + dy); target = [x + dx, y + dy]; }
  }
  for (const [dx, dy] of DIAGONALS) {        // schräg nur, wenn beide Nachbarn frei sind
    if (steps(x + dx, y) === Infinity || steps(x, y + dy) === Infinity) continue;
    if (steps(x + dx, y + dy) < best) { best = steps(x + dx, y + dy); target = [x + dx, y + dy]; }
  }
  const to = target ? { x: center(target[0]), y: center(target[1]) } : player;
  return Math.atan2(to.y - from.y, to.x - from.x);
}

// Freier Punkt knapp außerhalb des Bildes
export function pointOutside(state, margin) {
  const map = getMap(state), { player: p, camera: c, view } = state;
  let best = null, bestDistance = Infinity;
  for (let i = 0; i < 80; i++) {
    const cell = map.open[Math.floor(Math.random() * map.open.length)];
    const x = center(cell % W), y = center((cell / W) | 0);
    const out = Math.max(Math.abs(x - p.x - c.offsetX) - view.halfW, Math.abs(y - p.y - c.offsetY) - view.halfH);
    if (out >= margin && out < bestDistance) { best = { x, y }; bestDistance = out; }
    if (bestDistance < margin + 170) break;
  }
  return best ?? { ...map.start };
}

// Nächstes begehbares Feld zu einem Punkt
export function nearestOpen(state, x, y) {
  const map = getMap(state);
  if (!isSolid(map, x, y)) return { x, y };
  let best = map.start, bestDistance = Infinity;
  for (const cell of map.open) {
    const cx = center(cell % W), cy = center((cell / W) | 0), d = (cx - x) ** 2 + (cy - y) ** 2;
    if (d < bestDistance) { bestDistance = d; best = { x: cx, y: cy }; }
  }
  return { x: best.x, y: best.y };
}

// Neues Gebiet: Spieler zum Start, eingesammelte Gems und Partikel wandern mit
export function enterMap(state) {
  state.stains = [];
  const p = state.player, { start } = getMap(state), dx = start.x - p.x, dy = start.y - p.y;
  for (const o of [p, ...state.gems, ...state.puffs, ...state.drops]) {
    o.x += dx; o.y += dy;
    if ('px' in o) { o.px += dx; o.py += dy; }
  }
  p.vx = p.vy = 0;
  state.bullets = [];
}
