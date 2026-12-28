import { COMBAT, XP } from '../data/player.js';
import { TYPES } from '../data/types.js';
import { bleed } from './blood.js';
import { burst } from './particles.js';

function dropGem(state, x, y, value) {
  if (state.gems.length >= XP.maxGems) {          // Wert geht nicht verloren
    state.gems[state.gems.length - 1].value += value;
    return;
  }
  state.gems.push({ x, y, px: x, py: y, value, pull: 0, age: 0 });
}

function hitEnemies(state) {
  for (const b of state.bullets) {
    for (const e of state.enemies) {
      if (e.hp <= 0) continue;
      const type = TYPES[e.typeId];
      if (Math.hypot(e.x - b.x, e.y - b.y) > type.radius + COMBAT.bulletRadius) continue;
      e.hp -= b.damage;
      e.flash = 0.08;
      const kick = e.boss ? 0 : 900 / type.radius / Math.hypot(b.vx, b.vy);    // große Gegner weichen weniger zurück
      e.vx += b.vx * kick;
      e.vy += b.vy * kick;
      b.life = 0;
      if (e.hp <= 0) {
        state.kills++;
        state.sounds.push(e.boss ? 'bossDown' : 'kill');
        burst(state, e.x, e.y, e.boss ? 40 : 4, e.boss ? 380 : 170);
        bleed(state, e.x, e.y, e.boss ? 'boss' : 'kill', null, type.radius);
        dropGem(state, e.x, e.y, type.xp);
      } else {
        bleed(state, b.x, b.y, 'hit', Math.atan2(b.vy, b.vx));
        state.sounds.push('hit');
      }
      break;
    }
  }
  state.bullets = state.bullets.filter((b) => b.life > 0);
  state.enemies = state.enemies.filter((e) => e.hp > 0);
}

// Jeder Schaden an der Spielfigur läuft hierüber
export function hurtPlayer(state, damage) {
  const p = state.player;
  if (p.safeTime > 0 || state.phase !== 'playing') return false;
  p.hp = Math.max(0, p.hp - damage);
  p.safeTime = COMBAT.hitPause;
  state.sounds.push('hurt');
  bleed(state, p.x, p.y, 'hurt');
  if (p.hp === 0) {
    state.phase = 'gameover';
    state.sounds.push('fall');
    burst(state, p.x, p.y, 40, 260);
    bleed(state, p.x, p.y, 'fall');
  }
  return true;
}

function touchPlayer(state, dt) {
  const p = state.player;
  p.safeTime = Math.max(0, p.safeTime - dt);
  for (const e of state.enemies) {
    const dx = e.x - p.x, dy = e.y - p.y, d = Math.hypot(dx, dy) || 1;
    if (d > TYPES[e.typeId].radius + COMBAT.radius) continue;
    if (!hurtPlayer(state, e.damage)) return;
    if (e.boss) return;
    e.vx = dx / d * 320;
    e.vy = dy / d * 320;
    return;
  }
}

export function updateCollisions(state, dt) {
  hitEnemies(state);
  touchPlayer(state, dt);
}
