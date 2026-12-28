import { ENEMIES } from './enemies.js';
import { BOSSES } from './bosses.js';

// Alles, was in state.enemies stehen kann: normale Gegner und Levelbosse
export const TYPES = { ...ENEMIES, ...BOSSES };
