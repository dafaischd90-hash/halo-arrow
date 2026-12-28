import { createState, STATE_VERSION } from './state.js';
import { createInput } from './systems/input.js';
import { movePlayer, moveCamera } from './systems/movement.js';
import { updateWeapons } from './systems/weapons.js';
import { updateSpawner } from './systems/spawner.js';
import { moveEnemies } from './systems/enemies.js';
import { updateBoss, moveShots, finishArea } from './systems/bosses.js';
import { updateCollisions } from './systems/collision.js';
import { updateGems, describeChoices, chooseUpgrade } from './systems/progression.js';
import { createStorage, fromSave } from './systems/save.js';
import { updateBlood } from './systems/blood.js';
import { updateParticles, updateTrail } from './systems/particles.js';
import { createRenderer, snapshot, blend } from './render/renderer.js';
import { drawControls, drawHud, drawBanner, formatTime } from './render/ui.js';
import { AREAS } from './data/areas.js';
import { ASCENT } from './data/player.js';
import { BOSS_RULES } from './data/bosses.js';
import { TRACKS } from './data/music.js';
import { createAudio } from './audio/audio.js';
import { areaTrack } from './audio/music.js';
import { createLevelUpMenu } from './render/menu.js';
import { playIntro, createScreen } from './render/screens.js';

const STEP = 1 / 120;        // feste Rechenschritte: gleiches Fluggefühl bei 60, 90 und 120 Hz
const FROZEN = ['levelup', 'paused'];      // hier steht die Spielwelt komplett still
const BLOOD_KEY = 'halo-arrow-blood';
const MAX_FRAME = 0.1;       // nach einer Pause nicht vorspulen

function update(state, controls) {
  state.time += STEP;
  updateParticles(state, STEP);
  updateBlood(state, STEP);
  if (state.phase === 'menu') return;
  if (state.phase === 'gameover' || state.phase === 'victory') return;
  movePlayer(state, controls, STEP);
  moveCamera(state, STEP);
  updateTrail(state, STEP);
  if (state.phase !== 'playing') return;      // vor der ersten Eingabe bleibt es ruhig
  updateSpawner(state, STEP);
  updateBoss(state, STEP);
  moveEnemies(state, STEP);
  updateWeapons(state, STEP);
  updateCollisions(state, STEP);
  moveShots(state, STEP);
  finishArea(state);
  if (state.banner && (state.banner.time -= STEP) <= 0) state.banner = null;
  updateGems(state, STEP);
}

