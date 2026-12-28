export function burst(state, x, y, count, speed) {
  for (let i = 0; i < count; i++) {
    const angle = Math.random() * Math.PI * 2, v = speed * (0.3 + Math.random() * 0.7);
    state.puffs.push({
      x, y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v,
      age: 0, life: 0.25 + Math.random() * 0.35, size: 4 + Math.random() * 5, dark: true,
    });
  }
}

export function updateParticles(state, dt) {
  for (const puff of state.puffs) {
    puff.age += dt;
    puff.x += puff.vx * dt;
    puff.y += puff.vy * dt;
  }
  state.puffs = state.puffs.filter((puff) => puff.age < puff.life);
}

export function updateTrail(state, dt) {
  const p = state.player;
  const power = Math.abs(p.thrust);
  if (power < 0.15) return;
  state.puffTimer -= dt * power;
  if (state.puffTimer > 0) return;
  state.puffTimer = 0.035;
  const dir = Math.sign(p.thrust);
  const cos = Math.cos(p.angle) * dir, sin = Math.sin(p.angle) * dir;    // Spur entgegen der Schubrichtung
  const spread = (Math.random() - 0.5) * 10;
  state.puffs.push({
    x: p.x - cos * 24 - sin * spread, y: p.y - sin * 24 + cos * spread,
    vx: p.vx * 0.25 - cos * 50, vy: p.vy * 0.25 - sin * 50,
    age: 0, life: 0.5 + Math.random() * 0.3, size: 6, dark: false,
  });
}
