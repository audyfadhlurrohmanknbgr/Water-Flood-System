const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const cards = [...document.querySelectorAll('.tool')];
for (const card of cards) {
  card.addEventListener('click', () => {
    const open = card.getAttribute('aria-expanded') !== 'true';
    for (const other of cards) other.setAttribute('aria-expanded', String(other === card && open));
  });
  card.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || reducedMotion.matches) return;
    const bounds = card.getBoundingClientRect();
    card.style.setProperty('--ry', ((event.clientX - bounds.left) / bounds.width - .5) * 9 + 'deg');
    card.style.setProperty('--rx', ((event.clientY - bounds.top) / bounds.height - .5) * -9 + 'deg');
  });
  card.addEventListener('pointerleave', () => {
    card.style.removeProperty('--rx');
    card.style.removeProperty('--ry');
  });
  card.addEventListener('keydown', event => {
    if (event.key === 'Escape') card.setAttribute('aria-expanded', 'false');
  });
}

for (const activity of document.querySelectorAll('[data-activity]')) {
  const feedback = activity.querySelector('.feedback');
  for (const button of activity.querySelectorAll('[data-feedback]')) {
    button.addEventListener('click', () => { feedback.textContent = button.dataset.feedback; });
  }
}

for (const order of document.querySelectorAll('[data-order]')) {
  const feedback = order.querySelector('.feedback');
  let next = 0;
  const hints = ['Kenali alatnya lebih dulu.', 'Sekarang coba simulator.', 'Terakhir, mulai merakit bersama pengajar.'];
  for (const button of order.querySelectorAll('[data-order-step]')) {
    button.addEventListener('click', () => {
      if (Number(button.dataset.orderStep) !== next) {
        feedback.textContent = hints[next];
        return;
      }
      button.disabled = true;
      next += 1;
      feedback.textContent = next === hints.length ? 'Urutannya sudah benar. Buka meja kerja untuk memulai.' : hints[next];
    });
  }
}

for (const demo of document.querySelectorAll('[data-demo]')) {
  const threeLevels = demo.dataset.demo === '3';
  const input = demo.querySelector('[data-height]');
  const tank = demo.querySelector('[data-tank]');
  const status = demo.querySelector('[data-status]');
  const alarm = demo.querySelector('[data-alarm]');
  const sound = demo.querySelector('[data-sound]');
  let context;
  let soundOn = false;
  let lastRaised = false;
  function bip() {
    if (!soundOn || context?.state !== 'running') return;
    const now = context.currentTime;
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.frequency.value = 520;
    gain.gain.setValueAtTime(.055, now);
    gain.gain.exponentialRampToValueAtTime(.001, now + .32);
    tone.connect(gain);
    gain.connect(context.destination);
    tone.start(now);
    tone.stop(now + .34);
  }
  function update() {
    const water = Number(input.value);
    const raised = water >= (threeLevels ? 35 : 55);
    const danger = threeLevels && water >= 75;
    const label = danger ? 'Bahaya' : raised ? 'Waspada' : 'Aman';
    status.dataset.level = label.toLowerCase();
    if (status.textContent !== label) status.textContent = label;
    tank.style.setProperty('--water', water + '%');
    tank.style.setProperty('--float', Math.max(9, Math.min(84, water - 1)) + '%');
    alarm.textContent = danger ? 'Pelampung di bagian atas. Alarm simulasi aktif.' : raised ? 'Pelampung terangkat. Buzzer simulasi aktif.' : 'Pelampung turun. Buzzer simulasi diam.';
    if (raised && !lastRaised) bip();
    lastRaised = raised;
  }
  input.addEventListener('input', update);
  for (const button of demo.querySelectorAll('[data-water]')) {
    button.addEventListener('click', () => { input.value = button.dataset.water; update(); });
  }
  if (sound) {
    if (!window.AudioContext) sound.hidden = true;
    else sound.addEventListener('click', async () => {
      if (!soundOn) {
        try {
          context ??= new window.AudioContext();
          await context.resume();
        } catch {
          sound.textContent = 'Suara tidak tersedia';
          return;
        }
      }
      soundOn = !soundOn;
      sound.setAttribute('aria-pressed', String(soundOn));
      sound.textContent = soundOn ? 'Matikan suara simulasi' : 'Nyalakan suara simulasi';
      if (soundOn && lastRaised) bip();
    });
  }
  update();
}

