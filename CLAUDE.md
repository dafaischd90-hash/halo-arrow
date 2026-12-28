# Halo & Arrow

Name vom Nutzer gewählt (früher "Space Survivor").

2D-Survivor-Spiel fürs Handy im Retro-Stil von Space Impact.

**Status: Prototyp 5.** Fertig: Bewegung (vom Nutzer abgenommen), Autofeuer, Gegner, XP-Gems, Leben, Neustart,
Level-up mit Auswahl aus 3 Upgrades, 10 Gebiete mit Levelbossen, Sieg,
Inselkarten mit Wegen und Wänden, Intro, Hauptmenü, Pause.
Speichern nach jedem Gebiet, Geräusche und Musik.

## Bewegung (Vorgabe des Nutzers: muss sich absolut smooth anfühlen)
- Alle Werte fürs Fluggefühl stehen in `src/data/player.js`.
- Gerechnet wird in festen Schritten (120 pro Sekunde), gezeichnet wird interpoliert.
  Neue bewegte Objekte speichern dafür ihre vorige Position in `px`/`py`.
- Positionen beim Zeichnen nie auf ganze Pixel runden, das ruckelt.
- Lokal starten: `python3 -m http.server` im Projektordner

Einträge mit _(Annahme)_ stammen nicht vom Nutzer, sondern sind Vorschläge und dürfen geändert werden.

## Spielkonzept (Vorgaben des Nutzers)

### Steuerung
- Touchscreen (Vorgabe des Nutzers, die Tasten ersetzen den früheren linken Joystick):
  - Links zwei Tasten zum Halten, Vor und Zurück: Schub entlang der Schiffsnase
  - Rechts ein Joystick: 360-Grad-Stick, dreht das Schiff um die eigene Achse; die Nase zeigt dorthin, wohin der Stick zeigt,
    und bleibt nach dem Loslassen so stehen _(Annahme zur Umsetzung)_
- Die Eingabe muss präzise sein (Vorgabe des Nutzers)
- Pfeiltasten: hoch/runter = vor/zurück, links/rechts = drehen _(Annahme zur Belegung)_
- Tasten und Joystick sind immer sichtbar abgebildet; der Joystick als runder Sockel mit Knüppel (Vorgabe des Nutzers)

### Spielfigur
- Engel mit Locken, Flügeln, Heiligenschein und Kette, nach einem Bild des Nutzers; in Farbe und mit Bogen als Waffe
  (eigene Pixelgrafik, das Vorlagebild wird nicht verwendet). Ersetzt das Raumschiff.
- Bilder in `assets/player/`, gezeichnet von `tools/make_player.py`; Zusammenbau über `FIGURE` in `src/data/player.js`.
- Die Figur bleibt aufrecht und schaut zum Gegner; ein Pfeil um sie herum zeigt die Flugrichtung ("Nase") _(Annahme)_

### Waffe
- Feuert automatisch, es gibt keinen Feuerknopf.
- Schießt automatisch auf den nächstgelegenen Gegner, unabhängig von der Schiffsnase (Vorgabe des Nutzers).
- Nur auf Gegner im Bild; ohne Ziel wird nicht gefeuert _(Annahme)_
- Der Bogen zeigt auf den beschossenen Gegner, Schüsse sind Pfeile _(Annahme)_

### Gegner
- Können von allen Seiten kommen.
- Mit der Zeit werden sie mehr und stärker.
- Bilder aus dem Paket "Tiny Swords (Free Pack)" des Nutzers, rote Figuren, in `assets/enemies/`.
- Killcounter (Vorgabe des Nutzers): Totenkopf und Zahl links unter der Lebensleiste, zählt im ganzen Lauf und wird mitgespeichert _(Annahme zu Ort und Umfang)_
- Jeder Gegner hat eine eigene Lebensleiste über dem Kopf (Vorgabe des Nutzers).

