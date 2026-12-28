import { STICK, BUTTON_REACH, thrustButtons } from '../data/controls.js';
import { safe } from './safearea.js';

const KEYS = { ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right' };

export function shapeAim(dx, dy) {
  return Math.hypot(dx, dy) < STICK.aimDeadZone * STICK.range ? null : Math.atan2(dy, dx);
}

export function createInput(element) {
  const held = new Set();
  // Schubtasten: dir ist 1 (vor), -1 (zurück) oder 0
  const thrust = { pointerId: null, dir: 0 };
  // x/y ist die Mitte, dx/dy die Auslenkung. Der Stick entsteht dort, wo der Daumen aufsetzt.
  const aim = { pointerId: null, x: 0, y: 0, dx: 0, dy: 0 };
  const input = { thrust, aim, used: false, read };

  function release(control) {
    Object.assign(control, control === thrust ? { pointerId: null, dir: 0 } : { pointerId: null, dx: 0, dy: 0 });
  }
  function releaseAll() { held.clear(); release(thrust); release(aim); }

  // Beim Halten zählt nur die Höhe: Der Daumen darf verrutschen oder zur anderen Taste gleiten.
  function thrustDir(y) {
    const [forward, back] = thrustButtons(element.clientHeight, safe);
    return y < (forward.y + forward.h + back.y) / 2 ? 1 : -1;
  }
  function onButtons(x, y) {
    const [forward, back] = thrustButtons(element.clientHeight, safe);
    const right = Math.min(forward.x + forward.w + BUTTON_REACH, element.clientWidth / 2);
    return x < right && y > forward.y - BUTTON_REACH && y < back.y + back.h + BUTTON_REACH;
  }

  element.addEventListener('pointerdown', (e) => {
    input.used = true;
    if (onButtons(e.clientX, e.clientY)) {
      if (thrust.pointerId !== null) return;
      Object.assign(thrust, { pointerId: e.pointerId, dir: thrustDir(e.clientY) });
    } else if (e.clientX >= element.clientWidth / 2 && aim.pointerId === null) {
      Object.assign(aim, { pointerId: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, dy: 0 });
    } else return;
    try { element.setPointerCapture(e.pointerId); } catch { /* Finger schon wieder weg */ }
  });
  element.addEventListener('pointermove', (e) => {
    if (e.pointerId === thrust.pointerId) thrust.dir = thrustDir(e.clientY);
    if (e.pointerId !== aim.pointerId) return;
    const dx = e.clientX - aim.x, dy = e.clientY - aim.y;
    // Zieht der Daumen zu weit, wandert die Mitte mit: Umkehren wirkt dadurch sofort.
    const over = Math.max(1, Math.hypot(dx, dy) / STICK.range);
    aim.dx = dx / over;
    aim.dy = dy / over;
    aim.x = e.clientX - aim.dx;
    aim.y = e.clientY - aim.dy;
  });
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
    element.addEventListener(type, (e) => {
      for (const control of [thrust, aim]) if (control.pointerId === e.pointerId) release(control);
    });
  }
  element.addEventListener('contextmenu', (e) => e.preventDefault());
  // Verhindert Zoom und Scrollen in iOS-Browsern
  element.addEventListener('touchstart', (e) => e.preventDefault(), { passive: false });

  addEventListener('keydown', (e) => {
    if (!KEYS[e.key]) return;
    e.preventDefault();
    held.add(KEYS[e.key]);
    input.used = true;
  });
  addEventListener('keyup', (e) => held.delete(KEYS[e.key]));
  addEventListener('blur', releaseAll);
  document.addEventListener('visibilitychange', () => { if (document.hidden) releaseAll(); });

  // thrust: -1 (zurück) bis 1 (vor) entlang der Schiffsnase. aim: Zielwinkel des rechten Sticks oder null.
  // turn: Drehung mit den Pfeiltasten.
  function read() {
    const keys = held.has('up') - held.has('down');
    return {
      thrust: Math.max(-1, Math.min(1, keys + thrust.dir)),
      aim: shapeAim(aim.dx, aim.dy),
      turn: held.has('right') - held.has('left'),
    };
  }
  return input;
}
