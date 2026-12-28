import { PLAYER, CAMERA } from '../data/player.js';
import { COMBAT } from '../data/player.js';
import { approach, angleDiff } from './math.js';
import { getMap, keepOutOfWalls } from './world.js';

function rotatePlayer(p, input, dt) {
  if (input.aim !== null) p.aim = input.aim;      // bleibt nach dem Loslassen bestehen
  if (input.turn !== 0) p.aim = null;             // Tasten übernehmen
  p.turn = approach(p.turn, input.turn, PLAYER.inputResponse, dt);

  if (p.aim !== null) {
    const wanted = angleDiff(p.aim, p.angle) * PLAYER.aimGain;
    const spin = Math.max(-PLAYER.aimSpeed, Math.min(PLAYER.aimSpeed, wanted));
    p.spin = approach(p.spin, spin, PLAYER.aimResponse, dt);
  } else {
    p.spin = approach(p.spin, p.turn * PLAYER.turnSpeed, PLAYER.turnResponse, dt);
  }
  p.angle += p.spin * dt;       // läuft bewusst über 2π hinaus, damit nie ein Sprung entsteht
}

export function movePlayer(state, input, dt) {
  const p = state.player;
  rotatePlayer(p, input, dt);

  p.thrust = approach(p.thrust, input.thrust, PLAYER.inputResponse, dt);
  const speed = p.thrust * p.stats.speed * (p.thrust < 0 ? PLAYER.reverseFactor : 1);
  const push = Math.min(1, Math.abs(p.thrust) * 4);
  const response = PLAYER.coastResponse + (PLAYER.thrustResponse - PLAYER.coastResponse) * push;
  p.vx = approach(p.vx, Math.cos(p.angle) * speed, response, dt);
  p.vy = approach(p.vy, Math.sin(p.angle) * speed, response, dt);
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  keepOutOfWalls(getMap(state), p, COMBAT.radius);
}

export function moveCamera(state, dt) {
  const { player: p, camera: c } = state;
  c.offsetX = approach(c.offsetX, p.vx * CAMERA.lookAhead, CAMERA.response, dt);
  c.offsetY = approach(c.offsetY, p.vy * CAMERA.lookAhead, CAMERA.response, dt);
}
