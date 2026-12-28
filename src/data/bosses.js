// 10 Levelbosse, einer am Ende jedes Gebiets. Bilder: große Figuren in anderen Farben aus "Tiny Swords".
// attacks werden der Reihe nach wiederholt, pause = Sekunden zwischen zwei Angriffen.
const SHEETS = {
  pawn: { w: 102, h: 79, frames: 6, attackFrames: 6, x: 45, y: 40, top: 1 },
  archer: { w: 89, h: 92, frames: 4, attackFrames: 8, x: 43, y: 50, top: 1 },
  lancer: { w: 199, h: 151, frames: 6, attackFrames: 3, x: 51, y: 107, top: 66 },
  monk: { w: 123, h: 73, frames: 4, attackFrames: 11, x: 62, y: 36, top: -2 },
  warrior: { w: 122, h: 114, frames: 6, attackFrames: 4, x: 55, y: 55, top: 3 },
};
const image = (unit, color, scale) => ({
  ...SHEETS[unit], scale, fps: 8, crisp: true,
  src: `assets/bosses/${unit}-${color}-run.png`, attackSrc: `assets/bosses/${unit}-${color}-attack.png`,
});

export const BOSSES = {
  boss1: {
    name: 'Räuberhauptmann', hp: 1100, speed: 80, damage: 18, radius: 32, xp: 25, pause: 1.6,
    attacks: [{ kind: 'charge' }], image: image('pawn', 'yellow', 1.4),
  },
  boss2: {
    name: 'Blauer Meisterschütze', hp: 2000, speed: 75, damage: 18, radius: 34, xp: 30, pause: 1.4,
    attacks: [{ kind: 'spread', count: 5 }], image: image('archer', 'blue', 1.4),
  },
  boss3: {
    name: 'Sturmlanze', hp: 3000, speed: 95, damage: 20, radius: 32, xp: 35, pause: 1.5,
    attacks: [{ kind: 'charge' }, { kind: 'charge' }, { kind: 'spread', count: 5 }], image: image('lancer', 'purple', 1.4),
  },
  boss4: {
    name: 'Goldener Abt', hp: 4200, speed: 70, damage: 20, radius: 38, xp: 40, pause: 1.5,
    attacks: [{ kind: 'ring', count: 12 }, { kind: 'summon', type: 'pawn', count: 5 }], image: image('monk', 'yellow', 1.5),
  },
  boss5: {
    name: 'Eisenwächter', hp: 5600, speed: 85, damage: 24, radius: 46, xp: 50, pause: 1.3,
    attacks: [{ kind: 'slam' }, { kind: 'charge' }], image: image('warrior', 'blue', 1.6),
  },
  boss6: {
    name: 'Nachtschütze', hp: 6000, speed: 90, damage: 24, radius: 36, xp: 55, pause: 1.1,
    attacks: [{ kind: 'spread', count: 7 }, { kind: 'spread', count: 7 }, { kind: 'ring', count: 14 }],
    image: image('archer', 'purple', 1.5),
  },
  boss7: {
    name: 'Kriegstreiber', hp: 6600, speed: 95, damage: 26, radius: 36, xp: 60, pause: 1.1,
    attacks: [{ kind: 'summon', type: 'lancer', count: 5 }, { kind: 'charge' }, { kind: 'charge' }],
    image: image('pawn', 'black', 1.6),
  },
  boss8: {
    name: 'Schwarze Lanze', hp: 7200, speed: 105, damage: 28, radius: 36, xp: 70, pause: 1,
    attacks: [{ kind: 'charge' }, { kind: 'charge' }, { kind: 'charge' }, { kind: 'slam' }], image: image('lancer', 'black', 1.6),
  },
  boss9: {
    name: 'Seelenmönch', hp: 6000, speed: 75, damage: 26, radius: 42, xp: 80, pause: 1.3,
    attacks: [{ kind: 'ring', count: 14 }, { kind: 'spread', count: 5 }, { kind: 'summon', type: 'archer', count: 3 }],
    image: image('monk', 'purple', 1.7),
  },
  boss10: {
    name: 'Der Schwarze König', hp: 6800, speed: 90, damage: 26, radius: 54, xp: 100, pause: 1.3,
    attacks: [{ kind: 'charge' }, { kind: 'slam' }, { kind: 'spread', count: 7 }, { kind: 'summon', type: 'warrior', count: 2 },
      { kind: 'ring', count: 16 }],
    image: image('warrior', 'black', 1.9),
  },
};

// windup = sichtbare Vorwarnung, active = Dauer der Ausführung (Sekunden)
export const ATTACKS = {
  charge: { windup: 0.85, active: 0.6, speed: 620, lockAt: 0.6 },   // ab 60 % der Vorwarnung steht die Richtung fest
  spread: { windup: 0.7, active: 0.35, angle: 1.1 },                // Fächer in Richtung Spieler
  ring: { windup: 0.9, active: 0.35 },                              // Kugeln in alle Richtungen
  slam: { windup: 1.05, active: 0.3, range: 165 },                  // Rundschlag um den Boss
  summon: { windup: 0.8, active: 0.4, distance: 85 },               // ruft Helfer
};

export const SHOT = { speed: 215, radius: 8, life: 5, damageFactor: 0.6 };
export const BOSS_RULES = {
  firstPause: 1.6,          // Zeit nach dem Erscheinen bis zum ersten Angriff
  helperInterval: 2.6,      // so viel seltener erscheinen normale Gegner im Bosskampf
  healOnWin: 0.7,           // Anteil der maximalen Leben, den ein Sieg zurückgibt
  bannerTime: 2.6,
};
