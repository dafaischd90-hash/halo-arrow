import { BOSSES, ATTACKS, SHOT, BOSS_RULES } from '../data/bosses.js';
import { ENEMIES } from '../data/enemies.js';
import { AREAS, MAX_ENEMIES } from '../data/areas.js';
import { COMBAT } from '../data/player.js';
import { createEnemy } from './spawner.js';
import { hurtPlayer } from './collision.js';
import { burst } from './particles.js';
import { getMap, canSee, isCover, isSolid, rayLength, nearestOpen, enterMap } from './world.js';

export const findBoss = (state) => state.enemies.find((e) => e.boss);

export function spawnBoss(state, x, y) {
  const { bossId } = AREAS[state.areaIndex];
  const type = BOSSES[bossId];
  state.enemies.push({
    ...createEnemy(state, bossId, x, y, type.hp, type.damage),
    // attack: { kind, phase: 'windup' | 'active', time, angle }
    boss: { attack: null, next: 0, pause: BOSS_RULES.firstPause },
  });
  state.bossActive = true;
  state.sounds.push('bossAppear');
  state.banner = { title: type.name, text: 'Levelboss', time: BOSS_RULES.bannerTime };
}

function shoot(state, e, angle) {
  state.shots.push({
    x: e.x, y: e.y, px: e.x, py: e.y, vx: Math.cos(angle) * SHOT.speed, vy: Math.sin(angle) * SHOT.speed,
    damage: e.damage * SHOT.damageFactor, life: SHOT.life,
  });
}

// Wirkung am Ende der Vorwarnung
const EFFECTS = {
  charge() {},
  spread(state, e, { angle }, { count }) {
    for (let i = 0; i < count; i++) shoot(state, e, angle + (i / (count - 1) - 0.5) * ATTACKS.spread.angle);
  },
  ring(state, e, { angle }, { count }) {
    for (let i = 0; i < count; i++) shoot(state, e, angle + (i + 0.5) / count * Math.PI * 2);
  },
  slam(state, e) {
    const p = state.player;
    burst(state, e.x, e.y, 30, 420);
    if (Math.hypot(p.x - e.x, p.y - e.y) < ATTACKS.slam.range + COMBAT.radius && canSee(getMap(state), e, p)) hurtPlayer(state, e.damage);
  },
  summon(state, e, { angle }, { type, count }) {
    const area = AREAS[state.areaIndex];
    for (let i = 0; i < count && state.enemies.length < MAX_ENEMIES; i++) {
      const a = angle + i / count * Math.PI * 2;
      const { x, y } = nearestOpen(state, e.x + Math.cos(a) * ATTACKS.summon.distance, e.y + Math.sin(a) * ATTACKS.summon.distance);
      burst(state, x, y, 6, 90);
      state.enemies.push(createEnemy(state, type, x, y, ENEMIES[type].hp * area.hpFactor, ENEMIES[type].damage * area.damageFactor));
    }
  },
};

export function updateBoss(state, dt) {
  const e = findBoss(state);
  if (!e) return;
  const p = state.player, { boss } = e, type = BOSSES[e.typeId];
  const toPlayer = Math.atan2(p.y - e.y, p.x - e.x);

  if (!boss.attack) {
    boss.pause -= dt;
    if (boss.pause > 0) return;
    // Rundschlag nur aus der Nähe, sonst erst weiter heranlaufen
    const { kind } = type.attacks[boss.next];
    if (kind === 'slam' && Math.hypot(p.x - e.x, p.y - e.y) > ATTACKS.slam.range * 1.3 && boss.pause > -4) return;
    // Hinter einer Mauer ist der Spieler vor allem außer den Helfern sicher: erst herankommen
    if (kind !== 'summon' && !canSee(getMap(state), e, p)) return;
    boss.attack = { kind, phase: 'windup', time: 0, angle: toPlayer, reach: 0 };
    state.sounds.push('warn');
    return;
  }
  const attack = boss.attack, rules = ATTACKS[attack.kind];
  attack.time += dt;
  if (attack.phase === 'windup') {
    if (attack.time < rules.windup * (rules.lockAt ?? 1)) attack.angle = toPlayer;
    if (attack.kind === 'charge') {           // der Ansturm endet an der nächsten Mauer
      attack.reach = rayLength(getMap(state), e.x, e.y, attack.angle, rules.speed * rules.active, isSolid);
    }
    if (attack.time < rules.windup) return;
    attack.phase = 'active';
    attack.time = 0;
    state.sounds.push(attack.kind);
    EFFECTS[attack.kind](state, e, attack, type.attacks[boss.next]);
  } else if (attack.time >= rules.active) {
    boss.attack = null;
    boss.pause = type.pause;
    boss.next = (boss.next + 1) % type.attacks.length;
  }
}

// Gewünschtes Tempo: beim Ansturm geradeaus, bei anderen Angriffen stehen, sonst zum Spieler
export function bossVelocity(e, angle) {
  const { attack } = e.boss;
  if (!attack) return { angle, speed: BOSSES[e.typeId].speed };
  const dashing = attack.kind === 'charge' && attack.phase === 'active';
  return { angle: attack.angle, speed: dashing ? ATTACKS.charge.speed : 0 };
}

export function stopCharge(e) {
  const { attack } = e.boss;
  if (attack?.kind === 'charge' && attack.phase === 'active') attack.time = ATTACKS.charge.active;
}

export function moveShots(state, dt) {
  const p = state.player, map = getMap(state);
  for (const s of state.shots) {
    s.px = s.x; s.py = s.y;
    s.x += s.vx * dt;
    s.y += s.vy * dt;
    s.life -= dt;
    if (isCover(map, s.x, s.y)) s.life = 0;       // Mauern sind Deckung
    if (s.life <= 0) continue;
    if (Math.hypot(s.x - p.x, s.y - p.y) < SHOT.radius + COMBAT.radius * 0.8) {
      hurtPlayer(state, s.damage);
      s.life = 0;
    }
  }
  state.shots = state.shots.filter((s) => s.life > 0);
}

// Boss besiegt: Feld räumen, Gems einsammeln, weiter ins nächste Gebiet oder Sieg
export function finishArea(state) {
  if (!state.bossActive || findBoss(state) || state.phase !== 'playing') return;
  const p = state.player;
  state.bossActive = false;
  for (const e of state.enemies) burst(state, e.x, e.y, 5, 140);
  state.enemies = [];
  state.shots = [];
  for (const g of state.gems) g.pull = Math.max(g.pull, 0.01);
  p.hp = Math.min(p.stats.maxHp, p.hp + p.stats.maxHp * BOSS_RULES.healOnWin);
  if (state.areaIndex === AREAS.length - 1) {
    state.phase = 'victory';
    state.sounds.push('victory');
    state.banner = null;
    return;
  }
  state.areaIndex++;
  state.sounds.push('area');
  state.areaTime = 0;
  enterMap(state);
  state.spawnTimer = BOSS_RULES.bannerTime;
  state.banner = { title: AREAS[state.areaIndex].name, text: `Gebiet ${state.areaIndex + 1} von ${AREAS.length}`, time: BOSS_RULES.bannerTime };
}
