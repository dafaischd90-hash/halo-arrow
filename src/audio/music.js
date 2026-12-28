import { TRACKS, AREA_MUSIC, MIX } from '../data/music.js';
import { playLayer } from './audio.js';

const EIGHTHS = 8;
const pitch = (midi) => 440 * 2 ** ((midi - 69) / 12);

export const areaTrack = (areaIndex) => {
  const { track, ...values } = AREA_MUSIC[areaIndex];
  return { ...TRACKS[track], ...values };
};

// Notentext in eine Liste je Achtel umwandeln: { degree, length } oder null
export function parseMelody(text) {
  const tokens = text.split(/[\s|]+/).filter(Boolean), steps = [];
  let note = null;
  for (const token of tokens) {
    if (token === '-') { if (note) note.length++; steps.push(null); continue; }
    note = token === '.' ? null : { degree: Number(token), length: 1 };
    steps.push(note);
  }
  return steps;
}

export function createSequence(track) {
  const steps = parseMelody(track.melody), eighth = 60 / track.bpm / 2;
  const midi = (degree, octave) => {
    const n = track.scale.length, up = Math.floor(degree / n);
    return track.root + track.scale[degree - up * n] + 12 * (up + octave);
  };
  return { steps, eighth, midi };
}

// Orchesterstimmen: attack = Einschwingen, bright = Helligkeit (Tiefpass), detune = Schwebung mehrerer Spieler,
// octave = Lage, vibrato = Tiefe in Cent
const VOICES = {
  horn: { wave: 'sawtooth', attack: 0.07, bright: 1500, gain: 0.15, detune: [-6, 6], octave: 2, vibrato: 0 },
  brass: { wave: 'sawtooth', attack: 0.035, bright: 2100, gain: 0.15, detune: [-8, 8], octave: 1, vibrato: 0 },
  fiddle: { wave: 'sawtooth', attack: 0.05, bright: 2900, gain: 0.1, detune: [-7, 7], octave: 2, vibrato: 14 },
  flute: { wave: 'triangle', attack: 0.09, bright: 5000, gain: 0.15, detune: [-3, 3], octave: 2, vibrato: 12 },
  strings: { wave: 'sawtooth', attack: 0.3, bright: 1000, gain: 0.045, detune: [-9, 9], octave: 1, vibrato: 0 },
  harp: { wave: 'triangle', attack: 0.005, bright: 5000, gain: 0.11, detune: [0], octave: 2, vibrato: 0, plucked: true },
};
function sing(ctx, out, voice, midi, t, time) {
  const { wave, attack, bright, gain, detune, vibrato, plucked } = voice;
  const amp = ctx.createGain(), filter = ctx.createBiquadFilter(), end = t + time;
  const rise = Math.min(attack, time * 0.4);
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(bright * 0.45, t);
  filter.frequency.linearRampToValueAtTime(bright, t + rise * 1.5);      // Bläser und Streicher werden beim Anschwellen heller
  amp.gain.setValueAtTime(0.0001, t);
  amp.gain.linearRampToValueAtTime(gain, t + rise);
  if (plucked) amp.gain.exponentialRampToValueAtTime(0.0001, end);
  else {
    amp.gain.linearRampToValueAtTime(gain * 0.75, t + time * 0.75);
    amp.gain.linearRampToValueAtTime(0.0001, end);
  }
  filter.connect(amp).connect(out);
  let shake = null;
  if (vibrato && time > 0.45) {                       // erst auf langen Tönen, wie bei echten Spielern
    const lfo = ctx.createOscillator();
    shake = ctx.createGain();
    lfo.frequency.value = 5.2;
    shake.gain.setValueAtTime(0, t + 0.2);
    shake.gain.linearRampToValueAtTime(vibrato, t + 0.5);
    lfo.connect(shake);
    lfo.start(t);
    lfo.stop(end);
  }
  detune.forEach((cents, i) => {
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.frequency.value = pitch(midi);
    osc.detune.value = cents;
    shake?.connect(osc.detune);
    osc.connect(filter);
    if (i === 0) osc.onended = () => amp.disconnect();
    osc.start(t);
    osc.stop(end + 0.02);
  });
}

