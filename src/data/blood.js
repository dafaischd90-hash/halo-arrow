// Blut bei Treffern. drops: Spritzer, speed: Tempo, pool: Größe der Lache am Boden (0 = keine)
export const BLOOD = {
  colors: ['#8e1420', '#a81a24', '#6f0d18'],      // dunkler als das Warnrot der Bossangriffe
  hit: { drops: 3, speed: 130, pool: 0 },
  kill: { drops: 10, speed: 170, pool: 1.5 },     // pool hier mal Radius des Gegners
  boss: { drops: 60, speed: 330, pool: 1.8 },
  hurt: { drops: 7, speed: 140, pool: 0 },        // die Spielfigur wird getroffen
  fall: { drops: 26, speed: 200, pool: 34 },
  gravity: 620,
  life: 16,                // Sekunden, bis ein Fleck verschwunden ist
  fade: 5,                 // davon so lange beim Verblassen
  maxDrops: 220,
  maxStains: 220,          // die ältesten verschwinden zuerst
};
