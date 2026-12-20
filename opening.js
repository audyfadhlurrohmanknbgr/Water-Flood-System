const hero = document.getElementById('beranda');
const start = document.getElementById('mulai');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let opening = false;

start.addEventListener('click', event => {
  if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || reducedMotion.matches) return;
  event.preventDefault();
  if (opening) return;
  opening = true;
  hero.classList.add('opening');
  window.setTimeout(() => window.location.assign(start.href), 760);
});

window.addEventListener('pageshow', () => {
  opening = false;
  hero.classList.remove('opening');
});

if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && !reducedMotion.matches) {
  hero.addEventListener('pointermove', event => {
    const bounds = hero.getBoundingClientRect();
    hero.style.setProperty('--parallax-x', ((event.clientX - bounds.left) / bounds.width - .5) * -22 + 'px');
    hero.style.setProperty('--parallax-y', ((event.clientY - bounds.top) / bounds.height - .5) * -14 + 'px');
  });
  hero.addEventListener('pointerleave', () => {
    hero.style.removeProperty('--parallax-x');
    hero.style.removeProperty('--parallax-y');
  });
}

