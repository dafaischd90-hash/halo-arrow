import { createIcon } from './sprites.js';

const LOCK = 350;      // ms: ein Daumen, der gerade noch lenkt, soll nichts auswählen

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

// Auswahl beim Level-up: antippen, Pfeiltasten + Enter oder Tasten 1 bis 3
export function createLevelUpMenu(root, onChoose) {
  const title = root.querySelector('h2'), list = root.querySelector('.cards');
  let shownAt = 0;

  function choose(id) {
    if (performance.now() - shownAt < LOCK) return;
    root.hidden = true;
    onChoose(id);
  }

  addEventListener('keydown', (e) => {
    if (root.hidden) return;
    const cards = [...list.children];
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (step) {
      const now = cards.indexOf(document.activeElement);
      const next = now < 0 ? (step > 0 ? 0 : cards.length - 1) : (now + step + cards.length) % cards.length;
      cards[next].focus();
    } else if (!e.repeat && cards[e.key - 1]) cards[e.key - 1].click();
    else if (e.repeat && e.key === 'Enter') e.preventDefault();
  });

  return {
    get open() { return !root.hidden; },
    show(level, choices) {
      title.textContent = `Level ${level}`;
      list.replaceChildren(...choices.map((c) => {
        const card = element('button', 'card');
        card.type = 'button';
        card.dataset.id = c.id;
        const icon = createIcon(c.id);
        icon.setAttribute('aria-hidden', 'true');
        const text = element('span', 'text');
        text.append(
          element('strong', '', c.name),
          element('span', 'value', `${Math.round(c.from)} → ${Math.round(c.to)}`),
          element('span', 'unit', c.unit),
        );
        const pips = element('span', 'pips');
        pips.setAttribute('aria-label', `Stufe ${c.level} von ${c.maxLevel}`);
        for (let i = 1; i <= c.maxLevel; i++) pips.append(element('i', i < c.level ? 'full' : i === c.level ? 'next' : ''));
        text.append(pips);
        card.append(icon, text);
        card.addEventListener('click', () => choose(c.id));
        return card;
      }));
      root.hidden = false;
      shownAt = performance.now();
      root.focus({ preventScroll: true });     // keine Karte wirkt vorausgewählt
    },
  };
}
