// add wird auf den Wert stat in player.stats gerechnet, heal füllt zusätzlich Leben auf.
export const UPGRADES = [
  { id: 'damage', name: 'Mehr Schaden', stat: 'damage', add: 3, maxLevel: 15, unit: 'Schaden je Schuss' },
  { id: 'fireRate', name: 'Schnellere Angriffe', stat: 'fireRate', add: 1, maxLevel: 7, unit: 'Schüsse pro Sekunde' },
  { id: 'speed', name: 'Mehr Tempo', stat: 'speed', add: 26, maxLevel: 6, unit: 'Flugtempo' },
  { id: 'maxHp', name: 'Mehr Leben', stat: 'maxHp', add: 25, heal: 50, maxLevel: 12, unit: 'Leben, heilt 50' },
];
