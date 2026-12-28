import { TYPES } from '../data/types.js';
import { WALK } from '../data/maps.js';
import { bossVelocity, stopCharge } from './bosses.js';
import { getMap, canWalk, pathAngle, keepOutOfWalls } from './world.js';
import { approach } from './math.js';

const TURN_MARGIN = 12;    // verhindert Zappeln, wenn der Spieler genau darüber oder darunter ist

export function moveEnemies(state, dt) {
  const { player: p, enemies } = state, map = getMap(state);
  for (const e of enemies) {
    const type = TYPES[e.typeId];
    e.px = e.x; e.py = e.y;
    e.flash = Math.max(0, e.flash - dt);
    e.phase += dt * 3.2;
    if (Math.abs(p.x - e.x) > TURN_MARGIN) e.facing = Math.sign(p.x - e.x);    // Blick zum Spieler
    e.look -= dt;
    if (e.look <= 0) {
      e.look += WALK.lookInterval;
      e.sees = canWalk(map, e, p, WALK.bodyWidth);
    }
    // Freie Bahn: geradewegs hin. Sonst den Wegen um Mauern und Häuser folgen.
    let angle = e.sees ? Math.atan2(p.y - e.y, p.x - e.x) : pathAngle(map, e, p);
    if (e.sees && type.behavior === 'weave') angle += Math.sin(e.phase) * 1.1;
    let { speed } = type, response = 4;
    if (e.boss) { ({ angle, speed } = bossVelocity(e, angle)); response = 9; }
    // Rückstöße klingen über dieselbe Glättung weich ab
    e.vx = approach(e.vx, Math.cos(angle) * speed, response, dt);
    e.vy = approach(e.vy, Math.sin(angle) * speed, response, dt);
    e.x += e.vx * dt;
    e.y += e.vy * dt;
  }

  // Gegner schieben sich sanft auseinander, statt sich zu stapeln
  for (let i = 0; i < enemies.length; i++) {
    const a = enemies[i], ra = TYPES[a.typeId].radius;
    for (let j = i + 1; j < enemies.length; j++) {
      const b = enemies[j];
      const dx = b.x - a.x, dy = b.y - a.y, min = ra + TYPES[b.typeId].radius;
      const d2 = dx * dx + dy * dy;
      if (d2 >= min * min || d2 === 0) continue;
      const d = Math.sqrt(d2), push = (min - d) * 4 * dt / d;
      if (!a.boss) { a.x -= dx * push; a.y -= dy * push; }     // ein Boss lässt sich nicht wegschieben
      if (!b.boss) { b.x += dx * push; b.y += dy * push; }
    }
  }
  for (const e of enemies) {
    const hit = keepOutOfWalls(map, e, Math.min(WALK.maxRadius, TYPES[e.typeId].radius));
    if (hit && e.boss) stopCharge(e);
  }
}
