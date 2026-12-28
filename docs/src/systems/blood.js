import { BLOOD } from '../data/blood.js';
import { getMap, isSolid, isCover } from './world.js';

// Flecken nur auf dem Boden, nicht im Meer oder auf Mauern
function stain(state, x, y, size) {
  const map = getMap(state);
  if (isSolid(map, x, y) || isCover(map, x, y)) return;
  state.stains.push({ x, y, size, look: Math.random(), age: 0 });
  if (state.stains.length > BLOOD.maxStains) state.stains.shift();
}

// kind: Eintrag in data/blood.js, angle: Flugrichtung des Treffers oder null für alle Seiten, radius: Größe des Getroffenen
export function bleed(state, x, y, kind, angle = null, radius = 1) {
  const { drops, speed, pool } = BLOOD[kind];
  for (let i = 0; i < drops && state.drops.length < BLOOD.maxDrops; i++) {
    const a = angle === null ? Math.random() * Math.PI * 2 : angle + (Math.random() - 0.5) * 1.7;
    const v = speed * (0.25 + Math.random() * 0.75);
    state.drops.push({
      x, y: y + 10, z: 14 + Math.random() * 8,             // z = Höhe über dem Boden
      vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.7, vz: 60 + Math.random() * 130,
      size: 2.5 + Math.random() * 3.5, color: Math.floor(Math.random() * BLOOD.colors.length),
    });
  }
  if (pool) stain(state, x, y + 10, pool * radius);
}

export function updateBlood(state, dt) {
  for (const d of state.drops) {
    d.vz -= BLOOD.gravity * dt;
    d.x += d.vx * dt;
    d.y += d.vy * dt;
    d.z += d.vz * dt;
    if (d.z <= 0 && d.size > 3.5) stain(state, d.x, d.y, d.size * 1.3);
  }
  state.drops = state.drops.filter((d) => d.z > 0);
  for (const s of state.stains) s.age += dt;
  state.stains = state.stains.filter((s) => s.age < BLOOD.life);
}
