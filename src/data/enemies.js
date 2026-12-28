// speed in Welteinheiten pro Sekunde, radius für Treffer.
// behavior: 'chase' = direkt auf den Spieler zu, 'weave' = in Schlangenlinien
// image: Laufanimation aus "Tiny Swords". w/h = Größe eines Bildes im Streifen,
//   x/y = Körpermitte und top = Oberkante des Kopfes darin (Pixel), scale = Welteinheiten pro Pixel
export const ENEMIES = {
  pawn: {
    hp: 20, speed: 105, damage: 10, radius: 14, xp: 1, behavior: 'chase',
    image: { src: 'assets/enemies/pawn.png', w: 79, h: 79, frames: 6, fps: 10, x: 34, y: 40, top: 1, scale: 0.6 },
  },
  lancer: {
    hp: 10, speed: 215, damage: 8, radius: 13, xp: 1, behavior: 'chase',
    image: { src: 'assets/enemies/lancer.png', w: 74, h: 151, frames: 6, fps: 15, x: 51, y: 107, top: 66, scale: 0.6 },
  },
  archer: {
    hp: 40, speed: 120, damage: 12, radius: 15, xp: 2, behavior: 'weave',
    image: { src: 'assets/enemies/archer.png', w: 75, h: 92, frames: 4, fps: 9, x: 39, y: 50, top: 1, scale: 0.62 },
  },
  monk: {
    hp: 70, speed: 85, damage: 14, radius: 17, xp: 3, behavior: 'weave',
    image: { src: 'assets/enemies/monk.png', w: 85, h: 73, frames: 4, fps: 8, x: 42, y: 36, top: -2, scale: 0.68 },
  },
  warrior: {
    hp: 130, speed: 64, damage: 22, radius: 24, xp: 6, behavior: 'chase',
    image: { src: 'assets/enemies/warrior.png', w: 95, h: 93, frames: 6, fps: 8, x: 45, y: 53, top: 1, scale: 0.85 },
  },
};
