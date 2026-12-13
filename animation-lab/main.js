import '../src/memory-motion-keyframes.css';
import './style.css';
import '../src/constellation-layout.css';
import { constellationPhotos, motionPhotos } from '../src/memory-motion.js';
const categories = {orbit: 'Loading', constellation: 'Empty state', first: 'Transition'};
const stage = document.querySelector('#preview');
const photoGroup = document.querySelector('#photos');
const empty = document.querySelector('#empty');
const constellationHeading = document.querySelector('#constellation-heading');
const firstMemoryHeading = document.querySelector('#first-memory-heading');
const editor = document.querySelector('#editor');
const add = document.querySelector('#add');
const editorTitle = document.querySelector('#editor-title');
const form = document.querySelector('#memory-form');
const title = document.querySelector('#preview-title');
const category = document.querySelector('#preview-category');
const choices = [...document.querySelectorAll('nav [data-variant]')];
const canRespondToPointer = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
let current = choices[0];

function resetPointer() {
  stage.style.removeProperty('--pointer-x');
  stage.style.removeProperty('--pointer-y');
}

function replay() {
  const variant = current.dataset.variant;
  stage.dataset.variant = variant;
  stage.dataset.view = 'empty';
  empty.hidden = variant === 'orbit';
  constellationHeading.hidden = variant !== 'constellation';
  firstMemoryHeading.hidden = variant !== 'first';
  empty.inert = false;
  editor.hidden = variant !== 'first';
  editor.inert = true;
  add.hidden = variant !== 'first';
  form.reset();
  resetPointer();
  const photos = variant === 'constellation' ? constellationPhotos : motionPhotos;
  photoGroup.replaceChildren(...photos.map(({src, style, compact}) => {
    const card = document.createElement('div');
    card.className = variant === 'constellation' ? 'photo constellation-photo' : 'photo';
    if (compact) card.dataset.compact = 'true';

    for (const [name, value] of Object.entries(style)) {
      if (value !== undefined) card.style.setProperty(name, value);
    }
    const image = new Image();
    image.alt = '';
    image.src = src;
    card.append(image);
    return card;
  }));
}

for (const choice of choices) {
  choice.addEventListener('click', () => {
    current.setAttribute('aria-pressed', 'false');
    current = choice;
    current.setAttribute('aria-pressed', 'true');
    title.textContent = current.textContent;
    category.textContent = categories[current.dataset.variant];
    replay();
  });
}

document.querySelector('#replay').addEventListener('click', replay);
add.addEventListener('click', () => {
  stage.dataset.view = 'form';
  editor.inert = false;
  editorTitle.focus();
  empty.inert = true;
  resetPointer();
});
document.querySelector('#back').addEventListener('click', () => {
  stage.dataset.view = 'empty';
  empty.inert = false;
  add.focus();
  editor.inert = true;
});
form.addEventListener('submit', event => event.preventDefault());

stage.addEventListener('pointermove', event => {
  if (current.dataset.variant !== 'constellation' || !canRespondToPointer.matches || event.pointerType === 'touch') return;
  const bounds = stage.getBoundingClientRect();
  stage.style.setProperty('--pointer-x', (event.clientX - bounds.left) / bounds.width * 2 - 1);
  stage.style.setProperty('--pointer-y', (event.clientY - bounds.top) / bounds.height * 2 - 1);
});
stage.addEventListener('pointerleave', resetPointer);
canRespondToPointer.addEventListener('change', resetPointer);
replay();
