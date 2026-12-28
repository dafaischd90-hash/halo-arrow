# Maskenwerkstatt (Arbeitstitel)

Simulator einer Werkstatt für handgeschnitzte Fasnachtsmasken aus Holz.

**Status: Konzept. Es wird erst gebaut, wenn der Nutzer "ok" sagt.**

Eigenständiges Spiel. Die `CLAUDE.md` im Hauptordner gehört zu "Halo & Arrow"; deren Spielkonzept, Ordnerstruktur
und Codestand gelten hier nicht. Kein Code wird zwischen beiden Spielen geteilt.
Das Projekt ist öffentlich: nie E-Mail-Adresse oder private Daten des Nutzers einchecken.

Einträge mit _(Annahme)_ stammen nicht vom Nutzer, sondern sind Vorschläge und dürfen geändert werden.

## Spielkonzept

### Kern (Vorgaben des Nutzers)
- Der Spieler repariert, bemalt und restauriert Holzmasken selbst in seiner Werkstatt.
- Zu jedem Auftrag gibt es das Original als Bild: So muss die Maske am Ende aussehen.
- Zwei Arten von Aufträgen: **Neuanfertigung** aus einem Stück Holz und **Erneuerung** einer alten, gebrauchten Maske.
- Holz, Farben und Utensilien gehen zur Neige bzw. nutzen sich ab und werden über einen PC im Spiel nachbestellt.
- Nach Abschluss zeigt eine Prozentzahl, wie nah das Ergebnis am Optimum ist; danach richtet sich das Geld.
- Eine Neuanfertigung wird höher vergütet als eine kleine Reparatur.
- Viel Tiefe und Geschick.
- "fast achte holzmasken" in der Idee des Nutzers ist als "Fasnacht-Holzmasken" verstanden _(Annahme)_

### Ablauf
1. Am PC einen Auftrag annehmen: Vorlagebild, Anforderungen, Lohn, Frist.
2. Material prüfen, Fehlendes bestellen, Lieferung abwarten.
3. An der Werkbank arbeiten, das Original jederzeit neben der Maske einblendbar.
4. Abgeben: Prozentanzeige mit Aufschlüsselung, dann Geld und Ruf.
5. Geld in Material, bessere Werkzeuge und Werkstatt stecken; mit dem Ruf kommen schwierigere Aufträge _(Annahme)_

### Arbeitsschritte und Geschick _(Annahme)_
Jeder Schritt ist Handarbeit mit dem Finger oder der Maus, kein Knopf, der die Arbeit erledigt.

| Schritt | Worauf es ankommt | Typischer Fehler |
|---|---|---|
| Rohling wählen | Holzart, Größe, Maserung, Äste | Ast an der Nase |
| Grob aushauen | viel Holz weg, Reserve lassen | zu tief: Holz ist weg |
| Schnitzen | Eisen, Druck, Richtung zur Faser | gegen die Faser: Holz reißt aus |
| Schleifen | Körnung von grob nach fein | feine Kanten verschliffen |
| Grundieren | gleichmäßig, trocknen lassen | Farbe wird fleckig |
| Bemalen | Farbton mischen, Pinsel, saubere Kanten | auf nasser Farbe gemalt: verschmiert |
| Lackieren | dünn und gleichmäßig | Nasen und matte Stellen |

Nur bei Erneuerungen kommen davor:

| Schritt | Worauf es ankommt | Typischer Fehler |
|---|---|---|
| Untersuchen | alle Schäden finden: Risse, Wurmlöcher, Abplatzer, fehlende Teile | Schaden übersehen, Punktabzug |
| Reinigen, alte Farbe lösen | nur Schmutz und lose Farbe | gesunde Farbe zerstört |
| Kitten, leimen, Holz einsetzen | Fuge füllen, Trockenzeit, danach angleichen | Kante bleibt sichtbar |

- Was weggeschnitzt ist, bleibt weg. Retten lässt es sich nur mit Kitt oder eingesetztem Holz, das kostet Material und Punkte.
- Werkzeuge werden stumpf: schlechterer Schnitt, höheres Risiko für Ausrisse. Schärfen hilft, bis das Werkzeug ersetzt werden muss.
- Lernhilfen für den Anfang: Umriss auf dem Holz und eine Anzeige "hier ist noch zu viel Holz". Bei schweren Aufträgen fehlen sie.

### Aufträge _(Annahme zu Stufen und Zahlen)_
Grundlohn mal Schwierigkeit der Maske. Alle Zahlen sind Startwerte zum Ausprobieren.

