// Intro, Hauptmenü und Pause. Die Bildschirme stehen in index.html, hier liegt nur ihr Ablauf.
const INTRO_TIME = 3400;     // ms bis zum Menü, passend zur Animation in style.css
const FADE_TIME = 500;

export function playIntro(root, onDone) {
  let done = false;
  function finish(e) {
    if (done) return;
    done = true;
    e?.preventDefault();
    clearTimeout(timer);
    removeEventListener('keydown', finish);
    root.classList.add('leaving');
    setTimeout(() => { root.hidden = true; }, FADE_TIME);
    onDone(!!e);
  }
  const timer = setTimeout(finish, INTRO_TIME);
  root.hidden = false;
  root.addEventListener('click', finish);
  addEventListener('keydown', finish);
}

// Pfeiltasten wandern durch die Knöpfe eines offenen Bildschirms
export function createScreen(root) {
  const buttons = () => [...root.querySelectorAll('button')].filter((b) => b.offsetParent !== null);
  addEventListener('keydown', (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (root.hidden || !step) return;
    const list = buttons(), now = list.indexOf(document.activeElement);
    list[now < 0 ? 0 : (now + step + list.length) % list.length]?.focus();
  });
  return {
    get open() { return !root.hidden; },
    show() { root.hidden = false; root.focus({ preventScroll: true }); },
    hide() { root.hidden = true; },
  };
}
