import { PLAYER, COMBAT, XP } from './data/player.js';
import { startPoint } from './systems/world.js';

export const STATE_VERSION = 11;      // erhöhen, wenn sich der Aufbau ändert

// Alles hier ist reines JSON. Bewegte Objekte merken sich mit px/py den vorigen Schritt,
// damit der Renderer dazwischen interpolieren kann.
export function createState() {
  const { x, y } = startPoint(0);
  return {
    version: STATE_VERSION,
    phase: 'menu',                  // 'menu' | 'ready' | 'paused' | 'playing' | 'levelup' | 'gameover' | 'victory'
    areaIndex: 0,
    areaTime: 0,                    // Sekunden im Gebiet, steht im Bosskampf still
    runTime: 0,                     // Sekunden im ganzen Lauf
    bossActive: false,
    banner: null,                   // Einblendung { title, text, time }
    kills: 0,
    time: 0,                        // steht in Pausen still, auch für Animationen
    upgradeChoices: [],             // 3 Upgrade-IDs beim Level-up
    player: {
      x, y, angle: -Math.PI / 2,
      vx: 0, vy: 0, spin: 0,        // Tempo und Drehgeschwindigkeit
      thrust: 0,                    // geglätteter Schub, -1 bis 1
      turn: 0,                      // geglättete Tastendrehung
      aim: null,                    // Zielwinkel des rechten Sticks
      gunAngle: 0,                  // Bogen, zeigt auf den nächsten Gegner
      facing: 1, flip: 1,           // Blick nach rechts (1) oder links (-1), flip ist der weiche Übergang
      hp: COMBAT.maxHp, safeTime: 0, fireTimer: 0,
      level: 1, xp: 0, xpToNext: XP.first,
      openLevelUps: 0,              // noch nicht gewählte Upgrades
      upgrades: {},                 // Upgrade-ID -> Stufe
      stats: {
        maxHp: COMBAT.maxHp, damage: COMBAT.damage, fireRate: COMBAT.fireRate, speed: PLAYER.speed,
      },
    },
    camera: { offsetX: 0, offsetY: 0 },   // relativ zum Schiff
    view: { halfW: 450, halfH: 215 },     // sichtbarer Ausschnitt in Welteinheiten
    spawnTimer: 0.4,
    enemies: [],                          // { typeId, x, y, px, py, vx, vy, hp, maxHp, damage, facing, flash, phase, look, sees, boss? }
    bullets: [],                          // { x, y, px, py, vx, vy, damage, life }
    shots: [],                            // gegnerische Kugeln { x, y, px, py, vx, vy, damage, life }
    gems: [],                             // { x, y, px, py, value, pull, age }
    puffs: [],                            // Partikel { x, y, vx, vy, age, life, size, dark }
    puffTimer: 0,
    drops: [],                            // fliegende Blutspritzer { x, y, z, vx, vy, vz, size, color }
    stains: [],                           // Blutflecken am Boden { x, y, size, look, age }
    sounds: [],                           // Namen aus data/sounds.js, main.js spielt und leert sie je Bild
  };
}
