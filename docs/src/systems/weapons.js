import { COMBAT, FIGURE } from '../data/player.js';
import { approach, angleDiff } from './math.js';
import { getMap, canSee, isCover } from './world.js';
import { burst } from './particles.js';

// Nächster Gegner im Bild und in Reichweite, den keine Mauer verdeckt
export function findTarget(state) {
  const { player: p, camera, view, enemies } = state, map = getMap(state);
  let target = null, best = COMBAT.targetRange;
  for (const e of enemies) {
    if (Math.abs(e.x - p.x - camera.offsetX) > view.halfW) continue;
    if (Math.abs(e.y - p.y - camera.offsetY) > view.halfH) continue;
    const d = Math.hypot(e.x - p.x, e.y - p.y);
    if (d < best && canSee(map, p, e)) { best = d; target = e; }
  }
  return target;
}

// Zielt dorthin, wo der Gegner sein wird, wenn der Schuss ankommt.
function leadAngle(p, e) {
  let time = 0;
  for (let i = 0; i < 3; i++) {
    const d = Math.hypot(e.x + e.vx * time - p.x, e.y + e.vy * time - p.y);
    time = Math.max(0, d - COMBAT.muzzle) / COMBAT.bulletSpeed;
  }
  return Math.atan2(e.y + e.vy * time - p.y, e.x + e.vx * time - p.x);
}

// Feuert ohne Knopf auf den nächsten Gegner, unabhängig von der Flugrichtung.
export function updateWeapons(state, dt) {
  const p = state.player;
  const target = findTarget(state);
  const angle = target ? leadAngle(p, target) : p.angle;
  // Das sichtbare Bogen schwenkt weich, der Schuss selbst geht immer exakt aufs Ziel.
  p.gunAngle += angleDiff(angle, p.gunAngle) * (1 - approach(1, 0, COMBAT.gunResponse, dt));
  const side = Math.cos(p.gunAngle);
  if (Math.abs(side) > 0.2) p.facing = Math.sign(side);     // Spielraum gegen Zappeln
  p.flip = approach(p.flip, p.facing, FIGURE.flipResponse, dt);

  p.fireTimer = Math.max(0, p.fireTimer - dt);
  if (target && p.fireTimer === 0) {
    p.fireTimer = 1 / p.stats.fireRate;
    state.sounds.push('shoot');
    const cos = Math.cos(angle), sin = Math.sin(angle);
    const x = p.x + cos * COMBAT.muzzle, y = p.y + sin * COMBAT.muzzle;
    state.bullets.push({
      x, y, px: x, py: y, vx: cos * COMBAT.bulletSpeed, vy: sin * COMBAT.bulletSpeed,
      damage: p.stats.damage, life: COMBAT.bulletLife,
    });
  }
  const map = getMap(state);
  for (const b of state.bullets) {
    b.px = b.x; b.py = b.y;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.life -= dt;
    if (b.life > 0 && isCover(map, b.x, b.y)) {     // Pfeil trifft eine Mauer
      b.life = 0;
      burst(state, b.px, b.py, 2, 70);
      state.sounds.push('wall');
    }
  }
}
