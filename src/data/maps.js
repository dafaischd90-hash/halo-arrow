// Inselkarten im Stil einer griechischen Bucht: eine je Gebiet. Aus diesen Werten baut systems/world.js die Karte,
// bei gleichem seed immer dieselbe.
export const TILE = 48;              // Welteinheiten je Feld
export const MAP = { w: 64, h: 46, coast: 4 };     // Größe in Feldern, coast = Mindestbreite des Meeres am Rand

// solid = nicht begehbar, cover = hält auch Pfeile und Kugeln auf
export const TILES = {
  ground: { id: 0 }, path: { id: 1 }, road: { id: 2 }, sand: { id: 3 },
  water: { id: 4, solid: true }, prop: { id: 5, solid: true },
  wall: { id: 6, solid: true, cover: true }, house: { id: 7, solid: true, cover: true },
};

// bays: [Mitte x, Mitte y, Radius x, Radius y] als Anteil der Karte. walls = Anteil der Wegränder mit Mauer,
// props = Dichte von Büschen, Felsen und Bäumen, loops = Anteil zusätzlicher Verbindungswege,
// light = Tageslicht über der Karte: vom Mittag bis in die Nacht
const base = {
  bays: [], houses: 8, churches: 0, mills: 0, walls: 0.4, wallStyle: 'stone', props: 0.12, trees: 0.2,
  pathRadius: 1.3, loops: 0.6, road: false, boats: 4, light: null,
};
const map = (seed, values) => ({ ...base, seed, ...values });

export const MAPS = [
  map(11, { bays: [[0.12, 0.35, 0.3, 0.32]], houses: 7, walls: 0.3 }),
  map(23, { bays: [[0.5, 0.02, 0.36, 0.24]], houses: 9, walls: 0.4, road: true }),
  map(37, { bays: [[0.95, 0.5, 0.26, 0.3]], houses: 13, walls: 0.4, wallStyle: 'white', boats: 9, ferry: true }),
  map(41, { bays: [[0.1, 0.95, 0.3, 0.3]], houses: 7, churches: 3, walls: 0.55, light: '#fff1d6' }),
  map(59, { houses: 26, churches: 1, walls: 0.6, wallStyle: 'white', props: 0.05, light: '#ffecca' }),
  map(61, { bays: [[0.9, 0.05, 0.24, 0.3]], houses: 4, walls: 0.4, props: 0.3, trees: 0.7, light: '#ffe2b4' }),
  map(73, { bays: [[0.5, 0.98, 0.3, 0.24]], houses: 6, walls: 0.55, props: 0.26, trees: 0, road: true, light: '#ffdcb4' }),
  map(83, { bays: [[0.08, 0.1, 0.24, 0.3]], houses: 7, mills: 6, walls: 0.45, light: '#ffcfb0' }),
  map(97, { bays: [[0.95, 0.9, 0.34, 0.36], [0.05, 0.1, 0.24, 0.26]], houses: 9, churches: 2, walls: 0.55, light: '#e0b6c6' }),
  map(101, { houses: 18, churches: 2, mills: 2, walls: 0.75, wallStyle: 'white', props: 0.08, light: '#a2addc' }),
];

// Pfadsuche und Bewegung an Wänden
export const WALK = {
  maxRadius: 20,          // breitere Figuren gelten an Wänden als so breit, damit sie durch jeden Weg passen
  lookInterval: 0.15,     // so oft prüft ein Gegner, ob er den Spieler direkt sieht (Sekunden)
  bodyWidth: 14,          // halbe Breite, die für den direkten Weg frei sein muss
};

// Ausschnitte in assets/world/props.png, aus "Tiny Swords": [x, y, Breite, Höhe]
export const PROPS_IMAGE = 'assets/world/props.png';
export const PROPS = {
  bush1: [0, 0, 67, 46],
  bush2: [69, 0, 46, 34],
  bush3: [117, 0, 78, 59],
  bush4: [197, 0, 46, 42],
  rock1: [245, 0, 32, 26],
  rock2: [279, 0, 50, 36],
  rock3: [331, 0, 39, 29],
  rock4: [372, 0, 59, 42],
  sea1: [433, 0, 29, 23],
  sea2: [464, 0, 50, 33],
  sea3: [516, 0, 36, 25],
  sea4: [554, 0, 51, 38],
  tree1: [607, 0, 90, 146],
  tree2: [699, 0, 80, 122],
};
