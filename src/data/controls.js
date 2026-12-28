// Bedienelemente auf dem Bildschirm, in CSS-Pixeln. Eingabe und Zeichnen nutzen dieselben Maße.
export const STICK = {
  range: 56,              // Weg bis Vollausschlag
  aimDeadZone: 0.22,      // nahe der Mitte ist die Richtung zu ungenau zum Zielen
};

const BUTTON = { width: 112, height: 86, gap: 10, margin: 22 };
export const BUTTON_REACH = 34;      // so weit neben den Tasten zählt der Daumen noch

// Schubtasten unten links: Vor über Zurück
// safe: verdeckte Ränder des Geräts, siehe systems/safearea.js
export function thrustButtons(height, safe) {
  const { width: w, height: h, gap, margin } = BUTTON;
  const x = Math.max(margin, safe.left + 8), backY = height - Math.max(margin, safe.bottom + 8) - h;
  return [
    { dir: 1, label: 'Vor', x, y: backY - gap - h, w, h },
    { dir: -1, label: 'Zurück', x, y: backY, w, h },
  ];
}
