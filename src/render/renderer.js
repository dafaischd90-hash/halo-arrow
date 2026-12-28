import { TYPES } from '../data/types.js';
import { ATTACKS, SHOT } from '../data/bosses.js';
import { ASCENT, FIGURE, GEM } from '../data/player.js';
import { createAscentView, ascentLevels } from './ascent.js';
import { createBloodView } from './blood.js';
import { createWorldView } from './world.js';
import { getMap } from '../systems/world.js';
import { COLORS, createSprites, RAY_TURN } from './sprites.js';

const VIEW = 430;        // so viele Welteinheiten zeigt die kurze Bildschirmseite
const CULL = 170;        // so weit ragen Figuren höchstens über ihre Mitte hinaus
const lerp = (a, b, t) => a + (b - a) * t;

export function createRenderer(canvas) {
  const screen = canvas.getContext('2d', { alpha: false });
  let ctx = screen;        // zeigt beim Aufleuchten kurz auf die Zwischenfläche der Figur
  const sprites = createSprites(), world = createWorldView(), ascentView = createAscentView(), bloodView = createBloodView();
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 0, height = 0, dpr = 1;

  function resize() {
    width = canvas.clientWidth; height = canvas.clientHeight;
    dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  // Bild mit seinem Drehpunkt auf den Nullpunkt setzen
  function place(image, [px, py]) {
    if (image.complete && image.naturalWidth) ctx.drawImage(image, -px, -py);
  }

  function drawWing(image, [x, y], mirror, flap) {
    const [cx, cy] = FIGURE.body.center;
    ctx.save();
    ctx.translate(x - cx, y - cy);
    ctx.scale(mirror, 1);
    ctx.rotate(flap);
    place(image, FIGURE.wing.pivot);
    ctx.restore();
  }

  // draw = 0 bis 1, wie weit die Sehne gespannt ist
  function drawBow(p, draw) {
    const { chest, reach, pivot, string, pull } = FIGURE.bow;
    const cos = Math.cos(p.gunAngle), sin = Math.sin(p.gunAngle);
    const [sx, sy] = string, hand = sx - pull * draw;
    ctx.save();
    ctx.translate(chest[0] * p.flip + cos * reach[0], chest[1] + sin * reach[1]);
    ctx.rotate(p.gunAngle);
    for (const [color, width] of [[COLORS.ink, 3], [COLORS.string, 1.4]]) {
      ctx.strokeStyle = color; ctx.lineWidth = width;
      ctx.beginPath(); ctx.moveTo(sx, -sy); ctx.lineTo(hand, 0); ctx.lineTo(sx, sy); ctx.stroke();
    }
    if (draw > 0.15) {                      // aufgelegter Pfeil samt Zughand
      ctx.save();
      ctx.translate(hand, 0);
      place(sprites.player.arrow, FIGURE.arrow.tail);
      ctx.fillStyle = COLORS.ink; ctx.beginPath(); ctx.arc(0, 0, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = COLORS.skin; ctx.beginPath(); ctx.arc(0, 0, 3.8, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    place(sprites.player.bow, pivot);
    ctx.restore();
  }

  function drawPlayer(p, draw, time) {
    const { body, wing } = sprites.player;
    const power = Math.abs(p.thrust);

    ctx.save();                             // Pfeil: dorthin geht es mit "Vor"
    ctx.rotate(p.angle);
    ctx.translate(FIGURE.pointer + Math.max(0, p.thrust) * 5, 0);
    ctx.fillStyle = COLORS.ink;
    ctx.beginPath(); ctx.moveTo(9, 0); ctx.lineTo(-6, -9); ctx.lineTo(-2, 0); ctx.lineTo(-6, 9); ctx.fill();
    ctx.restore();

    ctx.save();
    const beat = calm.matches ? 0 : Math.sin(time * FIGURE.flapSpeed);
    ctx.rotate(FIGURE.lean * p.thrust * Math.cos(p.angle));
    ctx.translate(0, -beat * 1.5);
    ctx.scale(FIGURE.scale, FIGURE.scale);
    const bowBehind = Math.sin(p.gunAngle) < -0.35;     // nach oben gestreckt: hinter dem Kopf
    ctx.save();
    // Beim Umdrehen nie ganz schmal werden, sonst verschwindet die Figur kurz
    ctx.scale(Math.sign(p.flip || 1) * Math.max(0.3, Math.abs(p.flip)), 1);
    const flap = beat * (0.1 + 0.16 * power);
    drawWing(wing, FIGURE.wing.far, -0.88, flap);
    drawWing(wing, FIGURE.wing.near, 1, flap);
    ctx.restore();
    if (bowBehind) drawBow(p, draw);
    ctx.save();
    ctx.scale(Math.sign(p.flip || 1) * Math.max(0.3, Math.abs(p.flip)), 1);
    place(body, FIGURE.body.center);
    ctx.restore();
    if (!bowBehind) drawBow(p, draw);
    ctx.restore();
  }

  // Ruft draw im Koordinatensystem jedes sichtbaren Objekts auf, interpoliert zwischen zwei Schritten.
  function eachVisible(list, view, camX, camY, halfW, halfH, draw) {
    for (const item of list) {
      const x = lerp(item.px, item.x, view.t), y = lerp(item.py, item.y, view.t);
      if (Math.abs(x - camX) > halfW + CULL || Math.abs(y - camY) > halfH + CULL) continue;
      ctx.save();
      ctx.translate(x, y);
      draw(item);
      ctx.restore();
    }
  }

  function drawObjects(state, view, camX, camY, halfW, halfH, time) {
    ctx.imageSmoothingEnabled = true;
    eachVisible(state.enemies, view, camX, camY, halfW + 450, halfH + 450, drawWarning);
    for (const rays of [true, false]) {
      eachVisible(state.gems, view, camX, camY, halfW, halfH, (g) => drawGem(g, time, rays));
    }
    ctx.fillStyle = COLORS.ink;
    eachVisible(state.bullets, view, camX, camY, halfW, halfH, (b) => {
      ctx.rotate(Math.atan2(b.vy, b.vx));
      ctx.scale(FIGURE.scale, FIGURE.scale);
      place(sprites.player.arrow, FIGURE.arrow.pivot);
    });
    // Weiter unten Stehendes verdeckt das dahinter; Lebensleisten liegen über allen.
    const enemies = [...state.enemies].sort((a, b) => a.y - b.y);
    // Bäume stehen zwischen den Gegnern: wer weiter hinten ist, verschwindet hinter der Krone
    const standing = [...state.enemies, ...world.trees(getMap(state))].sort((a, b) => a.y - b.y);
    eachVisible(standing, view, camX, camY, halfW, halfH, (o) => (o.tree ? world.drawTree(ctx, o, time, calm.matches) : drawEnemy(o, time)));
    eachVisible(enemies, view, camX, camY, halfW, halfH, drawHealthBar);
    eachVisible(state.shots, view, camX, camY, halfW, halfH, drawShot);
  }

  // Die Angriffsanimation läuft so, dass der Schlag genau am Ende der Vorwarnung kommt
  function attackFrame({ attackFrames }, { kind, phase, time }) {
    const { windup, active } = ATTACKS[kind];
    const share = phase === 'windup' ? time / windup * 0.6 : 0.6 + time / active * 0.4;
    return Math.min(attackFrames - 1, Math.floor(share * attackFrames));
  }

  // Rote Fläche am Boden: hier wird es gleich gefährlich
  function drawWarning(e) {
    const attack = e.boss?.attack;
    if (!attack || attack.phase !== 'windup') return;
    const { radius } = TYPES[e.typeId], rules = ATTACKS[attack.kind], share = attack.time / rules.windup;
    ctx.fillStyle = ctx.strokeStyle = COLORS.health;
    ctx.lineWidth = 3;
    ctx.rotate(attack.angle);
    const area = (shape) => {                // blasse Gesamtfläche, die sich bis zum Schlag füllt
      ctx.globalAlpha = 0.22; ctx.beginPath(); shape(1); ctx.fill();
      ctx.globalAlpha = 0.4; ctx.beginPath(); shape(share); ctx.fill();
      ctx.globalAlpha = 0.9; ctx.beginPath(); shape(1); ctx.stroke();
    };
    if (attack.kind === 'charge') {
      const length = attack.reach + radius;
      area((s) => ctx.rect(0, -radius, length * s, radius * 2));
    } else if (attack.kind === 'slam') {
      area((s) => ctx.arc(0, 0, rules.range * s, 0, Math.PI * 2));
    } else if (attack.kind === 'spread') {
      area((s) => { ctx.moveTo(0, 0); ctx.arc(0, 0, radius * 3.2 * s, -rules.angle / 2, rules.angle / 2); ctx.closePath(); });
    } else {
      area((s) => ctx.arc(0, 0, radius * 1.7 * s, 0, Math.PI * 2));
    }
    ctx.globalAlpha = 1;
  }

  function drawShot() {
    for (const [r, color] of [[SHOT.radius + 2, COLORS.ink], [SHOT.radius, COLORS.health], [SHOT.radius * 0.45, COLORS.string]]) {
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Erst alle Strahlen, dann alle Logos: so überdeckt kein Strahlenkranz ein Nachbarlogo.
  function drawGem(g, time, rays) {
    const still = calm.matches;
    const { size } = GEM.sizes.findLast((s) => g.value >= s.from);
    // pop: 1 beim Auftauchen, danach schnell 0
    const pop = still ? 0 : Math.max(0, 1 - g.age / GEM.popTime) ** 2;
    if (!still) ctx.translate(0, Math.sin(time * 3 + g.x) * 2);
    if (rays) {
      const pulse = still ? 1 : 1 + Math.sin(time * 4 + g.x) * 0.07;
      const glow = size * (GEM.glow * pulse + GEM.popGlow * pop);
      const turn = still ? 0 : (time * GEM.spin + Math.abs(g.x)) % RAY_TURN / RAY_TURN;
      ctx.drawImage(sprites.rays[Math.floor(turn * sprites.rays.length)], -glow / 2, -glow / 2, glow, glow);
    } else if (sprites.gem.complete && sprites.gem.naturalWidth) {
      const d = size * (still ? 1 : Math.min(1, g.age / 0.12) * (1 + 0.35 * pop));
      ctx.drawImage(sprites.gem, -d / 2, -d / 2, d, d);
    }
  }

  function drawEnemy(e, time) {
    const { image, radius } = TYPES[e.typeId];
    const attack = e.boss?.attack;
    const sheet = sprites.enemies[e.typeId][attack ? 'attack' : 'run'];
    const source = e.flash > 0 ? sheet.flash : sheet.normal;
    if (!source) {                          // Bild fehlt noch: Gegner trotzdem zeigen
      ctx.fillStyle = COLORS.ink;
      ctx.beginPath(); ctx.arc(0, 0, radius, 0, Math.PI * 2); ctx.fill();
      return;
    }
    const { w, h, frames, fps, x, y, scale } = image;
    const frame = attack ? attackFrame(image, attack) : calm.matches ? 0 : Math.floor(time * fps + e.phase) % frames;
    ctx.imageSmoothingEnabled = !image.crisp;      // stark vergrößerte Bosse behalten scharfe Pixel
    ctx.scale(e.facing * scale, scale);     // Bilder schauen nach rechts
    ctx.drawImage(source, frame * w, 0, w, h, -x, -y, w, h);
    ctx.imageSmoothingEnabled = true;
  }

  function drawHealthBar(e) {
    const { image, radius } = TYPES[e.typeId];
    const w = radius * 2.2, h = 6, y = (image.top - image.y) * image.scale - h - 3;
    ctx.fillStyle = COLORS.ink;
    ctx.fillRect(-w / 2, y, w, h);
    ctx.fillStyle = COLORS.health;
    ctx.fillRect(-w / 2 + 1.5, y + 1.5, (w - 3) * Math.max(0, e.hp / e.maxHp), h - 3);
  }

  function visible() {
    const scale = Math.max(0.8, Math.min(width, height) / VIEW);
    return { scale, halfW: width / scale / 2, halfH: height / scale / 2 };
  }

  // view = zwischen zwei Rechenschritten gemittelter Stand { player, camera }
  // ascent = laufender Aufstieg { time, level } oder null, blood = Blut zeigen, figureTime = Uhr für den Flügelschlag
  function draw(state, view, time, { ascent, blood, figureTime }) {
    const { scale, halfW, halfH } = visible();
    const p = view.player;
    const camX = p.x + view.camera.offsetX, camY = p.y + view.camera.offsetY;

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = world.sea(state);
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(dpr * scale, 0, 0, dpr * scale, canvas.width / 2, canvas.height / 2);

    ctx.translate(-camX, -camY);
    world.draw(ctx, state, { camX, camY, halfW, halfH, time, still: calm.matches });
    if (blood) bloodView.drawStains(ctx, state.stains, (s) => Math.abs(s.x - camX) < halfW + CULL && Math.abs(s.y - camY) < halfH + CULL);
    if (!calm.matches) {
      for (const puff of state.puffs) {
        ctx.fillStyle = puff.dark ? COLORS.ink : COLORS.light;
        const age = puff.age + view.ahead;
        const s = Math.max(0, puff.size * (1 - age / puff.life));
        ctx.fillRect(puff.x + puff.vx * view.ahead - s / 2, puff.y + puff.vy * view.ahead - s / 2, s, s);
      }
    }
    drawObjects(state, view, camX, camY, halfW, halfH, time);
    if (!calm.matches) bloodView.drawDrops(ctx, state.drops, view.ahead, blood);
    const levels = ascent && ascentLevels(ascent.time, calm.matches);
    if (levels?.dim) {                      // Welt kurz abdunkeln, damit der Schein wirkt
      ctx.fillStyle = COLORS.ink;
      ctx.globalAlpha = levels.dim * ASCENT.dim;
      ctx.fillRect(camX - halfW - 1, camY - halfH - 1, halfW * 2 + 2, halfH * 2 + 2);
      ctx.globalAlpha = 1;
    }
    // Nach einem Treffer blinkt die Figur, solange sie unverwundbar ist
    const { safeTime } = state.player;
    if (state.phase !== 'gameover') {
      ctx.translate(p.x, p.y);
      ctx.globalAlpha = !levels && safeTime > 0 && (calm.matches || Math.floor(safeTime * 12) % 2) ? 0.35 : 1;
      // Nach jedem Schuss schnellt die Sehne vor und wird bis zum nächsten wieder gespannt
      const { fireTimer, stats } = state.player;
      const bow = Math.max(0, 1 - fireTimer * stats.fireRate);
      if (levels) {
        ascentView.drawBehind(ctx, sprites, ascent, levels, calm.matches);
        ctx.save();
        ctx.translate(0, -levels.lift);
        ascentView.drawLit(ctx, (target) => { ctx = target; drawPlayer(p, bow, figureTime); ctx = screen; }, levels.flash, dpr * scale);
        ctx.restore();
        ascentView.drawFront(ctx, ascent, levels, calm.matches);
      } else drawPlayer(p, bow, figureTime);
      ctx.globalAlpha = 1;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  return { ctx: screen, draw, visible, size: () => ({ width, height }) };
}

// Zeichnet zwischen altem und neuem Rechenschritt, dadurch ruckelt auf keinem Display etwas.
export function snapshot(state) {
  const { x, y, angle, gunAngle, flip, thrust } = state.player;
  const { offsetX, offsetY } = state.camera;
  return { x, y, angle, gunAngle, flip, thrust, offsetX, offsetY };
}
export function blend(a, b, t, step) {
  return {
    player: {
      x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t),
      angle: lerp(a.angle, b.angle, t), gunAngle: lerp(a.gunAngle, b.gunAngle, t),
      flip: lerp(a.flip, b.flip, t),
      thrust: lerp(a.thrust, b.thrust, t),
    },
    camera: { offsetX: lerp(a.offsetX, b.offsetX, t), offsetY: lerp(a.offsetY, b.offsetY, t) },
    t,
    ahead: (t - 1) * step,
  };
}