function start(saved) {
  const get = (id) => document.getElementById(id);
  const canvas = get('game'), hint = get('hint'), over = get('over'), again = get('again');
  const state = saved?.state?.version === STATE_VERSION ? saved.state : createState();
  const audio = createAudio();
  const input = createInput(canvas);
  const renderer = createRenderer(canvas);
  const menu = createLevelUpMenu(get('levelup'), (id) => chooseUpgrade(state, id));
  const mainMenu = createScreen(get('menu')), pauseMenu = createScreen(get('paused')), pauseButton = get('pause');
  let before = snapshot(state), after = before;
  let last = null, pending = 0;
  let ascent = null;           // Aufstieg beim Level-up { time, level, chosen }, reiner Effekt und daher nicht im state
  let wingTime = 0;            // Flügel schlagen beim Aufstieg weiter, obwohl die Spielzeit steht

  const storage = createStorage(() => showSave());
  const thisRun = () => ({ kills: state.kills, level: state.player.level, areaIndex: state.areaIndex });
  let recordBefore = 0;        // Rekord zu Beginn des Laufs, für "Neuer Rekord!"
  const place = (save) => `Gebiet ${save.areaIndex + 1}, Level ${save.level}`;

  // Knöpfe im Hauptmenü und nach dem Spielende an den Spielstand anpassen
  function showSave() {
    const save = storage.current;
    if (save) storage.submit(save);               // auch Läufe von vor der Einführung des Rekords zählen
    const best = storage.record;
    get('record').hidden = !best;
    if (best) get('record').querySelector('span').textContent = `Rekord: ${best.kills}, Gebiet ${best.areaIndex + 1}`;
    get('continue').hidden = !save;
    get('play').textContent = save ? 'Neues Spiel' : 'Spielen';
    get('play').classList.toggle('quiet', !!save);
    get('over-continue').hidden = again.hidden = false;
    if (save) {
      get('continue-info').textContent = place(save);
      get('confirm-text').textContent = `Dein Spielstand (${place(save)}) wird überschrieben, sobald du im neuen Spiel Gebiet 1 geschafft hast.`;
      get('over-continue').textContent = `Ab Gebiet ${save.areaIndex + 1} weiterspielen`;
      again.hidden = true;
    } else get('over-continue').hidden = true;
  }
  function continueGame() {
    const save = storage.current;
    if (!save) return;
    mainMenu.hide();
    reset('ready', fromSave(save));
    state.banner = { title: AREAS[state.areaIndex].name, text: `Gebiet ${state.areaIndex + 1} von ${AREAS.length}`, time: BOSS_RULES.bannerTime };
  }
  function newGame() { mainMenu.hide(); reset('ready'); }

  // Welche Musik zum Spielstand passt
  function currentScene() {
    const { phase, areaIndex, bossActive } = state;
    if (!get('intro').hidden && !get('intro').classList.contains('leaving')) return null;
    if (phase === 'menu') return { key: 'menu', track: TRACKS.menu, soft: false };
    if (phase === 'gameover' || phase === 'victory') return null;      // hier klingt nur das Schlussmotiv
    const soft = FROZEN.includes(phase);
    return bossActive ? { key: `boss${areaIndex}`, track: { ...TRACKS.boss, root: TRACKS.boss.root + areaIndex % 5 }, soft }
      : { key: `area${areaIndex}`, track: areaTrack(areaIndex), soft };
  }
  let blood = true;            // Schalter "Blut", bleibt im Browser gespeichert
  try { blood = localStorage.getItem(BLOOD_KEY) !== 'off'; } catch { /* Standard behalten */ }
  function showSwitches() {
    for (const kind of ['music', 'sounds']) get(kind).setAttribute('aria-pressed', audio.enabled(kind));
    get('blood').setAttribute('aria-pressed', blood);
  }
  for (const kind of ['music', 'sounds']) {
    get(kind).addEventListener('click', () => { audio.toggle(kind); showSwitches(); });
  }
  get('blood').addEventListener('click', () => {
    blood = !blood;
    try { localStorage.setItem(BLOOD_KEY, blood ? 'on' : 'off'); } catch { /* gilt dann nur bis zum Schließen */ }
    showSwitches();
  });
  showSwitches();
  document.addEventListener('click', (e) => {
    if (e.target.closest('button') && !e.target.closest('.card')) audio.play('tap');
  });

  // Neuer Lauf oder geladener Spielstand. phase: 'menu', 'ready' (wartet auf die erste Eingabe) oder 'playing'
  function reset(phase, from = createState()) {
    Object.assign(state, from, { phase });
    before = after = snapshot(state);
    input.used = false;
    ascent = null;
    recordBefore = storage.record?.kills ?? 0;
    over.hidden = true;
    pauseMenu.hide();
  }
  function openMenu() { reset('menu'); showSave(); openPage(null); mainMenu.show(); }
  function openPage(page) {                       // 'how', 'confirm' oder null für das Hauptmenü
    for (const id of ['how', 'confirm']) get(id).hidden = id !== page;
    get('menu').classList.toggle('page', !!page);
    get('help').setAttribute('aria-expanded', page === 'how');
  }
  function pause() {
    if (state.phase !== 'playing') return;
    state.phase = 'paused';
    storage.submit(thisRun());
    const saved = state.areaIndex > 0 && storage.current?.areaIndex === state.areaIndex;
    get('paused-info').textContent = saved ? `Gespeichert: Anfang von Gebiet ${state.areaIndex + 1}` : 'Gespeichert wird nach jedem geschafften Gebiet.';
    pauseMenu.show();
  }
  function resume() {
    if (state.phase !== 'paused') return;
    state.phase = 'playing';
    pauseMenu.hide();
  }

  again.addEventListener('click', () => reset('playing'));
  get('continue').addEventListener('click', continueGame);
  get('over-continue').addEventListener('click', continueGame);
  get('play').addEventListener('click', () => {
    if (!storage.current) { newGame(); return; }
    openPage('confirm');
    get('confirm-back').focus({ preventScroll: true });
  });
  get('confirm-new').addEventListener('click', newGame);
  get('confirm-back').addEventListener('click', () => { openPage(null); get('play').focus({ preventScroll: true }); });
  get('help').addEventListener('click', () => { openPage('how'); get('how-back').focus({ preventScroll: true }); });
  get('how-back').addEventListener('click', () => { openPage(null); get('help').focus({ preventScroll: true }); });
  get('over-menu').addEventListener('click', openMenu);
  get('paused-menu').addEventListener('click', openMenu);
  get('resume').addEventListener('click', resume);
  pauseButton.addEventListener('click', pause);
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.repeat) return;
    if (state.phase === 'paused') resume(); else pause();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  showSave();
  if (state.phase === 'menu') {
    mainMenu.show();
    if (!saved?.state) playIntro(get('intro'), (tapped) => {
      if (tapped) audio.play('logo');
      get('menu').focus({ preventScroll: true });
    });
  } else if (state.phase === 'paused') pauseMenu.show();

  function showResult() {
    get('over-title').textContent = state.phase === 'victory' ? 'Gewonnen! Alle 10 Levelbosse besiegt' : 'Dein Engel ist gefallen';
    get('result').textContent =
      `Gebiet ${state.areaIndex + 1}, Zeit ${formatTime(state.runTime)}, Level ${state.player.level}, ${state.kills} Gegner besiegt`;
    storage.submit(thisRun());
    get('over-record').textContent = state.kills > recordBefore ? 'Neuer Rekord!' : `Rekord: ${storage.record?.kills ?? 0} Gegner`;
    if (state.phase === 'victory') storage.clear();
    showSave();
    over.hidden = false;
    (again.hidden ? get('over-continue') : again).focus({ preventScroll: true });
  }

  // Erst leuchtet die Figur auf, dann kommt die Auswahl; danach klingt der Schein im Spiel aus.
  // Mehrere Stufen auf einmal zeigen den Aufstieg einmal und die Auswahlen direkt nacheinander.
  function updateAscent(dt) {
    const { phase, player } = state, choosing = phase === 'levelup';
    if (choosing && (!ascent || ascent.chosen)) ascent = { time: 0, level: player.level, chosen: false };
    else if (ascent && !menu.open && (choosing || phase === 'playing')) {
      ascent.time += dt;
      if (choosing) wingTime += dt;
      if (phase === 'playing') ascent.chosen = true;
      if (ascent.time >= ASCENT.end && !choosing) ascent = null;
    } else if (phase === 'gameover' || phase === 'victory') ascent = null;
    if (choosing && !menu.open && ascent.time >= ASCENT.menu) {
      ascent.time = ASCENT.menu;
      menu.show(player.level - player.openLevelUps + 1, describeChoices(state));
    }
  }

  function frame(now) {
    const elapsed = last === null ? 0 : Math.min(Math.max(0, now - last) / 1000, MAX_FRAME);
    const paused = FROZEN.includes(state.phase);      // friert auch die Interpolation ein
    pending += paused ? 0 : elapsed;
    last = now;
    const { halfW, halfH } = renderer.visible();
    state.view = { halfW, halfH };
    const controls = input.read();
    if (state.phase === 'ready' && input.used) state.phase = 'playing';
    while (pending >= STEP && !FROZEN.includes(state.phase)) {
      const area = state.areaIndex;
      update(state, controls);
      if (state.areaIndex !== area) {             // Gebiet geschafft
        storage.save(state);
        if (state.banner) state.banner.text += ', gespeichert';
      }
      before = after;
      after = snapshot(state);
      pending -= STEP;
    }
    for (const name of new Set(state.sounds)) audio.play(name);
    state.sounds = [];
    audio.setScene(currentScene());
    get('switches').hidden = !(state.phase === 'menu' || state.phase === 'paused');
    const view = blend(before, after, pending / STEP, STEP);
    const inMenu = state.phase === 'menu';
    if (inMenu) {                                 // Engel neben bzw. unter dem Menü zeigen
      const wide = halfW > halfH;
      view.camera = { offsetX: wide ? -halfW * 0.45 : 0, offsetY: wide ? 0 : -halfH * 0.42 };
    }
    updateAscent(elapsed);
    renderer.draw(state, view, state.time + pending, { ascent, blood, figureTime: state.time + pending + wingTime });
    if (!inMenu) {
      drawBanner(renderer.ctx, state, renderer.size());
      drawHud(renderer.ctx, state, renderer.size());
      drawControls(renderer.ctx, input, controls.thrust, view.player.angle, renderer.size());
    }
    pauseButton.hidden = state.phase !== 'playing';
    hint.classList.toggle('gone', state.phase !== 'ready');
    if ((state.phase === 'gameover' || state.phase === 'victory') && over.hidden) showResult();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);

  window.claude?.hot?.snapshot(() => ({ state }));
  window.game = { state, input };      // zum Testen in der Browser-Konsole
}

if (window.claude?.hot?.ready) window.claude.hot.ready(start);
else start(window.claude?.hot?.data);