| Art | Beispiel | Grundlohn |
|---|---|---|
| Kleine Reparatur | Riss kitten, Farbe ausbessern | 80 € |
| Restaurierung | fehlende Nase ergänzen, neu bemalen | 250 € |
| Neuanfertigung | ganze Maske aus dem Block | 700 € |

- Mehrere Aufträge gleichzeitig möglich, damit Trockenzeiten sinnvoll genutzt werden.
- Verspätung kostet Lohn und Ruf, der Auftrag platzt aber nicht sofort.

### Bewertung _(Annahme zur Rechenweise)_
- Verglichen wird die Maske mit den Daten, aus denen auch das Vorlagebild entsteht. Bild und Bewertung können sich so nie widersprechen.
- Teilnoten: Form, Bemalung, Oberfläche; bei Erneuerungen zusätzlich Schäden behoben und Erhalt der unbeschädigten Stellen.
- Gezählt wird der Fortschritt gegenüber dem Anfangszustand: Unverändert abgeben ergibt 0 %, auch wenn die alte Maske schon ähnlich aussieht.
- Kleine Abweichungen liegen in einer Toleranz, 100 % ist für Menschen erreichbar.
- Auszahlung: unter 40 % kein Lohn und Nacharbeit angeboten, darüber anteilig, ab 90 % Trinkgeld.
- Zum Schluss Original und Ergebnis nebeneinander, Abweichungen farbig markiert.

### PC in der Werkstatt
- Bestellen von Holz, Farbe und Utensilien (Vorgabe des Nutzers).
- Bereiche: Aufträge, Laden, Lager, Konto _(Annahme)_
- Bestellungen brauchen Lieferzeit, Express kostet mehr _(Annahme)_
- Holzarten: Linde (Klassiker, gut zu schnitzen), Erle, Ahorn (hart, feine Details), Zirbe (weich, viele Äste) _(Annahme)_

### Zeit und Geld _(Annahme)_
- Die Spielzeit läuft nur in der Werkstatt und kann vorgespult werden, etwa beim Trocknen. Bei geschlossenem Spiel steht sie.
- Kein "Game over": Ohne Geld gibt es immer eine kleine Reparatur, bei der der Kunde das Material stellt.
- Gespeichert wird automatisch, auch mitten in der Arbeit.

### Masken
- Eigene Entwürfe, etwa Hexe, Teufel, Narr, Wilder Mann, Tier. Keine Masken echter Narrenzünfte nachbauen, die sind oft geschützt _(Annahme)_

## Technik _(Annahme)_
- Browser, Handy im Querformat und PC, JavaScript (ES-Module) ohne Build-Schritt; 3D mit three.js, lokal beigelegt.
- **Die Maske ist ein Höhenfeld:** ein Raster, das je Punkt die Holzhöhe speichert, dazu je Punkt Farbe, Feuchte und Zustand.
  - Schnitzen senkt Höhen, Kitten hebt sie, Bemalen ändert die Farbschicht, Höhe 0 ist ein Loch (Augen, Mund).
  - In 3D gezeichnet: die Maske lässt sich drehen, Licht zeigt die Schnitzspuren.
  - Neuanfertigung und Erneuerung nutzen dieselben Daten, nur der Anfangszustand ist anders.
  - Grenze: keine Hinterschneidungen. Hörner und Ohren sind eigene Teile, die angeleimt werden. Die Rückseite wird nicht geschnitzt.
- Raster zu Beginn 256 x 256; vor allem anderen auf dem Handy des Nutzers auf flüssiges Arbeiten prüfen.

## Datenstruktur (Vorschlag)

### Feste Spielwerte (`src/data/`)

```js
wood      = { id, name, price, hardness, tearRisk, knots, color }
paint     = { id, name, price, color, amountMl, dryMinutes, coverage }
tool      = { id, name, price, kind, radius, depth, profile, wear, sharpenable }
                                   // kind: 'carve' | 'sand' | 'brush' | 'clean' | 'fill'
supply    = { id, name, price, kind, amount, dryMinutes }  // Kitt, Leim, Grundierung, Lack, Schleifpapier
mask      = { id, name, difficulty, shape, parts, paintLayers, finish, details }  // daraus entsteht das Original
damage    = { id, name, kind, size, repairSteps }          // Riss, Wurmloch, Abplatzer, fehlendes Teil, Schmutz
orderType = { id, name, basePay, steps, deadlineDays, minReputation, weights }  // weights: Gewicht der Teilnoten
economy   = { startMoney, payFrom, tipFrom, lateFactor, deliveryDays, expressFactor }
```

