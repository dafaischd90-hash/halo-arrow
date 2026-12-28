// Geräusche aus einzelnen Tönen. wave: Wellenform oder 'noise', from/to: Tonhöhe in Hertz (bei noise der Filter),
// at: Beginn, time: Dauer in Sekunden, gain: Lautstärke. gap: Mindestabstand bis zum nächsten gleichen Geräusch.
// vary: zufällige Verstimmung, damit häufige Geräusche nicht eintönig werden.
const run = (notes, step, time, gain, wave = 'triangle') =>
  notes.map((from, i) => ({ wave, from, at: i * step, time, gain }));

export const SOUNDS = {
  tap: { gap: 0.03, layers: [{ wave: 'triangle', from: 620, to: 880, time: 0.06, gain: 0.3 }] },
  logo: { gap: 1, layers: [...run([294, 440, 587, 880], 0.09, 0.9, 0.2), { wave: 'noise', from: 6000, to: 9000, at: 0.27, time: 0.7, gain: 0.05 }] },

  shoot: { gap: 0.07, vary: 0.08, layers: [
    { wave: 'triangle', from: 480, to: 170, time: 0.07, gain: 0.13 }, { wave: 'noise', from: 3200, to: 1200, time: 0.06, gain: 0.09 }] },
  wall: { gap: 0.12, vary: 0.2, layers: [{ wave: 'noise', from: 900, to: 400, time: 0.05, gain: 0.2 }] },
  hit: { gap: 0.06, vary: 0.12, layers: [{ wave: 'square', from: 240, to: 130, time: 0.045, gain: 0.07 }] },
  kill: { gap: 0.05, vary: 0.15, layers: [
    { wave: 'square', from: 420, to: 80, time: 0.16, gain: 0.1 }, { wave: 'noise', from: 1800, to: 300, time: 0.14, gain: 0.14 }] },
  gem: { gap: 0.045, layers: [
    { wave: 'triangle', from: 784, time: 0.07, gain: 0.17 }, { wave: 'triangle', from: 1175, at: 0.05, time: 0.13, gain: 0.17 }] },
  hurt: { gap: 0.2, layers: [
    { wave: 'sawtooth', from: 260, to: 65, time: 0.28, gain: 0.24 }, { wave: 'noise', from: 1400, to: 200, time: 0.2, gain: 0.26 }] },

  // Aufstieg: Töne klettern zwei Oktaven hoch, dazu ein Rauschen nach oben, am Ende ein strahlender Akkord
  levelup: { gap: 0.3, layers: [
    ...run([294, 370, 440, 587, 740, 880, 1175], 0.065, 0.2, 0.26),
    ...run([294, 370, 440, 587, 740, 880, 1175], 0.065, 0.1, 0.06, 'square'),
    { wave: 'noise', from: 500, to: 7000, time: 0.5, gain: 0.12 },
    ...[587, 740, 880, 1175].map((from) => ({ wave: 'triangle', from, at: 0.47, time: 0.95, gain: 0.17 })),
    { wave: 'sine', from: 147, at: 0.47, time: 0.6, gain: 0.25 },
    ...[2349, 2960, 3520].map((from, i) => ({ wave: 'sine', from, at: 0.55 + i * 0.09, time: 0.4, gain: 0.07 }))] },
  upgrade: { gap: 0.1, layers: run([880, 1175, 1480], 0.05, 0.16, 0.17) },
  area: { gap: 1, layers: run([587, 622, 740, 880, 1175], 0.1, 0.35, 0.18) },
  victory: { gap: 1, layers: [...run([587, 587, 587, 880, 784, 880, 1175], 0.15, 0.4, 0.2), ...run([147, 196, 220, 294], 0.28, 0.6, 0.16, 'square')] },
  fall: { gap: 1, layers: run([440, 392, 370, 311, 294, 147], 0.16, 0.42, 0.2) },

  bossAppear: { gap: 1, layers: [
    { wave: 'sawtooth', from: 73, to: 69, time: 1.1, gain: 0.28 }, { wave: 'sawtooth', from: 110, to: 104, at: 0.05, time: 1, gain: 0.18 },
    { wave: 'noise', from: 300, to: 90, time: 0.8, gain: 0.35 }] },
  bossDown: { gap: 1, layers: [
    { wave: 'noise', from: 2200, to: 70, time: 1.1, gain: 0.45 }, { wave: 'square', from: 300, to: 35, time: 0.9, gain: 0.18 }] },
  warn: { gap: 0.2, layers: [
    { wave: 'square', from: 494, time: 0.07, gain: 0.1 }, { wave: 'square', from: 494, at: 0.13, time: 0.07, gain: 0.1 }] },
  charge: { gap: 0.2, layers: [{ wave: 'noise', from: 400, to: 2600, time: 0.4, gain: 0.3 }, { wave: 'sawtooth', from: 90, to: 200, time: 0.35, gain: 0.15 }] },
  spread: { gap: 0.2, layers: [{ wave: 'square', from: 700, to: 220, time: 0.16, gain: 0.12 }, { wave: 'noise', from: 2600, to: 700, time: 0.14, gain: 0.16 }] },
  ring: { gap: 0.2, layers: [{ wave: 'triangle', from: 330, to: 990, time: 0.3, gain: 0.2 }, { wave: 'square', from: 220, to: 660, time: 0.26, gain: 0.06 }] },
  slam: { gap: 0.2, layers: [{ wave: 'sine', from: 140, to: 38, time: 0.45, gain: 0.4 }, { wave: 'noise', from: 900, to: 90, time: 0.4, gain: 0.4 }] },
  summon: { gap: 0.2, layers: run([311, 294, 370, 440], 0.07, 0.2, 0.12, 'square') },
};

// Mehrere Gems kurz nacheinander klettern die Tonleiter hinauf
export const GEM_COMBO = { window: 0.7, steps: [1, 1.122, 1.26, 1.335, 1.498, 1.682, 1.888, 2] };