### Blut (Vorgabe des Nutzers)
- Treffer spritzen, besiegte Gegner und Bosse hinterlassen Lachen, die nach 16 Sekunden verblasst sind; auch die Spielfigur blutet _(Annahme zum Umfang)_
- Schalter für Blut neben Musik und Geräuschen (Vorgabe des Nutzers), bleibt im Browser gespeichert (`halo-arrow-blood`).
  Aus: keine Flecken, Spritzer werden dunkle Splitter _(Annahme)_
- Pixelgrafik, dunkler als das Warnrot der Bosse. Werte in `src/data/blood.js`

### Gebiete und Endgegner
- 10 Levelgebiete, am Ende jedes Gebiets ein Endgegner.
- Ein Endgegner hat mehr Leben als die normalen Gegner zuvor.
- "Abschnitt" und "Gebiet" sind dasselbe, also 10 Endgegner insgesamt _(Annahme)_
- Der Endgegner erscheint nach Ablauf der Gebietszeit, 90 Sekunden _(Annahme)_
- Levelbosse stehen in `src/data/bosses.js`: große Figuren in anderen Farben, Bilder in `assets/bosses/`
- Angriffe (Ansturm, Kugelfächer, Kugelring, Rundschlag, Helfer rufen) werden rot am Boden angekündigt _(Annahme)_
- Nach dem Sieg über einen Boss: Feld leer, 70 % der Leben zurück, nächstes Gebiet _(Annahme)_

### Intro und Menü (Vorgabe des Nutzers)
- Intro mit dem Logo von dafaischd, Name des Studios: **dafaischd Games**; danach das Hauptmenü. Tippen überspringt das Intro.
- Hauptmenü: Spielen, So geht's; Pause-Taste im Spiel (Esc) mit Weiterspielen und Hauptmenü _(Annahme zum Umfang)_
- Verlässt man die Seite, pausiert das Spiel _(Annahme)_

### Ton (Vorgabe des Nutzers: Geräusche und Musik)
- Alles wird mit Web Audio erzeugt, keine Audiodateien. Geräusche in `src/data/sounds.js`, Musik als Noten in `src/data/music.js`.
- Musikstil: Orchester wie in großen Fantasy-Filmen (Wunsch des Nutzers war Filmmusik aus "Der Herr der Ringe"; die ist geschützt,
  daher eigene Melodien, nichts nachspielen); Menü, Gebiete und Bosskampf klingen verschieden _(Annahme)_
- Systeme schreiben nur Namen in `state.sounds`, `main.js` spielt und leert sie je Bild.
- Schalter für Musik und Geräusche oben rechts in Hauptmenü und Pause, Einstellung bleibt gespeichert _(Annahme)_
- Ton geht erst nach dem ersten Tippen an, das verlangen die Browser.

### Leveldesign
- Vorlage ist ein Foto des Nutzers von einer griechischen Bucht: türkises Meer, trockener Boden, Pfade, weiße Häuser (Vorgabe des Nutzers).
- Jedes Level hat Wege und Wände (Vorgabe des Nutzers). Eine Inselkarte je Gebiet, Werte in `src/data/maps.js`, gleicher `seed` = gleiche Karte.
- Mauern und Häuser halten Figuren, Pfeile und Kugeln auf; Meer, Büsche, Felsen und Bäume nur Figuren _(Annahme)_
- Gegner laufen um Hindernisse herum; geschossen wird nur auf Gegner, die keine Mauer verdeckt _(Annahme)_
- Tageslicht wandert von Mittag (Gebiet 1) bis Nacht (Gebiet 10) _(Annahme)_
- `systems/world.js` baut die Karte und beantwortet Fragen dazu, `render/world.js` malt sie einmal vor. Karten stehen nicht im `state`.

