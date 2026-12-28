// Offline spielen: alle Dateien landen beim ersten Öffnen auf dem Gerät
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
navigator.storage?.persist?.().catch(() => {});

// Auf iPhone und iPad im Browser geöffnet: zeigen, wie daraus eine App wird
const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
const installed = navigator.standalone === true || matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches;
if (apple && !installed) {
  const guide = document.getElementById('install');
  guide.hidden = false;
  // Andere Browser und die Fenster in Apps wie WhatsApp oder Claude: erst nach Safari wechseln
  const agent = navigator.userAgent, safari = /Version\/[\d.]+.*Safari\//.test(agent) && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA\//.test(agent);
  const copy = document.getElementById('install-copy');
  document.getElementById('install-safari').hidden = !safari;
  document.getElementById('install-other').hidden = copy.hidden = safari;
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(location.href); copy.textContent = 'Link kopiert'; }
    catch { prompt('Diesen Link kopieren:', location.href); }
  });
  document.getElementById('install-skip').addEventListener('click', () => { guide.hidden = true; });
}
