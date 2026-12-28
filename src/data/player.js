// Alle Werte fürs Fluggefühl. Einheiten: Welteinheiten, Sekunden, Radiant.
// "Response" = wie schnell sich ein Wert seinem Ziel nähert (höher = direkter).
export const PLAYER = {
  speed: 340,             // Höchsttempo
  reverseFactor: 0.6,     // rückwärts langsamer als vorwärts
  inputResponse: 26,      // glättet harte Eingaben
  thrustResponse: 5.5,    // Beschleunigen und Richtungswechsel
  coastResponse: 2.6,     // Ausgleiten ohne Eingabe
  aimSpeed: 11,           // höchste Drehgeschwindigkeit mit dem Stick
  aimGain: 12,            // wie stark die Nase zum Stick gezogen wird
  aimResponse: 48,        // 4 x aimGain = schnellstmöglich ohne Überschwingen
  turnSpeed: 3.9,         // Drehgeschwindigkeit mit Pfeiltasten
  turnResponse: 14,
};

export const CAMERA = {
  lookAhead: 0.26,        // Blick voraus in Flugrichtung, in Sekunden
  response: 2.6,
};

// Aufbau der Figur aus einzelnen Bildern (gezeichnet von tools/make_player.py).
// Angaben in Bildpixeln: center/shoulders liegen im Körperbild, die Drehpunkte im jeweiligen Bild.
export const FIGURE = {
  scale: 0.66,                                  // Welteinheiten pro Bildpixel
  body: { src: 'assets/player/body.png', center: [37, 45] },
  wing: { src: 'assets/player/wing.png', pivot: [56, 56], near: [30, 51], far: [45, 51] },
  bow: { src: 'assets/player/bow.png', pivot: [21, 34], chest: [2, 11], reach: [19, 13], string: [-14, 29], pull: 13 },
  arrow: { src: 'assets/player/arrow.png', pivot: [22, 6.5], tail: [5, 6.5] },
  flapSpeed: 7,
  lean: 0.16,                                   // Neigung in Flugrichtung, Radiant
  flipResponse: 20,                             // wie schnell sich die Figur umdreht
  pointer: 46,                                  // Abstand des Richtungspfeils
};

export const COMBAT = {
  maxHp: 100,
  radius: 14,
  hitPause: 0.7,          // Sekunden unverwundbar nach einem Treffer
  resumePause: 0.8,       // Schonzeit nach der Upgrade-Auswahl
  damage: 10,
  fireRate: 5,            // Schüsse pro Sekunde
  bulletSpeed: 640,
  bulletLife: 0.95,
  bulletRadius: 4,
  targetRange: 520,       // so weit entfernte Gegner werden beschossen
  muzzle: 18,             // Abstand der Mündung von der Schiffsmitte
  gunResponse: 28,        // wie schnell das Geschütz sichtbar schwenkt
};

// XP-Gem mit dem Logo des Nutzers (freigestellt von tools/make_gem.py)
export const GEM = {
  src: 'assets/gem/logo.png',
  sizes: [{ from: 1, size: 30 }, { from: 2, size: 35 }, { from: 6, size: 42 }, { from: 25, size: 56 }],  // Durchmesser je nach XP-Wert
  glow: 2.1,              // Durchmesser der Strahlen im Verhältnis zum Gem
  spin: 0.5,              // Drehung der Strahlen, Radiant pro Sekunde
  popTime: 0.55,          // so lange blitzt ein neuer Gem auf
  popGlow: 1.1,           // so viel größer sind die Strahlen beim Auftauchen
};

// Aufstieg beim Level-up: Schein und Aufleuchten der Figur. Zeiten in Sekunden seit dem Level-up.
export const ASCENT = {
  peak: 0.47,             // hellster Moment, passend zum Schlussakkord der Fanfare in data/sounds.js
  menu: 1.1,              // dann erscheint die Upgrade-Auswahl
  end: 1.9,               // Rest ist der Nachschein nach der Auswahl, so lang wie COMBAT.resumePause
  color: '255, 201, 64',  // Gold als Rot, Grün, Blau
  radius: 105,            // Größe des Scheins
  beam: { width: 74, height: 330 },
  lift: 16,               // so weit schwebt die Figur nach oben
  sparks: 18,
  dim: 0.45,              // Abdunkeln der Welt
  figure: 64,             // halbe Kantenlänge der Fläche, auf die die Figur passt
};

export const XP = {
  first: 5,               // XP für Level 2
  step: 3,                // jedes weitere Level kostet so viel XP mehr
  magnetRadius: 95,       // ab hier fliegen Gems zum Schiff
  pickupRadius: 20,
  maxGems: 80,            // darüber wächst der Wert des letzten Gems
};
