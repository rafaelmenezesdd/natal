import { concepts, words, palette } from './art.js';

const select = (selector) => document.querySelector(selector);
const strip = select('#strip');
const viewer = select('#viewer');
const guide = select('#guide');
const hero = select('#hero');
const large = select('#large');
const download = select('#download');
const languages = document.querySelectorAll('.languages button');
const artPath = (concept) => 'art/' + concept.id + '.webp';
const languageParam = new URL(location.href).searchParams.get('lang');
let language = languageParam === 'en' ? 'en' : 'pt';
let index = 0;

const thumbnails = concepts.map((concept, position) => {
  const button = document.createElement('button');
  const image = new Image();
  image.alt = '';
  image.src = artPath(concept);
  image.decoding = 'async';
  image.fetchPriority = 'low';
  button.append(image);
  button.addEventListener('click', () => show(position));
  strip.append(button);
  return button;
});

function renderArt() {
  const concept = concepts[index];
  const [title, description] = concept[language];
  const path = artPath(concept);
  document.title = title + ' · ' + words[language].concept + ' · Christmas Delivery Chaos';
  select('h1').textContent = title;
  select('#description').textContent = description;
  select('#number').textContent = String(index + 1).padStart(2, '0');
  select('#viewer-heading').textContent = title;
  hero.alt = title;
  large.alt = title;
  download.href = path;
  download.download = concept.id + '.webp';
  if (hero.getAttribute('src') !== path) {
    hero.src = path;
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      hero.animate([{ opacity: 0.45 }, { opacity: 1 }], { duration: 250 });
    }
  }
  if (viewer.open) large.src = path;

  thumbnails.forEach((button, position) => {
    button.setAttribute('aria-current', String(position === index));
    button.title = concepts[position][language][0];
    button.setAttribute('aria-label', button.title);
  });
  const active = thumbnails[index];
  const center = active.offsetLeft + (active.offsetWidth - strip.clientWidth) / 2;
  strip.scrollLeft = center;
}

function show(position) {
  index = (position + concepts.length) % concepts.length;
  const url = new URL(location.href);
  url.hash = concepts[index].id;
  history.replaceState(null, '', url);
  renderArt();
}

function readLocation() {
  index = Math.max(
    0,
    concepts.findIndex((item) => item.id === location.hash.slice(1)),
  );
  renderArt();
}

function translate() {
  const labels = words[language];
  const params = new URLSearchParams(location.search);
  params.set('lang', language);
  select('#play-link').href = select('.brand').href = './?' + params;
  select('#play-link').textContent = language === 'pt' ? 'Jogar' : 'Play';
  document.documentElement.lang = language === 'pt' ? 'pt-BR' : 'en';
  document.querySelectorAll('[data-word]').forEach((element) => {
    element.textContent = labels[element.dataset.word];
  });
  document.querySelectorAll('[data-move]').forEach((button) => {
    button.setAttribute('aria-label', button.dataset.move === '1' ? labels.next : labels.prev);
  });
  document
    .querySelectorAll('.close')
    .forEach((button) => button.setAttribute('aria-label', labels.close));
  select('#zoom').setAttribute('aria-label', labels.zoom);
  strip.setAttribute('aria-label', labels.strip);
  select('.languages').setAttribute('aria-label', labels.language);
  languages.forEach((button) =>
    button.setAttribute('aria-pressed', String(button.lang.startsWith(language))),
  );
  const colors = palette.map((hex, position) => {
    const swatch = document.createElement('li');
    swatch.style.setProperty('--sample', hex);
    swatch.textContent = labels.colorNames[position];
    const code = document.createElement('code');
    code.textContent = hex;
    swatch.append(code);
    return swatch;
  });
  select('#palette').replaceChildren(...colors);
}

languages.forEach((button) =>
  button.addEventListener('click', () => {
    language = button.lang.slice(0, 2);
    const url = new URL(location.href);
    url.searchParams.set('lang', language);
    history.replaceState(null, '', url);
    translate();
    renderArt();
  }),
);

select('#zoom').addEventListener('click', () => {
  large.src = hero.src;
  viewer.showModal();
});
select('#guide-open').addEventListener('click', () => guide.showModal());
document.querySelectorAll('dialog').forEach((dialog) => {
  dialog.querySelector('.close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog && !dialog.matches(':hover')) dialog.close();
  });
});
document.querySelectorAll('[data-move]').forEach((button) => {
  button.addEventListener('click', () => show(index + Number(button.dataset.move)));
});
window.addEventListener('keydown', (event) => {
  if (guide.open || event.altKey || event.metaKey || event.ctrlKey) return;
  if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
  event.preventDefault();
  show(index + (event.key === 'ArrowRight' ? 1 : -1));
  if (strip.contains(document.activeElement)) thumbnails[index].focus({ preventScroll: true });
});
window.addEventListener('hashchange', readLocation);

for (const image of [hero, large]) {
  let start;
  image.addEventListener('touchstart', (event) => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  });
  image.addEventListener(
    'touchend',
    (event) => {
      if (!start || event.touches.length) return;
      const dx = event.changedTouches[0].clientX - start.clientX;
      const dy = event.changedTouches[0].clientY - start.clientY;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        if (event.cancelable) event.preventDefault();
        show(index + (dx < 0 ? 1 : -1));
      }
    },
    { passive: false },
  );
}

translate();
readLocation();
