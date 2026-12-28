import { UPGRADES } from '../data/upgrades.js';
import { AREAS } from '../data/areas.js';
import { createState } from '../state.js';
import { addXp } from './progression.js';
import { enterMap } from './world.js';

// Spielstand am Anfang eines Gebiets. Gespeichert werden Fortschritt und Upgrades, nicht der ganze state:
// so bleiben Spielstände auch nach Änderungen am Spiel lesbar.
const FORMAT = 1;
const KEY = 'halo-arrow-save';

export function toSave(state) {
  const p = state.player;
  return {
    format: FORMAT, savedAt: Date.now(),
    areaIndex: state.areaIndex, runTime: state.runTime, kills: state.kills,
    hp: p.hp, level: p.level, xp: p.xp, xpToNext: p.xpToNext, openLevelUps: p.openLevelUps, upgrades: { ...p.upgrades },
    flyingXp: state.gems.reduce((sum, g) => sum + g.value, 0),      // Gems, die gerade noch angeflogen kommen
  };
}

// null bei leeren, gelöschten oder unlesbaren Spielständen
export function readSave(save) {
  if (save?.format !== FORMAT || save.cleared) return null;
  const numbers = ['savedAt', 'areaIndex', 'runTime', 'kills', 'hp', 'level', 'xp', 'xpToNext', 'openLevelUps', 'flyingXp'];
  if (!numbers.every((key) => Number.isFinite(save[key]) && save[key] >= 0)) return null;
  return save.areaIndex < AREAS.length && save.hp > 0 && save.upgrades ? save : null;
}

export function fromSave(save) {
  const state = createState(), p = state.player;
  Object.assign(state, { areaIndex: save.areaIndex, runTime: save.runTime, kills: save.kills });
  for (const u of UPGRADES) {
    const steps = Math.min(u.maxLevel, save.upgrades[u.id] ?? 0);
    if (!steps) continue;
    p.upgrades[u.id] = steps;
    p.stats[u.stat] += u.add * steps;
  }
  Object.assign(p, {
    hp: Math.min(p.stats.maxHp, save.hp), level: save.level, xp: save.xp, xpToNext: save.xpToNext, openLevelUps: save.openLevelUps,
  });
  addXp(p, save.flyingXp);
  enterMap(state);
  return state;
}

// Rekord: der Lauf mit den meisten besiegten Gegnern
const readRecord = (r) => (r?.format === FORMAT && [r.kills, r.level, r.areaIndex].every((v) => Number.isInteger(v) && v >= 0) && r.kills > 0 ? r : null);

let account = null;
// Privater Bereich des Kontos oder null
const openAccount = () => (account ??= (async () => {
  const [db, user] = await Promise.all([window.claude?.use?.('db'), window.claude?.use?.('user')]);
  const id = db && user && await user.id();
  return id ? (name) => db.doc(`data/users/${id}/${name}`) : null;
})());

// Zwei Ablagen: der Browser (sofort, auch ohne Netz) und der private Speicher des Kontos (auf allen Geräten).
// rank bewertet einen Eintrag, der höhere gilt. onChange meldet, wenn vom Konto ein besserer kommt.
function createSlot(key, name, rank, onChange) {
  let value = null, remote = null, writing = false, dirty = false;
  const keep = () => { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* kein Browserspeicher */ } };
  try { value = JSON.parse(localStorage.getItem(key)); } catch { /* kein Browserspeicher */ }

  const connected = (async () => {
    try {
      const doc = (await openAccount())?.(name);
      if (!doc) return;
      const snap = await doc.get(), found = snap.exists ? snap.data() : null;
      remote = doc;                                  // erst nach dem Lesen schreiben, sonst ginge Besseres verloren
      if (rank(found) > rank(value)) {
        value = found;
        keep();
        onChange();
      } else if (rank(value) > rank(found)) upload();  // ohne Netz entstanden: nachreichen
    } catch { /* ohne Konto bleibt es beim Browserspeicher */ }
  })();

  // Immer nur ein Schreibvorgang; geschrieben wird stets der aktuelle Eintrag
  async function upload() {
    dirty = true;
    if (writing) return;
    writing = true;
    await connected;
    while (dirty && remote) {
      dirty = false;
      try { await remote.set(value); } catch { /* der nächste Start reicht es nach */ }
    }
    writing = false;
  }

  return {
    get value() { return value; },
    write(next) { value = next; keep(); upload(); },
  };
}

export function createStorage(onChange) {
  const save = createSlot(KEY, 'save', (s) => s?.savedAt ?? 0, onChange);
  const record = createSlot('halo-arrow-record', 'record', (r) => readRecord(r)?.kills ?? 0, onChange);
  return {
    get current() { return readSave(save.value); },
    save: (state) => save.write(toSave(state)),
    clear: () => save.write({ format: FORMAT, savedAt: Date.now(), cleared: true }),
    get record() { return readRecord(record.value); },
    // Nimmt den Lauf als Rekord auf, wenn er besser ist
    submit({ kills, level, areaIndex }) {
      if (kills > (readRecord(record.value)?.kills ?? 0)) record.write({ format: FORMAT, kills, level, areaIndex });
    },
  };
}
