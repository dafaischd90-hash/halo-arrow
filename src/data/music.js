// Musik als Noten: je Takt 8 Achtel, Zahl = Stufe der Tonleiter (7 = eine Oktave höher), - hält den Ton, . ist Pause.
// chords: Grundstufe des Akkords je Takt. root: tiefster Grundton als MIDI-Nummer.
// Eigene Melodien im Stil großer Fantasy-Filme, keine Vorlagen.
const SCALES = {
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],      // Moll mit hellerer sechster Stufe, klingt nach Aufbruch
  dark: [0, 2, 3, 5, 7, 8, 11],        // harmonisches Moll für die Bosse
};

// Feierlicher Marsch mit Hörnern
const MARCH = {
  scale: SCALES.minor, lead: 'horn', rhythm: 'march',
  melody: `4 - - 4 7 - - - | 6 - 5 - 4 - - - | 5 - - 5 8 - - - | 7 - 6 - 4 - - - |
           3 - 4 5 6 - 8 - | 7 - - 5 4 - - - | 3 - 2 - 1 - 4 - | 0 - - - - - . . |
           9 - - 8 7 - - - | 8 - 7 - 6 - 4 - | 5 - - 6 7 - - - | 4 - - - - - . . |
           2 - 3 - 5 - 4 - | 6 - 5 - 8 - - - | 7 - 6 5 4 - 1 - | 0 - - - - - . .`,
  chords: [0, 2, 3, 0, 5, 3, 4, 0, 2, 6, 5, 4, 5, 3, 4, 0],
};
// Ritt übers Land mit Geigen
const RIDE = {
  scale: SCALES.dorian, lead: 'fiddle', rhythm: 'ride',
  melody: `0 - 2 4 3 - 2 - | 4 - 6 4 5 - - - | 7 - 5 4 3 - 5 - | 4 - 2 1 0 - - - |
           0 - 2 4 6 - 7 - | 8 - 6 4 5 - - - | 4 3 2 - 3 2 1 - | 0 - - - . . . . |
           7 - - 9 8 - 7 - | 6 - 4 - 5 - - - | 5 - - 7 6 - 5 - | 4 - 1 - 2 - - - |
           3 - 5 7 6 - 4 - | 5 - 3 - 4 - - - | 2 3 4 6 5 3 1 - | 0 - - - . . . .`,
  chords: [0, 6, 3, 0, 0, 6, 3, 0, 0, 6, 3, 4, 3, 3, 6, 0],
};

export const TRACKS = {
  menu: {
    scale: SCALES.dorian, root: 38, bpm: 76, lead: 'flute', rhythm: 'calm',
    melody: `0 - - - 4 - - 5 | 4 - - - 2 - - - | 3 - - 4 6 - 5 - | 4 - - - - - . . |
             7 - - - 6 - 4 - | 5 - - 3 2 - - - | 1 - - 2 3 - 1 - | 0 - - - - - . .`,
    chords: [0, 2, 3, 4, 0, 3, 6, 0],
  },
  march: MARCH,
  ride: RIDE,
  boss: {
    scale: SCALES.dark, root: 36, bpm: 138, lead: 'brass', rhythm: 'boss',
    melody: `0 - - 0 3 - 2 - | 1 - 0 - -1 - - - | 0 - - 0 5 - 4 - | 3 - 2 - 1 - - - |
             7 - - 6 7 - 4 - | 5 - - 4 5 - 2 - | 3 - 4 - 5 - 6 - | 7 - - - 4 - - -`,
    chords: [0, 4, 0, 4, 0, 5, 3, 4],
  },
};

// Je Gebiet eigene Melodie, Tonlage und Tempo; zum Ende hin schneller
export const AREA_MUSIC = [
  { track: 'ride', root: 38, bpm: 108 }, { track: 'march', root: 38, bpm: 100 },
  { track: 'ride', root: 36, bpm: 114 }, { track: 'march', root: 36, bpm: 104 },
  { track: 'ride', root: 40, bpm: 118 }, { track: 'march', root: 39, bpm: 108 },
  { track: 'ride', root: 37, bpm: 124 }, { track: 'march', root: 37, bpm: 114 },
  { track: 'ride', root: 39, bpm: 130 }, { track: 'march', root: 36, bpm: 120 },
];

export const MIX = {
  music: 1, sounds: 2,
  master: 0.66,           // Gesamtlautstärke hinter dem Begrenzer, verhindert Übersteuern
  hall: 0.5,              // Anteil des Halls bei der Musik
  hallTime: 2.2,          // Nachhall in Sekunden
  soft: 0.45,             // Musik in Pause und Upgrade-Auswahl leiser und dumpfer
  fade: 0.5,              // Sekunden für den Wechsel zwischen zwei Stücken
  lookahead: 0.5,         // so weit im Voraus werden Noten geplant, damit kein Ruckler hörbar wird
};
