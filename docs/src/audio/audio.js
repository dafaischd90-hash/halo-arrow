import { SOUNDS, GEM_COMBO } from '../data/sounds.js';
import { MIX } from '../data/music.js';
import { createMusic } from './music.js';

const KEY = 'halo-arrow-audio';

export function createNoise(ctx) {
  const buffer = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate), data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return buffer;
}

// Nachhall als ausklingendes Rauschen
function createHall(ctx, time) {
  const length = Math.round(ctx.sampleRate * time), buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let c = 0; c < 2; c++) {
    const data = buffer.getChannelData(c);
    let soft = 0;
    for (let i = 0; i < length; i++) {
      soft += (Math.random() * 2 - 1 - soft) * 0.35;                // dumpfer, damit es nicht zischt
      data[i] = soft * (1 - i / length) ** 3;
    }
  }
  return buffer;
}

// Ein einzelner Ton oder Rauschstoß mit schnellem Anschlag und Ausklang
export function playLayer(ctx, out, noise, { wave, from, to = from, at = 0, time, gain }, start, pitch = 1) {
  const t = start + at, end = t + time, amp = ctx.createGain();
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.exponentialRampToValueAtTime(gain, t + 0.005);
  amp.gain.exponentialRampToValueAtTime(0.0001, end);
  let source, sweep;
  if (wave === 'noise') {
    source = ctx.createBufferSource();
    source.buffer = noise;
    source.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.8;
    sweep = filter.frequency;
    source.connect(filter).connect(amp);
  } else {
    source = ctx.createOscillator();
    source.type = wave;
    sweep = source.frequency;
    source.connect(amp);
  }
  sweep.setValueAtTime(from * pitch, t);
  if (to !== from) sweep.exponentialRampToValueAtTime(to * pitch, end);
  amp.connect(out);
  source.onended = () => amp.disconnect();
  source.start(t);
  source.stop(end + 0.02);
}

export function createMixer(ctx) {
  const limiter = ctx.createDynamicsCompressor();       // fängt laute Momente ab, statt zu verzerren
  limiter.threshold.value = -14;
  limiter.ratio.value = 8;
  const master = ctx.createGain();
  master.gain.value = MIX.master;
  limiter.connect(master).connect(ctx.destination);
  const sounds = ctx.createGain(), music = ctx.createGain();
  sounds.gain.value = MIX.sounds;
  music.gain.value = MIX.music;
  sounds.connect(limiter);
  music.connect(limiter);
  const hall = ctx.createConvolver(), wet = ctx.createGain();       // Konzertsaal nur für die Musik
  hall.buffer = createHall(ctx, MIX.hallTime);
  wet.gain.value = MIX.hall;
  music.connect(hall).connect(wet).connect(limiter);
  return { sounds, music, noise: createNoise(ctx) };
}

// Browser erlauben Ton erst nach einem Tippen oder Tastendruck. Bis dahin bleibt alles still.
export function createAudio() {
  const Context = window.AudioContext ?? window.webkitAudioContext;
  const settings = { music: true, sounds: true };
  try { Object.assign(settings, JSON.parse(localStorage.getItem(KEY))); } catch { /* Standard behalten */ }
  let ctx = null, mixer = null, music = null, scene = null;
  const last = {};
  let combo = 0;

  function unlock() {
    if (!Context) return;
    if (!ctx) {
      try { if (navigator.audioSession) navigator.audioSession.type = 'ambient'; } catch { /* nur Safari */ }
      ctx = new Context();
      mixer = createMixer(ctx);
      music = createMusic(ctx, mixer);
      if (scene) music.set(scene, settings.music);
    }
    if (ctx.state !== 'running' && !document.hidden) ctx.resume().catch(() => {});
  }
  for (const type of ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown']) addEventListener(type, unlock, { capture: true, passive: true });
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    (document.hidden ? ctx.suspend() : ctx.resume()).catch(() => {});
  });

  function play(name) {
    if (!ctx || !settings.sounds || document.hidden) return;
    const sound = SOUNDS[name], now = ctx.currentTime;
    const since = now - (last[name] ?? -9);
    if (since < sound.gap) return;
    last[name] = now;
    let pitch = 1 + (Math.random() * 2 - 1) * (sound.vary ?? 0);
    if (name === 'gem') {
      combo = since < GEM_COMBO.window ? Math.min(combo + 1, GEM_COMBO.steps.length - 1) : 0;
      pitch = GEM_COMBO.steps[combo];
    }
    for (const layer of sound.layers) playLayer(ctx, mixer.sounds, mixer.noise, layer, now + 0.005, pitch);
  }

  return {
    play,
    // scene: { key, track, soft } oder null für Stille
    setScene(next) {
      if (next?.key === scene?.key && next?.soft === scene?.soft) return;
      scene = next;
      music?.set(scene, settings.music);
    },
    enabled: (kind) => settings[kind],
    toggle(kind) {
      settings[kind] = !settings[kind];
      try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* gilt dann nur bis zum Schließen */ }
      music?.set(scene, settings.music);
    },
    get running() { return ctx?.state === 'running'; },
  };
}