### Erfahrung und Level-up
- Besiegte Gegner lassen XP-Gems fallen, die der Spieler einsammelt.
- XP-Gems zeigen das Logo des Nutzers ("dafaischd") und strahlen, sobald sie auftauchen (Vorgabe des Nutzers).
  Bild `assets/gem/logo.png`, erzeugt von `tools/make_gem.py`; Werte in `GEM` in `src/data/player.js`.
- Beim Level-up leuchtet die Figur auf und steigt in einem goldenen Schein auf (Vorgabe des Nutzers), dazu die Fanfare.
  Werte in `ASCENT` in `src/data/player.js`, gezeichnet in `render/ascent.js`; erst danach erscheint die Auswahl _(Annahme)_
- Bei genug XP: Spiel pausiert, 3 zufällige Upgrades stehen zur Auswahl.
- Upgrades: mehr Schaden, schnellere Angriffe, mehr Tempo, mehr Leben.

### Spielende
- Sieg: Endgegner von Gebiet 10 besiegt.
- Niederlage: Leben auf 0; weiter am Anfang des zuletzt gespeicherten Gebiets, ohne Spielstand ab Gebiet 1 _(Annahme)_
- Upgrades gelten für den ganzen Lauf, auch über Gebiete hinweg _(Annahme)_

### Rekord (Vorgabe des Nutzers: im Hauptmenü)
- Bester Lauf nach besiegten Gegnern, mit erreichtem Gebiet; am Spielende "Neuer Rekord!" oder der bestehende Rekord _(Annahme zum Umfang)_
- Zählt auch bei Pause und Abbruch. Abgelegt wie der Spielstand: `halo-arrow-record` und `data/users/<id>/record`, der höhere gilt.

### Speichern (Vorgabe des Nutzers: nach jedem Gebiet)
- `systems/save.js` speichert beim Betreten eines neuen Gebiets; "Weiterspielen" im Hauptmenü lädt es. Der Sieg löscht den Spielstand.
- Ablage im Browser (`halo-arrow-save`) und im privaten Speicher des Kontos (`data/users/<id>/save`, Artifact-Fähigkeiten `db` und `user`); der neuere gilt.
- Das Format hängt nicht an `STATE_VERSION`. Ändert es sich, alte Spielstände (`FORMAT`) umwandeln statt verwerfen.

## App fürs iPhone (Vorgabe des Nutzers: verschicken und als App spielen)
- Home-Bildschirm-App (PWA): `python3 tools/make_app.py` baut `docs/` und `halo-arrow-app.zip`; `docs/` veröffentlicht GitHub Pages (öffentliches Projekt, Wunsch des Nutzers).
  Nie die E-Mail-Adresse oder private Daten des Nutzers einchecken, auch nicht als Commit-Autor. Beides ist erzeugt, nie von Hand ändern; nach jeder Spieländerung neu bauen.
- Zusätze der App-Fassung liegen in `tools/app/` (Installationsanleitung, Offline-Speicher, Schrift). Läuft nur über eine https-Adresse.
- Kein App Store und keine .ipa: das braucht Mac bzw. Xcode und einen bezahlten Apple-Entwicklerzugang.
- Ränder für Kamerainsel und Home-Balken: `systems/safearea.js` und `--safe-*` in `style.css`.

## Technik _(Annahme)_
- HTML5 Canvas und JavaScript (ES-Module), ohne Framework und ohne Build-Schritt
- Läuft im Handybrowser, Querformat; Pixelgrafik wird im Code gezeichnet
- Begrenzte Inselkarten (64 x 46 Felder), Kamera folgt dem Spieler

## Ordnerstruktur (Vorschlag)

