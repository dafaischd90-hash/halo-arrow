import { BOSSES } from './bosses.js';

// Gebiet 1 führt die Gegner nacheinander ein, danach verschiebt sich die Mischung zu den starken.
const FIRST = [
  { id: 'pawn', from: 0, weight: 10 },
  { id: 'lancer', from: 20, weight: 5 },
  { id: 'archer', from: 40, weight: 4 },
  { id: 'monk', from: 55, weight: 2 },
  { id: 'warrior', from: 70, weight: 2 },
];
const mix = (pawn, lancer, archer, monk, warrior) =>
  Object.entries({ pawn, lancer, archer, monk, warrior }).map(([id, weight]) => ({ id, weight, from: 0 }));

// duration = Sekunden bis zum Levelboss. spawnInterval = Sekunden zwischen zwei Gegnern.
// hpFactor und damageFactor gelten für die normalen Gegner, hpGrowth kommt über die Dauer dazu.
const area = (name, start, end, hpFactor, damageFactor, enemies) =>
  ({ name, duration: 90, spawnInterval: { start, end }, hpFactor, damageFactor, hpGrowth: 0.4, enemies });

export const AREAS = [
  area('Sandbucht', 0.9, 0.42, 1, 1, FIRST),
  area('Küstenstraße', 0.72, 0.42, 1.3, 1.05, mix(10, 4, 6, 2, 1)),
  area('Alter Hafen', 0.68, 0.4, 1.6, 1.1, mix(8, 9, 4, 2, 2)),
  area('Kapellenhügel', 0.66, 0.4, 1.9, 1.15, mix(8, 4, 4, 6, 2)),
  area('Weißes Dorf', 0.64, 0.4, 2.2, 1.2, mix(7, 5, 5, 3, 4)),
  area('Olivenhain', 0.62, 0.38, 2.5, 1.25, mix(6, 5, 8, 4, 3)),
  area('Steinbruch', 0.6, 0.37, 2.7, 1.3, mix(8, 7, 5, 3, 5)),
  area('Windmühlen', 0.58, 0.37, 2.9, 1.35, mix(5, 9, 5, 4, 5)),
  area('Abendklippen', 0.56, 0.39, 2.9, 1.35, mix(5, 5, 6, 7, 5)),
  area('Königsstadt', 0.54, 0.4, 3, 1.35, mix(5, 6, 6, 5, 7)),
].map((entry, i) => ({ ...entry, bossId: Object.keys(BOSSES)[i] }));

export const MAX_ENEMIES = 90;