### Laufender Zustand (`src/state.js`)

```js
state = {
  version,
  screen,                    // 'menu' | 'workshop' | 'bench' | 'pc' | 'result'
  clock: { day, minute, speed },
  money, reputation,

  inventory: {
    woods:    [],            // { uid, woodId, grainSeed }   jedes Stück ist einzigartig
    paints:   {},            // paintId -> Restmenge in ml
    supplies: {},            // supplyId -> Restmenge
    tools:    []             // { uid, toolId, sharpness, condition }
  },
  deliveries: [],            // { items: [{ kind, id, count }], arrivesAt }

  orders: [],                // { id, typeId, maskId, seed, customer, pay, dueAt, status, workpieceId }
                             // status: 'offered' | 'accepted' | 'done'
  workpieces: {},            // workpieceId -> Werkstück
  bench: { workpieceId, toolUid, paintMix, view: { rotX, rotY, zoom }, showOriginal },
  history: []                // { orderId, scores, paid, day }
}
```

### Werkstück

```js
workpiece = {
  id, orderId, woodId, grainSeed,
  size,                      // Kantenlänge des Rasters
  layers: {                  // je ein Wert pro Rasterpunkt
    height:  Uint16Array,    // Holzhöhe, 0 = Loch
    filler:  Uint8Array,     // Kitt oder eingesetztes Holz
    rough:   Uint8Array,     // Rauheit, Ausrisse
    dirt:    Uint8Array,     // Schmutz
    primer:  Uint8Array,     // Grundierung
    paint:   Uint8Array,     // Farbe RGBA, 4 Werte je Punkt, A = Deckung
    wet:     Uint8Array,     // Feuchte
    varnish: Uint8Array      // Lack
  },
  parts:   [],               // { partId, attached, fit }  Hörner, Ohren
  damages: []                // { damageId, x, y, size, found, repaired }
}

scores = { shape, paint, surface, repair, preserve, total }   // je 0 bis 100, repair/preserve nur bei Erneuerung
```

- Original und Anfangszustand werden nicht gespeichert, sondern aus `maskId` und `seed` jederzeit gleich neu berechnet.
- Spielstand in IndexedDB, weil die Raster für `localStorage` zu groß sind. Rastergröße und `version` gehören mit hinein;
  ändert sich das Format, alte Spielstände umwandeln statt verwerfen.

## Ordnerstruktur (Vorschlag)

```
maskenwerkstatt/
  CLAUDE.md
  index.html
  style.css
  lib/                 three.js
  assets/              Bilder, Holz- und Werkstatttexturen
  src/
    main.js            Start und Spielschleife
    state.js           erzeugt den Spielzustand
    data/              reine Spielwerte, keine Logik
      woods.js  paints.js  tools.js  supplies.js
      masks.js  damages.js  orders.js  economy.js
    mask/              alles rund ums Höhenfeld
      workpiece.js     Werkstück anlegen
      build.js         Original aus den Maskendaten erzeugen
      age.js           Schäden auf eine Maske legen
    systems/           Logik, je Datei eine Aufgabe
      input.js         Finger und Maus -> Striche { x, y, druck, richtung }
      carving.js  sanding.js  painting.js  repair.js
      drying.js        Trocknen
      orders.js        Aufträge erzeugen, annehmen, abgeben
      shop.js          Bestellen, Liefern, Lager
      scoring.js       Vergleich mit dem Original
      clock.js  save.js
    render/            liest den Zustand nur
      maskView.js  workshop.js  original.js  effects.js
    ui/                bench.js  pc.js  result.js  menu.js
```

## Regeln für den Code
- Spielwerte stehen nur in `data/`, nie fest in der Logik.
- Systeme verändern `state`; `render/` und `ui/` lesen ihn nur und melden Eingaben an die Systeme.
- Striche werden zwischen zwei Eingabepunkten aufgefüllt, damit schnelle Bewegungen keine Lücken lassen.
- Nach einem Strich nur den veränderten Ausschnitt neu berechnen.

## Reihenfolge beim Bauen (Vorschlag)
1. **Werkbank:** eine Maske aus dem Block schnitzen, drehen, mit dem Original vergleichen. Fühlt sich das gut an? Erst dann weiter.
2. Schleifen, Grundieren, Bemalen und Prozentanzeige.
3. Schäden und Erneuerung alter Masken.
4. PC: Aufträge, Laden, Lager, Lieferungen, Geld, Speichern.
5. Mehr Masken und Werkzeuge, Ruf, Ton, Feinschliff.