// Plant alle Töne eines Achtels
export function scheduleStep(ctx, out, noise, track, sequence, index, t) {
  const { steps, eighth, midi } = sequence, i = index % steps.length, beat = i % EIGHTHS, bar = Math.floor(i / EIGHTHS);
  const chord = track.chords[bar % track.chords.length], barTime = eighth * EIGHTHS;
  const layer = (values, at = 0) => playLayer(ctx, out, noise, values, t + at);
  const play = (name, degree, time, { octave = VOICES[name].octave, gain = 1 } = {}) =>
    sing(ctx, out, { ...VOICES[name], gain: VOICES[name].gain * gain }, midi(degree, octave), t, time);
  const low = chord > 3 ? chord - 7 : chord;          // Begleitung bleibt in enger Lage
  const pad = (gain) => [0, 2, 4].forEach((step) => play('strings', low + step, barTime * 1.05, { octave: 2, gain }));
  const bass = (time, gain) => {
    layer({ wave: 'triangle', from: pitch(midi(low, 1)), time, gain });
    layer({ wave: 'square', from: pitch(midi(low, 1)), time: time * 0.7, gain: gain * 0.1 });   // für kleine Lautsprecher
  };
  const drum = (gain) => {                            // große Trommel: tiefer Ton und Fell
    layer({ wave: 'sine', from: 118, to: 46, time: 0.4, gain });
    layer({ wave: 'triangle', from: 210, to: 80, time: 0.12, gain: gain * 0.4 });
    layer({ wave: 'noise', from: 420, to: 160, time: 0.1, gain: gain * 0.5 });
  };
  const rattle = (gain, at = 0) => layer({ wave: 'noise', from: 2300, to: 1500, time: 0.07, gain }, at);
  const cymbal = (gain) => layer({ wave: 'noise', from: 6500, to: 4200, time: 1.4, gain });
  const chug = (degree, gain, octave = 1) => play('fiddle', degree, eighth * 0.7, { octave, gain });   // kurze Bogenstriche

  const note = steps[i];
  if (note) {
    const time = note.length * eighth * 1.03;
    play(track.lead, note.degree, time);
    if (track.rhythm === 'boss') play('horn', note.degree, time, { gain: 0.5 });
    if (track.rhythm === 'march' && bar >= 8) play('fiddle', note.degree, time, { octave: 3, gain: 0.35 });   // zweiter Teil größer
  }

  if (track.rhythm === 'calm') {
    if (beat === 0) { pad(0.9); bass(barTime * 0.95, 0.2); }
    play('harp', low + [0, 2, 4, 7, 9, 7, 4, 2][beat], eighth * 3, { gain: beat ? 0.7 : 1 });
  } else if (track.rhythm === 'march') {
    if (beat === 0) { pad(1.1); bass(barTime * 0.9, 0.28); }
    if (beat === 0 || beat === 3 || beat === 4) drum(beat ? 0.34 : 0.55);
    if (beat === 6) { rattle(0.12); rattle(0.09, eighth / 2); }
    if (beat % 2 === 0) chug(low, 0.45);
    if (i % 64 === 0) cymbal(0.09);
  } else if (track.rhythm === 'ride') {               // galoppierende Streicher
    if (beat === 0) pad(0.8);
    if (beat % 4 === 0) { bass(eighth * 3, 0.28); drum(beat ? 0.32 : 0.48); }
    if (beat % 4 !== 1) chug(low + (beat % 4 === 3 ? 4 : 0), beat % 4 ? 0.45 : 0.7);
    if (beat % 4 === 2) rattle(0.09);
    if (i % 64 === 0) cymbal(0.07);
  } else {                                            // boss: schwere Trommeln, treibende tiefe Streicher
    if (beat === 0) { pad(1.2); bass(barTime * 0.9, 0.32); }
    chug(low + (beat % 4 === 3 ? 1 : 0), beat % 4 ? 0.6 : 0.95);
    if ([0, 3, 6].includes(beat)) drum(beat ? 0.42 : 0.62);
    if (beat === 4) rattle(0.2);
    if (beat === 7) { rattle(0.1); rattle(0.13, eighth / 2); }
    if (i % 32 === 0) cymbal(0.12);
  }
}

export function createMusic(ctx, mixer) {
  let current = null;       // { key, track, sequence, bus, index, next }

  function tick() {
    if (!current || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    // Nach einem langen Hänger dort weiterspielen, statt alles nachzuholen
    if (current.next < now) current.next = now + 0.05;
    while (current.next < now + MIX.lookahead) {
      scheduleStep(ctx, current.input, mixer.noise, current.track, current.sequence, current.index++, current.next);
      current.next += current.sequence.eighth;
    }
  }
  setInterval(tick, 80);

  function stop() {
    if (!current) return;
    const { bus } = current;
    bus.gain.cancelScheduledValues(ctx.currentTime);
    bus.gain.setTargetAtTime(0, ctx.currentTime, MIX.fade / 4);
    setTimeout(() => bus.disconnect(), 3000);
    current = null;
  }

  return {
    set(scene, enabled) {
      if (!scene || !enabled) { stop(); return; }
      if (current?.key !== scene.key) {
        stop();
        const input = ctx.createBiquadFilter(), bus = ctx.createGain();
        input.type = 'lowpass';
        input.frequency.value = 12000;
        bus.gain.value = 0;
        input.connect(bus).connect(mixer.music);
        current = { key: scene.key, track: scene.track, sequence: createSequence(scene.track), input, bus, index: 0, next: ctx.currentTime + 0.12 };
      }
      const t = ctx.currentTime;
      current.bus.gain.setTargetAtTime(scene.soft ? MIX.soft : 1, t, MIX.fade / 4);
      current.input.frequency.setTargetAtTime(scene.soft ? 900 : 12000, t, 0.1);
      tick();
    },
  };
}
