// Nähert sich dem Ziel unabhängig von der Schrittweite.
export const approach = (from, to, response, dt) => to + (from - to) * Math.exp(-response * dt);

// Kürzester Weg zwischen zwei Winkeln, -π bis π
export const angleDiff = (to, from) => Math.atan2(Math.sin(to - from), Math.cos(to - from));
