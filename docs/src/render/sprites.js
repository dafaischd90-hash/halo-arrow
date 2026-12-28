import { TYPES } from '../data/types.js';
import { FIGURE, GEM } from '../data/player.js';

export const COLORS = {
  mid: '#8fb6bf', far: '#e6dcc0', dust: '#0c1a27', ink: '#14283a', light: '#fbf5e3', health: '#d8443c', string: '#fff6da', skin: '#f4cba2',
};
const PALETTE = { '#': COLORS.ink, o: COLORS.light, m: COLORS.mid };

const ICON_ROWS = {
  damage: ['....#....', '....#....', '.#.###.#.', '..#ooo#..', '###ooo###', '..#ooo#..', '.#.###.#.', '....#....', '....#....'],
  fireRate: ['.........', '##..##...', '.##..##..', '..##..##.', '...##..##', '..##..##.', '.##..##..', '##..##...', '.........'],
  speed: ['#######..', '#ooooo##.', '.#######.', '.#oooo##.', '..######.', '..#ooo##.', '...#####.', '....#oo#.', '.....###.'],
  maxHp: ['.........', '.##...##.', '#oo#.#oo#', '#ooo#ooo#', '#ooooooo#', '.#ooooo#.', '..#ooo#..', '...#o#...', '....#....'],
};

export const createIcon = (id) => bake(ICON_ROWS[id], 8).canvas;

function bake(rows, scale) {
  const canvas = document.createElement('canvas');
  canvas.width = (rows[0].length + 2) * scale;    // Rand, damit Kanten beim Drehen weich bleiben
  canvas.height = (rows.length + 2) * scale;
  const ctx = canvas.getContext('2d');
  rows.forEach((row, y) => [...row].forEach((ch, x) => {
    if (!PALETTE[ch]) return;
    ctx.fillStyle = PALETTE[ch];
    ctx.fillRect((x + 1) * scale, (y + 1) * scale, scale, scale);
  }));
  return { canvas, cols: rows[0].length + 2, rows: rows.length + 2 };
}

// Strahlenkranz hinter den XP-Gems, in RAY_FRAMES Drehstellungen vorgezeichnet: viel schneller als
// jedes Bild zu drehen. Nach 60 Grad sieht der Kranz wieder gleich aus.
export const RAY_TURN = Math.PI / 3;
const RAY_FRAMES = 40;
function bakeRays(size, turn) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d'), r = size / 2;
  ctx.translate(r, r);
  ctx.rotate(turn);
  const fade = (alpha) => {
    const g = ctx.createRadialGradient(0, 0, r * 0.35, 0, 0, r);
    g.addColorStop(0, `rgba(255, 246, 200, ${alpha})`);
    g.addColorStop(1, 'rgba(255, 246, 200, 0)');
    return g;
  };
  ctx.fillStyle = fade(0.75);
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = fade(1);
  for (let i = 0; i < 12; i++) {           // abwechselnd lange und kurze Strahlen
    const a = i / 12 * Math.PI * 2, length = i % 2 ? r * 0.8 : r;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a - 0.13) * r * 0.4, Math.sin(a - 0.13) * r * 0.4);
    ctx.lineTo(Math.cos(a) * length, Math.sin(a) * length);
    ctx.lineTo(Math.cos(a + 0.13) * r * 0.4, Math.sin(a + 0.13) * r * 0.4);
    ctx.fill();
  }
  return canvas;
}

function loadImage(src) {
  const image = new Image();
  image.src = src;
  return image;
}

// Bildstreifen laden; dazu eine helle Fassung, die bei Treffern kurz aufblitzt.
function loadSheet(src) {
  const sheet = { normal: null, flash: null };      // null, solange das Bild noch lädt
  const image = new Image();
  image.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = image.width; canvas.height = image.height;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(image, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.fillStyle = COLORS.light;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    sheet.normal = image;
    sheet.flash = canvas;
  };
  image.src = src;
  return sheet;
}

export function createSprites() {
  const enemies = {};
  for (const [id, { image }] of Object.entries(TYPES)) {
    enemies[id] = { run: loadSheet(image.src), attack: image.attackSrc ? loadSheet(image.attackSrc) : null };
  }
  return {
    enemies,
    gem: loadImage(GEM.src),
    rays: Array.from({ length: RAY_FRAMES }, (_, i) => bakeRays(128, i / RAY_FRAMES * RAY_TURN)),
    player: { body: loadImage(FIGURE.body.src), wing: loadImage(FIGURE.wing.src), bow: loadImage(FIGURE.bow.src), arrow: loadImage(FIGURE.arrow.src) },
  };
}
