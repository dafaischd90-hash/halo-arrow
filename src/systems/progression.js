import { XP, COMBAT } from '../data/player.js';
import { UPGRADES } from '../data/upgrades.js';

const CHOICES = 3;
const upgradeById = (id) => UPGRADES.find((u) => u.id === id);

export function addXp(p, value) {
  p.xp += value;
  while (p.xp >= p.xpToNext) {
    p.xp -= p.xpToNext;
    p.level++;
    p.openLevelUps++;                // mehrere auf einmal werden nacheinander gewählt
    p.xpToNext = XP.first + XP.step * (p.level - 1);
  }
}

// Pausiert das Spiel und zieht 3 verschiedene Upgrades, die noch nicht ausgereizt sind.
export function offerUpgrades(state) {
  const p = state.player;
  if (state.phase !== 'playing' || p.openLevelUps === 0) return;
  const pool = UPGRADES.filter((u) => (p.upgrades[u.id] ?? 0) < u.maxLevel).map((u) => u.id);
  if (pool.length === 0) { p.openLevelUps = 0; return; }
  state.upgradeChoices = [];
  while (state.upgradeChoices.length < CHOICES && pool.length > 0) {
    state.upgradeChoices.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  }
  state.phase = 'levelup';
  state.sounds.push('levelup');
}

// Daten für die Karten: Wert vorher und nachher
export function describeChoices(state) {
  const p = state.player;
  return state.upgradeChoices.map((id) => {
    const u = upgradeById(id), from = p.stats[u.stat];
    return { id, name: u.name, unit: u.unit, from, to: from + u.add, level: (p.upgrades[id] ?? 0) + 1, maxLevel: u.maxLevel };
  });
}

export function chooseUpgrade(state, id) {
  if (state.phase !== 'levelup' || !state.upgradeChoices.includes(id)) return;
  const p = state.player, u = upgradeById(id);
  p.stats[u.stat] += u.add;
  p.upgrades[id] = (p.upgrades[id] ?? 0) + 1;
  if (u.heal) p.hp = Math.min(p.stats.maxHp, p.hp + u.heal);
  p.safeTime = Math.max(p.safeTime, COMBAT.resumePause);
  p.openLevelUps--;
  state.sounds.push('upgrade');
  state.upgradeChoices = [];
  state.phase = 'playing';
  offerUpgrades(state);
}

export function updateGems(state, dt) {
  const p = state.player;
  for (const g of state.gems) {
    g.px = g.x; g.py = g.y;
    g.age += dt;
    const dx = p.x - g.x, dy = p.y - g.y, d = Math.hypot(dx, dy) || 1;
    if (g.pull === 0 && d > XP.magnetRadius) continue;
    g.pull += dt;                    // einmal angezogen, holt der Gem das Schiff immer ein
    const step = Math.min(d, (80 + 1100 * g.pull) * dt);
    g.x += dx / d * step;
    g.y += dy / d * step;
    if (d - step < XP.pickupRadius) {
      addXp(p, g.value);
      g.value = 0;
      state.sounds.push('gem');
    }
  }
  state.gems = state.gems.filter((g) => g.value > 0);
  offerUpgrades(state);
}