```
index.html
style.css
assets/enemies/      Laufanimationen der Gegner
assets/bosses/       Lauf- und Angriffsanimationen der Levelbosse
assets/brand/        Logo für Intro und Menü
assets/gem/          Logo der XP-Gems
assets/world/        Büsche, Felsen, Bäume
assets/player/       Spielfigur: Körper, Flügel, Bogen, Pfeil
tools/               Skripte für Spielfigur und XP-Gem
src/
  main.js            Start und Spielschleife
  state.js           erzeugt den Spielzustand
  data/              reine Spielwerte, keine Logik
    player.js        Startwerte, XP-Kurve
    controls.js      Maße von Schubtasten und Joystick
    enemies.js       Gegnertypen
    bosses.js        10 Endgegner
    areas.js         10 Gebiete
    maps.js          10 Inselkarten, Feldarten
    blood.js         Blutmengen, Farben
    sounds.js        Geräusche
    music.js         Musikstücke, Lautstärken
    types.js         Gegner und Bosse zusammen
    upgrades.js      Upgrades
  systems/           Logik, je Datei eine Aufgabe
    input.js         Joysticks und Pfeiltasten -> { thrust, aim, turn }
    movement.js      Schiff, Kamera
    weapons.js       Autofeuer
    spawner.js       Gegnerwellen, Start des Bosskampfs
    bosses.js        Bossangriffe, Kugeln, Gebietswechsel, Sieg
    collision.js     Schüsse, Schaden am Schiff
    enemies.js       Gegnerbewegung
    world.js         Kartenaufbau, Wände, Sichtlinien, Wegfindung
    particles.js     Explosionen, Triebwerksspur
    blood.js         Blutspritzer und Flecken
    safearea.js      verdeckte Ränder des Handys
    math.js          Glättung, Winkel
    save.js          Spielstand, Rekord
    progression.js   XP, Level-up
  audio/
    audio.js         Mischpult, Geräusche, Schalter
    music.js         spielt die Noten
  render/
    renderer.js      Welt, Kamera
    sprites.js       Pixelgrafik
    world.js         malt Karte, Häuser, Meer
    blood.js         malt Blut
    ascent.js        Aufleuchten und Schein beim Level-up
    ui.js            Anzeige, Joysticks
    menu.js          Upgrade-Auswahl
    screens.js       Intro, Hauptmenü, Pause
```

## Datenmodell (Vorschlag)

Feste Spielwerte (`data/`):

```js
enemyType = { hp, speed, damage, radius, xp, behavior, image }
boss      = { name, hp, speed, damage, radius, xp, pause, attacks: [{ kind, ... }], image }
area      = { name, duration, bossId, enemies: [{ id, from, weight }],
              spawnInterval: { start, end }, hpFactor, damageFactor, hpGrowth }
upgrade   = { id, name, stat, add, heal, maxLevel, unit }
```

Laufender Zustand (`state.js`):

```js
state = {
  phase,             // 'menu' | 'ready' | 'playing' | 'paused' | 'levelup' | 'gameover' | 'victory'
  areaIndex, areaTime,
  player: { x, y, angle, vx, vy, spin, thrust, turn, aim, gunAngle, hp, level, xp, xpToNext,
            stats: { maxHp, damage, fireRate, speed },
            upgrades: {} },          // upgradeId -> Stufe
  enemies: [],       // { typeId, x, y, hp, damage, boss? }, der Levelboss steht mit in der Liste
  bossActive,        // Bosskampf läuft
  shots: [],         // Kugeln der Bosse
  bullets: [],       // { x, y, vx, vy, damage, fromPlayer, life }
  gems: [],          // { x, y, value }
  upgradeChoices: [] // 3 Upgrade-IDs beim Level-up
}
```

Der tatsächliche Aufbau steht in `src/state.js`. Ändert er sich, dort `STATE_VERSION` erhöhen.

## Regeln für den Code
- Spielwerte stehen nur in `data/`, nie fest in der Logik.
- Systeme verändern `state`; `render/` liest ihn nur.
- `input.read()` liefert `thrust` (Schubtasten, Pfeiltasten hoch/runter), `aim` (rechter Stick) und `turn` (Tasten links/rechts).
- Feste Rechenschritte, damit das Spiel auf jedem Gerät gleich schnell läuft.
- Beim Level-up steht die Spielwelt komplett still.
