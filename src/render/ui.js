import { BOSSES } from '../data/bosses.js';
import { thrustButtons } from '../data/controls.js';
import { safe } from '../systems/safearea.js';
import { COLORS } from './sprites.js';

const BASE = 66;         // Radius des Joystick-Sockels
const KNOB = 30;         // Radius des Knüppels
const MARGIN = 22;       // Abstand der Ruheposition vom Bildschirmrand

function disc(ctx, x, y, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
}

// Pixelpfeil am Sockelrand, zeigt in Richtung angle nach außen
function arrow(ctx, angle) {
  ctx.save();
  ctx.rotate(angle);
  ctx.translate(BASE - 14, 0);
  for (let i = 0; i < 3; i++) ctx.fillRect(3 - i * 4, -2 - i * 4, 4, 4 + i * 8);
  ctx.restore();
}

function drawStick(ctx, stick, restX, restY, drawMarks) {
  const active = stick.pointerId !== null;
  ctx.save();
  ctx.translate(active ? stick.x : restX, active ? stick.y : restY);

  // Sockel: dunkler Ring, durchscheinende Fläche
  ctx.globalAlpha = active ? 0.75 : 0.6;
  disc(ctx, 0, 0, BASE, COLORS.mid);
  ctx.globalAlpha = 1;
  ctx.strokeStyle = COLORS.ink;
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(0, 0, BASE - 2, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = COLORS.ink;
  drawMarks();

  const x = stick.dx, y = stick.dy;
  disc(ctx, x, y + 4, KNOB, COLORS.dust);
  disc(ctx, x, y, KNOB, COLORS.ink);
  disc(ctx, x, y, KNOB - 4, COLORS.light);
  disc(ctx, x, y, KNOB - 13, COLORS.far);
  ctx.restore();
}

function drawButton(ctx, { dir, label, x, y, w, h }, pressed) {
  ctx.save();
  ctx.translate(x, y);
  if (!pressed) {                       // Unterkante: die Taste steht hoch, gedrückt sinkt sie ein
    ctx.fillStyle = COLORS.ink;
    ctx.fillRect(0, 6, w, h - 6);
  } else ctx.translate(0, 6);
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(0, 0, w, h - 6);
  ctx.fillStyle = pressed ? COLORS.mid : COLORS.light;
  ctx.fillRect(4, 4, w - 8, h - 14);

  ctx.fillStyle = COLORS.ink;
  ctx.translate(w / 2, 26);
  for (let i = 0; i < 4; i++) ctx.fillRect(-2.5 - i * 5, dir * (i * 5 - 7.5) - 2.5, 5 + i * 10, 5);
  ctx.font = '400 24px "VT323", ui-monospace, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, 0, 29);
  ctx.restore();
}

// Links: Schubtasten. Rechts: 360-Grad-Stick mit Gradskala und einem Pfeil für die Schiffsnase.
export function drawControls(ctx, input, thrust, shipAngle, { width, height }) {
  for (const button of thrustButtons(height, safe)) drawButton(ctx, button, thrust === button.dir);
  const right = BASE + Math.max(MARGIN, safe.right + 8), bottom = BASE + Math.max(MARGIN, safe.bottom + 8);
  drawStick(ctx, input.aim, width - right, height - bottom, () => {
    for (let i = 0; i < 24; i++) {
      ctx.save();
      ctx.rotate(i * Math.PI / 12);
      ctx.fillRect(BASE - 10, -1, 6, 2);
      ctx.restore();
    }
    arrow(ctx, shipAngle);
  });
}

const HEART = ['.#.#.', '#####', '#####', '.###.', '..#..'];

const SKULL = ['.#####.', '#######', '#..#..#', '#..#..#', '###.###', '.#####.', '.#.#.#.'];
const POP = 180;         // ms, so lange hüpft der Zähler nach einem besiegten Gegner
const calm = matchMedia('(prefers-reduced-motion: reduce)');
let shownKills = 0, poppedAt = -POP;

function pixels(ctx, rows, x, y, size) {
  rows.forEach((row, j) => [...row].forEach((ch, i) => {
    if (ch === '#') ctx.fillRect(x + i * size, y + j * size, size, size);
  }));
}

// Besiegte Gegner im ganzen Lauf: Totenkopf und Zahl
function drawKills(ctx, kills, x, y) {
  const now = performance.now();
  if (kills > shownKills) poppedAt = now;
  shownKills = kills;
  const pop = calm.matches ? 0 : Math.max(0, 1 - (now - poppedAt) / POP);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1 + pop * 0.2, 1 + pop * 0.2);
  ctx.fillStyle = COLORS.light;
  ctx.fillRect(-1, -9, 18, 18);           // heller Grund, wie der Rand der Schrift
  ctx.fillStyle = COLORS.ink;
  pixels(ctx, SKULL, 1, -7, 2);
  ctx.font = '400 25px "VT323", ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  label(ctx, String(kills), 22, 1);
  ctx.restore();
}

