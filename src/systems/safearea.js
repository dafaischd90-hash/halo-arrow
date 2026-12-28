// Bereiche, die Kamerainsel, runde Ecken und Home-Balken des Handys verdecken, in CSS-Pixeln.
// Die Werte kommen aus den Variablen --safe-* in style.css; im normalen Browser sind sie 0.
export const safe = { top: 0, right: 0, bottom: 0, left: 0 };

function measure() {
  const style = getComputedStyle(document.documentElement);
  for (const side of Object.keys(safe)) safe[side] = parseFloat(style.getPropertyValue(`--safe-${side}`)) || 0;
}
measure();
// iOS kennt die neuen Werte nach dem Drehen manchmal erst etwas später
addEventListener('resize', () => { measure(); setTimeout(measure, 300); });
addEventListener('load', measure);
