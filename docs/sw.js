// Speichert das ganze Spiel auf dem Gerät. VERSION und FILES setzt tools/make_app.py ein;
// eine neue Version wird im Hintergrund geladen und gilt ab dem nächsten Start.
const VERSION = 'halo-arrow-a0c782272b41';
const FILES = ["./", "assets/bosses/archer-blue-attack.png", "assets/bosses/archer-blue-run.png", "assets/bosses/archer-purple-attack.png", "assets/bosses/archer-purple-run.png", "assets/bosses/lancer-black-attack.png", "assets/bosses/lancer-black-run.png", "assets/bosses/lancer-purple-attack.png", "assets/bosses/lancer-purple-run.png", "assets/bosses/monk-purple-attack.png", "assets/bosses/monk-purple-run.png", "assets/bosses/monk-yellow-attack.png", "assets/bosses/monk-yellow-run.png", "assets/bosses/pawn-black-attack.png", "assets/bosses/pawn-black-run.png", "assets/bosses/pawn-yellow-attack.png", "assets/bosses/pawn-yellow-run.png", "assets/bosses/warrior-black-attack.png", "assets/bosses/warrior-black-run.png", "assets/bosses/warrior-blue-attack.png", "assets/bosses/warrior-blue-run.png", "assets/brand/dafaischd.png", "assets/enemies/archer.png", "assets/enemies/lancer.png", "assets/enemies/monk.png", "assets/enemies/pawn.png", "assets/enemies/warrior.png", "assets/gem/logo.png", "assets/player/arrow.png", "assets/player/body.png", "assets/player/bow.png", "assets/player/wing.png", "assets/world/props.png", "icon-180.png", "icon-192.png", "icon-512.png", "install.js", "manifest.webmanifest", "src/audio/audio.js", "src/audio/music.js", "src/data/areas.js", "src/data/blood.js", "src/data/bosses.js", "src/data/controls.js", "src/data/enemies.js", "src/data/maps.js", "src/data/music.js", "src/data/player.js", "src/data/sounds.js", "src/data/types.js", "src/data/upgrades.js", "src/main.js", "src/render/ascent.js", "src/render/blood.js", "src/render/menu.js", "src/render/renderer.js", "src/render/screens.js", "src/render/sprites.js", "src/render/ui.js", "src/render/world.js", "src/state.js", "src/systems/blood.js", "src/systems/bosses.js", "src/systems/collision.js", "src/systems/enemies.js", "src/systems/input.js", "src/systems/math.js", "src/systems/movement.js", "src/systems/particles.js", "src/systems/progression.js", "src/systems/safearea.js", "src/systems/save.js", "src/systems/spawner.js", "src/systems/weapons.js", "src/systems/world.js", "style.css", "vt323.woff2"];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((cache) => cache.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('halo-arrow-') && k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (cache) =>
    await cache.match(e.request.mode === 'navigate' ? './' : e.request, { ignoreSearch: true }) ?? fetch(e.request)));
});