function bar(ctx, x, y, w, h, share, color = COLORS.light) {
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = COLORS.mid;
  ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
  ctx.fillStyle = color;
  ctx.fillRect(x + 2, y + 2, (w - 4) * Math.max(0, Math.min(1, share)), h - 4);
}

// Text mit hellem Rand, lesbar über Sand, Häusern und Meer
function label(ctx, text, x, y) {
  ctx.lineJoin = 'round';
  ctx.lineWidth = 5;
  ctx.strokeStyle = COLORS.light;
  ctx.strokeText(text, x, y);
  ctx.fillStyle = COLORS.ink;
  ctx.fillText(text, x, y);
}

export const formatTime = (seconds) =>
  `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

// Oben: XP über die ganze Breite, darunter Leben, Zeit, Level, besiegte Gegner; im Bosskampf dazu die große Bossleiste
export function drawHud(ctx, state, size) {
  ctx.save();
  ctx.translate(safe.left, safe.top);
  drawValues(ctx, state, size.width - safe.left - safe.right);
  ctx.restore();
}
function drawValues(ctx, state, width) {
  const p = state.player;
  bar(ctx, 12, 10, width - 24, 12, p.xp / p.xpToNext);

  ctx.fillStyle = COLORS.ink;
  pixels(ctx, HEART, 12, 32, 3);
  bar(ctx, 33, 31, Math.min(130, width * 0.3), 16, p.hp / p.stats.maxHp);

  drawKills(ctx, state.kills, 12, 64);

  ctx.font = '400 25px "VT323", ui-monospace, monospace';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  label(ctx, formatTime(state.runTime), width / 2 + 10, 40);
  ctx.textAlign = 'right';
  label(ctx, `Level ${p.level}`, width - 13, 40);
  if (state.phase === 'ready') return;

  ctx.font = '400 20px "VT323", ui-monospace, monospace';
  label(ctx, `Gebiet ${state.areaIndex + 1}`, width - 13, 61);
  const boss = state.enemies.find((e) => e.boss);
  if (boss) {
    const w = Math.min(420, width - 190), x = (width - w) / 2;
    ctx.textAlign = 'center';
    label(ctx, BOSSES[boss.typeId].name, width / 2, 62);
    bar(ctx, x, 73, w, 14, boss.hp / boss.maxHp, COLORS.health);
  }
}

// Einblendung für neues Gebiet und Levelboss
export function drawBanner(ctx, { banner }, { width, height }) {
  if (!banner) return;
  const flat = height < 420;              // Querformat: eine schmale Zeile, damit die Figur frei bleibt
  const y = safe.top + (flat ? 92 : height * 0.2), h = flat ? 36 : 74;
  ctx.globalAlpha = Math.min(1, banner.time * 3);
  ctx.fillStyle = COLORS.ink;
  ctx.fillRect(0, y, width, h);
  ctx.fillStyle = COLORS.light;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const font = (size) => { ctx.font = `400 ${size}px "VT323", ui-monospace, monospace`; };
  if (flat) {
    font(28);
    ctx.fillText(`${banner.text}: ${banner.title}`, width / 2, y + h / 2);
  } else {
    font(22);
    ctx.fillText(banner.text, width / 2, y + 18);
    font(38);
    ctx.fillText(banner.title, width / 2, y + 48);
  }
  ctx.globalAlpha = 1;
}
