// Offline spielen: alle Dateien landen beim ersten Öffnen auf dem Gerät
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});

// Auf iPhone und iPad im Browser geöffnet: zeigen, wie daraus eine App wird
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installed = navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
if (apple && !installed) {
  const guide = document.getElementById('install');
  guide.hidden = false;
  document.getElementById('install-skip').addEventListener('click', () => { guide.hidden = true; });
}
