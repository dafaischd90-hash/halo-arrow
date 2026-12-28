import { AREAS, MAX_ENEMIES } from '../data/areas.js';
import { WALK } from '../data/maps.js';
import { ENEMIES } from '../data/enemies.js';
import { BOSS_RULES } from '../data/bosses.js';
import { spawnBoss } from './bosses.js';
import { pointOutside } from './world.js';

const BOSS_MARGIN = 110;
const MARGIN = 60;      // so weit außerhalb des Bildes erscheinen Gegner

function pickType(area, time) {
  const open = area.enemies.filter((e) => time >= e.from);
  let roll = Math.random() * open.reduce((sum, e) => sum + e.weight, 0);
  return (open.find((e) => (roll -= e.weight) < 0) ?? open[0]).id;
}

export function createEnemy(state, typeId, x, y, hp, damage) {
  return {
    typeId, x, y, px: x, py: y, vx: 0, vy: 0, hp, maxHp: hp, damage,
    facing: x < state.player.x ? 1 : -1, flash: 0, phase: Math.random() * Math.PI * 2,
    look: Math.random() * WALK.lookInterval, sees: false,        // sees = direkter Weg zum Spieler frei
  };
}

export function updateSpawner(state, dt) {
  const area = AREAS[state.areaIndex];
  state.runTime += dt;
  if (!state.bossActive) state.areaTime += dt;
  state.spawnTimer -= dt;
  const progress = Math.min(1, state.areaTime / area.duration);
  if (progress === 1 && !state.bossActive) {
    const { x, y } = pointOutside(state, BOSS_MARGIN);
    spawnBoss(state, x, y);
  }

  if (state.spawnTimer <= 0) {
    const { start, end } = area.spawnInterval;
    state.spawnTimer += (start + (end - start) * progress) * (state.bossActive ? BOSS_RULES.helperInterval : 1);
    if (state.enemies.length < MAX_ENEMIES) {
      const typeId = pickType(area, state.areaTime), type = ENEMIES[typeId];
      const { x, y } = pointOutside(state, MARGIN);
      const hp = type.hp * area.hpFactor * (1 + area.hpGrowth * progress);
      state.enemies.push(createEnemy(state, typeId, x, y, hp, type.damage * area.damageFactor));
    }
  }

  // Abgehängte Gegner tauchen an einem anderen Bildrand wieder auf
  const limit = Math.hypot(state.view.halfW, state.view.halfH) * 1.9;
  for (const e of state.enemies) {
    if (Math.hypot(e.x - state.player.x, e.y - state.player.y) < limit) continue;
    const { x, y } = pointOutside(state, e.boss ? BOSS_MARGIN : MARGIN);
    Object.assign(e, { x, y, px: x, py: y, vx: 0, vy: 0 });
  }
}
